import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  Clock,
  Target,
  Lightbulb,
  Star,
  Share2,
  Home,
  RotateCcw,
} from "lucide-react";
import confetti from "canvas-confetti";
import { useEffect } from "react";

export default function GameComplete({
  session,
  routeTitle,
  totalWaypoints,
  onPlayAgain,
  onGoHome,
  onShare,
}) {
  useEffect(() => {
    // Trigger confetti celebration
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#6366F1", "#8B5CF6", "#EC4899"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#6366F1", "#8B5CF6", "#EC4899"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  const formatTime = (seconds) => {
    if (!seconds) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const stats = [
    {
      icon: Trophy,
      label: "Total Score",
      value: session.total_score || 0,
      color: "text-amber-500",
    },
    {
      icon: Clock,
      label: "Time",
      value: formatTime(session.total_time_seconds),
      color: "text-blue-500",
    },
    {
      icon: Target,
      label: "Accuracy",
      value:
        session.wrong_answers > 0
          ? `${Math.round((totalWaypoints / (totalWaypoints + session.wrong_answers)) * 100)}%`
          : "100%",
      color: "text-green-500",
    },
    {
      icon: Lightbulb,
      label: "Hints Used",
      value: session.hints_used || 0,
      color: "text-purple-500",
    },
  ];

  const getRank = (score) => {
    // Calculate max possible score (assuming 100 base + 50 bonus per waypoint)
    const maxScore = totalWaypoints * 150;
    const percentage = (score / maxScore) * 100;

    if (percentage >= 90) return { title: "Master Explorer", stars: 5 };
    if (percentage >= 75) return { title: "Expert Adventurer", stars: 4 };
    if (percentage >= 60) return { title: "Skilled Navigator", stars: 3 };
    if (percentage >= 40) return { title: "Curious Wanderer", stars: 2 };
    return { title: "Novice Explorer", stars: 1 };
  };

  const rank = getRank(session.total_score || 0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-lg mx-auto p-4"
    >
      <Card className="border-0 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-8 text-center text-white">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <Trophy className="h-20 w-20 mx-auto mb-4" aria-hidden="true" />
          </motion.div>

          <h1 className="text-3xl font-bold mb-2">Congratulations!</h1>
          <p className="text-white/80 text-lg">You completed {routeTitle}</p>

          {/* Stars */}
          <div
            className="flex justify-center gap-1 mt-4"
            role="img"
            aria-label={`Rating: ${rank.stars} out of 5 stars`}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
              >
                <Star
                  className={`h-8 w-8 ${i < rank.stars ? "text-yellow-300 fill-yellow-300" : "text-white/30"}`}
                  aria-hidden="true"
                />
              </motion.div>
            ))}
          </div>
          <p className="text-white/90 font-medium mt-2">{rank.title}</p>
        </div>

        <CardContent className="p-6 space-y-6">
          {/* Stats Grid */}
          <div
            className="grid grid-cols-2 gap-4"
            role="list"
            aria-label="Game statistics"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 text-center"
                role="listitem"
              >
                <stat.icon
                  className={`h-6 w-6 mx-auto mb-2 ${stat.color}`}
                  aria-hidden="true"
                />
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="text-sm text-slate-500">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Button
              onClick={onShare}
              variant="outline"
              className="w-full h-12 text-base rounded-xl"
              aria-label="Share your results"
            >
              <Share2 className="h-5 w-5 mr-2" aria-hidden="true" />
              Share Results
            </Button>

            <div className="flex gap-3">
              <Button
                onClick={onGoHome}
                variant="outline"
                className="flex-1 h-12 text-base rounded-xl"
              >
                <Home className="h-5 w-5 mr-2" aria-hidden="true" />
                Home
              </Button>
              <Button
                onClick={onPlayAgain}
                className="flex-1 h-12 text-base bg-indigo-600 hover:bg-indigo-700 rounded-xl"
              >
                <RotateCcw className="h-5 w-5 mr-2" aria-hidden="true" />
                Play Again
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
