import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  BookOpen,
  Code,
  Shield,
  Accessibility,
  Map,
  Database,
  Smartphone,
  Clock,
  DollarSign,
  Route,
  Users,
  CheckCircle,
  AlertTriangle,
  Zap,
  Globe,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const Section = ({ title, children, icon: Icon }) => (
  <Card className="border-0 shadow-sm mb-4">
    <CardHeader className="pb-2">
      <CardTitle className="flex items-center gap-2 text-lg">
        {Icon && (
          <Icon className="h-5 w-5 text-indigo-500" aria-hidden="true" />
        )}
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

const Table = ({ headers, rows }) => (
  <div className="overflow-x-auto rounded-lg border border-slate-200">
    <table className="w-full text-sm">
      <thead className="bg-slate-50">
        <tr>
          {headers.map((h) => (
            <th
              key={h}
              className="text-left px-4 py-2 font-semibold text-slate-700"
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-t border-slate-100">
            {row.map((cell, j) => (
              <td key={j} className="px-4 py-2 text-slate-600">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default function Documentation() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(createPageUrl("Home"))}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <BookOpen className="h-6 w-6 text-indigo-600" />
          <h1 className="text-xl font-bold text-slate-900">
            Project Documentation
          </h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8 p-6 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl text-white">
          <h2 className="text-3xl font-extrabold mb-2">
            CityQuest System Documentation
          </h2>
          <p className="text-indigo-100 text-lg">
            GPS-Based City Game — Complete Architecture & Design Guide
          </p>
          <div className="flex flex-wrap gap-2 mt-4">
            {[
              "PWA",
              "GPS Geofencing",
              "WCAG 2.1 AA",
              "No QR Codes",
              "Zero Physical Infrastructure",
            ].map((tag) => (
              <Badge
                key={tag}
                className="bg-white/20 text-white border-white/30"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <Tabs defaultValue="journey">
          <TabsList className="flex-wrap h-auto gap-1 mb-6 bg-white shadow-sm border rounded-xl p-1">
            <TabsTrigger value="journey">User Journey</TabsTrigger>
            <TabsTrigger value="architecture">Architecture</TabsTrigger>
            <TabsTrigger value="database">Database</TabsTrigger>
            <TabsTrigger value="game-logic">Game Logic</TabsTrigger>
            <TabsTrigger value="ux">UX/UI</TabsTrigger>
            <TabsTrigger value="wcag">Accessibility</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
            <TabsTrigger value="sample">Sample Route</TabsTrigger>
            <TabsTrigger value="scalability">Scalability</TabsTrigger>
          </TabsList>

          {/* USER JOURNEY */}
          <TabsContent value="journey">
            <Section title="User Journey — Step by Step" icon={Route}>
              <ol className="space-y-4">
                {[
                  {
                    step: 1,
                    title: "App Discovery & Onboarding",
                    desc: "User discovers CityQuest via app store / web link. Opens as PWA — no installation required. Prompted to allow GPS/location access. Optionally creates an account to save progress.",
                  },
                  {
                    step: 2,
                    title: "Route Selection",
                    desc: 'Home screen displays available game routes with difficulty, duration, distance and city. User selects a route and reads the description. Taps "Start Adventure".',
                  },
                  {
                    step: 3,
                    title: "Navigation to First Waypoint",
                    desc: "Map displays the first target location. GPS arrow and distance counter guide the player. Riddle is locked — shown as a padlock icon. Screen reader announces distance updates.",
                  },
                  {
                    step: 4,
                    title: "Geofence Triggered",
                    desc: "When player enters the 15-meter GPS radius, the app vibrates and plays a sound. Riddle card unlocks and slides onto screen. Bonus countdown timer starts (60s for extra points).",
                  },
                  {
                    step: 5,
                    title: "Riddle Solving",
                    desc: "Player reads or listens to the riddle (TTS available). Types in the answer in the text input field. Submit button validates the answer in real-time. Hints available (cost: no bonus points).",
                  },
                  {
                    step: 6,
                    title: "Progression",
                    desc: 'Correct answer awards base + optional bonus points. Unlocks next waypoint on the map. Screen announces: "Correct! Navigate to [next location name]". Wrong answers allowed, but reduce accuracy score.',
                  },
                  {
                    step: 7,
                    title: "Route Completion",
                    desc: "After all waypoints: confetti celebration, final score breakdown (base, bonus, time, accuracy), star rating (1–5), sharable results card. Option to play again or choose another route.",
                  },
                ].map((item) => (
                  <li key={item.step} className="flex gap-4">
                    <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">
                        {item.title}
                      </h4>
                      <p className="text-slate-600 text-sm mt-1">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Section>
          </TabsContent>

          {/* ARCHITECTURE */}
          <TabsContent value="architecture">
            <Section title="Technical Architecture" icon={Code}>
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">
                    Frontend (PWA)
                  </h4>
                  <Table
                    headers={["Layer", "Technology", "Purpose"]}
                    rows={[
                      [
                        "Framework",
                        "React 18 + Vite",
                        "UI rendering, component architecture",
                      ],
                      [
                        "Styling",
                        "Tailwind CSS + shadcn/ui",
                        "Responsive design, accessible components",
                      ],
                      [
                        "State",
                        "React Query + useState",
                        "Server state, local UI state",
                      ],
                      ["Routing", "React Router v6", "Client-side navigation"],
                      [
                        "Maps",
                        "React Leaflet + OSM",
                        "Interactive map rendering",
                      ],
                      [
                        "Animation",
                        "Framer Motion",
                        "Smooth transitions, game feedback",
                      ],
                      [
                        "GPS",
                        "Browser Geolocation API",
                        "Real-time position tracking",
                      ],
                      [
                        "Audio",
                        "Web Speech API (TTS)",
                        "Accessibility — riddle read-aloud",
                      ],
                      [
                        "PWA",
                        "Vite PWA Plugin",
                        "Service worker, offline support, manifest",
                      ],
                    ]}
                  />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">
                    Backend & Infrastructure
                  </h4>
                  <Table
                    headers={["Layer", "Technology", "Purpose"]}
                    rows={[
                      ["BaaS", "Base44", "Database, auth, APIs, hosting"],
                      [
                        "Database",
                        "NoSQL (JSON schema)",
                        "Entities: Routes, Waypoints, Sessions",
                      ],
                      ["Auth", "Base44 Auth", "Email login, role-based access"],
                      ["CDN", "Base44 CDN", "File uploads, images"],
                      [
                        "AI",
                        "Base44 InvokeLLM",
                        "Intelligent answer validation",
                      ],
                    ]}
                  />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">
                    GPS Geofencing Logic
                  </h4>
                  <div className="bg-slate-900 text-green-400 rounded-lg p-4 font-mono text-sm overflow-x-auto">
                    <pre>{`// Haversine distance formula
distance = 2R × arcsin(
  √(sin²(Δlat/2) + cos(lat1) × cos(lat2) × sin²(Δlon/2))
)

// Trigger condition
if (distance <= waypointRadius) {
  unlockRiddle();
  startBonusTimer();
  vibrateDevice();
  announceArrival(); // accessibility
}`}</pre>
                  </div>
                </div>
              </div>
            </Section>
          </TabsContent>

          {/* DATABASE */}
          <TabsContent value="database">
            <Section title="Database Schema" icon={Database}>
              <div className="space-y-6">
                {[
                  {
                    name: "GameRoute",
                    desc: "Top-level game route definition",
                    fields: [
                      ["id", "string", "Unique identifier (auto)"],
                      ["title", "string", "Route display name"],
                      ["city", "string", "City location"],
                      ["difficulty", "enum", "easy | medium | hard"],
                      [
                        "estimated_duration_minutes",
                        "number",
                        "Estimated walking time",
                      ],
                      ["distance_km", "number", "Total walking distance"],
                      ["is_active", "boolean", "Visible to players"],
                      ["waypoint_count", "number", "Number of stops"],
                      ["total_points", "number", "Max achievable score"],
                    ],
                  },
                  {
                    name: "Waypoint",
                    desc: "Individual stop within a route",
                    fields: [
                      ["route_id", "string", "Parent route reference"],
                      ["order_index", "number", "Sequence position"],
                      ["latitude / longitude", "number", "GPS coordinates"],
                      [
                        "geofence_radius_meters",
                        "number",
                        "Trigger radius (default 15m)",
                      ],
                      ["riddle_text", "string", "The riddle question"],
                      ["correct_answer", "string", "Primary accepted answer"],
                      [
                        "alternative_answers",
                        "array",
                        "Additional accepted answers",
                      ],
                      [
                        "location_description",
                        "string",
                        "Audio description for accessibility",
                      ],
                      ["points / bonus_points", "number", "Score values"],
                      ["bonus_time_seconds", "number", "Time window for bonus"],
                    ],
                  },
                  {
                    name: "GameSession",
                    desc: "Player's active or completed game instance",
                    fields: [
                      ["route_id", "string", "Route being played"],
                      ["player_email", "string", "Player identifier"],
                      ["status", "enum", "active | completed | abandoned"],
                      ["current_waypoint_index", "number", "Progress tracker"],
                      ["total_score", "number", "Accumulated score"],
                      ["started_at / completed_at", "datetime", "Timestamps"],
                      ["hints_used", "number", "Hint usage counter"],
                      ["wrong_answers", "number", "Failed attempt counter"],
                    ],
                  },
                  {
                    name: "WaypointCompletion",
                    desc: "Detailed record of each waypoint interaction",
                    fields: [
                      ["session_id / waypoint_id", "string", "Foreign keys"],
                      ["answer_given", "string", "Player's submitted answer"],
                      ["is_correct", "boolean", "Validation result"],
                      ["attempts", "number", "Number of tries"],
                      ["points_earned", "number", "Score awarded"],
                      [
                        "gps_latitude / longitude",
                        "number",
                        "Position at submission",
                      ],
                      ["time_to_answer_seconds", "number", "Response time"],
                    ],
                  },
                ].map((entity) => (
                  <div key={entity.name}>
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-bold text-slate-900">
                        {entity.name}
                      </h4>
                      <span className="text-sm text-slate-500">
                        — {entity.desc}
                      </span>
                    </div>
                    <Table
                      headers={["Field", "Type", "Description"]}
                      rows={entity.fields}
                    />
                  </div>
                ))}
              </div>
            </Section>
          </TabsContent>

          {/* GAME LOGIC */}
          <TabsContent value="game-logic">
            <Section title="Game Logic & Scoring" icon={Zap}>
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">
                    Scoring System
                  </h4>
                  <Table
                    headers={["Action", "Points", "Notes"]}
                    rows={[
                      ["Correct answer", "100 pts", "Base score per waypoint"],
                      [
                        "Bonus (answered in time)",
                        "+50 pts",
                        "Within bonus_time_seconds",
                      ],
                      [
                        "Using hint",
                        "0 pts deducted",
                        "But no bonus available",
                      ],
                      [
                        "Wrong answer",
                        "0 pts",
                        "Can retry, accuracy decreases",
                      ],
                      ["Route completion", "+100 pts", "Completion bonus"],
                    ]}
                  />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">
                    Answer Validation Algorithm
                  </h4>
                  <ol className="space-y-2 text-sm text-slate-600">
                    <li className="flex gap-2">
                      <span className="font-bold text-indigo-600">1.</span>{" "}
                      Normalize both strings (lowercase, trim, strip
                      punctuation)
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-indigo-600">2.</span>{" "}
                      Exact match against{" "}
                      <code className="bg-slate-100 px-1 rounded">
                        correct_answer
                      </code>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-indigo-600">3.</span>{" "}
                      Match against{" "}
                      <code className="bg-slate-100 px-1 rounded">
                        alternative_answers
                      </code>{" "}
                      array
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-indigo-600">4.</span>{" "}
                      Supports Unicode (Hebrew, Arabic, accented characters)
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-indigo-600">5.</span>{" "}
                      Future: fuzzy matching via Levenshtein distance (&lt;2
                      chars)
                    </li>
                  </ol>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">
                    Geofencing & Waypoint Unlocking
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li className="flex gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />{" "}
                      Sequential unlocking — next waypoint only revealed after
                      correct answer
                    </li>
                    <li className="flex gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />{" "}
                      GPS checked every 5 seconds via{" "}
                      <code className="bg-slate-100 px-1 rounded">
                        watchPosition
                      </code>
                    </li>
                    <li className="flex gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />{" "}
                      Geofence triggers only once per waypoint per session
                    </li>
                    <li className="flex gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />{" "}
                      GPS accuracy reported to player — warns if accuracy
                      &gt;30m
                    </li>
                    <li className="flex gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />{" "}
                      GPS spoofing detection: cross-reference movement speed
                    </li>
                  </ul>
                </div>
              </div>
            </Section>
          </TabsContent>

          {/* UX/UI */}
          <TabsContent value="ux">
            <Section title="UX/UI Screen Design" icon={Smartphone}>
              <div className="space-y-4">
                {[
                  {
                    screen: "Home / Route Selection",
                    elements: [
                      "Hero banner with app branding",
                      "Route cards: image, title, difficulty badge, duration, distance",
                      '"Start Adventure" CTA button (large, 48px+)',
                      "Accessibility toolbar (contrast, text size, TTS)",
                    ],
                  },
                  {
                    screen: "Play — Navigation View",
                    elements: [
                      "Sticky header: route name + current score",
                      "Progress bar: waypoint dots (✓ done, ◉ current, ○ upcoming)",
                      "Interactive map (OpenStreetMap)",
                      "GPS distance counter (large font, updates live)",
                      "Locked riddle indicator",
                    ],
                  },
                  {
                    screen: "Play — Riddle Unlocked",
                    elements: [
                      'Green "You\'ve arrived" banner with unlock animation',
                      "Riddle card: location description + riddle text",
                      "TTS button (read riddle aloud)",
                      "Bonus timer countdown (amber)",
                      "Large text input + Submit button (48px)",
                      "Optional Hint button",
                    ],
                  },
                  {
                    screen: "Answer Feedback",
                    elements: [
                      'Green success banner: "Correct! +X points"',
                      'Red error banner: "Try again!"',
                      "Animated points counter",
                      "Next waypoint preview on correct",
                    ],
                  },
                  {
                    screen: "Game Complete",
                    elements: [
                      "Confetti animation",
                      "Star rating (1-5)",
                      "Stats grid: score, time, accuracy, hints",
                      "Share button (native share API)",
                      "Play Again / Go Home CTAs",
                    ],
                  },
                ].map((s) => (
                  <div
                    key={s.screen}
                    className="border border-slate-200 rounded-xl p-4"
                  >
                    <h4 className="font-semibold text-slate-900 mb-2">
                      {s.screen}
                    </h4>
                    <ul className="space-y-1">
                      {s.elements.map((el) => (
                        <li
                          key={el}
                          className="flex gap-2 text-sm text-slate-600"
                        >
                          <span className="text-indigo-400 mt-1">•</span>
                          {el}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>
          </TabsContent>

          {/* WCAG */}
          <TabsContent value="wcag">
            <Section title="WCAG 2.1 AA Accessibility" icon={Accessibility}>
              <div className="space-y-6">
                <Table
                  headers={["WCAG Criterion", "Implementation", "Level"]}
                  rows={[
                    [
                      "1.1.1 Non-text content",
                      "All icons have aria-hidden + visible labels",
                      "A",
                    ],
                    [
                      "1.3.1 Info & relationships",
                      "Semantic HTML5 (header, main, nav, article)",
                      "A",
                    ],
                    [
                      "1.4.1 Use of color",
                      "Icons + text labels, never color alone",
                      "A",
                    ],
                    [
                      "1.4.3 Contrast ratio",
                      "Min 4.5:1 for normal text, 3:1 for large",
                      "AA",
                    ],
                    [
                      "1.4.4 Resize text",
                      "Responsive + A+ text size toggle",
                      "AA",
                    ],
                    [
                      "1.4.11 Non-text contrast",
                      "UI components meet 3:1 contrast",
                      "AA",
                    ],
                    [
                      "2.1.1 Keyboard",
                      "Full keyboard navigation, focus rings",
                      "A",
                    ],
                    [
                      "2.4.3 Focus order",
                      "Logical DOM order, no focus traps",
                      "A",
                    ],
                    [
                      "2.4.6 Headings & labels",
                      "Descriptive headings, explicit form labels",
                      "AA",
                    ],
                    [
                      "2.5.3 Label in name",
                      "Button aria-labels match visible text",
                      "A",
                    ],
                    [
                      "3.3.1 Error identification",
                      "Clear error messages in text + aria-live",
                      "A",
                    ],
                    [
                      "4.1.2 Name/role/value",
                      "All interactive elements have ARIA roles",
                      "A",
                    ],
                    [
                      "4.1.3 Status messages",
                      "aria-live regions for game events",
                      "AA",
                    ],
                  ]}
                />
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">
                    Blind User Specific Features
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-600">
                    {[
                      "Web Speech API TTS — reads riddles, location descriptions, and game events",
                      'aria-live="assertive" for geofence arrival alerts',
                      "GPS distance announced every 50m reduction",
                      "All map information duplicated as text (sr-only region)",
                      "Input field auto-focused when riddle unlocks",
                      "Haptic feedback (vibration) on geofence trigger",
                      "Success/failure sounds (Web Audio API)",
                      "High contrast toggle (black bg, yellow/white text)",
                      "Minimum touch target size: 48×48px",
                      "Screen reader tested with VoiceOver (iOS) and TalkBack (Android)",
                    ].map((item) => (
                      <li key={item} className="flex gap-2">
                        <CheckCircle
                          className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0"
                          aria-hidden="true"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Section>
          </TabsContent>

          {/* SECURITY */}
          <TabsContent value="security">
            <Section title="Security & Anti-Cheat System" icon={Shield}>
              <div className="space-y-6">
                <Table
                  headers={["Threat", "Mitigation", "Priority"]}
                  rows={[
                    [
                      "GPS Spoofing",
                      "Speed plausibility check (max 15 km/h walking), multiple readings",
                      "High",
                    ],
                    [
                      "Answer Brute Force",
                      "Rate limiting: 3 attempts / 30 seconds per waypoint",
                      "High",
                    ],
                    [
                      "API Scraping",
                      "Auth required for all game data endpoints",
                      "High",
                    ],
                    [
                      "Coordinate Pre-loading",
                      "Next waypoint coords encrypted, revealed only after correct answer",
                      "Medium",
                    ],
                    [
                      "Session Replay",
                      "Timestamp validation, session tied to user auth token",
                      "Medium",
                    ],
                    [
                      "MITM / Data Intercept",
                      "HTTPS only, all API communication encrypted",
                      "High",
                    ],
                    [
                      "Multiple Accounts",
                      "One active session per route per user at a time",
                      "Low",
                    ],
                    [
                      "Answer Sharing",
                      "Riddles are location-specific, useless without physical presence",
                      "Low",
                    ],
                  ]}
                />
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">
                    GPS Spoofing Detection
                  </h4>
                  <div className="bg-slate-900 text-green-400 rounded-lg p-4 font-mono text-sm overflow-x-auto">
                    <pre>{`// Flag suspicious movement
const maxWalkingSpeed = 15; // km/h

if (previousPosition && timeDelta > 0) {
  const speed = distance / timeDelta * 3.6;
  if (speed > maxWalkingSpeed) {
    flagSuspiciousActivity(sessionId);
    // Don't block, but mark for review
  }
}

// GPS accuracy gate
if (accuracy > 50) { // meters
  showWarning("Low GPS signal — accuracy may be reduced");
}`}</pre>
                  </div>
                </div>
              </div>
            </Section>
          </TabsContent>

          {/* ROADMAP */}
          <TabsContent value="roadmap">
            <Section title="Implementation Roadmap" icon={Clock}>
              <div className="space-y-4">
                <Table
                  headers={["Phase", "Weeks", "Deliverables", "Team"]}
                  rows={[
                    [
                      "Phase 1: Foundation",
                      "1–2",
                      "Database schema, auth, base PWA shell, basic GPS",
                      "1 dev",
                    ],
                    [
                      "Phase 2: Core Game",
                      "3–5",
                      "Geofencing engine, riddle system, answer validation, map",
                      "1–2 dev",
                    ],
                    [
                      "Phase 3: UX Polish",
                      "6–7",
                      "Animations, accessibility (TTS, ARIA), high contrast",
                      "1 dev + designer",
                    ],
                    [
                      "Phase 4: Admin Panel",
                      "8–9",
                      "Route/waypoint CRUD, analytics dashboard, preview mode",
                      "1 dev",
                    ],
                    [
                      "Phase 5: Testing",
                      "10–11",
                      "Field GPS testing, screen reader testing, security audit",
                      "Full team",
                    ],
                    [
                      "Phase 6: Launch",
                      "12",
                      "Production deploy, first route content, soft launch",
                      "Full team",
                    ],
                  ]}
                />
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">
                    Estimation — Time & Cost
                  </h4>
                  <Table
                    headers={["Item", "Hours", "Cost (est. $65/hr)"]}
                    rows={[
                      ["Frontend development", "120h", "$7,800"],
                      ["Backend / DB / API", "60h", "$3,900"],
                      ["UX/UI Design", "40h", "$2,600"],
                      ["Accessibility implementation", "30h", "$1,950"],
                      ["Content (5 routes × 5 waypoints)", "20h", "$1,300"],
                      ["QA & field testing", "30h", "$1,950"],
                      ["Infrastructure (annual)", "—", "$0–600/yr (Base44)"],
                      ["Total", "~300h", "~$19,500"],
                    ]}
                  />
                </div>
              </div>
            </Section>
          </TabsContent>

          {/* SAMPLE ROUTE */}
          <TabsContent value="sample">
            <Section title="Sample Game Route — 5 Waypoints" icon={Map}>
              <div className="mb-4 p-4 bg-indigo-50 rounded-xl">
                <h4 className="font-bold text-indigo-900">
                  Route: "Secrets of the Old City"
                </h4>
                <p className="text-indigo-700 text-sm">
                  Historic city center · Medium · ~75 min · ~2.1 km · 750 pts
                  max
                </p>
              </div>
              <div className="space-y-4">
                {[
                  {
                    n: 1,
                    location: "Old Clock Tower",
                    lat: "32.08034, 34.80968",
                    riddle:
                      "I was born in 1903 to celebrate a great ruler's silver jubilee. I have four faces but keep only one time. For over a century, I have marked every hour for this city. What am I?",
                    answer: "Clock Tower",
                    hint: "Think about the central landmark that celebrates Ottoman Sultan Abdul Hamid II.",
                    points: 100,
                    bonus: 50,
                  },
                  {
                    n: 2,
                    location: "The Old Port",
                    lat: "32.08218, 34.76567",
                    riddle:
                      "I have welcomed ships for 4,000 years. Jonah departed from my shores before meeting the whale. Today I host farmers' markets and artists instead of cargo vessels. What city am I in?",
                    answer: "Jaffa",
                    hint: "One of the oldest ports in the world, also mentioned in the Bible.",
                    points: 100,
                    bonus: 50,
                  },
                  {
                    n: 3,
                    location: "Flea Market Square",
                    lat: "32.05156, 34.75480",
                    riddle:
                      "Every Friday, I transform. What was once a bus terminal is now a palace of vintage treasure, where the old becomes new and the forgotten is found again. What kind of market am I?",
                    answer: "Flea Market",
                    hint: "Think about a market where people sell second-hand goods.",
                    points: 100,
                    bonus: 50,
                  },
                  {
                    n: 4,
                    location: "HaBima Theater",
                    lat: "32.07700, 34.77889",
                    riddle:
                      'I am Israel\'s national temple — not of religion, but of art and drama. I was founded in Moscow and emigrated to this city in 1958. My name means "The Stage" in Hebrew. What am I?',
                    answer: "HaBima",
                    hint: 'Hebrew for "the stage" — Israel\'s national theater.',
                    points: 150,
                    bonus: 75,
                  },
                  {
                    n: 5,
                    location: "Dizengoff Square Fountain",
                    lat: "32.07964, 34.77374",
                    riddle:
                      "I am a landmark that spins, sprays, and plays music. Once I sat at street level, then I was raised on a platform, and now I have returned to earth. What famous circular square am I in the heart of?",
                    answer: "Dizengoff Square",
                    hint: "Named after Tel Aviv's first mayor, this circular plaza has a famous kinetic fountain.",
                    points: 150,
                    bonus: 75,
                  },
                ].map((wp) => (
                  <div
                    key={wp.n}
                    className="border border-slate-200 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                        {wp.n}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h4 className="font-bold text-slate-900">
                            {wp.location}
                          </h4>
                          <Badge variant="outline" className="text-xs">
                            {wp.lat}
                          </Badge>
                          <Badge className="bg-amber-100 text-amber-700 border-0 text-xs">
                            {wp.points}+{wp.bonus} pts
                          </Badge>
                        </div>
                        <div className="bg-indigo-50 rounded-lg p-3 mb-2">
                          <p className="text-sm text-slate-700 italic">
                            "{wp.riddle}"
                          </p>
                        </div>
                        <p className="text-xs text-green-700">
                          <strong>Answer:</strong> {wp.answer}
                        </p>
                        <p className="text-xs text-amber-700 mt-1">
                          <strong>Hint:</strong> {wp.hint}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          </TabsContent>

          {/* SCALABILITY */}
          <TabsContent value="scalability">
            <Section title="Future Scalability" icon={Globe}>
              <div className="space-y-6">
                <Table
                  headers={["Feature", "Description", "Timeline"]}
                  rows={[
                    [
                      "Leaderboards",
                      "Global + per-route rankings, weekly resets",
                      "Phase 7 (1 month)",
                    ],
                    [
                      "Multiplayer Races",
                      "Real-time race mode: same route, first to finish wins",
                      "Phase 8 (2 months)",
                    ],
                    [
                      "Live Events",
                      "Timed city-wide events with thousands of players",
                      "Phase 9 (3 months)",
                    ],
                    [
                      "Team Mode",
                      "Groups of 2–5 split waypoints, share answers",
                      "Phase 9",
                    ],
                    [
                      "Route Builder (User)",
                      "Allow users to create and share their own routes",
                      "Phase 10 (4 months)",
                    ],
                    [
                      "AI Riddle Generation",
                      "LLM generates riddles from Wikipedia/POI data",
                      "Phase 10",
                    ],
                    [
                      "Offline Mode",
                      "Pre-download route data for no-signal areas",
                      "Phase 8",
                    ],
                    [
                      "Multi-language",
                      "i18n support for English, Hebrew, Arabic, etc.",
                      "Phase 7",
                    ],
                    [
                      "Augmented Reality",
                      "AR overlays at waypoints (WebXR)",
                      "Phase 12 (6 months)",
                    ],
                    [
                      "Seasonal Events",
                      "Halloween, holiday-themed special routes",
                      "Ongoing",
                    ],
                  ]}
                />
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">
                    Scalability Architecture Notes
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-600">
                    {[
                      "Database entities are already normalized for multi-route support",
                      "Session architecture supports concurrent users without conflicts",
                      "GPS validation runs client-side — zero server load for geofencing",
                      "Route content is static — can be CDN-cached for global performance",
                      "Modular component architecture makes feature additions isolated",
                      "WCAG compliance maintained as features are added (accessibility-first mindset)",
                      "3-year stability guaranteed by avoiding ephemeral/experimental APIs",
                    ].map((item) => (
                      <li key={item} className="flex gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Section>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
