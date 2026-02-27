import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Compass,
  Volume2,
  VolumeX,
  Accessibility,
  Star,
  Route,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";
import RouteCard from "../components/game/RouteCard";
import { createPageUrl } from "@/utils";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const [announceText, setAnnounceText] = useState("");
  const [highContrast, setHighContrast] = useState(false);
  const [textSize, setTextSize] = useState("normal");
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth
      .me()
      .then(setUser)
      .catch(() => {});
  }, []);

  const { data: routes = [], isLoading } = useQuery({
    queryKey: ["routes"],
    queryFn: () =>
      base44.entities.GameRoute.filter(
        { is_active: true },
        "-created_date",
        20,
      ),
  });

  const announce = (text) => {
    setAnnounceText(text);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }
  };

  const handleStartRoute = (route) => {
    announce(`Starting ${route.title}. Get ready to explore!`);
    navigate(`${createPageUrl("Play")}?route=${route.id}`);
  };

  return (
    <div
      className={`min-h-screen ${highContrast ? "bg-black text-white" : "bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50"}`}
    >
      {/* Screen reader announcements */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announceText}
      </div>

      {/* Accessibility toolbar */}
      <div
        className="fixed top-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-sm text-white px-4 py-2 flex items-center justify-between"
        role="toolbar"
        aria-label="Accessibility options"
      >
        <div className="flex items-center gap-2">
          <Accessibility
            className="h-4 w-4 text-indigo-400"
            aria-hidden="true"
          />
          <span className="text-xs text-slate-400 hidden sm:inline">
            Accessibility
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setHighContrast(!highContrast)}
            className={`px-3 py-1 text-xs rounded-full border transition-colors min-h-[32px] ${
              highContrast
                ? "bg-yellow-400 text-black border-yellow-400"
                : "border-slate-600 hover:border-indigo-400"
            }`}
            aria-pressed={highContrast}
            aria-label="Toggle high contrast mode"
          >
            High Contrast
          </button>
          <button
            onClick={() =>
              setTextSize(textSize === "normal" ? "large" : "normal")
            }
            className="px-3 py-1 text-xs rounded-full border border-slate-600 hover:border-indigo-400 transition-colors min-h-[32px]"
            aria-pressed={textSize === "large"}
            aria-label="Toggle large text"
          >
            A+ Text
          </button>
          <button
            onClick={() =>
              announce(
                "Welcome to CityQuest. A GPS-based city exploration game. Browse available routes below and tap Start Adventure to begin.",
              )
            }
            className="px-3 py-1 text-xs rounded-full border border-slate-600 hover:border-indigo-400 transition-colors min-h-[32px] flex items-center gap-1"
            aria-label="Read page description aloud"
          >
            <Volume2 className="h-3 w-3" aria-hidden="true" />
            Read Page
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="pt-14">
        <div className="relative overflow-hidden">
          <div
            className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-700 to-pink-600"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          <div className="relative max-w-4xl mx-auto px-4 py-16 text-center text-white">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl">
                  <Compass className="h-12 w-12" aria-hidden="true" />
                </div>
              </div>
              <h1
                className={`font-extrabold mb-4 ${textSize === "large" ? "text-5xl" : "text-4xl md:text-6xl"}`}
              >
                CityQuest
              </h1>
              <p
                className={`text-white/80 mb-8 max-w-2xl mx-auto ${textSize === "large" ? "text-xl" : "text-lg"}`}
              >
                Explore the city through GPS-guided adventures. Solve riddles,
                unlock hidden stories, and discover your city like never before.
              </p>

              <div className="flex flex-wrap justify-center gap-4 mb-8">
                {[
                  { icon: MapPin, text: "GPS Geofencing" },
                  { icon: Accessibility, text: "Fully Accessible" },
                  { icon: Route, text: "No QR Codes" },
                  { icon: Star, text: "Earn Points" },
                ].map(({ icon: Icon, text }) => (
                  <div
                    key={text}
                    className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="text-sm font-medium">{text}</span>
                  </div>
                ))}
              </div>

              {!user && (
                <Button
                  onClick={() =>
                    base44.auth.redirectToLogin(createPageUrl("Home"))
                  }
                  className="bg-white text-indigo-700 hover:bg-white/90 h-14 px-10 text-lg rounded-2xl font-semibold shadow-xl"
                  aria-label="Sign in to start playing"
                >
                  Start Exploring
                </Button>
              )}
            </motion.div>
          </div>
        </div>

        {/* How it works */}
        <div className="max-w-4xl mx-auto px-4 py-12">
          <h2
            className={`font-bold text-center mb-8 text-slate-900 ${textSize === "large" ? "text-3xl" : "text-2xl"}`}
          >
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" role="list">
            {[
              {
                step: "1",
                title: "Choose a Route",
                desc: "Pick a city adventure that suits your time and skill level.",
                color: "from-blue-500 to-indigo-500",
                icon: Route,
              },
              {
                step: "2",
                title: "Walk to Locations",
                desc: "Your GPS guides you. When you arrive, the riddle unlocks automatically.",
                color: "from-indigo-500 to-purple-500",
                icon: MapPin,
              },
              {
                step: "3",
                title: "Solve & Score",
                desc: "Answer text riddles to earn points and unlock the next waypoint.",
                color: "from-purple-500 to-pink-500",
                icon: Star,
              },
            ].map((item) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: parseInt(item.step) * 0.15 }}
                className="flex flex-col items-center text-center p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-lg"
                role="listitem"
              >
                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4 shadow-lg`}
                >
                  <item.icon
                    className="h-8 w-8 text-white"
                    aria-hidden="true"
                  />
                </div>
                <div className="text-xs font-bold text-slate-400 mb-2">
                  STEP {item.step}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Routes Section */}
        <div className="max-w-4xl mx-auto px-4 pb-16">
          <div className="flex items-center justify-between mb-6">
            <h2
              className={`font-bold text-slate-900 ${textSize === "large" ? "text-3xl" : "text-2xl"}`}
            >
              Available Adventures
            </h2>
            {user?.role === "admin" && (
              <Button
                onClick={() => navigate(createPageUrl("Admin"))}
                variant="outline"
                size="sm"
              >
                Manage Routes
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-80 bg-white rounded-2xl animate-pulse shadow-lg"
                />
              ))}
            </div>
          ) : routes.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
              <MapPin
                className="h-16 w-16 text-slate-300 mx-auto mb-4"
                aria-hidden="true"
              />
              <h3 className="text-xl font-semibold text-slate-700 mb-2">
                No Routes Yet
              </h3>
              <p className="text-slate-500 mb-6">
                Adventures are being created. Check back soon!
              </p>
              {user?.role === "admin" && (
                <Button onClick={() => navigate(createPageUrl("Admin"))}>
                  Create First Route
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {routes.map((route) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  onStart={handleStartRoute}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
