import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Trash2,
  Edit,
  MapPin,
  ArrowLeft,
  Save,
  Route,
  Target,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Eye,
  EyeOff,
  Trophy,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Admin() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [user, setUser] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [routeDialog, setRouteDialog] = useState(false);
  const [waypointDialog, setWaypointDialog] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [editingWaypoint, setEditingWaypoint] = useState(null);

  const [routeForm, setRouteForm] = useState({
    title: "",
    description: "",
    city: "",
    difficulty: "medium",
    estimated_duration_minutes: "",
    distance_km: "",
    cover_image_url: "",
    is_active: true,
    total_points: 0,
    waypoint_count: 0,
  });

  const [waypointForm, setWaypointForm] = useState({
    name: "",
    latitude: "",
    longitude: "",
    geofence_radius_meters: 15,
    riddle_text: "",
    riddle_hint: "",
    correct_answer: "",
    alternative_answers: "",
    location_description: "",
    points: 100,
    bonus_time_seconds: 60,
    bonus_points: 50,
    order_index: 0,
  });

  useEffect(() => {
    base44.auth
      .me()
      .then((u) => {
        setUser(u);
        if (u.role !== "admin") navigate(createPageUrl("Home"));
      })
      .catch(() => navigate(createPageUrl("Home")));
  }, []);

  const { data: routes = [], isLoading: routesLoading } = useQuery({
    queryKey: ["admin-routes"],
    queryFn: () => base44.entities.GameRoute.list("-created_date", 50),
  });

  const { data: waypoints = [] } = useQuery({
    queryKey: ["admin-waypoints", selectedRoute?.id],
    queryFn: () =>
      base44.entities.Waypoint.filter(
        { route_id: selectedRoute.id },
        "order_index",
      ),
    enabled: !!selectedRoute?.id,
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ["admin-sessions"],
    queryFn: () => base44.entities.GameSession.list("-created_date", 100),
  });

  const saveRoute = async () => {
    const data = {
      ...routeForm,
      estimated_duration_minutes:
        Number(routeForm.estimated_duration_minutes) || 0,
      distance_km: Number(routeForm.distance_km) || 0,
    };
    if (editingRoute) {
      await base44.entities.GameRoute.update(editingRoute.id, data);
    } else {
      await base44.entities.GameRoute.create(data);
    }
    qc.invalidateQueries({ queryKey: ["admin-routes"] });
    qc.invalidateQueries({ queryKey: ["routes"] });
    setRouteDialog(false);
  };

  const saveWaypoint = async () => {
    const data = {
      ...waypointForm,
      route_id: selectedRoute.id,
      latitude: Number(waypointForm.latitude),
      longitude: Number(waypointForm.longitude),
      geofence_radius_meters: Number(waypointForm.geofence_radius_meters) || 15,
      points: Number(waypointForm.points) || 100,
      bonus_points: Number(waypointForm.bonus_points) || 50,
      bonus_time_seconds: Number(waypointForm.bonus_time_seconds) || 60,
      order_index: Number(waypointForm.order_index) || 0,
      alternative_answers: waypointForm.alternative_answers
        ? waypointForm.alternative_answers
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    };
    if (editingWaypoint) {
      await base44.entities.Waypoint.update(editingWaypoint.id, data);
    } else {
      await base44.entities.Waypoint.create(data);
      // Update route waypoint count
      await base44.entities.GameRoute.update(selectedRoute.id, {
        waypoint_count: waypoints.length + 1,
      });
    }
    qc.invalidateQueries({ queryKey: ["admin-waypoints", selectedRoute.id] });
    setWaypointDialog(false);
  };

  const deleteRoute = async (id) => {
    if (!confirm("Delete this route and all its waypoints?")) return;
    await base44.entities.GameRoute.delete(id);
    qc.invalidateQueries({ queryKey: ["admin-routes"] });
    if (selectedRoute?.id === id) setSelectedRoute(null);
  };

  const deleteWaypoint = async (id) => {
    if (!confirm("Delete this waypoint?")) return;
    await base44.entities.Waypoint.delete(id);
    qc.invalidateQueries({ queryKey: ["admin-waypoints", selectedRoute.id] });
  };

  const openNewRoute = () => {
    setEditingRoute(null);
    setRouteForm({
      title: "",
      description: "",
      city: "",
      difficulty: "medium",
      estimated_duration_minutes: "",
      distance_km: "",
      cover_image_url: "",
      is_active: true,
      total_points: 0,
      waypoint_count: 0,
    });
    setRouteDialog(true);
  };

  const openEditRoute = (route) => {
    setEditingRoute(route);
    setRouteForm({ ...route });
    setRouteDialog(true);
  };

  const openNewWaypoint = () => {
    setEditingWaypoint(null);
    setWaypointForm({
      name: "",
      latitude: "",
      longitude: "",
      geofence_radius_meters: 15,
      riddle_text: "",
      riddle_hint: "",
      correct_answer: "",
      alternative_answers: "",
      location_description: "",
      points: 100,
      bonus_time_seconds: 60,
      bonus_points: 50,
      order_index: waypoints.length,
    });
    setWaypointDialog(true);
  };

  const openEditWaypoint = (wp) => {
    setEditingWaypoint(wp);
    setWaypointForm({
      ...wp,
      alternative_answers: (wp.alternative_answers || []).join(", "),
    });
    setWaypointDialog(true);
  };

  const statsForRoute = (routeId) => {
    const routeSessions = sessions.filter((s) => s.route_id === routeId);
    const completed = routeSessions.filter((s) => s.status === "completed");
    return { total: routeSessions.length, completed: completed.length };
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(createPageUrl("Home"))}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold text-slate-900">
              Admin Dashboard
            </h1>
          </div>
          <Button
            onClick={openNewRoute}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Route
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <Tabs defaultValue="routes">
          <TabsList className="mb-6">
            <TabsTrigger value="routes">
              <Route className="h-4 w-4 mr-2" />
              Routes
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <Trophy className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* ROUTES TAB */}
          <TabsContent value="routes">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Route List */}
              <div className="space-y-3">
                <h2 className="font-semibold text-slate-700">
                  Game Routes ({routes.length})
                </h2>
                {routesLoading ? (
                  <div className="animate-pulse space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-24 bg-white rounded-xl" />
                    ))}
                  </div>
                ) : (
                  routes.map((route) => {
                    const stats = statsForRoute(route.id);
                    return (
                      <Card
                        key={route.id}
                        className={`cursor-pointer transition-all ${selectedRoute?.id === route.id ? "ring-2 ring-indigo-500" : ""}`}
                        onClick={() => setSelectedRoute(route)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-slate-900 truncate">
                                  {route.title}
                                </h3>
                                <Badge
                                  variant="outline"
                                  className={
                                    route.is_active
                                      ? "text-green-600 border-green-200"
                                      : "text-slate-400"
                                  }
                                >
                                  {route.is_active ? "Active" : "Draft"}
                                </Badge>
                              </div>
                              <p className="text-sm text-slate-500">
                                {route.city} · {route.difficulty} ·{" "}
                                {route.waypoint_count} stops
                              </p>
                              <p className="text-xs text-slate-400 mt-1">
                                {stats.total} plays, {stats.completed} completed
                              </p>
                            </div>
                            <div className="flex gap-1 ml-2">
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditRoute(route);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 text-red-500 hover:text-red-700"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteRoute(route.id);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>

              {/* Waypoints Panel */}
              <div>
                {selectedRoute ? (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="font-semibold text-slate-700">
                        Waypoints: {selectedRoute.title}
                      </h2>
                      <Button
                        size="sm"
                        onClick={openNewWaypoint}
                        className="bg-indigo-600 hover:bg-indigo-700"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Waypoint
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {waypoints.map((wp, i) => (
                        <Card key={wp.id}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold flex items-center justify-center">
                                    {i + 1}
                                  </span>
                                  <h4 className="font-medium text-slate-900">
                                    {wp.name}
                                  </h4>
                                </div>
                                <p className="text-xs text-slate-500 mb-1">
                                  {wp.latitude?.toFixed(5)},{" "}
                                  {wp.longitude?.toFixed(5)} · r=
                                  {wp.geofence_radius_meters}m
                                </p>
                                <p className="text-sm text-slate-600 line-clamp-2 italic">
                                  "{wp.riddle_text}"
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                  Answer: <strong>{wp.correct_answer}</strong> ·{" "}
                                  {wp.points}pts
                                </p>
                              </div>
                              <div className="flex gap-1 ml-2">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8"
                                  onClick={() => openEditWaypoint(wp)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 text-red-500"
                                  onClick={() => deleteWaypoint(wp.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                      {waypoints.length === 0 && (
                        <div className="text-center py-8 bg-white rounded-xl border-2 border-dashed border-slate-200">
                          <Target className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                          <p className="text-slate-500 text-sm">
                            No waypoints yet
                          </p>
                          <Button
                            size="sm"
                            variant="outline"
                            className="mt-3"
                            onClick={openNewWaypoint}
                          >
                            Add First Waypoint
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-64 bg-white rounded-xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-400">
                      Select a route to manage waypoints
                    </p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* ANALYTICS TAB */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {[
                { label: "Total Sessions", value: sessions.length },
                {
                  label: "Completed",
                  value: sessions.filter((s) => s.status === "completed")
                    .length,
                },
                {
                  label: "Active Players",
                  value: sessions.filter((s) => s.status === "active").length,
                },
              ].map((stat) => (
                <Card key={stat.label}>
                  <CardContent className="p-4 text-center">
                    <p className="text-3xl font-bold text-indigo-600">
                      {stat.value}
                    </p>
                    <p className="text-sm text-slate-500">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Recent Sessions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {sessions.slice(0, 20).map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-sm"
                    >
                      <div>
                        <span className="font-medium">
                          {s.player_name || s.player_email}
                        </span>
                        <span className="text-slate-400 ml-2">
                          ·{" "}
                          {routes.find((r) => r.id === s.route_id)?.title ||
                            "Unknown Route"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className={
                            s.status === "completed"
                              ? "text-green-600"
                              : s.status === "active"
                                ? "text-blue-600"
                                : "text-slate-400"
                          }
                        >
                          {s.status}
                        </Badge>
                        <span className="font-medium text-indigo-600">
                          {s.total_score} pts
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Route Dialog */}
      <Dialog open={routeDialog} onOpenChange={setRouteDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingRoute ? "Edit Route" : "New Route"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="route-title">Title *</Label>
              <Input
                id="route-title"
                value={routeForm.title}
                onChange={(e) =>
                  setRouteForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="Historic City Center Tour"
              />
            </div>
            <div>
              <Label htmlFor="route-city">City *</Label>
              <Input
                id="route-city"
                value={routeForm.city}
                onChange={(e) =>
                  setRouteForm((p) => ({ ...p, city: e.target.value }))
                }
                placeholder="Tel Aviv"
              />
            </div>
            <div>
              <Label htmlFor="route-desc">Description</Label>
              <Textarea
                id="route-desc"
                value={routeForm.description}
                onChange={(e) =>
                  setRouteForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Discover the hidden stories..."
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Difficulty</Label>
                <Select
                  value={routeForm.difficulty}
                  onValueChange={(v) =>
                    setRouteForm((p) => ({ ...p, difficulty: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="route-duration">Duration (min)</Label>
                <Input
                  id="route-duration"
                  type="number"
                  value={routeForm.estimated_duration_minutes}
                  onChange={(e) =>
                    setRouteForm((p) => ({
                      ...p,
                      estimated_duration_minutes: e.target.value,
                    }))
                  }
                  placeholder="60"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="route-distance">Distance (km)</Label>
              <Input
                id="route-distance"
                type="number"
                step="0.1"
                value={routeForm.distance_km}
                onChange={(e) =>
                  setRouteForm((p) => ({ ...p, distance_km: e.target.value }))
                }
                placeholder="2.5"
              />
            </div>
            <div>
              <Label htmlFor="route-img">Cover Image URL</Label>
              <Input
                id="route-img"
                value={routeForm.cover_image_url}
                onChange={(e) =>
                  setRouteForm((p) => ({
                    ...p,
                    cover_image_url: e.target.value,
                  }))
                }
                placeholder="https://..."
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="route-active"
                checked={routeForm.is_active}
                onChange={(e) =>
                  setRouteForm((p) => ({ ...p, is_active: e.target.checked }))
                }
                className="h-4 w-4"
              />
              <Label htmlFor="route-active">Active (visible to players)</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRouteDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={saveRoute}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Route
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Waypoint Dialog */}
      <Dialog open={waypointDialog} onOpenChange={setWaypointDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingWaypoint ? "Edit Waypoint" : "New Waypoint"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="wp-name">Location Name *</Label>
                <Input
                  id="wp-name"
                  value={waypointForm.name}
                  onChange={(e) =>
                    setWaypointForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Old City Tower"
                />
              </div>
              <div>
                <Label htmlFor="wp-order">Order Index</Label>
                <Input
                  id="wp-order"
                  type="number"
                  value={waypointForm.order_index}
                  onChange={(e) =>
                    setWaypointForm((p) => ({
                      ...p,
                      order_index: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="wp-lat">Latitude *</Label>
                <Input
                  id="wp-lat"
                  type="number"
                  step="0.00001"
                  value={waypointForm.latitude}
                  onChange={(e) =>
                    setWaypointForm((p) => ({ ...p, latitude: e.target.value }))
                  }
                  placeholder="32.08600"
                />
              </div>
              <div>
                <Label htmlFor="wp-lng">Longitude *</Label>
                <Input
                  id="wp-lng"
                  type="number"
                  step="0.00001"
                  value={waypointForm.longitude}
                  onChange={(e) =>
                    setWaypointForm((p) => ({
                      ...p,
                      longitude: e.target.value,
                    }))
                  }
                  placeholder="34.78900"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="wp-radius">Geofence Radius (meters)</Label>
              <Input
                id="wp-radius"
                type="number"
                value={waypointForm.geofence_radius_meters}
                onChange={(e) =>
                  setWaypointForm((p) => ({
                    ...p,
                    geofence_radius_meters: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="wp-desc">
                Location Description (for accessibility/audio)
              </Label>
              <Textarea
                id="wp-desc"
                value={waypointForm.location_description}
                onChange={(e) =>
                  setWaypointForm((p) => ({
                    ...p,
                    location_description: e.target.value,
                  }))
                }
                placeholder="You are standing in front of..."
                rows={2}
              />
            </div>
            <div>
              <Label htmlFor="wp-riddle">Riddle Text *</Label>
              <Textarea
                id="wp-riddle"
                value={waypointForm.riddle_text}
                onChange={(e) =>
                  setWaypointForm((p) => ({
                    ...p,
                    riddle_text: e.target.value,
                  }))
                }
                placeholder="I have been watching over this city since..."
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="wp-hint">Hint (optional)</Label>
              <Input
                id="wp-hint"
                value={waypointForm.riddle_hint}
                onChange={(e) =>
                  setWaypointForm((p) => ({
                    ...p,
                    riddle_hint: e.target.value,
                  }))
                }
                placeholder="Think about the building's history..."
              />
            </div>
            <div>
              <Label htmlFor="wp-answer">Correct Answer *</Label>
              <Input
                id="wp-answer"
                value={waypointForm.correct_answer}
                onChange={(e) =>
                  setWaypointForm((p) => ({
                    ...p,
                    correct_answer: e.target.value,
                  }))
                }
                placeholder="Clock Tower"
              />
            </div>
            <div>
              <Label htmlFor="wp-alt">
                Alternative Answers (comma-separated)
              </Label>
              <Input
                id="wp-alt"
                value={waypointForm.alternative_answers}
                onChange={(e) =>
                  setWaypointForm((p) => ({
                    ...p,
                    alternative_answers: e.target.value,
                  }))
                }
                placeholder="clock, tower, the clock"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label htmlFor="wp-pts">Points</Label>
                <Input
                  id="wp-pts"
                  type="number"
                  value={waypointForm.points}
                  onChange={(e) =>
                    setWaypointForm((p) => ({ ...p, points: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="wp-bonus-pts">Bonus Pts</Label>
                <Input
                  id="wp-bonus-pts"
                  type="number"
                  value={waypointForm.bonus_points}
                  onChange={(e) =>
                    setWaypointForm((p) => ({
                      ...p,
                      bonus_points: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="wp-bonus-time">Bonus (sec)</Label>
                <Input
                  id="wp-bonus-time"
                  type="number"
                  value={waypointForm.bonus_time_seconds}
                  onChange={(e) =>
                    setWaypointForm((p) => ({
                      ...p,
                      bonus_time_seconds: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setWaypointDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={saveWaypoint}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Waypoint
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
