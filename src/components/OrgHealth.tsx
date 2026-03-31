import { useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Sparkles, X, Leaf, Lightbulb } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart } from "recharts";

// ─────────────────────────────────────────────────────────────────────────────
// ORG HEALTH- 2 STORY EXPLORATIONS
//
// 1. "Editorial"  - Clean editorial layout with drawer details
// 2. "Minimal"   - Editorial severity-grouped tiles with inline expansion
//
// All variants share the same data, sidebar, detail drawer, and AI features.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Theme context ───────────────────────────────────────────────────────────

// Theme is now managed by MeetingSidebar in App.tsx — no local theme context needed

// ─── Mock data ───────────────────────────────────────────────────────────────

const departments = [
 {
  name: "Engineering", headcount: 62, lead: "Sarah Chen",
  engagement: 68, engagementDelta: -4, turnover: 18, turnoverDelta: 3,
  enps: 24, performance: 74, compEquity: 92, managerScore: 72, deib: 71,
  healthScore: 64,
  topSignal: "Attrition risk elevated- 3 converging signals",
  riskLevel: "risk" as const,
  teams: [
   { name: "Frontend", headcount: 18, lead: "Amy L.", health: 58 },
   { name: "Backend", headcount: 16, lead: "Raj P.", health: 72 },
   { name: "Platform", headcount: 14, lead: "Kim S.", health: 60 },
   { name: "QA", headcount: 14, lead: "Leo M.", health: 75 },
  ],
  sparkline: [72, 74, 71, 70, 68, 68],
  trends: {
   engagement: [76, 75, 74, 73, 74, 72, 71, 70, 69, 68, 68, 68],
   turnover:  [10, 10, 11, 12, 12, 13, 14, 15, 16, 17, 18, 18],
   performance:[80, 80, 79, 78, 78, 77, 76, 76, 75, 74, 74, 74],
   managerEff: [78, 78, 77, 76, 75, 74, 73, 73, 72, 72, 72, 72],
  },
  sources: ["Pulse Survey", "Slack", "Jira", "HiBob"],
 },
 {
  name: "Sales", headcount: 38, lead: "Marcus Johnson",
  engagement: 71, engagementDelta: -2, turnover: 14, turnoverDelta: 1,
  enps: 28, performance: 82, compEquity: 88, managerScore: 78, deib: 68,
  healthScore: 70,
  topSignal: "Comp-to-market gap widening- 12% below benchmark",
  riskLevel: "watch" as const,
  teams: [
   { name: "Enterprise", headcount: 14, lead: "Dana K.", health: 72 },
   { name: "SMB", headcount: 14, lead: "Chris R.", health: 68 },
   { name: "SDR", headcount: 10, lead: "Tanya W.", health: 70 },
  ],
  sparkline: [73, 72, 71, 70, 71, 71],
  trends: {
   engagement: [75, 74, 74, 73, 73, 72, 72, 71, 71, 71, 71, 71],
   turnover:  [10, 10, 11, 11, 12, 12, 12, 13, 13, 14, 14, 14],
   performance:[84, 84, 83, 83, 83, 82, 82, 82, 82, 82, 82, 82],
   managerEff: [80, 80, 79, 79, 79, 78, 78, 78, 78, 78, 78, 78],
  },
  sources: ["Pulse Survey", "Slack", "Comp Review"],
 },
 {
  name: "Marketing", headcount: 24, lead: "Priya Patel",
  engagement: 78, engagementDelta: 2, turnover: 8, turnoverDelta: -2,
  enps: 42, performance: 80, compEquity: 96, managerScore: 85, deib: 82,
  healthScore: 82,
  topSignal: "Engagement up after team offsite- worth reinforcing",
  riskLevel: "healthy" as const,
  teams: [
   { name: "Brand", headcount: 12, lead: "Jess T.", health: 84 },
   { name: "Growth", headcount: 12, lead: "Nate B.", health: 80 },
  ],
  sparkline: [74, 75, 76, 77, 78, 78],
  trends: {
   engagement: [72, 73, 73, 74, 74, 75, 75, 76, 77, 77, 78, 78],
   turnover:  [12, 11, 11, 10, 10, 10, 9, 9, 8, 8, 8, 8],
   performance:[78, 78, 79, 79, 79, 80, 80, 80, 80, 80, 80, 80],
   managerEff: [82, 82, 83, 83, 84, 84, 84, 85, 85, 85, 85, 85],
  },
  sources: ["Pulse Survey", "HiBob"],
 },
 {
  name: "Customer Success", headcount: 31, lead: "James Park",
  engagement: 76, engagementDelta: 8, turnover: 10, turnoverDelta: -3,
  enps: 38, performance: 78, compEquity: 94, managerScore: 82, deib: 76,
  healthScore: 79,
  topSignal: "Strong rebound- engagement jumped 8pts post-offsite",
  riskLevel: "healthy" as const,
  teams: [
   { name: "Onboarding", headcount: 10, lead: "Sara N.", health: 78 },
   { name: "Support", headcount: 12, lead: "Mike D.", health: 76 },
   { name: "Renewals", headcount: 9, lead: "Ali K.", health: 82 },
  ],
  sparkline: [68, 68, 70, 72, 74, 76],
  trends: {
   engagement: [65, 65, 66, 67, 68, 68, 70, 72, 74, 75, 76, 76],
   turnover:  [16, 15, 14, 14, 13, 13, 12, 11, 11, 10, 10, 10],
   performance:[74, 74, 75, 75, 76, 76, 77, 77, 78, 78, 78, 78],
   managerEff: [76, 77, 78, 78, 79, 80, 80, 81, 81, 82, 82, 82],
  },
  sources: ["Pulse Survey", "Slack", "HiBob"],
 },
 {
  name: "People Ops", headcount: 12, lead: "Ana Rivera",
  engagement: 82, engagementDelta: 1, turnover: 6, turnoverDelta: 0,
  enps: 48, performance: 84, compEquity: 98, managerScore: 90, deib: 88,
  healthScore: 88,
  topSignal: "Stable- no action needed",
  riskLevel: "healthy" as const,
  teams: [
   { name: "HR", headcount: 7, lead: "Ana R.", health: 90 },
   { name: "Recruiting", headcount: 5, lead: "Ben C.", health: 85 },
  ],
  sparkline: [80, 81, 82, 82, 82, 82],
  trends: {
   engagement: [80, 80, 80, 81, 81, 81, 81, 82, 82, 82, 82, 82],
   turnover:  [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
   performance:[82, 82, 83, 83, 83, 84, 84, 84, 84, 84, 84, 84],
   managerEff: [88, 88, 89, 89, 89, 90, 90, 90, 90, 90, 90, 90],
  },
  sources: ["Pulse Survey", "HiBob"],
 },
 {
  name: "Finance", headcount: 16, lead: "Tom Williams",
  engagement: 73, engagementDelta: -1, turnover: 12, turnoverDelta: 2,
  enps: 30, performance: 76, compEquity: 95, managerScore: 74, deib: 72,
  healthScore: 73,
  topSignal: "1 manager with no 1:1s in 4 weeks",
  riskLevel: "watch" as const,
  teams: [
   { name: "Accounting", headcount: 9, lead: "Ruth H.", health: 74 },
   { name: "FP&A", headcount: 7, lead: "David L.", health: 72 },
  ],
  sparkline: [75, 74, 74, 73, 73, 73],
  trends: {
   engagement: [76, 76, 75, 75, 74, 74, 74, 73, 73, 73, 73, 73],
   turnover:  [8, 8, 9, 9, 10, 10, 10, 11, 11, 12, 12, 12],
   performance:[78, 78, 77, 77, 77, 76, 76, 76, 76, 76, 76, 76],
   managerEff: [78, 77, 77, 76, 76, 75, 75, 74, 74, 74, 74, 74],
  },
  sources: ["Pulse Survey", "Outlook", "Performance Review"],
 },
];

// Narratives per department
type ActionType = "schedule" | "auto" | "info";
type NarrativeData = {
 headline: string; story: string; correlations: string; recommendation: string;
 action: { type: ActionType; label: string; detail?: string };
};

const narratives: Record<string, NarrativeData> = {
 Engineering: {
  headline: "Engineering is heading toward a breaking point.",
  story: "Over the past 12 months, engagement has dropped steadily from 76 to 68 - a slow bleed, not a single event. Turnover risk has nearly doubled in the same period. The tipping point appears to have been September, when the reorg was announced.",
  correlations: "As manager effectiveness dropped (76 to 72), engagement followed on a ~4 week delay, and turnover risk rose in lockstep. The issue isn't workload - it's the management layer.",
  recommendation: "Focus on Engineering's management layer first. Stay interviews for the 3 flagged individuals, and a skip-level with Sarah Chen to understand what's blocking her leads.",
  action: { type: "schedule", label: "Schedule skip-level with Sarah Chen", detail: "Based on Sarah's calendar, these times work for both of you" },
 },
 Sales: {
  headline: "Sales is stable on the surface, but comp pressure is building.",
  story: "Engagement has been gently drifting down (75 to 71) but not alarmingly. The real story is comp equity at 88% - the widest gap in the org. Performance remains strong at 82%, which makes this a retention risk.",
  correlations: "Performance and engagement are moving in opposite directions - people are delivering but not happy. This pattern historically precedes a wave of departures among top performers.",
  recommendation: "Prioritize the comp review for Sales before the cycle opens. The cost of adjusting bands now is much lower than backfilling senior reps later.",
  action: { type: "schedule", label: "Schedule comp review with People Ops", detail: "Ana (People Ops) has availability this week" },
 },
 Marketing: {
  headline: "Marketing is your healthiest team - and a model for others.",
  story: "Steady upward trajectory on all signals. The team offsite in November was a clear inflection point. Priya's manager effectiveness score of 85 is the second highest in the org.",
  correlations: "Manager effectiveness and engagement are tightly coupled here - both rose together. This is what good management looks like in the data.",
  recommendation: "Send recognition to Priya. Share the Marketing pattern with other department leads as a concrete example of what works.",
  action: { type: "auto", label: "Send recognition to Priya", detail: "Recognition for outstanding management effectiveness" },
 },
 "Customer Success": {
  headline: "Customer Success just turned a corner - protect the momentum.",
  story: "This was the org's weakest department 12 months ago (engagement at 65). James Park invested in team connection - weekly standups, an offsite, and consistent 1:1s. Engagement jumped 11 points.",
  correlations: "The turnaround started when manager effectiveness began climbing in August. Engagement followed 6 weeks later. Same pattern as Marketing - management quality drives everything.",
  recommendation: "This recovery is fragile. Keep the cadence that got you here. A follow-up pulse in 4 weeks will tell you if the gains are sticking.",
  action: { type: "schedule", label: "Schedule follow-up pulse in 4 weeks", detail: "Pulse survey for Customer Success, targeting April 13" },
 },
 "People Ops": {
  headline: "People Ops is steady and self-sustaining.",
  story: "Flat-line healthy across the board. Engagement at 82, turnover at 6%, manager score at 90. Ana runs a tight, well-connected team.",
  correlations: "All signals are tightly clustered and stable - this is what a healthy team's chart looks like.",
  recommendation: "No intervention needed. Consider Ana as a mentor for managers in struggling departments.",
  action: { type: "auto", label: "Introduce Ana to Sarah Chen", detail: "Slack message connecting Ana and Sarah for a mentoring conversation" },
 },
 Finance: {
  headline: "Finance has a quiet management gap forming.",
  story: "Numbers look middling (engagement 73, turnover 12%) but the trend is concerning: manager effectiveness has dropped from 78 to 74 over 12 months. Tom has one direct report with no 1:1s in 4 weeks.",
  correlations: "The same pattern emerging in Engineering - manager effectiveness declining, engagement following. Finance is ~3 months behind Engineering on the same curve.",
  recommendation: "Early intervention opportunity. A conversation with Tom about 1:1 cadence now could prevent the trajectory Engineering is already on.",
  action: { type: "schedule", label: "Schedule 1:1 with Tom Williams", detail: "Based on Tom's calendar, these times work for both of you" },
 },
};

type Dept = typeof departments[0];

// Concise signal bullets for expanded tile - converging data points, not prose
const signalBullets: Record<string, string[]> = {
 Engineering: [
  "Mgr effectiveness 72, ↓6pts since reorg (Sep)",
  "Engagement 68 ↓4pts - tracks mgr score on ~4wk delay",
  "Turnover 18% ↑8pts YoY - 3 flight risks flagged",
  "Slack sentiment negative 3 consecutive weeks",
  "Jira velocity ↓15% - team is pulling back",
 ],
 Sales: [
  "Comp equity 88% - widest gap in org, ↓4pts YoY",
  "Engagement 71 ↓4pts while performance holds at 82",
  "High performers delivering but disengaging - classic pre-exit pattern",
  "2 senior reps updating LinkedIn in past month",
 ],
 Marketing: [
  "Engagement 78 ↑6pts - inflection at Nov offsite",
  "Mgr effectiveness 85, 2nd highest in org",
  "Turnover 8% ↓4pts YoY - retention improving",
  "Engagement and mgr score rising in lockstep",
 ],
 "Customer Success": [
  "Engagement 76 ↑11pts from 12mo low of 65",
  "Turnaround tracks to James Park's cadence changes (Aug)",
  "Mgr effectiveness ↑8pts - weekly standups + consistent 1:1s",
  "Recovery still fragile - gains < 6 months old",
 ],
 "People Ops": [
  "All signals flat-line healthy - engagement 82, turnover 6%",
  "Mgr score 90 - highest in org (Ana)",
  "No intervention needed",
 ],
 Finance: [
  "Mgr effectiveness 74, ↓4pts - same early pattern as Engineering",
  "1 direct report with no 1:1 in 4 weeks",
  "Engagement 73 stable but will follow mgr score in ~4wks",
  "Finance is ~3mo behind Engineering on the same curve",
 ],
};


// ─── Helpers ─────────────────────────────────────────────────────────────────

const riskColor = (level: "risk" | "watch" | "healthy") =>
 level === "risk" ? "bg-risk" : level === "watch" ? "bg-watch" : "bg-healthy";


// ─── Shared components ───────────────────────────────────────────────────────

const MONTHS_12 = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

// Label maps: short for legend, full for tooltips
const SIGNAL_SHORT: Record<string, string> = { engagement: "Engage", turnover: "Turnover", performance: "Perf", mgrEff: "Mgr Eff" };

// ─── Engineering Org Chart (Pingboard-style, zoomed into Eng department) ─────
// Renders an inline SVG org chart focused on the Engineering department.
// Each card shows an avatar circle (initials), name, and role.
// Cards with risk/watch indicators get a colored left border.
// Connecting lines link the hierarchy: Sarah Chen → team leads → individual reports.
// Colors use CSS variables so the chart adapts to both:
//  - Light mode (navy AI tile background)
//  - Dark mode (lilac AI tile background)

const EngineeringOrgChart = () => {
 // ─── Org data ───
 // Mirrors the Engineering department from the prototype:
 // Sarah Chen (VP) → 4 team leads → select individual reports.
 // "risk" = flight risk flagged, "watch" = early warning pattern.
 // Avatar URLs use the same Pravatar service as the central AVATARS map
 // in App.tsx. Sarah Chen uses her known ID (16); others use the
 // deterministic ?u= fallback so every render returns the same face.
 const people = {
  sarah: { name: "Sarah Chen", role: "VP Eng.",        initials: "SC", risk: null,             avatar: "https://i.pravatar.cc/80?img=16" },
  amy:   { name: "Amy L.",     role: "Frontend Lead",  initials: "AL", risk: "risk" as const,  avatar: "https://i.pravatar.cc/80?u=AL" },
  raj:   { name: "Raj P.",     role: "Backend Lead",   initials: "RP", risk: null,             avatar: "https://i.pravatar.cc/80?u=RP" },
  kim:   { name: "Kim S.",     role: "Platform Lead",  initials: "KS", risk: "watch" as const, avatar: "https://i.pravatar.cc/80?u=KS" },
  leo:   { name: "Leo M.",     role: "QA Lead",        initials: "LM", risk: null,             avatar: "https://i.pravatar.cc/80?u=LM" },
  dev1:  { name: "Priya T.",   role: "Sr. Frontend",   initials: "PT", risk: "risk" as const,  avatar: "https://i.pravatar.cc/80?u=PT" },
  dev2:  { name: "Jake W.",    role: "Frontend",       initials: "JW", risk: "risk" as const,  avatar: "https://i.pravatar.cc/80?u=JW" },
  dev3:  { name: "Maya R.",    role: "Sr. Backend",    initials: "MR", risk: null,             avatar: "https://i.pravatar.cc/80?u=MR" },
  dev4:  { name: "Sam K.",     role: "Platform",       initials: "SK", risk: "watch" as const, avatar: "https://i.pravatar.cc/80?u=SK" },
 };

 // Card dimensions — sized so cards never overlap at any viewBox width.
 // viewBox is 880 wide; row 1 has 4 cards at ~220px spacing.
 // Each card is 140×44 with a 13px-radius avatar circle.
 const cardW = 140, cardH = 44, avatarR = 13;

 // Layout positions — (x, y) = center of each card.
 const positions: Record<string, { x: number; y: number }> = {
  sarah: { x: 440, y: 30 },
  amy:   { x: 120, y: 110 },
  raj:   { x: 340, y: 110 },
  kim:   { x: 560, y: 110 },
  leo:   { x: 770, y: 110 },
  dev1:  { x: 50,  y: 190 },
  dev2:  { x: 200, y: 190 },
  dev3:  { x: 340, y: 190 },
  dev4:  { x: 560, y: 190 },
 };

 // Parent → child connections
 const connections = [
  ["sarah", "amy"], ["sarah", "raj"], ["sarah", "kim"], ["sarah", "leo"],
  ["amy", "dev1"], ["amy", "dev2"],
  ["raj", "dev3"],
  ["kim", "dev4"],
 ];

 // Risk indicator colors — uses the AI tile's CSS variable palette.
 // --ai-tile-risk = red/coral, --ai-tile-watch = amber/gold (visually distinct).
 const riskBorderColor = (risk: string | null) => {
  if (risk === "risk") return "hsl(var(--ai-tile-risk))";
  if (risk === "watch") return "hsl(var(--ai-tile-watch))";
  return "transparent";
 };

 // Unique clip-path ID prefix to avoid collisions if multiple SVGs exist
 const clipId = "org-avatar";

 // viewBox: starts at x=-30 so Priya T.'s card (left edge at x=-20) isn't clipped.
 // Total width = 940 (30 left padding + 880 content + 30 right padding).
 return (
  <svg
   viewBox="-30 0 940 248"
   width="100%"
   height="100%"
   className="block"
   role="img"
   aria-label="Engineering department org chart showing Sarah Chen as VP with four team leads and their direct reports. Three people are flagged as flight risks."
  >
   {/* ─── Clip path definitions for circular avatar photos ─── */}
   <defs>
    {Object.entries(people).map(([key]) => {
     const pos = positions[key];
     const cx = pos.x - cardW / 2 + 22;
     return (
      <clipPath key={key} id={`${clipId}-${key}`}>
       <circle cx={cx} cy={pos.y} r={avatarR} />
      </clipPath>
     );
    })}
   </defs>

   {/* ─── Connecting lines ─── */}
   {connections.map(([parentKey, childKey]) => {
    const p = positions[parentKey];
    const c = positions[childKey];
    const midY = (p.y + cardH / 2 + c.y - cardH / 2) / 2;
    return (
     <path
      key={`${parentKey}-${childKey}`}
      d={`M ${p.x} ${p.y + cardH / 2} V ${midY} H ${c.x} V ${c.y - cardH / 2}`}
      fill="none"
      stroke="hsl(var(--ai-tile-foreground) / 0.15)"
      strokeWidth="1.5"
     />
    );
   })}

   {/* ─── Person cards ─── */}
   {Object.entries(people).map(([key, person]) => {
    const pos = positions[key];
    const x = pos.x - cardW / 2;
    const y = pos.y - cardH / 2;
    const hasRisk = person.risk !== null;
    const avatarCx = x + 22;

    return (
     <g key={key}>
      {/* Card background */}
      <rect
       x={x} y={y}
       width={cardW} height={cardH}
       rx={8}
       fill="hsl(var(--ai-tile-foreground) / 0.07)"
       stroke={hasRisk ? riskBorderColor(person.risk) : "hsl(var(--ai-tile-foreground) / 0.1)"}
       strokeWidth={hasRisk ? 2 : 1}
      />

      {/* Risk left-edge accent bar */}
      {hasRisk && (
       <rect
        x={x} y={y + 4}
        width={3.5} height={cardH - 8}
        rx={2}
        fill={riskBorderColor(person.risk)}
       />
      )}

      {/* Avatar — circular photo with initials fallback underneath */}
      {/* Fallback circle (visible if image fails to load) */}
      <circle cx={avatarCx} cy={pos.y} r={avatarR} fill="hsl(var(--ai-tile-foreground) / 0.12)" />
      <text
       x={avatarCx} y={pos.y + 1}
       textAnchor="middle" dominantBaseline="central"
       fontSize="10" fontWeight="600"
       fontFamily="Inter, system-ui, sans-serif"
       fill="hsl(var(--ai-tile-foreground) / 0.7)"
      >
       {person.initials}
      </text>
      {/* Photo — clipped to circle, sits on top of the initials fallback */}
      <image
       href={person.avatar}
       x={avatarCx - avatarR} y={pos.y - avatarR}
       width={avatarR * 2} height={avatarR * 2}
       clipPath={`url(#${clipId}-${key})`}
       preserveAspectRatio="xMidYMid slice"
      />

      {/* Name — WCAG AA: 0.95 opacity on tile foreground ≥ 7:1 contrast */}
      <text
       x={x + 42} y={pos.y - 5}
       fontSize="11" fontWeight="600"
       fontFamily="Inter, system-ui, sans-serif"
       fill="hsl(var(--ai-tile-foreground) / 0.95)"
      >
       {person.name}
      </text>

      {/* Role — WCAG AA: bumped to 0.7 opacity (≥4.5:1) and 10px size */}
      <text
       x={x + 42} y={pos.y + 9}
       fontSize="10"
       fontFamily="Inter, system-ui, sans-serif"
       fill="hsl(var(--ai-tile-foreground) / 0.7)"
      >
       {person.role}
      </text>

      {/* Risk badge — dot in top-right corner of card */}
      {person.risk === "risk" && (
       <circle cx={x + cardW - 12} cy={pos.y - 4} r={4} fill="hsl(var(--ai-tile-risk))" />
      )}
      {person.risk === "watch" && (
       <circle cx={x + cardW - 12} cy={pos.y - 4} r={4} fill="hsl(var(--ai-tile-watch))" />
      )}
     </g>
    );
   })}

   {/* ─── Legend — 24px below the bottom row of cards ─── */}
   {/* WCAG AA: bumped to 0.7 opacity and 10px for legibility */}
   <circle cx={16} cy={236} r={4} fill="hsl(var(--ai-tile-risk))" />
   <text x={25} y={236} fontSize="10" fontFamily="Inter, system-ui, sans-serif" fill="hsl(var(--ai-tile-foreground) / 0.7)" dominantBaseline="central">
    Flight risk
   </text>
   <circle cx={100} cy={236} r={4} fill="hsl(var(--ai-tile-watch))" />
   <text x={109} y={236} fontSize="10" fontFamily="Inter, system-ui, sans-serif" fill="hsl(var(--ai-tile-foreground) / 0.7)" dominantBaseline="central">
    Watch
   </text>
  </svg>
 );
};
const SIGNAL_FULL: Record<string, string> = { engagement: "Engagement", turnover: "Turnover", performance: "Performance", mgrEff: "Manager Effectiveness" };
const SIGNAL_UNIT: Record<string, string> = { engagement: "", turnover: "%", performance: "", mgrEff: "" };

// Custom tooltip for the multi-signal chart
const ChartTooltip = ({ active, payload, label, darkBg }: { active?: boolean; payload?: Array<{ color: string; name: string; value: number; dataKey: string }>; label?: string; darkBg?: boolean }) => {
 if (!active || !payload || !payload.length) return null;
 const bg = darkBg ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.95)";
 const border = darkBg ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.08)";
 const textColor = darkBg ? "rgba(255,255,255,0.9)" : "#1a1a1a";
 const mutedColor = darkBg ? "rgba(255,255,255,0.5)" : "#888";
 return (
  <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 10, padding: "8px 12px", backdropFilter: "blur(12px)", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
   <p style={{ fontSize: 9, fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace", color: mutedColor, marginBottom: 6, letterSpacing: "0.1em", textTransform: "uppercase" as const }}>{label}</p>
   {payload.map((entry, i) => (
    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: i < payload.length - 1 ? 3 : 0 }}>
     <div style={{ width: 8, height: 2, borderRadius: 1, background: entry.color, flexShrink: 0 }} />
     <span style={{ fontSize: 11, color: mutedColor, minWidth: 80 }}>{SIGNAL_FULL[entry.dataKey] || entry.name}</span>
     <span style={{ fontSize: 11, fontWeight: 600, color: textColor, fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>
      {entry.value}{SIGNAL_UNIT[entry.dataKey] || ""}
     </span>
    </div>
   ))}
  </div>
 );
};

// Share icon for chart toolbar buttons
const ShareIconSvg = ({ size = 13, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) => (
 <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" />
 </svg>
);

// ─── Share modal single-metric chart with hover ─────────────────────────────
// Shows a larger interactive chart inside the share modal, with crosshair hover
// to reveal individual monthly values.
const ShareModalChart = ({ trendData, lineColor, monoFont, metricUnit }: { trendData: number[]; lineColor: string; monoFont: React.CSSProperties; metricUnit: string }) => {
 const [hoverIdx, setHoverIdx] = useState<number | null>(null);
 const chartW = 480, chartH = 150, padL = 36, padR = 12, padT = 12, padB = 24;
 const cW = chartW - padL - padR, cH = chartH - padT - padB;
 const min = Math.min(...trendData), max = Math.max(...trendData);
 const range = max - min || 1;

 const pts = trendData.map((v, i) => ({
  x: padL + (i / (trendData.length - 1)) * cW,
  y: padT + (1 - (v - min) / range) * cH,
  val: v,
  month: MONTHS_12[i],
 }));

 const polyline = pts.map(p => `${p.x},${p.y}`).join(" ");

 return (
  <svg
   width="100%" viewBox={`0 0 ${chartW} ${chartH}`} className="block" style={{ cursor: "crosshair" }}
   onMouseMove={(e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width * chartW;
    const closest = pts.reduce((best, p, i) => Math.abs(p.x - mx) < Math.abs(pts[best].x - mx) ? i : best, 0);
    setHoverIdx(closest);
   }}
   onMouseLeave={() => setHoverIdx(null)}
  >
   {/* Grid lines */}
   {[0, 0.5, 1].map((f, i) => {
    const yPos = padT + (1 - f) * cH;
    const val = Math.round(min + f * range);
    return (
     <g key={i}>
      <line x1={padL} y1={yPos} x2={chartW - padR} y2={yPos} className="stroke-border" strokeWidth={1} />
      <text x={padL - 6} y={yPos + 3} textAnchor="end" className="fill-muted-foreground" fontSize={9} style={monoFont}>{val}</text>
     </g>
    );
   })}
   {/* Month labels */}
   {MONTHS_12.map((m, i) => (
    <text key={i} x={padL + (i / 11) * cW} y={chartH - 4} textAnchor="middle" className="fill-muted-foreground" fontSize={9} style={monoFont}>{m}</text>
   ))}
   {/* Line */}
   <polyline points={polyline} fill="none" stroke={lineColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
   {/* Last point dot (always visible) */}
   <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="4" fill={lineColor} opacity={hoverIdx !== null ? 0.3 : 0.9} />
   {/* Hover crosshair + dot + value label */}
   {hoverIdx !== null && (
    <>
     <line x1={pts[hoverIdx].x} y1={padT} x2={pts[hoverIdx].x} y2={chartH - padB} className="stroke-muted-foreground" strokeWidth={1} opacity={0.2} />
     <circle cx={pts[hoverIdx].x} cy={pts[hoverIdx].y} r="4.5" fill={lineColor} opacity="1" />
     {/* Value tooltip */}
     <rect x={pts[hoverIdx].x - 24} y={pts[hoverIdx].y - 22} width={48} height={18} rx={4} className="fill-card" stroke={lineColor} strokeWidth={0.5} opacity="0.95" />
     <text x={pts[hoverIdx].x} y={pts[hoverIdx].y - 10} textAnchor="middle" className="fill-card-foreground" fontSize={10} fontWeight={600} style={monoFont}>
      {pts[hoverIdx].val}{metricUnit}
     </text>
     {/* Month label at bottom */}
     <rect x={pts[hoverIdx].x - 16} y={chartH - padB + 2} width={32} height={14} rx={3} className="fill-secondary" />
     <text x={pts[hoverIdx].x} y={chartH - padB + 12} textAnchor="middle" className="fill-card-foreground" fontSize={8} fontWeight={500} style={monoFont}>
      {pts[hoverIdx].month}
     </text>
    </>
   )}
  </svg>
 );
};

const MultiSignalChart = ({ dept, darkBg = false, onShare }: { dept: Dept; darkBg?: boolean; onShare?: () => void }) => {
 // Chart colors: when on the AI tile (darkBg), read from CSS variables so they
 // adapt to both light-mode navy tile and dark-mode lilac tile automatically.
 const signalDefs = darkBg ? [
  { key: "engagement", color: "hsl(var(--ai-tile-line-engage))" },
  { key: "turnover", color: "hsl(var(--ai-tile-line-turnover))" },
  { key: "performance", color: "hsl(var(--ai-tile-line-perf))" },
  { key: "mgrEff", color: "hsl(var(--ai-tile-line-mgr))" },
 ] : [
  { key: "engagement", color: "hsl(var(--foreground) / 0.8)" },
  { key: "turnover", color: "#e74c3c" },
  { key: "performance", color: "#5ba3cc" },
  { key: "mgrEff", color: "#9b8ad8" },
 ];

 // Use theme-aware colors so charts work in both light and dark mode
 const legendColor = darkBg ? "hsl(var(--ai-tile-legend) / 0.55)" : "hsl(var(--muted-foreground) / 0.6)";
 const gridColor = darkBg ? "hsl(var(--ai-tile-foreground) / 0.08)" : "hsl(var(--foreground) / 0.06)";
 const axisColor = darkBg ? "hsl(var(--ai-tile-foreground) / 0.35)" : "hsl(var(--muted-foreground) / 0.7)";
 const cursorColor = darkBg ? "hsl(var(--ai-tile-foreground) / 0.15)" : "hsl(var(--foreground) / 0.06)";

 // Build recharts data array
 const data = MONTHS_12.map((month, i) => ({
  month,
  engagement: dept.trends.engagement[i],
  turnover: dept.trends.turnover[i],
  performance: dept.trends.performance[i],
  mgrEff: dept.trends.managerEff[i],
 }));

 // Share button uses theme-aware CSS variables so it works in both light and dark mode
 const shareBtnStyle = darkBg
  ? { background: "hsl(var(--ai-tile-foreground) / 0.15)", border: "1px solid hsl(var(--ai-tile-foreground) / 0.25)", color: "hsl(var(--ai-tile-foreground) / 0.85)" }
  : { background: "hsl(var(--foreground) / 0.06)", border: "1px solid hsl(var(--foreground) / 0.12)", color: "hsl(var(--foreground) / 0.6)" };
 const shareBtnHoverStyle = darkBg
  ? { background: "hsl(var(--ai-tile-foreground) / 0.25)", color: "hsl(var(--ai-tile-foreground) / 1)" }
  : { background: "hsl(var(--foreground) / 0.12)", color: "hsl(var(--foreground) / 0.85)" };

 return (
  <div>
   {/* Chart area - tooltips only, no share overlay */}
   <ResponsiveContainer width="100%" height={180}>
    <LineChart data={data} margin={{ top: 8, right: 4, bottom: 20, left: -20 }}>
     <CartesianGrid stroke={gridColor} strokeDasharray="none" vertical={false} />
     <XAxis
      dataKey="month"
      tick={onShare ? (props: Record<string, unknown>) => {
       const { x, y, payload } = props as { x: number; y: number; payload: { index: number; value: string } };
       // Only show every 3rd label (Apr, Jul, Oct, Jan) to prevent overlap
       if (payload.index % 3 !== 0) return <g />;
       return (
        <text x={x} y={(y as number) + 12} textAnchor="middle" fontSize={9} letterSpacing="normal" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill={axisColor} style={{ letterSpacing: "normal", textTransform: "none" as const, fontKerning: "normal" }}>
         {payload.value}
        </text>
       );
      } : false}
      axisLine={false}
      tickLine={false}
      height={onShare ? undefined : 1}
     />
     <YAxis hide />
     <Tooltip
      content={<ChartTooltip darkBg={darkBg} />}
      cursor={{ stroke: cursorColor, strokeWidth: 1 }}
     />
     {signalDefs.map(sig => (
      <Line
       key={sig.key}
       type="monotone"
       dataKey={sig.key}
       name={SIGNAL_SHORT[sig.key]}
       stroke={sig.color}
       strokeWidth={2}
       dot={false}
       activeDot={{ r: 3, strokeWidth: 0, fill: sig.color }}
       opacity={0.85}
      />
     ))}
    </LineChart>
   </ResponsiveContainer>
   {/* Legend + share toolbar row */}
   <div className="flex items-center justify-between mt-2">
    <div className="flex gap-3 flex-wrap">
     {signalDefs.map(s => (
      <div key={s.key} className="flex items-center gap-1.5">
       <div className="w-3 h-0.5 rounded-full" style={{ background: s.color }} />
       <span className={cn("text-[10px]", legendColor ? "" : "text-muted-foreground/60")} style={legendColor ? { color: legendColor } : undefined}>{SIGNAL_SHORT[s.key]}</span>
      </div>
     ))}
    </div>
    {onShare && (
     <button
      onClick={(e) => { e.stopPropagation(); onShare(); }}
      className="flex items-center gap-1.5 min-h-[36px] min-w-[36px] px-3 py-2 rounded-lg text-[11px] font-medium transition-all duration-150 hover:shadow-sm shrink-0"
      style={shareBtnStyle}
      onMouseEnter={(e) => { Object.assign(e.currentTarget.style, shareBtnHoverStyle); }}
      onMouseLeave={(e) => { Object.assign(e.currentTarget.style, shareBtnStyle); }}
     >
      <ShareIconSvg size={12} />
      <span>Share</span>
     </button>
    )}
   </div>
  </div>
 );
};

/** SeverityDot — pass `onTile` when rendered on the AI tile so risk dots
 *  use the high-contrast --ai-tile-risk color instead of the default --risk. */
const SeverityDot = ({ level, size = "w-2 h-2", onTile = false }: { level: "risk" | "watch" | "healthy"; size?: string; onTile?: boolean }) => {
 const color = level === "risk" && onTile ? "bg-ai-tile-risk" : riskColor(level);
 return <div className={cn("rounded-full shrink-0", color, size)} />;
};

const SourceChip = ({ label }: { label: string }) => (
 <span className="text-[10px] font-medium text-muted-foreground bg-secondary px-2.5 py-1 rounded-full">{label}</span>
);

// Dead sidebar and AskWorkleapBar removed — WLNextLayout in App.tsx handles all layout concerns

// ─────────────────────────────────────────────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════════════
// Shared PageHeader — matches the one in App.tsx exactly so Nadia's page
// looks identical to Connie's and Doug's (same Log button, same sizing)
// ═════════════════════════════════════════════════════════════════════════════
const mono = "'SF Mono', 'Fira Code', Menlo, Consolas, monospace";

// Exported so App.tsx can reuse the same header style for org-health child pages
/**
 * Universal app header — used across ALL pages for consistency.
 *
 * Layout:
 *   Logo | Parent page name  ........................  [Log] button
 *   ← Parent (breadcrumb, only on child pages)
 *   H1 child/page title                          date overline
 *
 * Props:
 *  - title:      Parent page name shown next to the logo (e.g. "Org Health", "Performance")
 *  - subtitle:   Optional child/sub-page name rendered as the large H1.
 *                 When omitted, falls back to a welcome message.
 *  - onToggleLog: Opens the AI log drawer.
 *  - onBack:     When provided, shows a small breadcrumb link above the H1
 *                 that navigates back to the parent page.
 */
export const OrgHealthHeader = ({ title, subtitle, onBack }: { title: string; subtitle?: string; onToggleLog?: () => void; onBack?: () => void }) => (
 <div className="mb-8 pt-4 md:pt-14">
  {/* Breadcrumb row — always reserves space so the H1 stays in a fixed position */}
  <div className="mb-3 min-h-[28px] flex items-center -ml-0.5">
   {onBack && (
    <button
     onClick={onBack}
     className="flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors"
     aria-label={`Back to ${title}`}
    >
     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
     <span>{title}</span>
    </button>
   )}
  </div>

  {/* Title row: H1 left, date right */}
  <div className="flex items-end justify-between">
   <h1 className="text-[42px] leading-none tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>{subtitle || title}</h1>
   <span className="text-[12px] font-medium tracking-[0.2em] uppercase text-muted-foreground shrink-0 ml-6" style={{ fontFamily: mono }}>MAR 30, 2026</span>
  </div>
 </div>
);

// Internal alias so existing usage in this file doesn't break
const PageHeaderLocal = OrgHealthHeader;

// ═════════════════════════════════════════════════════════════════════════════
// Nadia home page content — tiles, charts, and interactive details
// ═════════════════════════════════════════════════════════════════════════════

const NadiaHomeContent = ({ onToggleActivity, onNavigate, openBriefing, onBriefingOpened }: { onSelectDept?: (name: string) => void; onToggleActivity: () => void; onNavigate?: (target: string) => void; selectedDept?: string | null; drawerOpen?: boolean; openBriefing?: boolean; onBriefingOpened?: () => void; }) => {
 const [expandedDept, setExpandedDept] = useState<string | null>("Engineering"); // Hero expanded by default
 const [expandVisible, setExpandVisible] = useState(true); // Start visible since hero is auto-expanded
 const [scheduleModal, setScheduleModal] = useState<{ deptName: string; action: NarrativeData["action"] } | null>(null);
 const [actionToast, setActionToast] = useState<string | null>(null);
 const [completedActions, setCompletedActions] = useState<Record<string, { type: ActionType; summary: string; slot?: string }>>({});
 const [agendaModal, setAgendaModal] = useState<{ deptName: string; lead: string } | null>(null);
 const [shareModal, setShareModal] = useState<{ metric: string; deptName?: string } | null>(null);
 // Leadership briefing share modal — the generative output Nadia takes to her exec meeting
 const [briefingModal, setBriefingModal] = useState(false);
 // Auto-open briefing modal when triggered from email modal "Download Briefing" CTA.
 // Note: we intentionally do NOT call onBriefingOpened here — doing so would trigger an
 // App re-render that causes Layout (defined inside App) to re-instantiate, which
 // unmounts this component and resets briefingModal back to false before it renders.
 // The flag is reset externally via handleNavigate when the user navigates away.
 useEffect(() => {
  if (openBriefing) setBriefingModal(true);
 }, [openBriefing]);
 const [signalsOpen, setSignalsOpen] = useState(false); // Progressive disclosure for converging signals
 // Track dismissed/snoozed tiles — these collapse into a "completed" row
 const [dismissedTiles, setDismissedTiles] = useState<Record<string, "snoozed" | "dismissed">>({});

 // Ordered list of all tiles (hero + things to keep in mind) for auto-expand on dismiss
 const allTileIds = ["Engineering", "finance-mgmt", "comp-review", "new-hires", "offsite", "compliance", "review-cycle"];

 const handleAction = (deptName: string, action: NarrativeData["action"]) => {
  if (action.type === "schedule") {
   setScheduleModal({ deptName, action });
  } else {
   // Auto-action: show toast confirmation and mark complete
   setActionToast(action.label);
   setCompletedActions(prev => ({ ...prev, [deptName]: { type: "auto", summary: action.label } }));
   setTimeout(() => setActionToast(null), 3500);
  }
 };

 // Dismiss/snooze a tile: collapse it and auto-expand the next non-dismissed tile
 const handleDismiss = (tileId: string, mode: "snoozed" | "dismissed") => {
  // Build the updated dismissed map (including the one we're about to dismiss)
  const updatedDismissed = { ...dismissedTiles, [tileId]: mode };
  setDismissedTiles(updatedDismissed);

  // First collapse the current tile with animation, then expand the next
  setExpandVisible(false);
  setTimeout(() => {
   // Find the next non-dismissed tile to auto-expand
   const currentIdx = allTileIds.indexOf(tileId);
   const nextTile = allTileIds.slice(currentIdx + 1).find(id => !updatedDismissed[id]);
   if (nextTile) {
    setExpandedDept(nextTile);
    requestAnimationFrame(() => requestAnimationFrame(() => setExpandVisible(true)));
   } else {
    setExpandedDept(null);
   }
  }, 350); // match the collapse animation duration
 };

 // Undo a snooze/dismiss — restores the tile to active state
 const handleRestore = (tileId: string) => {
  setDismissedTiles(prev => {
   const next = { ...prev };
   delete next[tileId];
   return next;
  });
 };

 const openDept = (name: string) => {
  // Open and expand the tile (keep dismissed state so we can show "Unsnooze"/"Restore")
  setExpandedDept(name);
  requestAnimationFrame(() => requestAnimationFrame(() => setExpandVisible(true)));
 };
 const closeDept = useCallback(() => {
  setExpandVisible(false);
  setTimeout(() => setExpandedDept(null), 400); // matches CSS transition duration
 }, []);

 const expandedDeptData = expandedDept ? departments.find(d => d.name === expandedDept) : null;
 const expandedNarrative = expandedDept ? narratives[expandedDept] : null;
 const monoLabel = "text-[10px] font-medium tracking-[0.2em] uppercase";
 const monoFont: React.CSSProperties = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };

 return (
  <>
  <div style={{ paddingBottom: 64 }} className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto relative">

   {/* Header now comes from the shared PageHeader in App.tsx via onToggleLog prop */}
   {onToggleActivity && (
    <PageHeaderLocal title="Org Health" subtitle="Hi Nadia, here's what needs attention:" onToggleLog={onToggleActivity} />
   )}

   {/* ─── THE TL;DR — Dark hero tile with animated collapse/expand ─── */}
   {(() => {
    // Hero is "active" (shows full tile) when not dismissed, OR when dismissed but user clicked to reopen
    const heroIsDismissed = !!dismissedTiles["Engineering"];
    const heroIsExpanded = expandedDept === "Engineering";
    const showFullHero = !heroIsDismissed || heroIsExpanded;
    const showDismissedRow = heroIsDismissed && !heroIsExpanded;

    return (
     <>
      {/* Dismissed row — visible when snoozed/dismissed and not reopened */}
      <div
       className="overflow-hidden transition-all ease-in-out"
       style={{
        maxHeight: showDismissedRow ? 60 : 0,
        opacity: showDismissedRow ? 1 : 0,
        marginBottom: showDismissedRow ? 16 : 0,
        transition: "max-height 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease 0.15s, margin-bottom 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
       }}
      >
       <div
        className="flex items-center gap-3 px-5 min-h-[44px] rounded-xl border border-border/20 cursor-pointer hover:border-border/40 transition-all duration-300 ease-in-out"
        onClick={() => openDept("Engineering")}
        role="button"
        tabIndex={showDismissedRow ? 0 : -1}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDept("Engineering"); } }}
       >
        <div className="w-6 h-6 rounded-full bg-healthy/15 flex items-center justify-center shrink-0">
         <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--healthy))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <span className="text-[14px] text-muted-foreground line-through">Engineering turnover signals are converging</span>
        <span className="text-[11px] text-muted-foreground/60 ml-auto" style={monoFont}>{dismissedTiles["Engineering"] === "snoozed" ? "Snoozed" : "Dismissed"}</span>
       </div>
      </div>

      {/* Full hero tile — collapses smoothly when dismissed */}
      <div
       className="overflow-hidden transition-all ease-in-out"
       style={{
        maxHeight: showFullHero ? 800 : 0,
        opacity: showFullHero ? 1 : 0,
        marginBottom: showFullHero ? 32 : 0,
        transition: "max-height 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.35s ease, margin-bottom 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
       }}
      >
       <div
        data-expanded-tile
        className="w-full text-left bg-ai-tile rounded-2xl"
       >
        <div className="p-8">
      {/* Headline */}
      <p className="text-[22px] font-semibold leading-snug text-ai-tile-foreground mb-5" style={{ fontFamily: "var(--font-editorial-wide)" }}>
       Engineering turnover signals are converging, and the Q1 comp review opens Monday.
      </p>
      <div className="flex items-start gap-2 mb-6">
       <SeverityDot level="risk" size="w-2.5 h-2.5 mt-[5px] shrink-0" onTile />
       <p className="text-[14px] font-medium leading-relaxed text-ai-tile-foreground/90">
        3 flight risks flagged in Engineering. Manager effectiveness is dropping, and engagement is following.
       </p>
      </div>

      {/* ─── Org Chart — full width with share button in corner ─── */}
      <div className="relative w-full rounded-xl overflow-hidden mb-6 bg-ai-tile-foreground/[0.04]">
       {/* Share briefing button — top-right corner of org chart */}
       <button
        onClick={(e) => { e.stopPropagation(); setBriefingModal(true); }}
        className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 text-[12px] font-medium min-h-[36px] px-3 py-2 rounded-lg bg-ai-tile-foreground/10 text-ai-tile-foreground/70 hover:bg-ai-tile-foreground/15 hover:text-ai-tile-foreground/90 transition-all duration-200"
        aria-label="Share insight"
       >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
        Share insight
       </button>

       {/* Org chart — fixed size on its own scrollable canvas */}
       <div className="px-4 pt-5 pb-4 min-w-0 overflow-auto">
        <div style={{ width: 940, minWidth: 940 }}>
         <EngineeringOrgChart />
        </div>
       </div>
      </div>

      {/* ─── Footer row: converging signals (left) + actions (right) ─── */}
      <div className="flex items-center justify-between gap-4">
       {/* Left: Converging signals toggle + source chip */}
       <button
        onClick={(e) => { e.stopPropagation(); setSignalsOpen(!signalsOpen); }}
        className="inline-flex items-center gap-2 min-h-[44px] rounded-lg px-1 py-1 text-ai-tile-foreground/70 hover:text-ai-tile-foreground/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-tile-foreground/50"
        aria-expanded={signalsOpen}
        aria-label="Toggle converging signals detail"
       >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
         className={`shrink-0 transition-transform duration-200 ${signalsOpen ? "rotate-90" : ""}`}
        ><polyline points="9 18 15 12 9 6"/></svg>
        <span className="text-[13px] text-ai-tile-foreground/70">Converging signals</span>
        {/* Source chip — spaced logos inside a pill */}
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-ai-tile-foreground/[0.08] min-h-[24px]" aria-hidden="true">
         <span className="flex items-center gap-1.5">
          {/* Jira */}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="shrink-0"><path d="M12.005 2L2 12.005l4.497 4.497L12.005 11l5.508 5.502L22 12.005 12.005 2z" fill="#4C9AFF"/></svg>
          {/* Slack — official 4-dot logo, clean at small sizes */}
          <svg width="12" height="12" viewBox="0 0 54 54" fill="none" className="shrink-0"><path d="M19.7 40.3a4.85 4.85 0 01-4.85 4.85 4.85 4.85 0 110-9.7h4.85v4.85zm2.45 0a4.85 4.85 0 019.7 0v12.15a4.85 4.85 0 11-9.7 0V40.3z" fill="#E01E5A"/><path d="M27 19.7a4.85 4.85 0 01-4.85-4.85 4.85 4.85 0 119.7 0v4.85H27zm0 2.45a4.85 4.85 0 010 9.7H14.85a4.85 4.85 0 110-9.7H27z" fill="#36C5F0"/><path d="M34.3 27a4.85 4.85 0 014.85-4.85 4.85 4.85 0 110 9.7H34.3V27zm-2.45 0a4.85 4.85 0 01-9.7 0V14.85a4.85 4.85 0 119.7 0V27z" fill="#2EB67D"/><path d="M27 34.3a4.85 4.85 0 014.85 4.85 4.85 4.85 0 11-9.7 0V34.3H27zm0-2.45a4.85 4.85 0 010-9.7h12.15a4.85 4.85 0 110 9.7H27z" fill="#ECB22E"/></svg>
          {/* Survey pulse — brightened to #818CF8 for ≥3:1 on navy */}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#818CF8" strokeWidth="2.5" strokeLinecap="round" className="shrink-0"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          {/* Calendar — brightened to #818CF8 for ≥3:1 on navy */}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#818CF8" strokeWidth="2" strokeLinecap="round" className="shrink-0"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
         </span>
         <span className="text-[10px] font-medium text-ai-tile-foreground/70">+2</span>
        </span>
       </button>

       {/* Right: Action buttons */}
       <div className="flex items-center gap-2 shrink-0">
        <button
         onClick={(e) => { e.stopPropagation(); handleAction("Engineering", narratives["Engineering"].action); }}
         className="inline-flex items-center gap-2 text-[13px] font-semibold min-h-[44px] px-5 py-2.5 rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-tile-foreground/50 focus-visible:ring-offset-2 focus-visible:ring-offset-ai-tile"
         style={{ background: "hsl(var(--ai-tile-foreground))", color: "hsl(var(--ai-tile))" }}
        >
         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
         Schedule skip-level with Sarah
        </button>
        {dismissedTiles["Engineering"] ? (
         <button
          onClick={(e) => { e.stopPropagation(); handleRestore("Engineering"); }}
          className="flex items-center justify-center w-11 h-11 rounded-lg text-ai-tile-foreground/60 hover:text-ai-tile-foreground/90 hover:bg-ai-tile-foreground/[0.08] transition-all duration-200 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-tile-foreground/50"
          aria-label={dismissedTiles["Engineering"] === "snoozed" ? "Unsnooze" : "Restore"}
          title={dismissedTiles["Engineering"] === "snoozed" ? "Unsnooze" : "Restore"}
         >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>
         </button>
        ) : (
         <>
          <button
           onClick={(e) => { e.stopPropagation(); handleDismiss("Engineering", "snoozed"); }}
           className="flex items-center justify-center w-11 h-11 rounded-lg text-ai-tile-foreground/60 hover:text-ai-tile-foreground/90 hover:bg-ai-tile-foreground/[0.08] transition-all duration-200 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-tile-foreground/50"
           aria-label="Snooze this insight"
           title="Snooze"
          >
           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </button>
          <button
           onClick={(e) => { e.stopPropagation(); handleDismiss("Engineering", "dismissed"); }}
           className="flex items-center justify-center w-11 h-11 rounded-lg text-ai-tile-foreground/60 hover:text-ai-tile-foreground/90 hover:bg-ai-tile-foreground/[0.08] transition-all duration-200 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-tile-foreground/50"
           aria-label="Dismiss this insight"
           title="Dismiss"
          >
           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
         </>
        )}
       </div>
      </div>

      {/* Expanded signals detail — animates open/closed */}
      <div
       className="overflow-hidden transition-all duration-300 ease-in-out"
       style={{
        maxHeight: signalsOpen ? 400 : 0,
        opacity: signalsOpen ? 1 : 0,
        marginTop: signalsOpen ? 8 : 0,
       }}
      >
       <div className="rounded-xl bg-ai-tile-foreground/[0.04] p-5">
        <div className="space-y-2">
         {(signalBullets["Engineering"] || []).map((bullet: string, i: number) => (
          <div key={i} className="flex items-start gap-2.5">
           <div className="w-1.5 h-1.5 rounded-full bg-ai-tile-foreground/30 mt-[7px] shrink-0" aria-hidden="true" />
           <p className="text-[13px] leading-relaxed text-ai-tile-foreground/85">{bullet}</p>
          </div>
         ))}
        </div>
        {/* Recommendation text — context for why the CTA matters */}
        <p className="text-[13px] leading-relaxed text-ai-tile-foreground/70 mt-4 pt-3 border-t border-ai-tile-foreground/[0.08]">
         {narratives["Engineering"].recommendation}
        </p>
       </div>
      </div>
     </div>
    </div>
   </div>
  </>
  );
   })()}

   {/* Spotlight Ask bar removed — the global FloatingCommandBar (⌘K) now serves this purpose */}

   {/* ─── THINGS TO KEEP IN MIND — ordered by urgency ─── */}
   {(() => {
    // Ordered by urgency: watch items first, then info items
    const thisWeekItems = [
     {
      id: "finance-mgmt",
      severity: "watch" as const,
      headline: "Finance has a quiet management gap forming. Same early pattern as Engineering.",
      deptName: "Finance",
     },
     {
      id: "comp-review",
      severity: "info" as const,
      headline: "Q1 comp review cycle opens Monday. 4 departments, 203 employees.",
     },
     {
      id: "new-hires",
      severity: "info" as const,
      headline: "2 new hires starting next week - onboarding checklists are 70% ready.",
     },
    ];

    const expandedItem = expandedDept; // reuse expandedDept state for item IDs too

    // Snooze/Dismiss buttons — right-aligned, lighter weight to stay secondary
    const tileCTAs = (tileId: string) => {
     const prevState = dismissedTiles[tileId];
     return (
      <div className="flex items-center gap-1.5 ml-auto">
       {prevState ? (
        <button onClick={(e) => { e.stopPropagation(); handleRestore(tileId); }} className="text-[12px] font-medium min-h-[36px] px-3 py-2 rounded-lg text-muted-foreground/60 hover:text-foreground/80 hover:bg-foreground/[0.06] transition-all duration-200">
         {prevState === "snoozed" ? "Unsnooze" : "Restore"}
        </button>
       ) : (
        <>
         <button onClick={(e) => { e.stopPropagation(); handleDismiss(tileId, "snoozed"); }} className="text-[12px] font-medium min-h-[36px] px-3 py-2 rounded-lg text-muted-foreground/60 hover:text-foreground/80 hover:bg-foreground/[0.06] transition-all duration-200">
          Snooze
         </button>
         <button onClick={(e) => { e.stopPropagation(); handleDismiss(tileId, "dismissed"); }} className="text-[12px] font-medium min-h-[36px] px-3 py-2 rounded-lg text-muted-foreground/60 hover:text-foreground/80 hover:bg-foreground/[0.06] transition-all duration-200">
          Dismiss
         </button>
        </>
       )}
      </div>
     );
    };

    return (
     <div className="mb-8">
      <span className={cn(monoLabel, "text-muted-foreground/70 mb-4 block")} style={monoFont}>THINGS TO KEEP IN MIND</span>
      <div className="space-y-2">
       {thisWeekItems.map(item => {
        // Always use item.id as the canonical tile ID (must match allTileIds)
        const tileId = item.id;
        const isThisExpanded = expandedItem === tileId;
        const deptData = item.deptName ? departments.find(d => d.name === item.deptName) : null;
        const narrative = item.deptName ? narratives[item.deptName] : null;

        // Dismissed/snoozed and NOT currently expanded — show collapsed row, no bg
        if (dismissedTiles[tileId] && !isThisExpanded) {
         return (
          <div
           key={item.id}
           className="flex items-center gap-3 px-5 min-h-[44px] rounded-xl border border-border/20 cursor-pointer hover:border-border/40 transition-all duration-300 ease-in-out"
           style={{ animation: "slideDown 0.35s cubic-bezier(0.4, 0, 0.2, 1)" }}
           onClick={() => openDept(tileId)}
           role="button"
           tabIndex={0}
           onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDept(tileId); } }}
          >
           <div className="w-6 h-6 rounded-full bg-healthy/15 flex items-center justify-center shrink-0">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--healthy))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
           </div>
           <span className="text-[14px] text-muted-foreground line-through">{item.headline}</span>
           <span className="text-[11px] text-muted-foreground/60 ml-auto" style={monoFont}>{dismissedTiles[tileId] === "snoozed" ? "Snoozed" : "Dismissed"}</span>
          </div>
         );
        }

        const headerRow = (
         <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
           <SeverityDot level={item.severity === "info" ? "healthy" : item.severity} size="w-2.5 h-2.5" />
           <span className="text-[14px] leading-relaxed text-card-foreground">{item.headline}</span>
          </div>
          <svg
           width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
           className="text-muted-foreground/70 transition-transform duration-300 shrink-0"
           style={{ transform: isThisExpanded ? "rotate(90deg)" : "rotate(0deg)" }}
          >
           <polyline points="9 18 15 12 9 6" />
          </svg>
         </div>
        );

        return (
         <div
          key={item.id}
          onClick={() => isThisExpanded ? closeDept() : openDept(tileId)}
          className={cn(
           "w-full bg-card rounded-2xl px-6 py-4 text-left transition-all duration-300 cursor-pointer",
           isThisExpanded ? "shadow-md" : "hover:shadow-sm"
          )}
         >
          {headerRow}

          {/* Expanded detail — animated maxHeight transition for smooth open/close */}
          <div
           className="overflow-hidden"
           style={{
            maxHeight: isThisExpanded && expandVisible ? 900 : 0,
            opacity: isThisExpanded && expandVisible ? 1 : 0,
            transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease 0.1s",
           }}
          >
           <div className="mt-4 space-y-4">
            {/* Finance department detail — side-by-side chart + signals */}
            {deptData && narrative ? (
             <>
              <div className="grid grid-cols-2 gap-6 items-start">
               {/* Left: Chart */}
               <div className="bg-secondary/30 rounded-xl p-3">
                <MultiSignalChart dept={deptData} />
               </div>
               {/* Right: Converging signals, vertically centered */}
               <div className="flex flex-col justify-center h-full space-y-2">
                <p className={cn(monoLabel, "text-muted-foreground/70 mb-1")} style={monoFont}>Converging signals</p>
                {(signalBullets[deptData.name] || []).map((bullet: string, i: number) => (
                 <div key={i} className="flex items-baseline gap-2">
                  <span className="text-muted-foreground/30 text-[10px] shrink-0">—</span>
                  <p className="text-[13px] leading-snug text-foreground/80">{bullet}</p>
                 </div>
                ))}
               </div>
              </div>
              {/* Suggested action */}
              <div className="p-5 rounded-xl bg-secondary/30">
               <p className={cn(monoLabel, "text-muted-foreground/70 mb-2")} style={monoFont}>Suggested action</p>
               <p className="text-[14px] leading-relaxed text-foreground/90">{narrative.recommendation}</p>
              </div>
              {/* CTAs at bottom of tile */}
              <div className="flex items-center gap-2 flex-wrap">
               <button
                onClick={(e) => { e.stopPropagation(); handleAction(deptData.name, narrative.action); }}
                className="inline-flex items-center gap-2 text-[13px] font-semibold min-h-[44px] px-5 py-2.5 rounded-lg bg-foreground text-background hover:opacity-90 transition-all duration-200"
               >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                {narrative.action.label}
               </button>
               {tileCTAs(tileId)}
              </div>
             </>
            ) : item.id === "comp-review" ? (
             <>
              <div className="p-5 rounded-xl bg-secondary/30">
               <p className={cn(monoLabel, "text-muted-foreground/70 mb-1.5")} style={monoFont}>Opens in 3 days</p>
               <p className="text-[14px] leading-relaxed text-foreground mb-2">
                The Q1 compensation review covers all 203 employees across 4 departments. Sales and Engineering have the widest comp-to-market gaps and should be prioritized.
               </p>
               <p className="text-[13px] text-muted-foreground">
                Last cycle took 3.2 weeks to close. Budget approved: $420K adjustment pool.
               </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
               {[
                { name: "Sales", gap: "12% below", urgency: "High" },
                { name: "Engineering", gap: "8% below", urgency: "High" },
                { name: "Finance", gap: "4% below", urgency: "Medium" },
                { name: "Marketing", gap: "On target", urgency: "Low" },
               ].map(d => (
                <div key={d.name} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 min-h-[44px]">
                 <div>
                  <p className="text-[13px] font-medium text-card-foreground">{d.name}</p>
                  <p className="text-[12px] text-muted-foreground">{d.gap}</p>
                 </div>
                 <span className={cn("text-[11px] font-medium px-2.5 py-1 rounded-full", d.urgency === "High" ? "bg-risk/10 text-risk" : d.urgency === "Medium" ? "bg-watch/10 text-watch" : "bg-healthy/10 text-healthy")} style={monoFont}>
                  {d.urgency}
                 </span>
                </div>
               ))}
              </div>
              {/* CTAs at bottom of tile */}
              <div className="flex items-center gap-2 flex-wrap">
               <button className="inline-flex items-center gap-2 text-[13px] font-semibold min-h-[44px] px-5 py-2.5 rounded-lg bg-foreground text-background hover:opacity-90 transition-all duration-200"
                onClick={(e) => e.stopPropagation()}
               >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                Open comp review
               </button>
               {tileCTAs(tileId)}
              </div>
             </>
            ) : item.id === "new-hires" ? (
             <>
              <div className="p-5 rounded-xl bg-secondary/30">
               <p className={cn(monoLabel, "text-muted-foreground/70 mb-1.5")} style={monoFont}>Starting March 20</p>
               <p className="text-[14px] leading-relaxed text-foreground mb-2">
                Jamie Torres (Engineering, Frontend) and Preet Kaur (Sales, Enterprise). Both have buddy assignments but missing IT setup confirmation.
               </p>
               <div className="mt-3 space-y-2">
                {[
                 { task: "Welcome email drafted", done: true },
                 { task: "Buddy assigned", done: true },
                 { task: "IT equipment confirmed", done: false },
                 { task: "First-week schedule shared", done: false },
                 { task: "30-day check-in scheduled", done: false },
                ].map((t, i) => (
                 <div key={i} className="flex items-center gap-2 min-h-[32px]">
                  <div className={cn("w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0", t.done ? "border-healthy bg-healthy/10" : "border-muted-foreground/30")}>
                   {t.done && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--healthy))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                  </div>
                  <span className={cn("text-[13px]", t.done ? "text-muted-foreground line-through" : "text-card-foreground")}>{t.task}</span>
                 </div>
                ))}
               </div>
               <div className="mt-4">
                <div className="flex items-center justify-between mb-1.5">
                 <span className="text-[11px] text-muted-foreground/70" style={monoFont}>Onboarding readiness</span>
                 <span className="text-[11px] font-medium text-card-foreground" style={monoFont}>2 of 5</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                 <div className="h-full bg-watch rounded-full transition-all duration-500" style={{ width: "40%" }} />
                </div>
               </div>
              </div>
              {/* CTAs at bottom of tile */}
              <div className="flex items-center gap-2 flex-wrap">
               <button className="inline-flex items-center gap-2 text-[13px] font-semibold min-h-[44px] px-5 py-2.5 rounded-lg bg-foreground text-background hover:opacity-90 transition-all duration-200"
                onClick={(e) => e.stopPropagation()}
               >
                Complete onboarding setup
               </button>
               {tileCTAs(tileId)}
              </div>
             </>
            ) : null}
           </div>
          </div>
         </div>
        );
       })}
      </div>
     </div>
    );
   })()}

   {/* ─── ON THE HORIZON (hidden — styling too similar to action tiles, causing cognitive dissonance) ─── */}
   {false && (() => {
    const horizonItems = [
     {
      id: "offsite",
      headline: "Spring team offsite needs planning.",
      daysLeft: 42,
      category: "event",
     },
     {
      id: "compliance",
      headline: "Annual compliance training due April 15.",
      daysLeft: 34,
      category: "deadline",
      completion: 38,
     },
     {
      id: "review-cycle",
      headline: "Q2 performance review cycle starts in 6 weeks.",
      daysLeft: 42,
      category: "cycle",
     },
    ];

    const expandedItem = expandedDept;

    return (
     <div className="mb-8">
      <span className={cn(monoLabel, "text-muted-foreground/70 mb-4 block")} style={monoFont}>ON THE HORIZON</span>
      <div className="space-y-2">
       {horizonItems.map(item => {
        const isThisExpanded = expandedItem === item.id;
        const isDismissed = dismissedTiles[item.id];

        // Days-left badge color
        const daysColor = item.daysLeft <= 14 ? "text-risk bg-risk/10" : item.daysLeft <= 30 ? "text-watch bg-watch/10" : "text-muted-foreground bg-secondary";

        // If dismissed/snoozed and NOT expanded — show collapsed row, no bg
        if (isDismissed && !isThisExpanded) {
         return (
          <div
           key={item.id}
           className="flex items-center gap-3 px-5 min-h-[44px] rounded-xl border border-border/20 cursor-pointer hover:border-border/40 transition-all duration-300 ease-in-out"
           style={{ animation: "slideDown 0.35s cubic-bezier(0.4, 0, 0.2, 1)" }}
           onClick={() => openDept(item.id)}
           role="button"
           tabIndex={0}
           onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDept(item.id); } }}
          >
           <div className="w-6 h-6 rounded-full bg-healthy/15 flex items-center justify-center shrink-0">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-healthy"><polyline points="20 6 9 17 4 12"/></svg>
           </div>
           <span className="text-[14px] text-muted-foreground line-through">{item.headline}</span>
           <span className="text-[11px] text-muted-foreground/60 ml-auto" style={monoFont}>{isDismissed === "snoozed" ? "Snoozed" : "Dismissed"}</span>
          </div>
         );
        }

        // Snooze/Dismiss for horizon tiles — right-aligned, lighter weight
        const horizonCTAs = (tileId: string) => {
         const prevState = dismissedTiles[tileId];
         return (
          <div className="flex items-center gap-1.5 ml-auto">
           {prevState ? (
            <button onClick={(e) => { e.stopPropagation(); handleRestore(tileId); }} className="text-[12px] font-medium min-h-[36px] px-3 py-2 rounded-lg text-muted-foreground/60 hover:text-foreground/80 hover:bg-foreground/[0.06] transition-all duration-200">
             {prevState === "snoozed" ? "Unsnooze" : "Restore"}
            </button>
           ) : (
            <>
             <button onClick={(e) => { e.stopPropagation(); handleDismiss(tileId, "snoozed"); }} className="text-[12px] font-medium min-h-[36px] px-3 py-2 rounded-lg text-muted-foreground/60 hover:text-foreground/80 hover:bg-foreground/[0.06] transition-all duration-200">
              Snooze
             </button>
             <button onClick={(e) => { e.stopPropagation(); handleDismiss(tileId, "dismissed"); }} className="text-[12px] font-medium min-h-[36px] px-3 py-2 rounded-lg text-muted-foreground/60 hover:text-foreground/80 hover:bg-foreground/[0.06] transition-all duration-200">
              Dismiss
             </button>
            </>
           )}
          </div>
         );
        };

        const headerRow = (
         <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
           <span className={cn("text-[14px] leading-relaxed transition-colors", isThisExpanded ? "text-card-foreground" : "text-muted-foreground group-hover:text-card-foreground")}>{item.headline}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
           {item.daysLeft && (
            <span className={cn("text-[10px] font-medium px-2.5 py-1 rounded-full tabular-nums", daysColor)} style={monoFont}>
             {item.daysLeft}d
            </span>
           )}
           <svg
            width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            className="text-muted-foreground/60 transition-transform duration-300 shrink-0"
            style={{ transform: isThisExpanded ? "rotate(90deg)" : "rotate(0deg)" }}
           >
            <polyline points="9 18 15 12 9 6" />
           </svg>
          </div>
         </div>
        );

        return (
         <div
          key={item.id}
          onClick={() => isThisExpanded ? closeDept() : openDept(item.id)}
          className={cn(
           "w-full text-left rounded-2xl px-6 py-4 transition-all duration-300 cursor-pointer",
           isThisExpanded ? "bg-card shadow-md" : "bg-transparent group hover:bg-card hover:shadow-sm"
          )}
         >
          {headerRow}
          {/* In-place expanded content — pushes siblings down */}
          <div
           className="overflow-hidden"
           style={{
            maxHeight: isThisExpanded && expandVisible ? 900 : 0,
            opacity: isThisExpanded && expandVisible ? 1 : 0,
            transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease 0.1s",
           }}
          >
           <div className="space-y-4" style={{ paddingTop: 20 }}>
            {item.id === "offsite" && (
             <>
              <div className="p-5 rounded-xl border-l-[3px] bg-secondary/30 border-muted-foreground/20">
               <p className={cn(monoLabel, "text-muted-foreground/70 mb-1.5")} style={monoFont}>Planning window</p>
               <p className="text-[13px] leading-relaxed text-foreground mb-2">
                Last offsite (Nov) drove a measurable engagement lift in Marketing (+6pts). Venue booking typically needs 4 weeks lead time. Budget request hasn't been submitted yet.
               </p>
               <p className="text-[12px] text-muted-foreground mb-3">
                Suggested focus areas based on current data: cross-team collaboration (Engineering x Sales alignment), manager development workshop, and recognition ceremony.
               </p>
              </div>
              <div className="grid grid-cols-3 gap-3">
               {[
                { label: "Venue", status: "Not started" },
                { label: "Budget", status: "Not submitted" },
                { label: "Agenda", status: "Draft ready" },
               ].map(t => (
                <div key={t.label} className="p-3 rounded-lg bg-secondary/30 text-center">
                 <p className="text-[10px] text-muted-foreground/70 mb-1" style={monoFont}>{t.label}</p>
                 <p className="text-[12px] font-medium text-card-foreground">{t.status}</p>
                </div>
               ))}
              </div>
              {/* CTAs at bottom of tile */}
              <div className="pt-3 border-t border-border/30">
               <p className={cn(monoLabel, "text-muted-foreground/70 mb-2")} style={monoFont}>Suggested action</p>
               <div className="flex items-center gap-2 flex-wrap">
                <button onClick={(e) => e.stopPropagation()} className="text-[13px] font-semibold min-h-[44px] px-5 py-2.5 rounded-lg bg-foreground text-background hover:opacity-90 transition-all duration-200">
                 Start offsite planning
                </button>
                {horizonCTAs(item.id)}
               </div>
              </div>
             </>
            )}
            {item.id === "compliance" && (
             <>
              <div className="p-5 rounded-xl border-l-[3px] bg-secondary/30 border-watch">
               <p className={cn(monoLabel, "text-muted-foreground/70 mb-1.5")} style={monoFont}>34 days remaining</p>
               <p className="text-[14px] leading-relaxed text-foreground mb-2">
                78 of 203 employees have completed the annual training. Engineering and Sales are the furthest behind. A reminder goes out automatically at the 2-week mark.
               </p>
               {/* Completion progress */}
               <div className="mt-3">
                <div className="flex items-center justify-between mb-1.5">
                 <span className="text-[10px] text-muted-foreground/70" style={monoFont}>Org-wide completion</span>
                 <span className="text-[10px] font-medium text-card-foreground" style={monoFont}>78 / 203 (38%)</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                 <div className="h-full bg-watch rounded-full transition-all duration-500" style={{ width: "38%" }} />
                </div>
               </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-1">
               {[
                { name: "People Ops", pct: 80 },
                { name: "Marketing", pct: 62 },
                { name: "Customer Success", pct: 45 },
                { name: "Finance", pct: 40 },
                { name: "Sales", pct: 28 },
                { name: "Engineering", pct: 18 },
               ].map(d => (
                <div key={d.name} className="flex items-center gap-3 p-2.5 rounded-lg bg-secondary/20">
                 <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-card-foreground">{d.name}</p>
                  <div className="h-1 bg-secondary rounded-full overflow-hidden mt-1">
                   <div className={cn("h-full rounded-full", d.pct >= 60 ? "bg-healthy" : d.pct >= 35 ? "bg-watch" : "bg-risk")} style={{ width: `${d.pct}%` }} />
                  </div>
                 </div>
                 <span className="text-[10px] font-medium tabular-nums text-muted-foreground" style={monoFont}>{d.pct}%</span>
                </div>
               ))}
              </div>
              {/* CTAs at bottom of tile */}
              <div className="pt-3 border-t border-border/30">
               <p className={cn(monoLabel, "text-muted-foreground/70 mb-2")} style={monoFont}>Suggested action</p>
               <div className="flex items-center gap-2 flex-wrap">
                <button onClick={(e) => e.stopPropagation()} className="text-[13px] font-semibold min-h-[44px] px-5 py-2.5 rounded-lg bg-foreground text-background hover:opacity-90 transition-all duration-200">
                 Send training reminder
                </button>
                {horizonCTAs(item.id)}
               </div>
              </div>
             </>
            )}
            {item.id === "review-cycle" && (
             <>
              <div className="p-5 rounded-xl border-l-[3px] bg-secondary/30 border-muted-foreground/20">
               <p className={cn(monoLabel, "text-muted-foreground/70 mb-1.5")} style={monoFont}>Prep tasks</p>
               <p className="text-[13px] leading-relaxed text-foreground mb-2">
                Q2 reviews cover all 203 employees. Last cycle, 23% of reviews were submitted late. Two things that helped: manager training 2 weeks before launch, and pre-populated self-assessments.
               </p>
               <p className="text-[12px] text-muted-foreground mb-3">
                Workleap can auto-generate review templates based on each employee's goals and recent feedback. This saved ~4 hours per manager last cycle.
               </p>
              </div>
              <div className="space-y-2 mt-1">
               {[
                { task: "Confirm review template", due: "2 weeks before launch", done: false },
                { task: "Schedule manager training session", due: "3 weeks before launch", done: false },
                { task: "Enable self-assessment pre-population", due: "1 week before launch", done: false },
               ].map((t, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-secondary/20">
                 <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-muted-foreground/20 shrink-0" />
                  <span className="text-[12px] text-card-foreground">{t.task}</span>
                 </div>
                 <span className="text-[10px] text-muted-foreground/70" style={monoFont}>{t.due}</span>
                </div>
               ))}
              </div>
              {/* CTAs at bottom of tile */}
              <div className="pt-3 border-t border-border/30">
               <p className={cn(monoLabel, "text-muted-foreground/70 mb-2")} style={monoFont}>Suggested action</p>
               <div className="flex items-center gap-2 flex-wrap">
                <button onClick={(e) => e.stopPropagation()} className="text-[13px] font-semibold min-h-[44px] px-5 py-2.5 rounded-lg bg-foreground text-background hover:opacity-90 transition-all duration-200">
                 Set up review cycle
                </button>
                {horizonCTAs(item.id)}
               </div>
              </div>
             </>
            )}
           </div>
          </div>
         </div>
        );
       })}
      </div>
     </div>
    );
   })()}

   {/* ─── SIGNAL WIDGETS ─── */}
   {/* Apple-style widget grid: 3 columns. Large = 3 cols, Small = 1 col (square) */}
   <div className="mt-24 mb-4">
    <span className={cn(monoLabel, "text-muted-foreground/70 mb-5 block")} style={monoFont}>SIGNALS</span>
    <div className="grid grid-cols-3 gap-4">

     {/* ═══════════════════════════════════════════════════════════════════════
         LARGE WIDGET: Engagement (spans all 3 columns)
         Split layout: donut score (left) + 12-month trend (right).
         Score displayed as X.X/10 scale. Donut gives instant "how are we
         doing" read; trend line shows trajectory. Department breakdown below.

         WCAG AA: All text ≥ 12px. Full text-muted-foreground contrast.
     ═══════════════════════════════════════════════════════════════════════ */}
     <div
      onClick={() => onNavigate?.("org-health/engagement")}
      className="col-span-3 bg-card rounded-[20px] p-6 pb-5 cursor-pointer transition-all duration-200 hover:shadow-lg group border border-border/40"
      role="button"
      tabIndex={0}
      aria-label="Engagement score: 7.2 out of 10, down 0.4 points. Click to view details."
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onNavigate?.("org-health/engagement"); } }}
     >
      {/* Top row: label + chevron */}
      <div className="flex items-center justify-between mb-5">
       <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(99,102,241,0.1)" }}>
         <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
        </div>
        <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground" style={monoFont}>Engagement</span>
       </div>
       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50 group-hover:text-foreground/70 transition-colors"><polyline points="9 18 15 12 9 6" /></svg>
      </div>

      {/* Main content: donut (left) + trend chart (right) */}
      <div className="flex gap-6 items-center">

       {/* Left: donut score — 7.2/10 */}
       <div className="flex flex-col items-center flex-shrink-0">
        <div className="relative">
         <svg width="140" height="140" viewBox="0 0 140 140" role="img" aria-label="Engagement score 7.2 out of 10">
          {/* Track */}
          <circle cx="70" cy="70" r="58" fill="none" stroke="hsl(var(--muted) / 0.4)" strokeWidth="10" />
          {/* Score arc — 7.2/10 = 72%. Circumference = 2π×58 ≈ 364.4 */}
          <circle
           cx="70" cy="70" r="58" fill="none"
           stroke="#6366F1" strokeWidth="10"
           strokeLinecap="round"
           strokeDasharray="364.4"
           strokeDashoffset={364.4 * (1 - 0.72)}
           transform="rotate(-90 70 70)"
           style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
          {/* Score inside — large number, divider line, small denominator */}
          <text x="70" y="58" textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize="36" fontWeight="600" letterSpacing="-1.5" fontFamily="Lora, Georgia, 'Times New Roman', serif">7.2</text>
          <line x1="56" y1="74" x2="84" y2="74" stroke="hsl(var(--muted-foreground))" strokeWidth="1" opacity="0.3" />
          <text x="70" y="90" textAnchor="middle" dominantBaseline="central" fill="hsl(var(--muted-foreground))" fontSize="14" fontWeight="500">10</text>
         </svg>
        </div>
        {/* Qualifier below donut */}
        <span className="text-[14px] font-medium text-muted-foreground mt-1">Good</span>
       </div>

       {/* Right: 12-month trend chart with variable benchmark line */}
       <div className="flex-1 min-w-0">
        {/* Delta + benchmark — top right of trend area */}
        <div className="flex items-center justify-end gap-3 mb-2">
         <span className="text-[13px] font-semibold" style={{ color: "#DC2626" }}>↓ 0.4 pts</span>
         <span className="text-[12px] text-muted-foreground">·</span>
         <span className="text-[12px] text-muted-foreground" style={monoFont}>Benchmark 7.5</span>
        </div>
        <div className="h-[150px]">
         <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={[
           { month: "Apr", score: 7.9, benchmark: 7.6 }, { month: "May", score: 7.8, benchmark: 7.6 }, { month: "Jun", score: 7.7, benchmark: 7.5 },
           { month: "Jul", score: 7.7, benchmark: 7.5 }, { month: "Aug", score: 7.6, benchmark: 7.5 }, { month: "Sep", score: 7.5, benchmark: 7.5 },
           { month: "Oct", score: 7.4, benchmark: 7.4 }, { month: "Nov", score: 7.4, benchmark: 7.4 }, { month: "Dec", score: 7.3, benchmark: 7.5 },
           { month: "Jan", score: 7.3, benchmark: 7.5 }, { month: "Feb", score: 7.2, benchmark: 7.5 }, { month: "Mar", score: 7.2, benchmark: 7.5 },
          ]} margin={{ top: 8, right: 8, bottom: 0, left: 20 }}>
           <defs>
            <linearGradient id="engWidgetGrad" x1="0" y1="0" x2="0" y2="1">
             <stop offset="0%" stopColor="#6366F1" stopOpacity={0.15} />
             <stop offset="100%" stopColor="#6366F1" stopOpacity={0.01} />
            </linearGradient>
           </defs>
           <CartesianGrid vertical={false} stroke="hsl(var(--foreground) / 0.04)" strokeDasharray="3 3" />
           {/* Benchmark trend line — varies month to month, matches detail page default */}
           <Line type="monotone" dataKey="benchmark" stroke="hsl(var(--muted-foreground) / 0.35)" strokeWidth={1.5} strokeDasharray="6 4" dot={false} legendType="none" isAnimationActive={false} />
           <Area type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={2.5} fill="url(#engWidgetGrad)" dot={false} />
           <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            axisLine={false}
            tickLine={false}
            interval={2}
            style={monoFont}
           />
           <YAxis hide domain={[6.8, 8.2]} />
           {/* Custom tooltip — score + benchmark with readable contrast */}
           <Tooltip
            cursor={false}
            content={({ active, payload, label }) => {
             if (!active || !payload?.length) return null;
             const scoreEntry = payload.find(p => p.dataKey === "score");
             const benchEntry = payload.find(p => p.dataKey === "benchmark");
             return (
              <div style={{
               background: "hsl(var(--card))",
               border: "1px solid hsl(var(--border))",
               borderRadius: "12px",
               padding: "8px 12px",
               fontSize: "12px",
               boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
               minWidth: "120px",
              }}>
               <div style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", marginBottom: "5px", ...monoFont }}>{label}</div>
               {scoreEntry && (
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: benchEntry ? "3px" : 0 }}>
                 <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#6366F1", flexShrink: 0 }} />
                 <span style={{ color: "hsl(var(--foreground))", fontWeight: 600, ...monoFont }}>{Number(scoreEntry.value).toFixed(1)}</span>
                 <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "11px" }}>Score</span>
                </div>
               )}
               {benchEntry && (
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                 <span style={{ width: 7, height: 2, borderRadius: "1px", background: "hsl(var(--foreground) / 0.45)", flexShrink: 0 }} />
                 <span style={{ color: "hsl(var(--foreground))", fontWeight: 500, ...monoFont }}>{Number(benchEntry.value).toFixed(1)}</span>
                 <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "11px" }}>Benchmark</span>
                </div>
               )}
              </div>
             );
            }}
           />
          </AreaChart>
         </ResponsiveContainer>
        </div>
       </div>
      </div>

      {/* Department breakdown — mini horizontal bars */}
      <div className="mt-5">
       <div className="grid grid-cols-6 gap-3">
        {[
         { name: "Eng", score: 6.8, color: "#DC2626" },
         { name: "Sales", score: 7.1, color: "#D97706" },
         { name: "Finance", score: 7.3, color: "#D97706" },
         { name: "CS", score: 7.6, color: "#059669" },
         { name: "Mktg", score: 7.8, color: "#059669" },
         { name: "People", score: 8.2, color: "#059669" },
        ].map((d) => (
         <div key={d.name} className="flex flex-col items-center gap-1">
          <div className="w-full h-2 rounded-full bg-muted/60 overflow-hidden">
           <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${d.score * 10}%`, background: d.color }}
            role="progressbar"
            aria-valuenow={d.score}
            aria-valuemin={0}
            aria-valuemax={10}
            aria-label={`${d.name} engagement: ${d.score} out of 10`}
           />
          </div>
          <span className="text-[12px] font-medium text-foreground leading-none mt-1">{d.score.toFixed(1)}</span>
          <span className="text-[12px] text-muted-foreground" style={monoFont}>{d.name}</span>
         </div>
        ))}
       </div>
      </div>

      {/* Insight sentence — mirrors the engagement detail page pattern */}
      <div className="mt-4 rounded-xl bg-[#6366F1]/[0.06] px-4 py-3 flex items-start gap-2.5">
       <Lightbulb className="w-4 h-4 shrink-0 text-[#6366F1] mt-0.5" aria-hidden="true" />
       <p className="text-[12px] leading-relaxed text-foreground/80">
        <strong className="font-semibold">Engineering is pulling the org score down</strong> — comp pressure + late-night work suggest it may get worse.
       </p>
      </div>
     </div>

     {/* ═══════════════════════════════════════════════════════════════════════
         SMALL WIDGET: Feedback — Sentiment (1 column, square ratio)
         Lead with sentiment % — the single most actionable feedback metric
         for an HR admin (per Officevibe, TinyPulse, CultureMonkey patterns).
         Stacked bar shows positive/neutral/negative distribution — a
         universally understood viz where segments always sum to 100%.
         Unlike the old theme-bars approach, this answers "how are people
         feeling?" instantly without requiring the viewer to decode
         disconnected numbers.
     ═══════════════════════════════════════════════════════════════════════ */}
     <div
      onClick={() => onNavigate?.("org-health/feedback")}
      className="col-span-1 aspect-square bg-card rounded-[20px] p-5 cursor-pointer transition-all duration-200 hover:shadow-lg group border border-border/40 flex flex-col"
      role="button"
      tabIndex={0}
      aria-label="Feedback sentiment: 78 percent positive, 14 percent neutral, 8 percent negative from 47 responses. Click to view details."
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onNavigate?.("org-health/feedback"); } }}
     >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
       <div className="flex items-center gap-1.5">
        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "rgba(59,130,246,0.1)" }}>
         <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
        </div>
        <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground" style={monoFont}>Feedback</span>
       </div>
       <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50 group-hover:text-foreground/70 transition-colors"><polyline points="9 18 15 12 9 6" /></svg>
      </div>

      {/* Hero: sentiment percentage — the core number */}
      <div className="flex items-baseline gap-2">
       <span className="text-[36px] font-semibold tracking-tight text-foreground leading-none" style={{ fontFamily: "var(--font-editorial-wide)" }}>78%</span>
       <span className="text-[13px] font-medium text-muted-foreground leading-tight">positive</span>
      </div>

      {/* Stacked sentiment bar — positive/neutral/negative always sums to 100%.
          Colorblind-safe palette: blue/gray/red instead of green/amber/red.
          Green + amber + red collapse for deuteranopia/protanopia (~8% of men).
          Blue vs gray vs red differ in both hue AND lightness, remaining
          distinguishable across all common color vision deficiencies. */}
      <div className="flex-1 flex flex-col justify-center gap-3 mt-3">
       <div className="w-full h-3 rounded-full overflow-hidden flex" role="img" aria-label="Sentiment breakdown: 78% positive, 14% neutral, 8% negative">
        <div className="h-full" style={{ width: "78%", background: "#2563EB" }} />
        <div className="h-full" style={{ width: "14%", background: "#D1D5DB" }} />
        <div className="h-full" style={{ width: "8%", background: "#DC2626" }} />
       </div>

       {/* Legend — each segment labeled with color dot + label + % */}
       <div className="flex flex-col gap-2">
        {[
         { label: "Positive", value: "78%", color: "#2563EB" },
         { label: "Neutral", value: "14%", color: "#D1D5DB" },
         { label: "Negative", value: "8%", color: "#DC2626" },
        ].map((s) => (
         <div key={s.label} className="flex items-center justify-between">
          <div className="flex items-center gap-2">
           <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
           <span className="text-[12px] text-foreground">{s.label}</span>
          </div>
          <span className="text-[12px] font-medium text-foreground" style={monoFont}>{s.value}</span>
         </div>
        ))}
       </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3">
       <span className="text-[12px] text-muted-foreground" style={monoFont}>47 responses</span>
       <span className="text-[12px] font-medium" style={{ color: "#2563EB" }}>↑ 3% this month</span>
      </div>
     </div>

     {/* ═══════════════════════════════════════════════════════════════════════
         SMALL WIDGET: Recognition (1 column, square ratio)
         Shows total Good Vibes count with a 6-week SVG sparkline trend —
         inspired by Apple's Stocks widget (big number + trend line).
         Sparkline communicates momentum at a glance.
     ═══════════════════════════════════════════════════════════════════════ */}
     <div
      onClick={() => onNavigate?.("org-health/recognition")}
      className="col-span-1 aspect-square bg-card rounded-[20px] p-5 cursor-pointer transition-all duration-200 hover:shadow-lg group border border-border/40 flex flex-col"
      role="button"
      tabIndex={0}
      aria-label="Recognition: 31 Good Vibes this week, down 8 percent. Click to view details."
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onNavigate?.("org-health/recognition"); } }}
     >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
       <div className="flex items-center gap-1.5">
        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "rgba(249,115,22,0.1)" }}>
         <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
        </div>
        <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground" style={monoFont}>Recognition</span>
       </div>
       <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50 group-hover:text-foreground/70 transition-colors"><polyline points="9 18 15 12 9 6" /></svg>
      </div>

      {/* Hero count + delta */}
      <div className="flex items-baseline gap-2 mb-1">
       <span className="text-[36px] font-semibold tracking-tight text-foreground leading-none" style={{ fontFamily: "var(--font-editorial-wide)" }}>31</span>
       <span className="text-[13px] font-medium text-muted-foreground">Good Vibes</span>
      </div>
      <span className="text-[12px] font-medium" style={{ color: "#D97706" }}>↓ 8% vs last week</span>

      {/* Sparkline — 6-week trend, Apple Stocks-style */}
      <div className="flex-1 flex items-end mt-2">
       <svg
        width="100%" viewBox="0 0 160 52" preserveAspectRatio="none"
        role="img" aria-label="Recognition trend over 6 weeks: 42, 38, 45, 36, 34, 31. Declining."
        className="overflow-visible"
       >
        <defs>
         <linearGradient id="recogSparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F97316" stopOpacity={0.15} />
          <stop offset="100%" stopColor="#F97316" stopOpacity={0.02} />
         </linearGradient>
        </defs>
        {(() => {
         const data = [42, 38, 45, 36, 34, 31];
         const min = Math.min(...data), max = Math.max(...data);
         const range = max - min || 1;
         const pts = data.map((v, i) => ({
          x: (i / (data.length - 1)) * 152 + 4,
          y: 48 - ((v - min) / range) * 44 + 2,
         }));
         const line = pts.map(p => `${p.x},${p.y}`).join(" ");
         const area = `${pts[0].x},50 ${line} ${pts[pts.length - 1].x},50`;
         return (
          <>
           <polygon points={area} fill="url(#recogSparkGrad)" />
           <polyline points={line} fill="none" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
           {/* End dot — current week */}
           <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="3.5" fill="#F97316" />
           <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="5.5" fill="none" stroke="#F97316" strokeWidth="1" opacity="0.3" />
          </>
         );
        })()}
       </svg>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3">
       <span className="text-[12px] text-muted-foreground" style={monoFont}>6-week trend</span>
       <span className="text-[12px] font-medium text-muted-foreground">Eng lowest</span>
      </div>
     </div>

     {/* ═══════════════════════════════════════════════════════════════════════
         SMALL WIDGET: Retention (1 column, square ratio)
         The outcome metric — what engagement, feedback, and recognition
         ultimately predict. Framed positively (retention rate) rather than
         negatively (turnover). Hero percentage + compact "stayed vs left"
         stacked bar creates an instantly legible ratio visualization.
         Different viz from feedback (sentiment bar) and recognition
         (sparkline) — this uses a single proportional bar + departure count.
     ═══════════════════════════════════════════════════════════════════════ */}
     <div
      onClick={() => onNavigate?.("org-health/retention")}
      className="col-span-1 aspect-square bg-card rounded-[20px] p-5 cursor-pointer transition-all duration-200 hover:shadow-lg group border border-border/40 flex flex-col"
      role="button"
      tabIndex={0}
      aria-label="Retention rate: 91 percent. 11 departures this quarter. Click to view details."
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onNavigate?.("org-health/retention"); } }}
     >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
       <div className="flex items-center gap-1.5">
        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "rgba(16,185,129,0.1)" }}>
         <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
        </div>
        <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground" style={monoFont}>Retention</span>
       </div>
       <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50 group-hover:text-foreground/70 transition-colors"><polyline points="9 18 15 12 9 6" /></svg>
      </div>

      {/* Hero: retention rate */}
      <div className="flex items-baseline gap-1.5">
       <span className="text-[36px] font-semibold tracking-tight text-foreground leading-none" style={{ fontFamily: "var(--font-editorial-wide)" }}>91%</span>
       <span className="text-[13px] font-medium text-muted-foreground leading-tight">retained</span>
      </div>
      <span className="text-[12px] font-medium mt-1" style={{ color: "#DC2626" }}>↓ 3% vs last quarter</span>

      {/* Stayed vs Left — proportional bar */}
      <div className="flex-1 flex flex-col justify-center gap-3 mt-3">
       {/* Visual: thick proportional bar — stayed (green) vs left (red) */}
       <div className="w-full h-4 rounded-full overflow-hidden flex" role="img" aria-label="113 employees stayed, 11 departed this quarter">
        <div className="h-full rounded-l-full" style={{ width: "91%", background: "#059669" }} />
        <div className="h-full rounded-r-full" style={{ width: "9%", background: "#DC2626" }} />
       </div>

       {/* Legend */}
       <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
         <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: "#059669" }} />
          <span className="text-[12px] text-foreground">Stayed</span>
         </div>
         <span className="text-[12px] font-medium text-foreground" style={monoFont}>113</span>
        </div>
        <div className="flex items-center justify-between">
         <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: "#DC2626" }} />
          <span className="text-[12px] text-foreground">Departed</span>
         </div>
         <span className="text-[12px] font-medium text-foreground" style={monoFont}>11</span>
        </div>
       </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3">
       <span className="text-[12px] text-muted-foreground" style={monoFont}>This quarter</span>
       <span className="text-[12px] font-medium text-muted-foreground">5 in Eng</span>
      </div>
     </div>

    </div>
   </div>

   {/* Scroll clearance */}
   <div className="pb-16" />
  </div>

  {/* ─── Share Data Point Modal ─── */}
  {/* ─── Share Modal ─── */}
  {shareModal && (() => {
   const isChart = shareModal.metric === "chart";
   const deptName = shareModal.deptName || "Engineering";
   const dept = departments.find(d => d.name === deptName) || departments[0];

   // For single-metric modals (engagement / turnover)
   const isEngagement = shareModal.metric === "engagement";
   const metricLabel = isChart ? "Multi-Signal Overview" : isEngagement ? "Engagement" : "Turnover";
   const metricValue = isEngagement ? dept.engagement : dept.turnover;
   const metricDelta = isEngagement ? dept.engagementDelta : dept.turnoverDelta;
   const metricUnit = isEngagement ? "" : "%";
   const singleTrendData = isEngagement ? dept.trends.engagement : dept.trends.turnover;
   const deltaColor = "hsl(var(--risk))";
   const lineColor = isEngagement ? "hsl(var(--foreground))" : "hsl(var(--risk))";

   const contextLines = isChart ? [
    `${deptName} health score: ${dept.healthScore} — ${dept.riskLevel === "risk" ? "needs attention" : dept.riskLevel === "watch" ? "monitor closely" : "trending well"}.`,
    `Top signal: ${dept.topSignal}`,
    `Engagement ${dept.engagementDelta > 0 ? "up" : "down"} ${Math.abs(dept.engagementDelta)}pts, turnover at ${dept.turnover}%.`,
   ] : isEngagement ? [
    "Dropped 8pts over 12 months — steepest decline in the org.",
    "Tracks manager effectiveness on a ~4 week delay.",
    "Inflection point: September reorg announcement.",
   ] : [
    "Nearly doubled in 12 months (10% to 18%).",
    "3 flight risks flagged by converging signals.",
    "Correlated with declining manager effectiveness.",
   ];

   return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ animation: "fadeIn 0.15s ease" }}>
     <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShareModal(null)} />
     <div className="relative bg-card rounded-2xl border border-border shadow-2xl w-[560px] max-w-[90vw] overflow-hidden" style={{ animation: "modalUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-6 pb-4">
       <div>
        <p className={cn(monoLabel, "text-muted-foreground/70 mb-1")} style={monoFont}>{deptName} — {metricLabel}</p>
        {!isChart && (
         <div className="flex items-baseline gap-2">
          <span className="text-[32px] font-semibold tracking-tight text-card-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>
           {metricValue}{metricUnit}
          </span>
          <span className="text-[14px] font-medium" style={{ color: deltaColor }}>
           {metricDelta > 0 ? "+" : ""}{metricDelta}{isEngagement ? "pts" : "pp"} <span className="text-muted-foreground/70 font-normal">12mo</span>
          </span>
         </div>
        )}
        {isChart && (
         <p className="text-[14px] text-card-foreground/70 mt-0.5">4 signals over 12 months</p>
        )}
       </div>
       <button onClick={() => setShareModal(null)} aria-label="Close share modal" className="p-2.5 rounded-xl hover:bg-secondary transition-colors">
        <X className="w-4 h-4 text-muted-foreground/70" />
       </button>
      </div>

      {/* Chart */}
      <div className="px-6 pb-4">
       <div className="bg-secondary/30 rounded-xl p-4">
        {isChart ? (
         /* Multi-signal chart — uses the recharts component with hover tooltips */
         <MultiSignalChart dept={dept} />
        ) : (
         /* Single metric — interactive SVG with hover */
         <ShareModalChart trendData={singleTrendData} lineColor={lineColor} monoFont={monoFont} metricUnit={metricUnit} />
        )}
       </div>
      </div>

      {/* Context */}
      <div className="px-6 pb-4">
       <p className={cn(monoLabel, "text-muted-foreground/70 mb-2")} style={monoFont}>Context</p>
       <div className="space-y-1.5">
        {contextLines.map((line, i) => (
         <div key={i} className="flex items-baseline gap-2">
          <span className="text-muted-foreground/60 text-[10px] shrink-0">—</span>
          <p className="text-[13px] leading-snug text-card-foreground/80">{line}</p>
         </div>
        ))}
       </div>
       <p className="text-[11px] text-muted-foreground/65 mt-3" style={monoFont}>
        Data from {dept.sources.join(", ")} · Updated Mar 14, 2026
       </p>
      </div>

      {/* Actions */}
      <div className="border-t border-border px-6 py-4 flex items-center justify-between">
       <button onClick={() => setShareModal(null)} className="text-[12px] text-muted-foreground/60 hover:text-muted-foreground transition-colors">Cancel</button>
       <div className="flex items-center gap-2">
        <button onClick={() => setShareModal(null)} className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-lg bg-secondary text-card-foreground hover:bg-secondary/80 transition-all duration-200">
         <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
         Export
        </button>
        <button onClick={() => setShareModal(null)} className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-xl text-white hover:opacity-90 transition-all duration-200" style={{ background: "#111827" }}>
         <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg>
         Share
        </button>
       </div>
      </div>
     </div>
    </div>
   );
  })()}

  {/* ─── HR Skip-level Agenda Modal ─── */}
  {agendaModal && (() => {
   const dept = departments.find(d => d.name === agendaModal.deptName);
   const narrative = narratives[agendaModal.deptName];
   if (!dept || !narrative) return null;
   const agendaItems = agendaModal.deptName === "Engineering" ? [
    {
     title: "Open with context, not concern",
     rationale: "Skip-levels work best when the leader signals genuine curiosity. Sarah may be defensive if she senses this is evaluative.",
     opener: "I wanted to connect directly because I value what you're building. How are you feeling about where things are?",
     sources: ["NNG: skip-level best practices", "1:1 research"],
     tag: "Build trust",
    },
    {
     title: "Explore the management layer",
     rationale: "Manager effectiveness dropped from 76 to 72. Sarah may not see the full picture from her level. This is about understanding blockers, not assigning blame.",
     opener: "What's making your leads' jobs harder right now? Anything structural I should know about?",
     sources: ["Pulse trend", "Manager effectiveness data"],
     tag: "Diagnose",
    },
    {
     title: "Name the engagement pattern",
     rationale: "Engagement has declined steadily from 76 to 68 over 12 months. Sarah deserves to see the data and partner on a response.",
     opener: "I want to share some patterns I'm seeing in the data and get your read on what's driving them.",
     sources: ["Pulse Survey", "HiBob turnover data"],
     tag: "Align",
    },
    {
     title: "Co-create the next step",
     rationale: "The goal is for Sarah to leave with ownership, not a mandate. Stay interviews for the 3 flagged individuals should come from her, not HR.",
     opener: "If we were going to do one thing this month to shift the trajectory, what would you want it to be?",
     sources: ["Retention playbook"],
     tag: "Commit",
    },
   ] : agendaModal.deptName === "Finance" ? [
    {
     title: "Check in on Tom's capacity",
     rationale: "Manager effectiveness dropped from 78 to 74. One direct report has had no 1:1 in 4 weeks. Tom may be stretched, not disengaged.",
     opener: "How's your bandwidth been lately? I noticed the team is growing and wanted to check in.",
     sources: ["Pulse Survey", "1:1 cadence data"],
     tag: "Understand",
    },
    {
     title: "Surface the pattern early",
     rationale: "Finance is ~3 months behind Engineering on the same declining curve. Early intervention here prevents a larger problem.",
     opener: "I'm seeing a pattern I wanted to flag while it's still early and easy to address.",
     sources: ["Cross-dept trend analysis"],
     tag: "Prevent",
    },
   ] : [
    {
     title: "Explore what's behind the signal",
     rationale: "The data shows a trend worth understanding. A direct conversation will reveal context the numbers can't.",
     opener: "I wanted to connect and understand what you're seeing on the ground.",
     sources: ["Pulse Survey", "Cross-team signals"],
     tag: "Discover",
    },
   ];
   return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background" style={{ backdropFilter: "blur(8px)" }} onClick={() => setAgendaModal(null)}>
     <div className="w-full max-w-[640px] max-h-[85vh] overflow-y-auto px-6" onClick={e => e.stopPropagation()}>
      {/* Header */}
      <div className="mb-8">
       <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-primary" />
        <p className={cn(monoLabel, "text-primary")} style={monoFont}>Workleap suggested agenda</p>
        <span className="text-[10px] text-muted-foreground/65 ml-1">Built from signals</span>
       </div>
       <h2 className="text-[28px] font-semibold leading-tight text-foreground mb-2" style={{ fontFamily: "var(--font-editorial-wide)" }}>
        Skip-level with {agendaModal.lead}
       </h2>
       <p className="text-[14px] text-muted-foreground">{dept.name} · {dept.headcount} people</p>
      </div>

      {/* Context strip */}
      <div className="p-4 rounded-xl bg-primary/[0.06] border-l-[3px] border-primary mb-8">
       <p className="text-[12px] leading-relaxed text-foreground/70">{narrative.headline} {narrative.correlations.split(".").slice(0, 1).join(".")}.</p>
      </div>

      {/* Agenda items */}
      <div className="space-y-4 mb-10">
       {agendaItems.map((item, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-5">
         <div className="flex items-center gap-3 mb-3">
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center shrink-0">
           <span className="text-[11px] font-semibold text-muted-foreground">{i + 1}</span>
          </div>
          <h3 className="text-[14px] font-semibold text-foreground">{item.title}</h3>
          <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{item.tag}</span>
         </div>
         <p className="text-[12px] leading-relaxed text-muted-foreground mb-3 pl-9">{item.rationale}</p>
         <div className="pl-9 p-3 rounded-lg bg-secondary/50 mb-3">
          <p className="text-[12px] italic text-foreground/70">"{item.opener}"</p>
         </div>
         <div className="pl-9 flex flex-wrap gap-1.5">
          {item.sources.map(s => (
           <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground/60">{s}</span>
          ))}
         </div>
        </div>
       ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pb-8">
       <button onClick={() => setAgendaModal(null)} className="text-[13px] text-muted-foreground hover:text-foreground transition-colors">Back to dashboard</button>
       <button onClick={() => setAgendaModal(null)} className="inline-flex items-center gap-2 text-[13px] font-medium px-5 py-2.5 rounded-lg bg-foreground text-background hover:opacity-90 transition-all duration-200">
        I'm ready for this skip-level
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
       </button>
      </div>
     </div>
    </div>
   );
  })()}

  {/* ─── Schedule Modal ─── */}
  {scheduleModal && (
   <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}>
    <div className="bg-card rounded-2xl shadow-2xl border border-border w-[420px] overflow-hidden" onClick={e => e.stopPropagation()}>
     <div className="px-6 pt-6 pb-4 border-b border-border">
      <div className="flex items-center justify-between mb-1">
       <h3 className="text-[15px] font-semibold text-card-foreground">{scheduleModal.action.label}</h3>
       <button onClick={() => setScheduleModal(null)} aria-label="Close" className="p-2.5 rounded-lg hover:bg-secondary transition-colors"><X className="w-4 h-4 text-muted-foreground/70" /></button>
      </div>
      <p className="text-[12px] text-muted-foreground">{scheduleModal.action.detail || "Based on calendar availability, here are some suggested times."}</p>
     </div>
     <div className="px-6 py-4 space-y-2">
      <p className={cn("text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground/70 mb-3")} style={monoFont}>Suggested times</p>
      {[
       { day: "Tomorrow", time: "10:00 - 10:30 AM", note: "Both calendars open" },
       { day: "Thursday", time: "2:00 - 2:30 PM", note: "After standup" },
       { day: "Friday", time: "11:00 - 11:30 AM", note: "Quiet morning slot" },
      ].map((slot, i) => (
       <button
        key={i}
        onClick={() => {
         const deptName = scheduleModal.deptName;
         const label = scheduleModal.action.label;
         setCompletedActions(prev => ({ ...prev, [deptName]: { type: "schedule", summary: label, slot: `${slot.day} at ${slot.time}` } }));
         setScheduleModal(null);
         setActionToast(`Scheduled: ${label} - ${slot.day} at ${slot.time}`);
         setTimeout(() => setActionToast(null), 3500);
        }}
        className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-border hover:border-foreground/12 hover:bg-foreground/[0.02] transition-all text-left group"
       >
        <div>
         <span className="text-[13px] font-medium text-card-foreground">{slot.day}</span>
         <span className="text-[13px] text-muted-foreground ml-2">{slot.time}</span>
        </div>
        <span className="text-[11px] text-muted-foreground/70 group-hover:text-muted-foreground transition-colors">{slot.note}</span>
       </button>
      ))}
     </div>
     <div className="px-6 pb-5 pt-2 flex justify-end">
      <button onClick={() => setScheduleModal(null)} className="text-[12px] text-muted-foreground/60 hover:text-muted-foreground transition-colors px-3 py-1.5">Cancel</button>
     </div>
    </div>
   </div>
  )}

  {/* ─── Leadership Briefing Share Modal ─── */}
  {/* This is the generative output from Lanny's 3-17 brief: "something she can
      walk into a leadership meeting with." Styled as a presentation slide preview
      so it reads as a deliverable, not a data screen. Export destinations are
      the apps HR admins actually use for exec communication. */}
  {briefingModal && (
   <div
    className="fixed inset-0 z-50 flex items-center justify-center"
    style={{ animation: "fadeIn 0.15s ease" }}
    role="dialog"
    aria-modal="true"
    aria-labelledby="briefing-modal-title"
    onKeyDown={(e) => {
     // Escape closes the modal (WCAG keyboard access)
     if (e.key === "Escape") setBriefingModal(false);
     // Trap focus within the modal (Tab / Shift+Tab cycling)
     if (e.key === "Tab") {
      const modal = e.currentTarget;
      const focusable = modal.querySelectorAll<HTMLElement>(
       'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
       e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
       e.preventDefault(); first.focus();
      }
     }
    }}
    /* Auto-focus the modal container so Escape works immediately */
    ref={(el) => el?.focus()}
    tabIndex={-1}
   >
    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setBriefingModal(false)} aria-label="Close modal" />
    <div className="relative bg-card rounded-2xl border border-border shadow-2xl w-[1040px] max-w-[95vw] overflow-hidden" style={{ animation: "modalUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)" }}>

     {/* Modal header */}
     <div className="flex items-center justify-between px-6 pt-5 pb-3">
      <div>
       <p className="text-[11px] font-medium tracking-[0.15em] uppercase text-muted-foreground/70" style={monoFont}>Leadership briefing</p>
       <p id="briefing-modal-title" className="text-[16px] font-semibold text-card-foreground mt-1">Engineering Team — Risk Summary</p>
      </div>
      {/* Close — 44×44px minimum touch target (WCAG 2.5.5 / Apple HIG) */}
      <button onClick={() => setBriefingModal(false)} aria-label="Close briefing modal" className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
       <X className="w-4 h-4 text-muted-foreground/70" />
      </button>
     </div>

     {/* ─── The slide preview — 16:9 aspect ratio, like a real presentation slide ─── */}
     <div className="mx-6 mb-5 rounded-xl overflow-hidden border border-border/60 shadow-sm" style={{ background: "#0C1754" }}>
      <div className="px-7 pt-6 pb-5">

       {/* Slide title */}
       <p className="text-[18px] font-semibold text-white/95 leading-snug mb-5" style={{ fontFamily: "var(--font-editorial-wide)" }}>
        Engineering needs attention before Q2
       </p>

       {/* Two-column: metrics left, org chart right */}
       <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }} className="mb-5">

        {/* Left column: signal cards stacked */}
        <div className="space-y-2.5">
         {/* Three signal cards in a row */}
         <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {/* Engagement — WCAG AA: labels at white/60 (≥4.5:1 on #0C1754), sublabels at white/60 */}
          <div className="rounded-lg px-3.5 py-3" style={{ background: "rgba(255,255,255,0.07)" }}>
           <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-white/60 mb-1" style={monoFont}>Engagement</p>
           <div className="flex items-baseline gap-1.5">
            <span className="text-[24px] font-semibold text-white/90 leading-none tracking-tight">68</span>
            <span className="text-[12px] font-medium text-red-400">-8pts</span>
           </div>
           <p className="text-[10px] text-white/60 mt-1 leading-snug">12-month decline</p>
          </div>

          {/* Turnover */}
          <div className="rounded-lg px-3.5 py-3" style={{ background: "rgba(255,255,255,0.07)" }}>
           <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-white/60 mb-1" style={monoFont}>Turnover</p>
           <div className="flex items-baseline gap-1.5">
            <span className="text-[24px] font-semibold text-white/90 leading-none tracking-tight">18%</span>
            <span className="text-[12px] font-medium text-red-400">+3pp</span>
           </div>
           <p className="text-[10px] text-white/60 mt-1 leading-snug">Nearly doubled YoY</p>
          </div>

          {/* Manager score */}
          <div className="rounded-lg px-3.5 py-3" style={{ background: "rgba(255,255,255,0.07)" }}>
           <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-white/60 mb-1" style={monoFont}>Mgr. score</p>
           <div className="flex items-baseline gap-1.5">
            <span className="text-[24px] font-semibold text-white/90 leading-none tracking-tight">72</span>
            <span className="text-[12px] font-medium text-red-400">-6pts</span>
           </div>
           <p className="text-[10px] text-white/60 mt-1 leading-snug">Frontend + Platform</p>
          </div>
         </div>

         {/* What's happening */}
         <div className="rounded-lg px-3.5 py-3" style={{ background: "rgba(255,255,255,0.05)" }}>
          <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-white/60 mb-1.5" style={monoFont}>What we're seeing</p>
          <p className="text-[13px] text-white/80 leading-relaxed">
           Three independent signals are pointing the same direction: people are less engaged, more are leaving, and the managers closest to the problem are stretched thin. Concentrated in Frontend and Platform.
          </p>
         </div>
        </div>

        {/* Right column: cropped org chart — shows the risk cluster */}
        <div className="rounded-lg overflow-hidden flex items-center justify-center" style={{ background: "rgba(255,255,255,0.04)" }}>
         <div className="px-3 py-3 w-full">
          <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-white/60 mb-2 px-1" style={monoFont}>Where the risk sits</p>
          {/* Cropped SVG — viewBox focuses on Sarah → Amy/Kim → reports
              Cards are 180×56 to give text plenty of room.
              Layout: Sarah centered at x=240, Amy at x=130, Kim at x=350.
              viewBox = 0 0 480 290 — generous fit for the 3-row cluster. */}
          <svg
           viewBox="0 0 480 290"
           width="100%"
           height="100%"
           className="block"
           role="img"
           aria-label="Org chart segment showing flight risk concentration in Frontend team"
          >
           {/* ─── Card dimensions: 180w × 56h, avatar r=15 ─── */}

           {/* Connecting lines */}
           <path d="M 240 58 V 78 H 130 V 92" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
           <path d="M 240 58 V 78 H 350 V 92" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
           <path d="M 130 148 V 168 H 130 V 182" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
           <path d="M 350 148 V 168 H 350 V 182" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />

           {/* Sarah Chen — VP */}
           <rect x={240-90} y={30-28} width={180} height={56} rx={10} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
           <circle cx={240-90+26} cy={30} r={15} fill="rgba(255,255,255,0.12)" />
           <text x={240-90+26} y={31} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="600" fill="rgba(255,255,255,0.7)" fontFamily="Inter, system-ui, sans-serif">SC</text>
           <text x={240-90+50} y={24} fontSize="13" fontWeight="600" fill="rgba(255,255,255,0.95)" fontFamily="Inter, system-ui, sans-serif">Sarah Chen</text>
           <text x={240-90+50} y={40} fontSize="11" fill="rgba(255,255,255,0.7)" fontFamily="Inter, system-ui, sans-serif">VP Eng.</text>

           {/* Amy L. — Frontend Lead (RISK) */}
           <rect x={130-90} y={120-28} width={180} height={56} rx={10} fill="rgba(255,255,255,0.07)" stroke="hsl(var(--ai-tile-risk))" strokeWidth={2} />
           <rect x={130-90} y={120-23} width={4} height={46} rx={2} fill="hsl(var(--ai-tile-risk))" />
           <circle cx={130-90+26} cy={120} r={15} fill="rgba(255,255,255,0.12)" />
           <text x={130-90+26} y={121} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="600" fill="rgba(255,255,255,0.7)" fontFamily="Inter, system-ui, sans-serif">AL</text>
           <text x={130-90+50} y={114} fontSize="13" fontWeight="600" fill="rgba(255,255,255,0.95)" fontFamily="Inter, system-ui, sans-serif">Amy L.</text>
           <text x={130-90+50} y={131} fontSize="11" fill="rgba(255,255,255,0.7)" fontFamily="Inter, system-ui, sans-serif">Frontend Lead</text>
           <circle cx={130-90+180-14} cy={114} r={5} fill="hsl(var(--ai-tile-risk))" />

           {/* Kim S. — Platform Lead (WATCH) */}
           <rect x={350-90} y={120-28} width={180} height={56} rx={10} fill="rgba(255,255,255,0.07)" stroke="hsl(var(--ai-tile-watch))" strokeWidth={2} />
           <rect x={350-90} y={120-23} width={4} height={46} rx={2} fill="hsl(var(--ai-tile-watch))" />
           <circle cx={350-90+26} cy={120} r={15} fill="rgba(255,255,255,0.12)" />
           <text x={350-90+26} y={121} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="600" fill="rgba(255,255,255,0.7)" fontFamily="Inter, system-ui, sans-serif">KS</text>
           <text x={350-90+50} y={114} fontSize="13" fontWeight="600" fill="rgba(255,255,255,0.95)" fontFamily="Inter, system-ui, sans-serif">Kim S.</text>
           <text x={350-90+50} y={131} fontSize="11" fill="rgba(255,255,255,0.7)" fontFamily="Inter, system-ui, sans-serif">Platform Lead</text>
           <circle cx={350-90+180-14} cy={114} r={5} fill="hsl(var(--ai-tile-watch))" />

           {/* Maya R. — under Amy's branch */}
           <rect x={130-90} y={210-28} width={180} height={56} rx={10} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
           <circle cx={130-90+26} cy={210} r={15} fill="rgba(255,255,255,0.12)" />
           <text x={130-90+26} y={211} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="600" fill="rgba(255,255,255,0.7)" fontFamily="Inter, system-ui, sans-serif">MR</text>
           <text x={130-90+50} y={204} fontSize="13" fontWeight="600" fill="rgba(255,255,255,0.95)" fontFamily="Inter, system-ui, sans-serif">Maya R.</text>
           <text x={130-90+50} y={221} fontSize="11" fill="rgba(255,255,255,0.7)" fontFamily="Inter, system-ui, sans-serif">Sr. Backend</text>

           {/* Sam K. — under Kim's branch (WATCH) */}
           <rect x={350-90} y={210-28} width={180} height={56} rx={10} fill="rgba(255,255,255,0.07)" stroke="hsl(var(--ai-tile-watch))" strokeWidth={2} />
           <rect x={350-90} y={210-23} width={4} height={46} rx={2} fill="hsl(var(--ai-tile-watch))" />
           <circle cx={350-90+26} cy={210} r={15} fill="rgba(255,255,255,0.12)" />
           <text x={350-90+26} y={211} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="600" fill="rgba(255,255,255,0.7)" fontFamily="Inter, system-ui, sans-serif">SK</text>
           <text x={350-90+50} y={204} fontSize="13" fontWeight="600" fill="rgba(255,255,255,0.95)" fontFamily="Inter, system-ui, sans-serif">Sam K.</text>
           <text x={350-90+50} y={221} fontSize="11" fill="rgba(255,255,255,0.7)" fontFamily="Inter, system-ui, sans-serif">Platform</text>
           <circle cx={350-90+180-14} cy={204} r={5} fill="hsl(var(--ai-tile-watch))" />

           {/* Legend — WCAG AA: bumped to 0.75 opacity for ≥4.5:1 on navy */}
           <circle cx={140} cy={274} r={5} fill="hsl(var(--ai-tile-risk))" />
           <text x={150} y={274} fontSize="11" fontFamily="Inter, system-ui, sans-serif" fill="rgba(255,255,255,0.75)" dominantBaseline="central">Flight risk</text>
           <circle cx={240} cy={274} r={5} fill="hsl(var(--ai-tile-watch))" />
           <text x={250} y={274} fontSize="11" fontFamily="Inter, system-ui, sans-serif" fill="rgba(255,255,255,0.75)" dominantBaseline="central">Watch</text>
          </svg>
         </div>
        </div>
       </div>

       {/* Recommended action — one clear line */}
       <div className="flex items-center gap-2.5 mt-4">
        <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ background: "rgba(255,255,255,0.12)" }}>
         <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
        </div>
        <p className="text-[13px] text-white/80 leading-snug">
         <span className="text-white/95 font-medium">Recommended:</span> Skip-level with Engineering lead + targeted stay conversations for at-risk team members.
        </p>
       </div>
      </div>

      {/* Slide footer — branding + data freshness */}
      {/* Slide footer — WCAG AA: bumped from white/25-30 → white/50 for ≥4.5:1 */}
      <div className="flex items-center justify-between px-7 py-2.5 border-t" style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>
       <div className="flex items-center gap-2">
        <Leaf className="w-3 h-3 text-white/50" />
        <span className="text-[10px] text-white/50" style={monoFont}>Workleap Intelligence</span>
       </div>
       <span className="text-[10px] text-white/50" style={monoFont}>Data through Mar 20, 2026</span>
      </div>
     </div>

     {/* ─── Export destinations ─── */}
     <div className="px-6 pb-5">
      <p className="text-[11px] font-medium tracking-[0.15em] uppercase text-muted-foreground mb-3" style={monoFont}>Send to</p>
      <div className="flex items-center gap-2 flex-wrap">

       {/* PowerPoint */}
       <button onClick={() => setBriefingModal(false)} className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-border hover:border-border/80 hover:bg-secondary/50 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" fill="#D04423"/><text x="12" y="16" textAnchor="middle" fill="white" fontSize="11" fontWeight="700" fontFamily="Arial">P</text></svg>
        <span className="text-[13px] font-medium text-card-foreground">PowerPoint</span>
       </button>

       {/* Google Slides */}
       <button onClick={() => setBriefingModal(false)} className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-border hover:border-border/80 hover:bg-secondary/50 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" fill="#F4B400"/><rect x="7" y="8" width="10" height="6" rx="1" fill="white"/></svg>
        <span className="text-[13px] font-medium text-card-foreground">Slides</span>
       </button>

       {/* Notion */}
       <button onClick={() => setBriefingModal(false)} className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-border hover:border-border/80 hover:bg-secondary/50 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="4" y="3" width="16" height="18" rx="2" fill="#000"/><path d="M8 7h5.5l-2 2.5L14 12l-2.5 2.5L14 17H8" stroke="white" strokeWidth="1.5" fill="none"/></svg>
        <span className="text-[13px] font-medium text-card-foreground">Notion</span>
       </button>

       {/* Slack */}
       <button onClick={() => setBriefingModal(false)} className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-border hover:border-border/80 hover:bg-secondary/50 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <svg width="16" height="16" viewBox="0 0 54 54" fill="none">
         <path d="M19.712.133a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386h5.376V5.52A5.381 5.381 0 0 0 19.712.133m0 14.365H5.376A5.381 5.381 0 0 0 0 19.884a5.381 5.381 0 0 0 5.376 5.387h14.336a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386" fill="#E01E5A"/>
         <path d="M53.76 19.884a5.381 5.381 0 0 0-5.376-5.386 5.381 5.381 0 0 0-5.376 5.386v5.387h5.376a5.381 5.381 0 0 0 5.376-5.387m-14.336 0V5.52A5.381 5.381 0 0 0 34.048.133a5.381 5.381 0 0 0-5.376 5.387v14.364a5.381 5.381 0 0 0 5.376 5.387 5.381 5.381 0 0 0 5.376-5.387" fill="#36C5F0"/>
         <path d="M34.048 54a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386h-5.376v5.386A5.381 5.381 0 0 0 34.048 54m0-14.365h14.336a5.381 5.381 0 0 0 5.376-5.386 5.381 5.381 0 0 0-5.376-5.387H34.048a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386" fill="#2EB67D"/>
         <path d="M0 34.249a5.381 5.381 0 0 0 5.376 5.386 5.381 5.381 0 0 0 5.376-5.386v-5.387H5.376A5.381 5.381 0 0 0 0 34.249m14.336 0v14.364A5.381 5.381 0 0 0 19.712 54a5.381 5.381 0 0 0 5.376-5.387V34.249a5.381 5.381 0 0 0-5.376-5.386 5.381 5.381 0 0 0-5.376 5.386" fill="#ECB22E"/>
        </svg>
        <span className="text-[13px] font-medium text-card-foreground">Slack</span>
       </button>

       {/* Email */}
       <button onClick={() => setBriefingModal(false)} className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-border hover:border-border/80 hover:bg-secondary/50 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 6l10 7 10-7"/></svg>
        <span className="text-[13px] font-medium text-card-foreground">Email</span>
       </button>

       {/* Copy link */}
       <button onClick={() => setBriefingModal(false)} className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-border hover:border-border/80 hover:bg-secondary/50 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
        <span className="text-[13px] font-medium text-card-foreground">Copy link</span>
       </button>

      </div>
     </div>
    </div>
   </div>
  )}

  {/* ─── Auto-action Toast ─── */}
  {actionToast && (
   <div
    className="fixed bottom-8 left-1/2 z-50 flex items-center gap-2.5 bg-card border border-border shadow-lg rounded-xl px-5 py-3"
    style={{ transform: "translateX(-50%)", animation: "toast-in 0.3s ease-out" }}
   >
    <div className="w-5 h-5 rounded-full bg-healthy/20 flex items-center justify-center shrink-0">
     <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--healthy))" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
    </div>
    <span className="text-[13px] text-card-foreground">{actionToast}</span>
   </div>
  )}
  </>
 );
};

// ═════════════════════════════════════════════════════════════════════════════
// AGENT ACTIVITY LOG- Automated actions taken by Workleap AI
// ═════════════════════════════════════════════════════════════════════════════
// Main export
// ═════════════════════════════════════════════════════════════════════════════

export default function OrgHealth({
 onNavigate: _externalNavigate,
 onToggleLog,
 openBriefing,
 onBriefingOpened,
}: {
 onNavigate?: (target: string) => void;
 onToggleLog?: () => void;
 openBriefing?: boolean;
 onBriefingOpened?: () => void;
} = {}) {
 // Activity Log drawer is now managed by WLNextLayout in App.tsx.
 // OrgHealth just renders the page content and calls onToggleLog when the Log button is clicked.
 return (
  <NadiaHomeContent onToggleActivity={onToggleLog || (() => {})} onNavigate={_externalNavigate} openBriefing={openBriefing} onBriefingOpened={onBriefingOpened} />
 );
}
