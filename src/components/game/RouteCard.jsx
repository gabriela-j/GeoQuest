import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Route, Star, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function RouteCard({ route, onStart }) {
  const difficultyColors = {
    easy: "bg-green-100 text-green-700 border-green-200",
    medium: "bg-amber-100 text-amber-700 border-amber-200",
    hard: "bg-red-100 text-red-700 border-red-200",
  };

  const difficultyLabels = {
    easy: "Easy",
    medium: "Medium",
    hard: "Challenging",
  };

  return (
    <Card
      className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group"
      role="article"
      aria-label={`Game route: ${route.title}`}
    >
      {/* Cover Image */}
      <div className="relative h-48 overflow-hidden">
        {route.cover_image_url ? (
          <img
            src={route.cover_image_url}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <MapPin className="h-16 w-16 text-white/50" aria-hidden="true" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <h3 className="text-xl font-bold text-white mb-1">{route.title}</h3>
          <p className="text-white/80 text-sm flex items-center gap-1">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {route.city}
          </p>
        </div>
      </div>

      <CardContent className="p-4 space-y-4">
        {/* Description */}
        {route.description && (
          <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2">
            {route.description}
          </p>
        )}

        {/* Stats */}
        <div className="flex flex-wrap gap-2">
          <Badge
            variant="outline"
            className={difficultyColors[route.difficulty]}
          >
            {difficultyLabels[route.difficulty]}
          </Badge>

          {route.waypoint_count > 0 && (
            <Badge variant="outline" className="bg-slate-50">
              <Route className="h-3 w-3 mr-1" aria-hidden="true" />
              {route.waypoint_count} stops
            </Badge>
          )}

          {route.estimated_duration_minutes > 0 && (
            <Badge variant="outline" className="bg-slate-50">
              <Clock className="h-3 w-3 mr-1" aria-hidden="true" />
              {route.estimated_duration_minutes} min
            </Badge>
          )}

          {route.total_points > 0 && (
            <Badge variant="outline" className="bg-slate-50">
              <Star className="h-3 w-3 mr-1" aria-hidden="true" />
              {route.total_points} pts
            </Badge>
          )}
        </div>

        {/* Distance */}
        {route.distance_km > 0 && (
          <p className="text-sm text-slate-500">
            Walking distance: {route.distance_km} km
          </p>
        )}

        {/* Action Button */}
        <Button
          onClick={() => onStart?.(route)}
          className="w-full h-12 text-base bg-indigo-600 hover:bg-indigo-700 rounded-xl group"
          aria-label={`Start ${route.title} game`}
        >
          Start Adventure
          <ArrowRight
            className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform"
            aria-hidden="true"
          />
        </Button>
      </CardContent>
    </Card>
  );
}
