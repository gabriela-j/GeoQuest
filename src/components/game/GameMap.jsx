import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
} from "react-leaflet";
import { MapPin, Lock, CheckCircle, Navigation } from "lucide-react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom marker icons
const createIcon = (color) => {
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
        <circle cx="12" cy="10" r="3"></circle>
      </svg>
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const playerIcon = L.divIcon({
  className: "player-marker",
  html: `<div style="background-color: #3B82F6; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.4), 0 2px 8px rgba(0,0,0,0.3);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || map.getZoom());
    }
  }, [center, zoom, map]);
  return null;
}

function AccessibleMapDescription({ waypoints, currentIndex, playerPosition }) {
  const completed = waypoints.filter((_, i) => i < currentIndex).length;
  const current = waypoints[currentIndex];

  return (
    <div
      className="sr-only"
      role="region"
      aria-label="Map description"
      aria-live="polite"
    >
      <p>
        Game map showing {waypoints.length} waypoints.
        {completed} completed, {waypoints.length - completed} remaining.
        {current && ` Current target: ${current.name}.`}
        {playerPosition && ` Your position is being tracked.`}
      </p>
    </div>
  );
}

export default function GameMap({
  waypoints,
  currentWaypointIndex,
  playerPosition,
  onWaypointClick,
  showAllWaypoints = false,
  height = "400px",
}) {
  const [mapCenter, setMapCenter] = useState(null);

  useEffect(() => {
    if (playerPosition) {
      setMapCenter([playerPosition.latitude, playerPosition.longitude]);
    } else if (waypoints?.length > 0) {
      const current =
        waypoints[Math.min(currentWaypointIndex, waypoints.length - 1)];
      setMapCenter([current.latitude, current.longitude]);
    }
  }, [playerPosition, waypoints, currentWaypointIndex]);

  if (!mapCenter || !waypoints?.length) {
    return (
      <div
        className="bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center"
        style={{ height }}
        role="img"
        aria-label="Map loading"
      >
        <div className="animate-pulse text-slate-500">Loading map...</div>
      </div>
    );
  }

  return (
    <div
      className="relative rounded-xl overflow-hidden shadow-lg"
      style={{ height }}
    >
      <AccessibleMapDescription
        waypoints={waypoints}
        currentIndex={currentWaypointIndex}
        playerPosition={playerPosition}
      />

      <MapContainer
        center={mapCenter}
        zoom={16}
        style={{ height: "100%", width: "100%" }}
        zoomControl={true}
        attributionControl={false}
      >
        <MapUpdater center={mapCenter} />

        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {/* Waypoint markers */}
        {waypoints.map((waypoint, index) => {
          const isCompleted = index < currentWaypointIndex;
          const isCurrent = index === currentWaypointIndex;
          const isLocked = index > currentWaypointIndex && !showAllWaypoints;

          if (isLocked) return null;

          let color = "#94A3B8"; // locked/future
          if (isCompleted)
            color = "#22C55E"; // green
          else if (isCurrent) color = "#6366F1"; // indigo

          return (
            <div key={waypoint.id}>
              {isCurrent && (
                <Circle
                  center={[waypoint.latitude, waypoint.longitude]}
                  radius={waypoint.geofence_radius_meters || 15}
                  pathOptions={{
                    color: "#6366F1",
                    fillColor: "#6366F1",
                    fillOpacity: 0.15,
                    weight: 2,
                    dashArray: "5, 5",
                  }}
                />
              )}
              <Marker
                position={[waypoint.latitude, waypoint.longitude]}
                icon={createIcon(color)}
                eventHandlers={{
                  click: () => onWaypointClick?.(waypoint, index),
                }}
              >
                <Popup>
                  <div className="text-center p-1">
                    <p className="font-semibold text-slate-900">
                      {waypoint.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {isCompleted
                        ? "✓ Completed"
                        : isCurrent
                          ? "Current Target"
                          : "Upcoming"}
                    </p>
                  </div>
                </Popup>
              </Marker>
            </div>
          );
        })}

        {/* Player position */}
        {playerPosition && (
          <Marker
            position={[playerPosition.latitude, playerPosition.longitude]}
            icon={playerIcon}
          >
            <Popup>
              <p className="font-medium text-center">You are here</p>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Legend */}
      <div
        className="absolute bottom-4 left-4 bg-white/95 dark:bg-slate-900/95 rounded-lg p-3 shadow-lg text-xs space-y-1.5"
        role="complementary"
        aria-label="Map legend"
      >
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full bg-green-500"
            aria-hidden="true"
          />
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full bg-indigo-500"
            aria-hidden="true"
          />
          <span>Current</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full bg-blue-500"
            aria-hidden="true"
          />
          <span>Your position</span>
        </div>
      </div>
    </div>
  );
}
