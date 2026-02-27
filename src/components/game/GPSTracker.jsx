import { useState, useEffect, useCallback } from "react";
import { AlertCircle, MapPin, Navigation } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function GPSTracker({
  targetLat,
  targetLng,
  radiusMeters = 15,
  onEnterGeofence,
  onDistanceUpdate,
}) {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const [distance, setDistance] = useState(null);
  const [isInside, setIsInside] = useState(false);
  const [watchId, setWatchId] = useState(null);

  // Haversine formula to calculate distance between two GPS points
  const calculateDistance = useCallback((lat1, lon1, lat2, lon2) => {
    const R = 6371000; // Earth's radius in meters
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }, []);

  const handlePositionUpdate = useCallback(
    (pos) => {
      const { latitude, longitude, accuracy } = pos.coords;
      setPosition({ latitude, longitude, accuracy });
      setError(null);

      if (targetLat && targetLng) {
        const dist = calculateDistance(
          latitude,
          longitude,
          targetLat,
          targetLng,
        );
        setDistance(dist);
        onDistanceUpdate?.(dist, { latitude, longitude });

        const wasInside = isInside;
        const nowInside = dist <= radiusMeters;
        setIsInside(nowInside);

        if (nowInside && !wasInside) {
          onEnterGeofence?.({ latitude, longitude });
        }
      }
    },
    [
      targetLat,
      targetLng,
      radiusMeters,
      calculateDistance,
      onEnterGeofence,
      onDistanceUpdate,
      isInside,
    ],
  );

  const handleError = useCallback((err) => {
    let message = "Unable to get your location";
    switch (err.code) {
      case err.PERMISSION_DENIED:
        message =
          "Location access denied. Please enable GPS in your device settings.";
        break;
      case err.POSITION_UNAVAILABLE:
        message = "Location unavailable. Please check your GPS signal.";
        break;
      case err.TIMEOUT:
        message = "Location request timed out. Please try again.";
        break;
    }
    setError(message);
  }, []);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    const options = {
      enableHighAccuracy: true,
      maximumAge: 5000,
      timeout: 10000,
    };

    const id = navigator.geolocation.watchPosition(
      handlePositionUpdate,
      handleError,
      options,
    );
    setWatchId(id);
  }, [handlePositionUpdate, handleError]);

  useEffect(() => {
    startTracking();
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  const formatDistance = (meters) => {
    if (meters < 1000) {
      return `${Math.round(meters)} m`;
    }
    return `${(meters / 1000).toFixed(2)} km`;
  };

  if (error) {
    return (
      <Alert variant="destructive" role="alert" aria-live="assertive">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
        <AlertDescription className="text-base">
          {error}
          <Button
            onClick={startTracking}
            variant="outline"
            className="ml-4 mt-2"
            aria-label="Try getting location again"
          >
            Try Again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div
      className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl"
      role="status"
      aria-live="polite"
      aria-label={
        distance
          ? `You are ${formatDistance(distance)} from the target location`
          : "Getting your location"
      }
    >
      <div
        className={`p-3 rounded-full ${isInside ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"}`}
      >
        {isInside ? (
          <MapPin className="h-6 w-6" aria-hidden="true" />
        ) : (
          <Navigation className="h-6 w-6" aria-hidden="true" />
        )}
      </div>
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Distance to target
        </p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">
          {distance ? formatDistance(distance) : "Locating..."}
        </p>
        {position?.accuracy && (
          <p className="text-xs text-slate-400">
            Accuracy: ±{Math.round(position.accuracy)}m
          </p>
        )}
      </div>
      {isInside && (
        <div className="ml-auto px-3 py-1 bg-green-500 text-white rounded-full text-sm font-medium">
          You're here!
        </div>
      )}
    </div>
  );
}
