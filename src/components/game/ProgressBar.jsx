import { CheckCircle, Circle, MapPin } from "lucide-react";
import { motion } from "framer-motion";

export default function ProgressBar({
  totalWaypoints,
  currentIndex,
  completedCount,
  totalScore,
  className = "",
}) {
  const progress =
    totalWaypoints > 0 ? (completedCount / totalWaypoints) * 100 : 0;

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-xl p-4 shadow-lg ${className}`}
      role="region"
      aria-label="Game progress"
    >
      {/* Stats row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {completedCount}
              <span className="text-sm font-normal text-slate-400">
                /{totalWaypoints}
              </span>
            </p>
            <p className="text-xs text-slate-500">Waypoints</p>
          </div>
          <div
            className="h-8 w-px bg-slate-200 dark:bg-slate-700"
            aria-hidden="true"
          />
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {totalScore}
            </p>
            <p className="text-xs text-slate-500">Points</p>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div
        className="relative h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progress: ${Math.round(progress)}% complete`}
      >
        <motion.div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>

      {/* Waypoint dots */}
      <div className="flex justify-between mt-3 px-1">
        {Array.from({ length: totalWaypoints }).map((_, index) => {
          const isCompleted = index < completedCount;
          const isCurrent = index === currentIndex;

          return (
            <div
              key={index}
              className="flex flex-col items-center"
              aria-label={`Waypoint ${index + 1}: ${isCompleted ? "completed" : isCurrent ? "current" : "upcoming"}`}
            >
              {isCompleted ? (
                <CheckCircle
                  className="h-5 w-5 text-green-500"
                  aria-hidden="true"
                />
              ) : isCurrent ? (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <MapPin
                    className="h-5 w-5 text-indigo-500"
                    aria-hidden="true"
                  />
                </motion.div>
              ) : (
                <Circle
                  className="h-5 w-5 text-slate-300 dark:text-slate-600"
                  aria-hidden="true"
                />
              )}
              <span className="text-xs text-slate-400 mt-1">{index + 1}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
