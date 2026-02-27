import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  MapPin,
  Volume2,
  Navigation,
  Lock,
  Unlock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import GPSTracker from "../components/game/GPSTracker";
import RiddleCard from "../components/game/RiddleCard";
import GameMap from "../components/game/GameMap";
import ProgressBar from "../components/game/ProgressBar";
import GameComplete from "../components/game/GameComplete";

export default function Play() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const routeId = urlParams.get("route");

  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [currentWaypointIndex, setCurrentWaypointIndex] = useState(0);
  const [playerPosition, setPlayerPosition] = useState(null);
  const [isAtLocation, setIsAtLocation] = useState(false);
  const [showRiddle, setShowRiddle] = useState(false);
  const [waypointStartTime, setWaypointStartTime] = useState(null);
  const [riddleSubmitLoading, setRiddleSubmitLoading] = useState(false);
  const [completions, setCompletions] = useState([]);
  const [gameComplete, setGameComplete] = useState(false);
  const [showMap, setShowMap] = useState(true);

  useEffect(() => {
    base44.auth
      .me()
      .then((u) => {
        setUser(u);
      })
      .catch(() => {
        base44.auth.redirectToLogin(
          createPageUrl("Play") + "?route=" + routeId,
        );
      });
  }, []);

  const { data: route } = useQuery({
    queryKey: ["route", routeId],
    queryFn: () => base44.entities.GameRoute.filter({ id: routeId }),
    select: (data) => data[0],
    enabled: !!routeId,
  });

  const { data: waypoints = [] } = useQuery({
    queryKey: ["waypoints", routeId],
    queryFn: () =>
      base44.entities.Waypoint.filter({ route_id: routeId }, "order_index"),
    enabled: !!routeId,
  });

  // Initialize session
  useEffect(() => {
    if (!user || !routeId || session) return;

    base44.entities.GameSession.create({
      route_id: routeId,
      player_email: user.email,
      player_name: user.full_name,
      status: "active",
      started_at: new Date().toISOString(),
      current_waypoint_index: 0,
      total_score: 0,
      hints_used: 0,
      wrong_answers: 0,
    }).then((s) => setSession(s));
  }, [user, routeId]);

  const currentWaypoint = waypoints[currentWaypointIndex];

  const handleDistanceUpdate = useCallback((dist, pos) => {
    setPlayerPosition(pos);
  }, []);

  const handleEnterGeofence = useCallback(() => {
    if (!showRiddle) {
      setIsAtLocation(true);
      setShowRiddle(true);
      setWaypointStartTime(Date.now());

      // Announce arrival via screen reader + TTS
      const msg = currentWaypoint
        ? `You have arrived at ${currentWaypoint.name}. ${currentWaypoint.location_description || ""} Get ready to solve the riddle!`
        : "You have arrived at the target location!";

      const utterance = new SpeechSynthesisUtterance(msg);
      if ("speechSynthesis" in window) window.speechSynthesis.speak(utterance);
    }
  }, [showRiddle, currentWaypoint]);

  const handleSubmitAnswer = useCallback(
    async (answer, timeToAnswer, canGetBonus) => {
      if (!currentWaypoint || !session) return { correct: false };

      const normalized = (s) =>
        s
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\u0080-\uFFFF\s]/g, "");
      const userAnswer = normalized(answer);
      const correctAnswer = normalized(currentWaypoint.correct_answer);
      const alternatives = (currentWaypoint.alternative_answers || []).map(
        normalized,
      );

      const isCorrect =
        userAnswer === correctAnswer || alternatives.includes(userAnswer);

      let pointsEarned = 0;
      let bonusEarned = false;

      if (isCorrect) {
        pointsEarned = currentWaypoint.points || 100;
        if (
          canGetBonus &&
          timeToAnswer <= (currentWaypoint.bonus_time_seconds || 60)
        ) {
          pointsEarned += currentWaypoint.bonus_points || 50;
          bonusEarned = true;
        }
      }

      setRiddleSubmitLoading(true);

      // Save completion
      await base44.entities.WaypointCompletion.create({
        session_id: session.id,
        waypoint_id: currentWaypoint.id,
        player_email: user.email,
        arrived_at: new Date(waypointStartTime).toISOString(),
        completed_at: new Date().toISOString(),
        answer_given: answer,
        is_correct: isCorrect,
        points_earned: pointsEarned,
        bonus_earned: bonusEarned,
        gps_latitude: playerPosition?.latitude,
        gps_longitude: playerPosition?.longitude,
        time_to_answer_seconds: timeToAnswer,
      });

      if (!isCorrect) {
        await base44.entities.GameSession.update(session.id, {
          wrong_answers: (session.wrong_answers || 0) + 1,
        });
        setSession((prev) => ({
          ...prev,
          wrong_answers: (prev.wrong_answers || 0) + 1,
        }));
      }

      if (isCorrect) {
        const newScore = (session.total_score || 0) + pointsEarned;
        const nextIndex = currentWaypointIndex + 1;
        const isLast = nextIndex >= waypoints.length;

        await base44.entities.GameSession.update(session.id, {
          total_score: newScore,
          current_waypoint_index: nextIndex,
          ...(isLast
            ? {
                status: "completed",
                completed_at: new Date().toISOString(),
                total_time_seconds: Math.floor(
                  (Date.now() - new Date(session.started_at).getTime()) / 1000,
                ),
              }
            : {}),
        });

        setSession((prev) => ({
          ...prev,
          total_score: newScore,
          current_waypoint_index: nextIndex,
          ...(isLast
            ? {
                status: "completed",
                completed_at: new Date().toISOString(),
                total_time_seconds: Math.floor(
                  (Date.now() - new Date(session.started_at).getTime()) / 1000,
                ),
              }
            : {}),
        }));

        setCompletions((prev) => [
          ...prev,
          { waypointId: currentWaypoint.id, points: pointsEarned },
        ]);

        setTimeout(() => {
          if (isLast) {
            setGameComplete(true);
            if ("speechSynthesis" in window) {
              window.speechSynthesis.speak(
                new SpeechSynthesisUtterance(
                  `Congratulations! You completed the entire route and earned ${newScore} points total!`,
                ),
              );
            }
          } else {
            setCurrentWaypointIndex(nextIndex);
            setShowRiddle(false);
            setIsAtLocation(false);
            setRiddleSubmitLoading(false);
            if ("speechSynthesis" in window) {
              window.speechSynthesis.speak(
                new SpeechSynthesisUtterance(
                  `Correct! You earned ${pointsEarned} points. Now navigate to waypoint ${nextIndex + 1}: ${waypoints[nextIndex]?.name}`,
                ),
              );
            }
          }
        }, 1500);
      }

      setRiddleSubmitLoading(false);
      return { correct: isCorrect, pointsEarned, bonusEarned };
    },
    [
      currentWaypoint,
      session,
      waypointStartTime,
      currentWaypointIndex,
      waypoints,
      playerPosition,
      user,
    ],
  );

  const handleHintUsed = useCallback(async () => {
    if (!session) return;
    await base44.entities.GameSession.update(session.id, {
      hints_used: (session.hints_used || 0) + 1,
    });
    setSession((prev) => ({ ...prev, hints_used: (prev.hints_used || 0) + 1 }));
  }, [session]);

  if (!routeId) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-slate-600 mb-4">No route selected.</p>
          <Button onClick={() => navigate(createPageUrl("Home"))}>
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  if (gameComplete && session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 py-8">
        <GameComplete
          session={session}
          routeTitle={route?.title || "Adventure"}
          totalWaypoints={waypoints.length}
          onGoHome={() => navigate(createPageUrl("Home"))}
          onPlayAgain={() => {
            setGameComplete(false);
            setSession(null);
            setCurrentWaypointIndex(0);
            setCompletions([]);
            setShowRiddle(false);
            setIsAtLocation(false);
          }}
          onShare={() => {
            const text = `I just completed "${route?.title}" on CityQuest with ${session.total_score} points! 🗺️`;
            if (navigator.share) {
              navigator.share({ title: "CityQuest", text });
            } else {
              navigator.clipboard.writeText(text);
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Announcement region for screen readers */}
      <div
        role="status"
        aria-live="assertive"
        aria-atomic="true"
        className="sr-only"
        id="game-announcements"
      />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 px-4 py-3 max-w-2xl mx-auto">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(createPageUrl("Home"))}
            aria-label="Go back to home"
            className="h-10 w-10"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-semibold text-slate-900 dark:text-white truncate">
              {route?.title || "Loading..."}
            </h1>
            <p className="text-xs text-slate-500">
              Waypoint {currentWaypointIndex + 1} of {waypoints.length}
            </p>
          </div>
          <Badge className="bg-indigo-100 text-indigo-700 border-0">
            {session?.total_score || 0} pts
          </Badge>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-4 space-y-4 pb-24">
        {/* Progress */}
        <ProgressBar
          totalWaypoints={waypoints.length}
          currentIndex={currentWaypointIndex}
          completedCount={completions.length}
          totalScore={session?.total_score || 0}
        />

        {/* Map toggle */}
        <div className="flex gap-2">
          <Button
            variant={showMap ? "default" : "outline"}
            size="sm"
            onClick={() => setShowMap(true)}
            className="flex-1"
            aria-pressed={showMap}
          >
            <MapPin className="h-4 w-4 mr-2" aria-hidden="true" />
            Map
          </Button>
          <Button
            variant={!showMap ? "default" : "outline"}
            size="sm"
            onClick={() => setShowMap(false)}
            className="flex-1"
            aria-pressed={!showMap}
          >
            <Navigation className="h-4 w-4 mr-2" aria-hidden="true" />
            Navigate
          </Button>
        </div>

        {/* Map View */}
        <AnimatePresence mode="wait">
          {showMap && (
            <motion.div
              key="map"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <GameMap
                waypoints={waypoints}
                currentWaypointIndex={currentWaypointIndex}
                playerPosition={playerPosition}
                height="280px"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* GPS Tracker */}
        {currentWaypoint && (
          <GPSTracker
            targetLat={currentWaypoint.latitude}
            targetLng={currentWaypoint.longitude}
            radiusMeters={currentWaypoint.geofence_radius_meters || 15}
            onEnterGeofence={handleEnterGeofence}
            onDistanceUpdate={handleDistanceUpdate}
          />
        )}

        {/* Current waypoint info */}
        {currentWaypoint && !showRiddle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-lg border border-slate-200 dark:border-slate-800"
          >
            <div className="flex items-start gap-3">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
                <MapPin
                  className="h-6 w-6 text-indigo-600 dark:text-indigo-400"
                  aria-hidden="true"
                />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
                  Navigate to
                </p>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                  {currentWaypoint.name}
                </h2>
                {currentWaypoint.location_description && (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {currentWaypoint.location_description}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <Lock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span className="text-xs text-slate-400">
                    Riddle unlocks when you arrive
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Riddle */}
        <AnimatePresence mode="wait">
          {showRiddle && currentWaypoint && (
            <motion.div
              key={`riddle-${currentWaypointIndex}`}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <div className="flex items-center gap-2 mb-2 p-2 bg-green-50 rounded-lg">
                <Unlock className="h-4 w-4 text-green-600" aria-hidden="true" />
                <span className="text-sm font-medium text-green-700">
                  You've arrived — riddle unlocked!
                </span>
              </div>
              <RiddleCard
                riddle={currentWaypoint.riddle_text}
                hint={currentWaypoint.riddle_hint}
                locationDescription={currentWaypoint.location_description}
                points={currentWaypoint.points || 100}
                bonusPoints={currentWaypoint.bonus_points || 50}
                bonusTimeSeconds={currentWaypoint.bonus_time_seconds || 60}
                onSubmitAnswer={handleSubmitAnswer}
                onUseHint={handleHintUsed}
                isLoading={riddleSubmitLoading}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
