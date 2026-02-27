import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trophy, Medal, Clock, ArrowLeft, Star, Target } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";

export default function Leaderboard() {
  const navigate = useNavigate();
  const [selectedRoute, setSelectedRoute] = useState("all");

  const { data: routes = [] } = useQuery({
    queryKey: ["routes-lb"],
    queryFn: () => base44.entities.GameRoute.filter({ is_active: true }),
  });

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["sessions-lb", selectedRoute],
    queryFn: () => {
      if (selectedRoute === "all") {
        return base44.entities.GameSession.filter(
          { status: "completed" },
          "-total_score",
          50,
        );
      }
      return base44.entities.GameSession.filter(
        { status: "completed", route_id: selectedRoute },
        "-total_score",
        50,
      );
    },
  });

  const formatTime = (seconds) => {
    if (!seconds) return "--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getRankIcon = (index) => {
    if (index === 0) return <Trophy className="h-6 w-6 text-yellow-500" />;
    if (index === 1) return <Medal className="h-6 w-6 text-slate-400" />;
    if (index === 2) return <Medal className="h-6 w-6 text-amber-600" />;
    return (
      <span className="text-slate-500 font-bold w-6 text-center">
        {index + 1}
      </span>
    );
  };

  const getRankBg = (index) => {
    if (index === 0)
      return "bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200";
    if (index === 1)
      return "bg-gradient-to-r from-slate-50 to-slate-100 border-slate-200";
    if (index === 2)
      return "bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200";
    return "bg-white border-slate-200";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(createPageUrl("Home"))}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" aria-hidden="true" />
            <h1 className="text-xl font-bold text-slate-900">Leaderboard</h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Filter */}
        <div>
          <label
            htmlFor="route-filter"
            className="text-sm font-medium text-slate-700 mb-2 block"
          >
            Filter by Route
          </label>
          <Select value={selectedRoute} onValueChange={setSelectedRoute}>
            <SelectTrigger id="route-filter" className="bg-white">
              <SelectValue placeholder="All Routes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Routes</SelectItem>
              {routes.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Top 3 Podium */}
        {sessions.length >= 3 && (
          <div className="flex items-end justify-center gap-3 pt-4 pb-2">
            {/* 2nd place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center"
            >
              <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mb-2">
                <span className="text-lg font-bold text-slate-600">
                  {(sessions[1]?.player_name ||
                    sessions[1]?.player_email ||
                    "?")[0].toUpperCase()}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-700 text-center truncate w-20">
                {sessions[1]?.player_name || "Player"}
              </p>
              <div className="w-full h-16 bg-slate-300 rounded-t-lg flex items-center justify-center mt-2">
                <Medal className="h-6 w-6 text-white" />
              </div>
            </motion.div>

            {/* 1st place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center"
            >
              <div className="w-14 h-14 bg-yellow-400 rounded-full flex items-center justify-center mb-2 ring-4 ring-yellow-200">
                <span className="text-xl font-bold text-white">
                  {(sessions[0]?.player_name ||
                    sessions[0]?.player_email ||
                    "?")[0].toUpperCase()}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-900 text-center truncate w-24">
                {sessions[0]?.player_name || "Player"}
              </p>
              <div className="w-full h-24 bg-yellow-400 rounded-t-lg flex items-center justify-center mt-2">
                <Trophy className="h-8 w-8 text-white" />
              </div>
            </motion.div>

            {/* 3rd place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center"
            >
              <div className="w-12 h-12 bg-amber-600 rounded-full flex items-center justify-center mb-2">
                <span className="text-lg font-bold text-white">
                  {(sessions[2]?.player_name ||
                    sessions[2]?.player_email ||
                    "?")[0].toUpperCase()}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-700 text-center truncate w-20">
                {sessions[2]?.player_name || "Player"}
              </p>
              <div className="w-full h-12 bg-amber-700 rounded-t-lg flex items-center justify-center mt-2">
                <Medal className="h-5 w-5 text-white" />
              </div>
            </motion.div>
          </div>
        )}

        {/* Full Rankings */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Full Rankings</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-2 p-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-16 bg-slate-100 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="h-12 w-12 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-500">
                  No completed games yet. Be the first!
                </p>
              </div>
            ) : (
              <div role="list" aria-label="Leaderboard rankings">
                {sessions.map((session, index) => (
                  <motion.div
                    key={session.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`flex items-center gap-4 p-4 border-b last:border-0 ${getRankBg(index)}`}
                    role="listitem"
                    aria-label={`Rank ${index + 1}: ${session.player_name || session.player_email}, score ${session.total_score}`}
                  >
                    <div
                      className="flex items-center justify-center w-8"
                      aria-hidden="true"
                    >
                      {getRankIcon(index)}
                    </div>

                    <div
                      className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-700 flex-shrink-0"
                      aria-hidden="true"
                    >
                      {(session.player_name ||
                        session.player_email ||
                        "?")[0].toUpperCase()}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {session.player_name ||
                          session.player_email?.split("@")[0]}
                      </p>
                      <p className="text-xs text-slate-500">
                        {routes.find((r) => r.id === session.route_id)?.title ||
                          "Unknown Route"}
                      </p>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-indigo-600 text-lg">
                        {session.total_score}
                      </p>
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatTime(session.total_time_seconds)}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
