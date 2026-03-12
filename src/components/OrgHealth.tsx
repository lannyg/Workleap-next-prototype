import { useState, useEffect, useRef, createContext, useContext } from "react";
import { cn } from "@/lib/utils";
import { Sparkles, X, ChevronRight, ChevronDown, Leaf } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// ORG HEALTH- 2 STORY EXPLORATIONS
//
// 1. "Editorial"  - Clean editorial layout with drawer details
// 2. "Minimal"   - Editorial severity-grouped tiles with inline expansion
//
// All variants share the same data, sidebar, detail drawer, and AI features.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Theme context ───────────────────────────────────────────────────────────

type Theme = "light" | "dark";
const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
 theme: "light",
 toggle: () => {},
});

const useTheme = () => useContext(ThemeContext);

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
  sources: ["OV Pulse", "Slack", "Jira", "HiBob"],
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
  sources: ["OV Pulse", "Slack", "Workleap Comp"],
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
  sources: ["OV Pulse", "HiBob"],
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
  sources: ["OV Pulse", "Slack", "HiBob"],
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
  sources: ["OV Pulse", "HiBob"],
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
  sources: ["OV Pulse", "Outlook", "Workleap Perf"],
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
  action: { type: "auto", label: "Send recognition to Priya", detail: "Officevibe recognition for outstanding management effectiveness" },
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

// Department-specific contextual signals- what's driving the headline
const deptSignals: Record<string, { label: string; level: "risk" | "watch" | "healthy" }[]> = {
 Engineering: [
  { label: "Slack sentiment declining 3wks", level: "risk" },
  { label: "Jira velocity ↓15%", level: "risk" },
  { label: "2 skip-level requests", level: "watch" },
  { label: "3 tenure milestones missed", level: "watch" },
 ],
 Sales: [
  { label: "Comp 12% below market", level: "risk" },
  { label: "2 Q4 departures", level: "watch" },
  { label: "Performance strong at 82%", level: "healthy" },
  { label: "Pipeline coverage 1.4x", level: "healthy" },
 ],
 Marketing: [
  { label: "Post-offsite engagement lift", level: "healthy" },
  { label: "Turnover halved in 12mo", level: "healthy" },
  { label: "Mgr score 85- 2nd highest", level: "healthy" },
 ],
 "Customer Success": [
  { label: "Engagement ↑11pts in 6mo", level: "healthy" },
  { label: "1:1 cadence restored", level: "healthy" },
  { label: "Recovery still fragile", level: "watch" },
 ],
 "People Ops": [
  { label: "All signals flat-line healthy", level: "healthy" },
  { label: "Mgr score 90- org high", level: "healthy" },
 ],
 Finance: [
  { label: "1 mgr- no 1:1s in 4wks", level: "risk" },
  { label: "Mgr effectiveness ↓4pts", level: "watch" },
  { label: "Tracking Eng curve at -3mo", level: "watch" },
 ],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const riskColor = (level: "risk" | "watch" | "healthy") =>
 level === "risk" ? "bg-risk" : level === "watch" ? "bg-watch" : "bg-healthy";

const getAIPrompts = (dept: Dept) => {
 const isHealthy = dept.riskLevel === "healthy";
 if (isHealthy) return [
  `How can I replicate ${dept.name}'s engagement success across other departments?`,
  `What's driving ${dept.name}'s strong retention?`,
  `Show me best practices from ${dept.name} for manager effectiveness`,
 ];
 const isRisk = dept.riskLevel === "risk";
 return [
  isRisk && dept.turnover > 15 ? `Why is turnover spiking in ${dept.name} and what can I do now?` :
  isRisk ? `What's driving the engagement drop in ${dept.name}?` :
  `What are the early warning signs in ${dept.name}?`,
  `Compare ${dept.name} to the rest of the org over the last 6 months`,
  isRisk ? `What would happen if we don't intervene in ${dept.name}?` :
  `What should I watch for in ${dept.name} next quarter?`,
 ];
};

// ─── Shared components ───────────────────────────────────────────────────────

const MONTHS_12 = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

const MultiSignalChart = ({ dept, darkBg = false }: { dept: Dept; darkBg?: boolean }) => {
 const w = 560, h = 180, padL = 4, padR = 4, padT = 12, padB = 24;
 const chartW = w - padL - padR;
 const chartH = h - padT - padB;

 const signals = darkBg ? [
  { label: "Engagement", color: "rgba(255,255,255,0.9)", data: dept.trends.engagement },
  { label: "Turnover", color: "#FF6B6B", data: dept.trends.turnover },
  { label: "Performance", color: "#74B9FF", data: dept.trends.performance },
  { label: "Mgr Eff.", color: "#A29BFE", data: dept.trends.managerEff },
 ] : [
  { label: "Engagement", color: "hsl(var(--foreground))", data: dept.trends.engagement },
  { label: "Turnover", color: "hsl(var(--risk))", data: dept.trends.turnover },
  { label: "Performance", color: "hsl(210, 50%, 55%)", data: dept.trends.performance },
  { label: "Mgr Eff.", color: "hsl(270, 40%, 55%)", data: dept.trends.managerEff },
 ];

 const gridColor = darkBg ? "rgba(255,255,255,0.1)" : undefined;
 const labelColor = darkBg ? "rgba(255,255,255,0.4)" : undefined;
 const legendColor = darkBg ? "rgba(255,255,255,0.5)" : undefined;

 const normalize = (data: number[]) => {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  return data.map(v => ((v - min) / range) * 100);
 };

 const x = (i: number) => padL + (i / 11) * chartW;
 const y = (normVal: number) => padT + chartH - (normVal / 100) * chartH;

 return (
  <div>
   <svg width="100%" viewBox={`0 0 ${w} ${h}`} className="block">
    {[0, 50, 100].map(v => (
     <line key={v} x1={padL} y1={y(v)} x2={w - padR} y2={y(v)} stroke={gridColor} className={gridColor ? "" : "stroke-border"} strokeWidth={1} />
    ))}
    {MONTHS_12.map((m, i) => (
     <text key={i} x={x(i)} y={h - 4} textAnchor="middle" fill={labelColor} className={labelColor ? "" : "fill-muted-foreground"} fontSize={9}>{m}</text>
    ))}
    {signals.map((sig, si) => {
     const norm = normalize(sig.data);
     const points = norm.map((v, i) => `${x(i)},${y(v)}`).join(" ");
     return <polyline key={si} points={points} fill="none" stroke={sig.color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />;
    })}
   </svg>
   <div className="flex gap-4 mt-2 flex-wrap">
    {signals.map(s => (
     <div key={s.label} className="flex items-center gap-1.5">
      <div className="w-3 h-0.5 rounded-full" style={{ background: s.color }} />
      <span className={cn("text-[10px]", legendColor ? "" : "text-muted-foreground/60")} style={legendColor ? { color: legendColor } : undefined}>{s.label}</span>
     </div>
    ))}
   </div>
  </div>
 );
};

const SeverityDot = ({ level, size = "w-2 h-2" }: { level: "risk" | "watch" | "healthy"; size?: string }) => (
 <div className={cn("rounded-full shrink-0", riskColor(level), size)} />
);

const SourceChip = ({ label }: { label: string }) => (
 <span className="text-[10px] text-muted-foreground/60 bg-secondary px-2.5 py-0.5 rounded-full">{label}</span>
);

// ─── Detail Drawer ───────────────────────────────────────────────────────────

const DetailDrawer = ({ dept, onClose }: { dept: Dept; onClose: () => void }) => {
 const n = narratives[dept.name];
 const [aiExpanded, setAiExpanded] = useState(false);
 const [aiQuery, setAiQuery] = useState("");
 const [aiAnswer, setAiAnswer] = useState<string | null>(null);
 const inputRef = useRef<HTMLInputElement>(null);

 const handleAsk = () => {
  if (!aiQuery.trim()) return;
  setAiAnswer(`Based on cross-referencing 14 data sources, ${dept.name}'s primary signal driver is ${dept.riskLevel === "risk" ? "declining manager effectiveness correlated with rising attrition markers" : dept.riskLevel === "watch" ? "a comp-to-market gap that's widening faster than peer departments" : "strong management cadence producing compounding engagement gains"}. Recommend ${n.recommendation.split(".")[0].toLowerCase()}.`);
  setAiQuery("");
 };

 return (
  <div className="w-full h-screen bg-card border-l border-border flex flex-col overflow-hidden pb-14">
   {/* Header- sticky */}
   <div className="flex items-center justify-between px-6 py-6 border-b border-border shrink-0">
    <div>
     <div className="flex items-center gap-2.5 mb-1">
      <SeverityDot level={dept.riskLevel} size="w-2 h-2" />
      <h2 className="text-[17px] font-semibold tracking-tight text-card-foreground">{dept.name}</h2>
     </div>
     <p className="text-[11px] text-muted-foreground/60">{dept.headcount} people · led by {dept.lead}</p>
    </div>
    <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary transition-colors"><X className="w-4 h-4 text-muted-foreground/50" /></button>
   </div>

   {/* Body- scrollable */}
   <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
    {/* Headline */}
    <p className="text-[15px] font-medium leading-relaxed text-card-foreground">{n.headline}</p>

    {/* Story */}
    <p className="text-[13px] leading-relaxed text-muted-foreground">{n.story}</p>

    {/* Chart */}
    <div className="bg-secondary/30 rounded-2xl p-4">
     <MultiSignalChart dept={dept} />
    </div>

    {/* Pattern insight */}
    <div>
     <p className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground/50 mb-2">Pattern</p>
     <p className="text-[13px] leading-relaxed text-muted-foreground">{n.correlations}</p>
    </div>

    {/* Recommendation */}
    <div className={cn("p-4 rounded-2xl border-l-[3px]",
     dept.riskLevel === "risk" ? "bg-risk-bg border-risk" :
     dept.riskLevel === "watch" ? "bg-watch-bg border-watch" : "bg-healthy-bg border-healthy"
    )}>
     <p className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground/50 mb-2">Recommended next step</p>
     <p className="text-[13px] leading-relaxed text-card-foreground">{n.recommendation}</p>
    </div>

    {/* Sources */}
    <div className="flex items-center gap-2 flex-wrap">
     <span className="text-[10px] text-muted-foreground/60 mr-1">Sources</span>
     {dept.sources.map(s => <SourceChip key={s} label={s} />)}
    </div>

    {/* Teams */}
    <div>
     <p className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground/50 mb-3">Teams</p>
     <div className="space-y-1.5">
      {dept.teams.map(team => (
       <div key={team.name} className="flex items-center justify-between py-2 px-3 rounded-xl bg-secondary/30">
        <span className="text-[13px] text-card-foreground">{team.name}</span>
        <span className={cn("text-[12px] font-medium tabular-nums", team.health >= 78 ? "text-healthy" : team.health >= 68 ? "text-watch" : "text-risk")}>{team.health}</span>
       </div>
      ))}
     </div>
    </div>

    {/* AI answer (if present, show in scroll area) */}
    {aiAnswer && (
     <div className="p-4 rounded-2xl bg-secondary/30">
      <p className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground/50 mb-2">Workleap</p>
      <p className="text-[13px] leading-relaxed text-card-foreground">{aiAnswer}</p>
     </div>
    )}
   </div>

   {/* Ask Workleap- sticky footer */}
   <div className="shrink-0 border-t border-border bg-card px-5 py-4 space-y-2">
    {/* Prompt suggestions */}
    {!aiExpanded && (
     <div className="flex flex-wrap gap-1.5 mb-2">
      {getAIPrompts(dept).slice(0, 2).map((prompt, i) => (
       <button
        key={i}
        onClick={() => { setAiQuery(prompt); setAiExpanded(true); setTimeout(() => inputRef.current?.focus(), 50); }}
        className="text-[10px] px-2.5 py-1 rounded-full bg-secondary/60 text-muted-foreground/60 hover:text-card-foreground hover:bg-secondary transition-colors truncate max-w-full"
       >
        {prompt.length > 45 ? prompt.slice(0, 45) + "…" : prompt}
       </button>
      ))}
     </div>
    )}
    <div className="flex gap-2">
     <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border bg-card">
      <Sparkles className="w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />
      <input
       ref={inputRef}
       value={aiQuery}
       onChange={e => { setAiQuery(e.target.value); setAiExpanded(true); }}
       onKeyDown={e => e.key === "Enter" && handleAsk()}
       placeholder={`Ask about ${dept.name}…`}
       className="flex-1 text-[13px] bg-transparent outline-none text-card-foreground placeholder:text-muted-foreground/50"
      />
     </div>
     <button onClick={handleAsk} className="px-4 py-2.5 rounded-xl text-[12px] font-medium hover:opacity-90 transition-opacity shrink-0" style={{ background: "#2545FF", color: "#fff" }}>Ask</button>
    </div>
   </div>
  </div>
 );
};

// ─── Sidebar ─────────────────────────────────────────────────────────────────

const Sidebar = ({ onNavigate }: { onNavigate?: (target: string) => void }) => {
 const { theme, toggle } = useTheme();

 return (
  <div className="w-[220px] bg-sidebar border-r border-sidebar-border flex flex-col shrink-0 h-screen overflow-y-auto">
   {/* Logo */}
   <div className="px-5 pt-7 pb-6">
    <div className="text-[15px] font-semibold tracking-tight text-sidebar-foreground">Workleap</div>
    <div className="text-[10px] tracking-wide text-muted-foreground mt-0.5">Intelligence</div>
   </div>

   {/* Nav - Nadia's bespoke nav */}
   <div className="px-3 py-1">
    <div className="text-[13px] px-2.5 py-2 bg-primary/[0.06] rounded-lg text-sidebar-foreground font-medium mb-0.5 cursor-pointer">Home</div>
    <div
     onClick={() => onNavigate?.("people")}
     className="text-[13px] px-2.5 py-2 text-muted-foreground rounded-lg mb-0.5 cursor-pointer hover:bg-foreground/[0.03] transition-colors"
    >People</div>
    <div
     onClick={() => onNavigate?.("planning")}
     className="text-[13px] px-2.5 py-2 text-muted-foreground rounded-lg mb-0.5 cursor-pointer hover:bg-foreground/[0.03] transition-colors"
    >Org & Planning</div>
   </div>

   {/* Bottom: settings, dark mode, user */}
   <div className="mt-auto pb-14">
    {/* Settings */}
    <div className="px-5 py-3">
     <div className="text-[13px] text-muted-foreground cursor-pointer hover:text-sidebar-foreground transition-colors flex items-center gap-2">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
      Settings
     </div>
    </div>
    {/* Dark mode toggle */}
    <div className="px-5 py-3 flex items-center justify-between">
     <span className="text-[13px] text-muted-foreground">Dark mode</span>
     <button
      onClick={toggle}
      className="relative w-9 h-5 rounded-full transition-colors duration-200"
      style={{ background: theme === "dark" ? "#6C5CE7" : "#d1d5db" }}
     >
      <span
       className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200"
       style={{ transform: theme === "dark" ? "translateX(16px)" : "translateX(0)" }}
      />
     </button>
    </div>
    {/* User */}
    <div className="px-5 py-4 flex items-center gap-3 border-t border-sidebar-border">
     <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0" style={{ background: "#B4ABFF30", color: "#6C5CE7" }}>NR</div>
     <div>
      <div className="text-[13px] font-medium text-sidebar-foreground leading-tight">Nadia Rousseau</div>
      <div className="text-[11px] text-muted-foreground">HR Admin</div>
     </div>
    </div>
   </div>
  </div>
 );
};

// ─── AI Summon Bar ───────────────────────────────────────────────────────────

const AskWorkleapBar = () => {
 const inputRef = useRef<HTMLInputElement>(null);
 const [expanded, setExpanded] = useState(false);
 const [query, setQuery] = useState("");
 const [answer, setAnswer] = useState<string | null>(null);

 useEffect(() => {
  const handler = (e: KeyboardEvent) => {
   if ((e.metaKey || e.ctrlKey) && e.key === "k") {
    e.preventDefault();
    setExpanded(true);
    setTimeout(() => inputRef.current?.focus(), 80);
   }
  };
  window.addEventListener("keydown", handler);
  return () => window.removeEventListener("keydown", handler);
 }, []);

 const handleSubmit = () => {
  if (!query.trim()) return;
  setAnswer("Engineering's turnover risk is driven by 3 converging signals: declining Slack activity (3 weeks), 2 missed skip-levels, and Jira velocity down 15%. Recommend a skip-level check-in with Sarah Chen this week.");
  setQuery("");
 };

 return (
  <div className="mt-8">
   <div
    onClick={!expanded ? () => { setExpanded(true); setTimeout(() => inputRef.current?.focus(), 80); } : undefined}
    className={cn(
     "flex items-center gap-2.5 bg-card border border-border transition-all duration-300",
     expanded ? "rounded-2xl px-5 py-4 w-full cursor-text shadow-sm" : "rounded-full px-5 py-3 w-fit cursor-pointer hover:shadow-sm"
    )}
   >
    <Sparkles className="w-4 h-4 text-muted-foreground/60 shrink-0" />
    {expanded ? (
     <input
      ref={inputRef}
      value={query}
      onChange={e => setQuery(e.target.value)}
      onKeyDown={e => {
       if (e.key === "Enter") handleSubmit();
       if (e.key === "Escape") { setExpanded(false); setQuery(""); }
      }}
      placeholder="Ask anything about your org..."
      className="flex-1 text-[13px] bg-transparent outline-none text-card-foreground placeholder:text-muted-foreground"
     />
    ) : (
     <span className="text-[13px] text-muted-foreground">Ask Workleap</span>
    )}
    <kbd className="text-[10px] text-muted-foreground/60 bg-secondary px-2 py-0.5 rounded-md shrink-0">
     {expanded ? "esc" : "⌘K"}
    </kbd>
   </div>
   {answer && (
    <div className="mt-3 p-4 bg-card border border-border rounded-2xl">
     <p className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground/60 mb-2">Workleap</p>
     <p className="text-[13px] leading-relaxed text-card-foreground">{answer}</p>
    </div>
   )}
  </div>
 );
};

const SignalChip = ({ label, level }: { label: string; level: "risk" | "watch" | "healthy" }) => (
 <span className={cn(
  "inline-flex items-center gap-1 text-[10px] leading-tight px-2.5 py-1 rounded-full",
  level === "risk" ? "bg-risk-bg text-risk" :
  level === "watch" ? "bg-watch-bg text-watch" : "bg-healthy-bg text-healthy"
 )}>
  {label}
 </span>
);

// ─────────────────────────────────────────────────────────────────────────────
// TLDR mini data widgets - sparklines with hover share action
// ─────────────────────────────────────────────────────────────────────────────

const MiniSparkline = ({ data, color, width = 100, height = 28 }: { data: number[]; color: string; width?: number; height?: number }) => {
 const min = Math.min(...data);
 const max = Math.max(...data);
 const range = max - min || 1;
 const pad = 2;
 const points = data.map((v, i) =>
  `${pad + (i / (data.length - 1)) * (width - pad * 2)},${pad + (1 - (v - min) / range) * (height - pad * 2)}`
 ).join(" ");
 const lastPt = points.split(" ").pop()!.split(",");
 return (
  <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" style={{ display: "block" }}>
   <polyline points={points} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.6" />
   <circle cx={parseFloat(lastPt[0])} cy={parseFloat(lastPt[1])} r="2.5" fill={color} opacity="0.9" />
  </svg>
 );
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TldrDataWidgets = ({ departments, monoFont, onShare }: { departments: any[]; monoFont: React.CSSProperties; onShare?: (metric: string) => void }) => {
 const eng = departments.find((d: any) => d.name === "Engineering")!;
 const [hoveredWidget, setHoveredWidget] = useState<string | null>(null);

 const shareIcon = (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
   <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
   <polyline points="16 6 12 2 8 6" />
   <line x1="12" y1="2" x2="12" y2="15" />
  </svg>
 );

 const widget = (metric: string, label: string, value: string | number, delta: number, trendData: number[], isUp: boolean, lineColor: string, deltaColor: string) => {
  const isHovered = hoveredWidget === metric;
  const deltaStr = isUp ? `+${Math.abs(delta)}` : `${delta}`;
  return (
   <div
    className="flex-1 rounded-lg px-3.5 py-3 relative cursor-default transition-all duration-200"
    style={{
     background: "rgba(255,255,255,0.06)",
     border: "1px solid rgba(255,255,255,0.10)",
     ...(isHovered ? { background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.16)" } : {}),
    }}
    onMouseEnter={() => setHoveredWidget(metric)}
    onMouseLeave={() => setHoveredWidget(null)}
   >
    <div className="flex items-center justify-between mb-1.5">
     <span className="text-[9px] font-medium tracking-[0.15em] uppercase" style={{ ...monoFont, color: "rgba(255,255,255,0.45)" }}>{label}</span>
     <div className="flex items-center gap-1.5">
      <span className="text-[12px] font-semibold" style={{ ...monoFont, color: "rgba(255,255,255,0.88)" }}>
       {value}{metric === "turnover" ? "%" : ""}
       <span className="text-[9px] ml-1" style={{ color: deltaColor }}>{deltaStr}</span>
      </span>
     </div>
    </div>
    <div className="flex items-end justify-between gap-2">
     <MiniSparkline data={trendData} color={lineColor} />
     <span className="text-[9px] shrink-0" style={{ ...monoFont, color: "rgba(255,255,255,0.3)" }}>12mo</span>
    </div>
    {/* Share action - bottom right, opaque, below sparkline */}
    <div
     className="flex justify-end mt-2 transition-all duration-200"
     style={{ opacity: isHovered ? 1 : 0, maxHeight: isHovered ? 24 : 0, overflow: "hidden", transition: "opacity 0.2s ease, max-height 0.2s ease" }}
    >
     <button
      onClick={(e) => { e.stopPropagation(); onShare?.(metric); }}
      className="flex items-center gap-1.5 px-2 py-1 rounded-md transition-colors"
      style={{
       background: "rgba(255,255,255,0.15)",
       color: "rgba(255,255,255,0.85)",
       fontSize: 9,
       fontFamily: monoFont.fontFamily,
       border: "1px solid rgba(255,255,255,0.12)",
       cursor: "pointer",
       backdropFilter: "blur(8px)",
      }}
      title="Share this data point"
     >
      {shareIcon}
      <span>Share</span>
     </button>
    </div>
   </div>
  );
 };

 return (
  <div className="flex gap-3 w-full">
   {widget("engagement", "Engagement", eng.engagement, eng.engagementDelta, eng.trends.engagement, false, "rgba(255,255,255,0.9)", "#ef4444")}
   {widget("turnover", "Turnover", eng.turnover, eng.turnoverDelta, eng.trends.turnover, true, "#FF6B6B", "#FF6B6B")}
  </div>
 );
};

// ═════════════════════════════════════════════════════════════════════════════
// VARIANT 1: EDITORIAL- Clean editorial layout with drawer details
// ═════════════════════════════════════════════════════════════════════════════

const V3Editorial = ({ onToggleActivity, drawerOpen = false }: { onSelectDept?: (name: string) => void; onToggleActivity: () => void; selectedDept?: string | null; drawerOpen?: boolean; }) => {
 const [expandedDept, setExpandedDept] = useState<string | null>(null);
 const [expandVisible, setExpandVisible] = useState(false);
 const [scheduleModal, setScheduleModal] = useState<{ deptName: string; action: NarrativeData["action"] } | null>(null);
 const [actionToast, setActionToast] = useState<string | null>(null);
 const [completedActions, setCompletedActions] = useState<Record<string, { type: ActionType; summary: string; slot?: string }>>({});
 const [agendaModal, setAgendaModal] = useState<{ deptName: string; lead: string } | null>(null);
 const [shareModal, setShareModal] = useState<{ metric: string } | null>(null);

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

 const openDept = (name: string) => {
  setExpandedDept(name);
  requestAnimationFrame(() => requestAnimationFrame(() => setExpandVisible(true)));
 };
 const closeDept = () => {
  setExpandVisible(false);
  setTimeout(() => setExpandedDept(null), 300);
 };

 const expandedDeptData = expandedDept ? departments.find(d => d.name === expandedDept) : null;
 const expandedNarrative = expandedDept ? narratives[expandedDept] : null;
 const [aiQuery, setAiQuery] = useState("");
 const [aiAnswer, setAiAnswer] = useState<string | null>(null);
 const [aiVisible, setAiVisible] = useState(false);
 const [spotlightFocused, setSpotlightFocused] = useState(false);
 const inputRef = useRef<HTMLInputElement>(null);

 const monoLabel = "text-[10px] font-medium tracking-[0.2em] uppercase";
 const monoFont: React.CSSProperties = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };

 // Spotlight-style: focus the input, expand container
 const focusSpotlight = () => {
  setSpotlightFocused(true);
  setTimeout(() => inputRef.current?.focus(), 60);
 };

 // ⌘K to open, Escape to close (global handlers)
 useEffect(() => {
  const handler = (e: KeyboardEvent) => {
   if ((e.metaKey || e.ctrlKey) && e.key === "k") {
    e.preventDefault();
    focusSpotlight();
   }
   if (e.key === "Escape" && (spotlightFocused || aiAnswer)) {
    e.preventDefault();
    setAiQuery("");
    dismissAnswer();
    setSpotlightFocused(false);
    inputRef.current?.blur();
   }
  };
  window.addEventListener("keydown", handler);
  return () => window.removeEventListener("keydown", handler);
 }, [spotlightFocused, aiAnswer]);

 const handleAsk = (q: string) => {
  const trimmed = q.trim();
  if (!trimmed) return;
  const l = trimmed.toLowerCase();
  const answer =
   l.includes("engineer") ? "Engineering's declining trajectory is primarily driven by the management layer- manager effectiveness dropped 6pts over 12 months, and engagement followed on a 4-week delay. Recommend stay interviews for the 3 flagged individuals and a skip-level with Sarah Chen this week." :
   l.includes("comp") || l.includes("sales") ? "The Sales comp-to-market gap has widened to 12% below benchmark. With performance at 82%, this is a classic retention risk pattern. Prioritize the comp review before the cycle opens- the cost of adjusting bands now is far lower than backfilling senior reps." :
   l.includes("meeting") || l.includes("sarah") ? "I can draft a skip-level agenda for Sarah Chen based on the open feedback themes from Engineering. The key topics would be: management cadence gaps, the 3 flagged attrition risks, and the Jira velocity decline. Want me to schedule it?" :
   l.includes("market") || l.includes("cs") || l.includes("success") ? "Both Marketing and CS show strong upward trajectories. The common driver is management effectiveness- Priya (85) and James (82) both invested in team connection. This pattern is replicable across other departments." :
   "The strongest predictor of department health is manager effectiveness. Departments scoring above 82 show compounding engagement gains. Focus intervention on Engineering and Finance management layers for maximum impact.";

  // Animate: set answer, trigger CSS transition
  setAiAnswer(answer);
  setAiVisible(false);
  // Small delay so the DOM mounts, then trigger the transition
  requestAnimationFrame(() => {
   requestAnimationFrame(() => {
    setAiVisible(true);
   });
  });
 };

 // Suggestion chip click: type it into the input first (like Spotlight), then submit
 const handleSuggestion = (label: string) => {
  focusSpotlight();
  setAiQuery("");
  // Animate the text appearing character by character (fast typewriter)
  let i = 0;
  const interval = setInterval(() => {
   i++;
   setAiQuery(label.slice(0, i));
   if (i >= label.length) {
    clearInterval(interval);
    // Small pause, then submit
    setTimeout(() => handleAsk(label), 300);
   }
  }, 18);
 };

 const dismissAnswer = () => {
  setAiVisible(false);
  setTimeout(() => { setAiAnswer(null); }, 250);
 };

 // Suggestion chips- subtle contextual actions
 const suggestions = [
  { icon: "📊", label: "Compare engineering to the rest of the org" },
  { icon: "📅", label: "Schedule a meeting with Sarah Chen" },
 ];

 // Helper to render inline expanded detail content inside a tile
 const renderDeptDetail = (deptData: typeof departments[0], narrative: NarrativeData) => (
  <div
   className="overflow-hidden"
   style={{
    maxHeight: expandVisible ? 900 : 0,
    opacity: expandVisible ? 1 : 0,
    transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease 0.1s",
   }}
  >
   <div className="space-y-5" style={{ paddingTop: 20 }}>
    {/* Recommendation with action button - transforms after action taken */}
    {completedActions[deptData.name] ? (
     <div className="p-5 rounded-xl border-l-[3px] bg-healthy-bg border-healthy" style={{ transition: "background 0.4s ease, border-color 0.4s ease" }}>
      <div className="flex items-center gap-2 mb-1.5">
       <div className="w-4 h-4 rounded-full bg-healthy/20 flex items-center justify-center shrink-0">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--healthy))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
       </div>
       <p className={cn(monoLabel, "text-healthy")} style={monoFont}>
        {completedActions[deptData.name].type === "schedule" ? "Scheduled" : "Done"}
       </p>
      </div>
      <p className="text-[13px] leading-relaxed text-foreground/80 mb-1">{completedActions[deptData.name].summary}</p>
      {completedActions[deptData.name].slot && (
       <p className="text-[12px] text-muted-foreground mb-3">{completedActions[deptData.name].slot}</p>
      )}
      {completedActions[deptData.name].type === "schedule" && (
       <button
        onClick={(e) => { e.stopPropagation(); setAgendaModal({ deptName: deptData.name, lead: deptData.lead }); }}
        className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-lg bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.12] transition-all duration-200"
       >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
        Generate agenda for this meeting
       </button>
      )}
     </div>
    ) : (
     <div className={cn("p-5 rounded-xl border-l-[3px]",
      deptData.riskLevel === "risk" ? "bg-risk-bg border-risk" :
      deptData.riskLevel === "watch" ? "bg-watch-bg border-watch" : "bg-healthy-bg border-healthy"
     )}>
      <p className={cn(monoLabel, "text-muted-foreground/50 mb-1.5")} style={monoFont}>Recommended next step</p>
      <p className="text-[13px] leading-relaxed text-foreground mb-3">{narrative.recommendation}</p>
      <button
       onClick={(e) => { e.stopPropagation(); handleAction(deptData.name, narrative.action); }}
       className={cn(
        "inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-lg transition-all duration-200",
        narrative.action.type === "auto"
         ? "bg-primary text-primary-foreground hover:opacity-90"
         : "bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.12]"
       )}
      >
       {narrative.action.type === "schedule" && (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
       )}
       {narrative.action.type === "auto" && (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
       )}
       {narrative.action.label}
      </button>
     </div>
    )}

    {/* Signals + Chart - 50/50 layout */}
    <div className="grid grid-cols-2 gap-6 items-start">
     <div className="space-y-2">
      <p className={cn(monoLabel, "text-muted-foreground/50 mb-1")} style={monoFont}>Converging signals</p>
      {(signalBullets[deptData.name] || []).map((bullet, i) => (
       <div key={i} className="flex items-baseline gap-2">
        <span className="text-muted-foreground/30 text-[10px] shrink-0">-</span>
        <p className="text-[12px] leading-snug text-muted-foreground">{bullet}</p>
       </div>
      ))}
     </div>
     <div className="bg-secondary/30 rounded-xl p-3" style={{ animation: "chartGrow 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both" }}>
      <MultiSignalChart dept={deptData} />
     </div>
    </div>

    {/* Sources + Teams */}
    <div className="flex items-center gap-5 flex-wrap pt-3 border-t border-border/30">
     <div className="flex items-center gap-2 flex-wrap">
      <span className="text-[10px] text-muted-foreground/50 mr-1">Sources</span>
      {deptData.sources.map(s => <SourceChip key={s} label={s} />)}
     </div>
     <div className="flex items-center gap-2 flex-wrap">
      <span className="text-[10px] text-muted-foreground/50 mr-1">Teams</span>
      {deptData.teams.map(team => (
       <span key={team.name} className="text-[10px] bg-secondary px-2.5 py-0.5 rounded-full">
        <span className="text-muted-foreground/60">{team.name}</span>
        <span className={cn("ml-1.5 font-medium tabular-nums", team.health >= 78 ? "text-healthy" : team.health >= 68 ? "text-watch" : "text-risk")}>{team.health}</span>
       </span>
      ))}
     </div>
    </div>
   </div>
  </div>
 );

 return (
  <>
  <div style={{ maxWidth: drawerOpen ? "100%" : undefined, transition: "max-width 0.35s cubic-bezier(0.4, 0, 0.2, 1)", paddingBottom: 64 }} className={cn("mx-auto relative", drawerOpen ? "" : "max-w-full lg:max-w-[85%] xl:max-w-[70%]")}>

   {/* ─── Editorial header with Activity Log ─── */}
   <div className="flex items-baseline justify-between mb-14">
    <div className="flex items-baseline gap-4">
     <div className="flex items-center gap-2 self-center">
      <Leaf className="w-5 h-5 text-foreground opacity-70" />
      <span className="text-[15px] font-semibold tracking-tight text-foreground">Urban Wonders</span>
     </div>
     <div className="w-px h-8 bg-border self-center" />
     <h1 className="text-[42px] leading-none tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>Home</h1>
     <span className={cn(monoLabel, "text-muted-foreground/50 self-center ml-1")} style={monoFont}>MAR 16, 2026</span>
    </div>
    <button
     onClick={onToggleActivity}
     className="flex items-center gap-1.5 self-center px-3 py-1.5 rounded-lg border border-border/60 hover:border-border hover:bg-foreground/[0.03] transition-all text-muted-foreground/50 hover:text-muted-foreground/80"
    >
     <Sparkles className="w-3.5 h-3.5" />
     <span className="text-[12px] font-medium">Log</span>
    </button>
   </div>

   {/* ─── THE TL;DR- Dark hero tile, expands in-place ─── */}
   <div className="mb-8" style={{ opacity: expandedDept && expandedDept !== "Engineering" ? 0.3 : 1, transition: "opacity 0.3s ease" }}>
    <div
     className={cn(
      "w-full text-left bg-ai-tile rounded-2xl transition-all duration-300",
      expandedDept === "Engineering" ? "shadow-lg" : "cursor-pointer group hover:shadow-lg"
     )}
    >
     <div
      className={cn("p-8", expandedDept && expandedDept !== "Engineering" ? "opacity-30" : "")}
      style={{ transition: "opacity 0.3s ease" }}
      onClick={() => expandedDept === "Engineering" ? closeDept() : openDept("Engineering")}
     >
      <div className="flex items-start justify-between mb-5">
       <span className={cn(monoLabel, "text-ai-tile-muted")} style={monoFont}>THE TL;DR</span>
       <svg
        width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        className="text-ai-tile-muted transition-transform duration-300"
        style={{ transform: expandedDept === "Engineering" ? "rotate(90deg)" : "rotate(0deg)" }}
       >
        <polyline points="9 18 15 12 9 6" />
       </svg>
      </div>
      <p className="text-[22px] font-semibold leading-snug text-ai-tile-foreground mb-5" style={{ fontFamily: "var(--font-editorial-wide)" }}>
       Engineering needs your attention this week. Turnover signals are converging, and the Q1 comp review opens Monday.
      </p>
      <div className="flex items-start gap-2 mb-5">
       <SeverityDot level="risk" size="w-2.5 h-2.5 mt-[5px] shrink-0" />
       <p className="text-[14px] font-medium leading-relaxed text-ai-tile-foreground/90">
        3 flight risks flagged in Engineering. Manager effectiveness is dropping, and engagement is following.
       </p>
      </div>
      {/* Mini data widgets - animate out when expanding */}
      <div
       style={{
        maxHeight: expandedDept === "Engineering" ? 0 : 80,
        opacity: expandedDept === "Engineering" ? 0 : 1,
        transform: expandedDept === "Engineering" ? "scale(1.02) translateY(-8px)" : "scale(1) translateY(0)",
        transition: "max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease, transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        overflow: "hidden",
       }}
      >
       <TldrDataWidgets departments={departments} monoFont={monoFont} onShare={(metric) => setShareModal({ metric })} />
      </div>
     </div>
     {/* Expanded detail inside the dark tile */}
     {expandedDept === "Engineering" && expandedDeptData && expandedNarrative && (
      <div className="px-8 pb-8">
       <div
        className="overflow-hidden"
        style={{
         maxHeight: expandVisible ? 900 : 0,
         opacity: expandVisible ? 1 : 0,
         transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease 0.1s",
        }}
       >
        <div className="border-t border-ai-tile-foreground/10 pt-6 space-y-5">
         {/* Recommendation with action - transforms after action taken */}
         {completedActions["Engineering"] ? (
          <div className="p-5 rounded-xl bg-ai-tile-foreground/[0.06] border-l-[3px] border-healthy" style={{ transition: "border-color 0.4s ease" }}>
           <div className="flex items-center gap-2 mb-1.5">
            <div className="w-4 h-4 rounded-full bg-healthy/20 flex items-center justify-center shrink-0">
             <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--healthy))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <p className={cn(monoLabel, "text-healthy")} style={monoFont}>Scheduled</p>
           </div>
           <p className="text-[13px] leading-relaxed text-ai-tile-foreground/80 mb-1">{completedActions["Engineering"].summary}</p>
           {completedActions["Engineering"].slot && (
            <p className="text-[12px] text-ai-tile-foreground/50 mb-3">{completedActions["Engineering"].slot}</p>
           )}
           <button
            onClick={(e) => { e.stopPropagation(); setAgendaModal({ deptName: "Engineering", lead: "Sarah Chen" }); }}
            className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-lg bg-white/10 text-ai-tile-foreground hover:bg-white/15 transition-all duration-200"
           >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            Generate agenda for this meeting
           </button>
          </div>
         ) : (
          <div className="p-5 rounded-xl bg-ai-tile-foreground/[0.06] border-l-[3px] border-risk">
           <p className={cn(monoLabel, "text-ai-tile-muted mb-1.5")} style={monoFont}>Recommended next step</p>
           <p className="text-[13px] leading-relaxed text-ai-tile-foreground/90 mb-3">{expandedNarrative.recommendation}</p>
           <button
            onClick={(e) => { e.stopPropagation(); handleAction("Engineering", expandedNarrative.action); }}
            className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-lg bg-white/10 text-ai-tile-foreground hover:bg-white/15 transition-all duration-200"
           >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            {expandedNarrative.action.label}
           </button>
          </div>
         )}

         {/* Signals + Chart - 50/50 layout */}
         <div className="grid grid-cols-2 gap-6 items-start">
          <div className="space-y-2">
           <p className={cn(monoLabel, "text-ai-tile-muted mb-1")} style={monoFont}>Converging signals</p>
           {(signalBullets[expandedDeptData.name] || []).map((bullet: string, i: number) => (
            <div key={i} className="flex items-baseline gap-2">
             <span className="text-ai-tile-foreground/20 text-[10px] shrink-0">-</span>
             <p className="text-[12px] leading-snug text-ai-tile-foreground/70">{bullet}</p>
            </div>
           ))}
          </div>
          <div className="bg-ai-tile-foreground/[0.06] rounded-xl p-3" style={{ animation: "chartGrow 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both" }}>
           <MultiSignalChart dept={expandedDeptData} darkBg />
          </div>
         </div>

         {/* Sources + Teams */}
         <div className="flex items-center gap-5 flex-wrap pt-3 border-t border-ai-tile-foreground/10">
          <div className="flex items-center gap-2 flex-wrap">
           <span className="text-[10px] text-ai-tile-muted mr-1">Sources</span>
           {expandedDeptData.sources.map(s => (
            <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-ai-tile-foreground/10 text-ai-tile-foreground/60">{s}</span>
           ))}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
           <span className="text-[10px] text-ai-tile-muted mr-1">Teams</span>
           {expandedDeptData.teams.map(team => (
            <span key={team.name} className="text-[10px] bg-ai-tile-foreground/10 px-2.5 py-0.5 rounded-full">
             <span className="text-ai-tile-foreground/60">{team.name}</span>
             <span className={cn("ml-1.5 font-medium tabular-nums", team.health >= 78 ? "text-healthy" : team.health >= 68 ? "text-watch" : "text-risk")}>{team.health}</span>
            </span>
           ))}
          </div>
         </div>
        </div>
       </div>
      </div>
     )}
    </div>
   </div>

   {/* ─── Ask Workleap- Spotlight-style unified panel ─── */}
   <div className="relative z-20 mb-10" style={{ opacity: expandedDept && expandedDept !== "Engineering" ? 0.3 : 1, transition: "opacity 0.3s ease", pointerEvents: expandedDept && expandedDept !== "Engineering" ? "none" : "auto" }}>
    {/* The unified Spotlight container */}
    <div
     onClick={!spotlightFocused ? focusSpotlight : undefined}
     className={cn(
      "border transition-all duration-300 ease-out overflow-hidden",
      spotlightFocused || aiAnswer
       ? "rounded-2xl border-border/60 shadow-2xl shadow-black/10 backdrop-blur-xl bg-card/95"
       : "rounded-2xl border-border bg-card cursor-pointer hover:border-foreground/10 hover:shadow-sm"
     )}
     style={spotlightFocused || aiAnswer ? { backdropFilter: "blur(24px) saturate(1.5)", WebkitBackdropFilter: "blur(24px) saturate(1.5)" } : undefined}
    >
     {/* Input row */}
     <div className={cn(
      "flex items-center gap-2.5 px-5 transition-all duration-300 ease-out",
      spotlightFocused || aiAnswer ? "py-4" : "py-3.5"
     )}>
      <Sparkles className={cn("w-4 h-4 shrink-0 transition-colors duration-300", spotlightFocused ? "text-primary/60" : "text-muted-foreground/60")} />
      <input
       ref={inputRef}
       value={aiQuery}
       onChange={e => setAiQuery(e.target.value)}
       onFocus={() => setSpotlightFocused(true)}
       onBlur={() => { if (!aiQuery && !aiAnswer) setTimeout(() => setSpotlightFocused(false), 200); }}
       onKeyDown={e => {
        if (e.key === "Enter") handleAsk(aiQuery);
       }}
       placeholder="Ask Workleap anything..."
       className="flex-1 text-[13px] bg-transparent outline-none text-card-foreground placeholder:text-muted-foreground/50"
      />
      <kbd className={cn("text-[10px] bg-secondary/60 px-2 py-0.5 rounded-md shrink-0 transition-opacity duration-200", spotlightFocused ? "text-muted-foreground/50" : "text-muted-foreground/60")}>
       {spotlightFocused || aiAnswer ? "esc" : "⌘K"}
      </kbd>
     </div>

     {/* Suggestion chips- always visible when no answer, inside the panel */}
     <div className={cn(
      "transition-all duration-300 ease-out overflow-hidden",
      !aiAnswer ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
     )}>
      <div className="border-t border-border/40 px-5 py-3 flex items-center gap-5">
       {suggestions.map((s, i) => (
        <button
         key={i}
         onClick={(e) => { e.stopPropagation(); handleSuggestion(s.label); }}
         className="flex items-center gap-1.5 text-[11px] text-muted-foreground/60 hover:text-card-foreground transition-colors"
        >
         <span className="text-[10px]">{s.icon}</span>
         <span>{s.label}</span>
        </button>
       ))}
      </div>
     </div>

     {/* AI answer (replaces suggestions when answer arrives) */}
     <div className={cn(
      "transition-all duration-300 ease-out overflow-hidden",
      aiAnswer ? (aiVisible ? "max-h-[400px] opacity-100" : "max-h-[400px] opacity-0") : "max-h-0 opacity-0"
     )}>
      <div className="border-t border-border/40 px-5 py-4">
       <div className={cn("transition-all duration-300 ease-out", aiVisible ? "translate-y-0" : "-translate-y-1")}>
        <div className="flex items-start gap-3">
         <Sparkles className="w-3.5 h-3.5 text-primary/50 shrink-0 mt-0.5" />
         <div className="flex-1 min-w-0">
          <span className={cn(monoLabel, "text-muted-foreground/60")} style={monoFont}>Workleap</span>
          <p className="text-[13px] leading-relaxed text-card-foreground mt-2">{aiAnswer}</p>
         </div>
        </div>
        <div className="flex items-center justify-end mt-3">
         <button onClick={dismissAnswer} className="text-[10px] text-muted-foreground/50 hover:text-muted-foreground/60 transition-colors">Dismiss</button>
        </div>
       </div>
      </div>
     </div>
    </div>
   </div>

   {/* ─── THIS WEEK ─── */}
   {(() => {
    // Mixed content items - department signals alongside cross-domain HR tasks
    const thisWeekItems = [
     {
      id: "sales-comp",
      severity: "watch" as const,
      headline: "Sales comp gap widening - 12% below market for senior reps.",
      deptName: "Sales",
     },
     {
      id: "comp-review",
      severity: "info" as const,
      headline: "Q1 comp review cycle opens Monday. 4 departments, 203 employees.",
     },
     {
      id: "finance-mgmt",
      severity: "watch" as const,
      headline: "Finance has a quiet management gap forming. Same early pattern as Engineering.",
      deptName: "Finance",
     },
     {
      id: "new-hires",
      severity: "info" as const,
      headline: "2 new hires starting next week - onboarding checklists are 70% ready.",
     },
    ];

    const expandedItem = expandedDept; // reuse expandedDept state for item IDs too

    return (
     <div className="mb-8">
      <span className={cn(monoLabel, "text-muted-foreground/50 mb-4 block")} style={{ ...monoFont, opacity: expandedItem && expandedItem !== "Engineering" && !thisWeekItems.some(i => i.id === expandedItem || i.deptName === expandedItem) ? 0.3 : 1, transition: "opacity 0.3s ease" }}>THIS WEEK</span>
      <div className="space-y-2">
       {thisWeekItems.map(item => {
        const isThisExpanded = expandedItem === (item.deptName || item.id);
        const isFaded = expandedItem && !isThisExpanded && expandedItem !== "Engineering";
        const deptData = item.deptName ? departments.find(d => d.name === item.deptName) : null;
        const narrative = item.deptName ? narratives[item.deptName] : null;

        const headerRow = (
         <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
           <SeverityDot level={item.severity === "info" ? "healthy" : item.severity} size="w-2.5 h-2.5" />
           <span className="text-[14px] leading-relaxed text-card-foreground">{item.headline}</span>
          </div>
          <svg
           width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
           className="text-muted-foreground/50 transition-transform duration-300 shrink-0"
           style={{ transform: isThisExpanded ? "rotate(90deg)" : "rotate(0deg)" }}
          >
           <polyline points="9 18 15 12 9 6" />
          </svg>
         </div>
        );

        if (isThisExpanded) {
         return (
          <div key={item.id} className="relative" style={{ zIndex: 20 }}>
           <div
            className={cn("absolute top-0 left-0 right-0 bg-card border rounded-2xl px-6 py-5 shadow-xl cursor-pointer", item.severity === "watch" ? "border-watch/30" : "border-border")}
            onClick={() => closeDept()}
           >
            {headerRow}
            {/* Expanded detail depends on item type */}
            {deptData && narrative ? (
             renderDeptDetail(deptData, narrative)
            ) : item.id === "comp-review" ? (
             <div
              className="overflow-hidden"
              style={{
               maxHeight: expandVisible ? 900 : 0,
               opacity: expandVisible ? 1 : 0,
               transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease 0.1s",
              }}
             >
              <div className="space-y-4" style={{ paddingTop: 20 }}>
               <div className="p-5 rounded-xl border-l-[3px] bg-primary/[0.04] border-primary">
                <p className={cn(monoLabel, "text-muted-foreground/50 mb-1.5")} style={monoFont}>Opens in 3 days</p>
                <p className="text-[13px] leading-relaxed text-foreground mb-2">
                 The Q1 compensation review covers all 203 employees across 4 departments. Sales and Engineering have the widest comp-to-market gaps and should be prioritized.
                </p>
                <p className="text-[12px] text-muted-foreground mb-3">
                 Last cycle took 3.2 weeks to close. Budget approved: $420K adjustment pool.
                </p>
                <div className="flex items-center gap-3">
                 <button className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-lg bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.12] transition-all duration-200"
                  onClick={(e) => e.stopPropagation()}
                 >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  Open in Workleap Comp
                 </button>
                </div>
               </div>
               {/* Departments needing attention */}
               <div className="grid grid-cols-2 gap-3">
                {[
                 { name: "Sales", gap: "12% below", urgency: "High" },
                 { name: "Engineering", gap: "8% below", urgency: "High" },
                 { name: "Finance", gap: "4% below", urgency: "Medium" },
                 { name: "Marketing", gap: "On target", urgency: "Low" },
                ].map(d => (
                 <div key={d.name} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                  <div>
                   <p className="text-[12px] font-medium text-card-foreground">{d.name}</p>
                   <p className="text-[11px] text-muted-foreground">{d.gap}</p>
                  </div>
                  <span className={cn("text-[9px] font-medium px-2 py-0.5 rounded-full", d.urgency === "High" ? "bg-risk/10 text-risk" : d.urgency === "Medium" ? "bg-watch/10 text-watch" : "bg-healthy/10 text-healthy")} style={monoFont}>
                   {d.urgency}
                  </span>
                 </div>
                ))}
               </div>
               <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-border/30">
                <span className="text-[10px] text-muted-foreground/50 mr-1">Sources</span>
                <SourceChip label="Workleap Comp" />
                <SourceChip label="HiBob" />
                <SourceChip label="Market data" />
               </div>
              </div>
             </div>
            ) : item.id === "new-hires" ? (
             <div
              className="overflow-hidden"
              style={{
               maxHeight: expandVisible ? 900 : 0,
               opacity: expandVisible ? 1 : 0,
               transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease 0.1s",
              }}
             >
              <div className="space-y-4" style={{ paddingTop: 20 }}>
               <div className="p-5 rounded-xl border-l-[3px] bg-primary/[0.04] border-primary">
                <p className={cn(monoLabel, "text-muted-foreground/50 mb-1.5")} style={monoFont}>Starting March 20</p>
                <p className="text-[13px] leading-relaxed text-foreground mb-2">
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
                  <div key={i} className="flex items-center gap-2">
                   <div className={cn("w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0", t.done ? "border-healthy bg-healthy/10" : "border-muted-foreground/20")}>
                    {t.done && <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--healthy))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                   </div>
                   <span className={cn("text-[12px]", t.done ? "text-muted-foreground line-through" : "text-card-foreground")}>{t.task}</span>
                  </div>
                 ))}
                </div>
                {/* Progress bar */}
                <div className="mt-4">
                 <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] text-muted-foreground/50" style={monoFont}>Onboarding readiness</span>
                  <span className="text-[10px] font-medium text-card-foreground" style={monoFont}>2 of 5</span>
                 </div>
                 <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-watch rounded-full transition-all duration-500" style={{ width: "40%" }} />
                 </div>
                </div>
               </div>
               <div className="flex items-center gap-3">
                <button className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-lg bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.12] transition-all duration-200"
                 onClick={(e) => e.stopPropagation()}
                >
                 <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                 View onboarding checklists in HiBob
                </button>
               </div>
               <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-border/30">
                <span className="text-[10px] text-muted-foreground/50 mr-1">Sources</span>
                <SourceChip label="HiBob" />
                <SourceChip label="Outlook" />
               </div>
              </div>
             </div>
            ) : null}
           </div>
           <div className="invisible py-4 px-6"><div className="h-6" /></div>
          </div>
         );
        }

        return (
         <div
          key={item.id}
          onClick={() => openDept(item.deptName || item.id)}
          className="w-full bg-card border border-border rounded-2xl px-6 py-4 text-left transition-all duration-300 cursor-pointer group hover:border-foreground/12 hover:shadow-sm hover:bg-foreground/[0.01]"
          style={{ opacity: isFaded ? 0.3 : 1, transition: "opacity 0.3s ease, box-shadow 0.2s ease" }}
         >
          {headerRow}
         </div>
        );
       })}
      </div>
     </div>
    );
   })()}

   {/* ─── ON THE HORIZON ─── */}
   {(() => {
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
     {
      id: "engagement-survey",
      headline: "Annual engagement survey - design phase opens in April.",
      daysLeft: 56,
      category: "cycle",
     },
    ];

    const expandedItem = expandedDept;

    return (
     <div className="mb-8">
      <span className={cn(monoLabel, "text-muted-foreground/50 mb-4 block")} style={{ ...monoFont, opacity: expandedItem && expandedItem !== "Engineering" && !horizonItems.some(i => i.id === expandedItem) ? 0.3 : 1, transition: "opacity 0.3s ease" }}>ON THE HORIZON</span>
      <div className="space-y-2">
       {horizonItems.map(item => {
        const isThisExpanded = expandedItem === item.id;
        const isFaded = expandedItem && !isThisExpanded && expandedItem !== "Engineering";

        // Days-left badge color
        const daysColor = item.daysLeft <= 14 ? "text-risk bg-risk/10" : item.daysLeft <= 30 ? "text-watch bg-watch/10" : "text-muted-foreground bg-secondary";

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
            className="text-muted-foreground/30 transition-transform duration-300 shrink-0"
            style={{ transform: isThisExpanded ? "rotate(90deg)" : "rotate(0deg)" }}
           >
            <polyline points="9 18 15 12 9 6" />
           </svg>
          </div>
         </div>
        );

        if (isThisExpanded) {
         return (
          <div key={item.id} className="relative" style={{ zIndex: 20 }}>
           <div
            className="absolute top-0 left-0 right-0 bg-card border border-border rounded-2xl px-6 py-5 shadow-xl cursor-pointer"
            onClick={() => closeDept()}
           >
            {headerRow}
            <div
             className="overflow-hidden"
             style={{
              maxHeight: expandVisible ? 900 : 0,
              opacity: expandVisible ? 1 : 0,
              transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease 0.1s",
             }}
            >
             <div className="space-y-4" style={{ paddingTop: 20 }}>
              {item.id === "offsite" && (
               <>
                <div className="p-5 rounded-xl border-l-[3px] bg-secondary/30 border-muted-foreground/20">
                 <p className={cn(monoLabel, "text-muted-foreground/50 mb-1.5")} style={monoFont}>Planning window</p>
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
                   <p className="text-[10px] text-muted-foreground/50 mb-1" style={monoFont}>{t.label}</p>
                   <p className="text-[12px] font-medium text-card-foreground">{t.status}</p>
                  </div>
                 ))}
                </div>
               </>
              )}
              {item.id === "compliance" && (
               <>
                <div className="p-5 rounded-xl border-l-[3px] bg-secondary/30 border-watch">
                 <p className={cn(monoLabel, "text-muted-foreground/50 mb-1.5")} style={monoFont}>34 days remaining</p>
                 <p className="text-[13px] leading-relaxed text-foreground mb-2">
                  78 of 203 employees have completed the annual training. Engineering and Sales are the furthest behind. A reminder goes out automatically at the 2-week mark.
                 </p>
                 {/* Completion progress */}
                 <div className="mt-3">
                  <div className="flex items-center justify-between mb-1.5">
                   <span className="text-[10px] text-muted-foreground/50" style={monoFont}>Org-wide completion</span>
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
                <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-border/30">
                 <span className="text-[10px] text-muted-foreground/50 mr-1">Sources</span>
                 <SourceChip label="LMS" />
                 <SourceChip label="HiBob" />
                </div>
               </>
              )}
              {item.id === "review-cycle" && (
               <>
                <div className="p-5 rounded-xl border-l-[3px] bg-secondary/30 border-muted-foreground/20">
                 <p className={cn(monoLabel, "text-muted-foreground/50 mb-1.5")} style={monoFont}>Prep tasks</p>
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
                   <span className="text-[10px] text-muted-foreground/50" style={monoFont}>{t.due}</span>
                  </div>
                 ))}
                </div>
                <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-border/30">
                 <span className="text-[10px] text-muted-foreground/50 mr-1">Sources</span>
                 <SourceChip label="Workleap Perf" />
                 <SourceChip label="Last cycle data" />
                </div>
               </>
              )}
              {item.id === "engagement-survey" && (
               <>
                <div className="p-5 rounded-xl border-l-[3px] bg-secondary/30 border-muted-foreground/20">
                 <p className={cn(monoLabel, "text-muted-foreground/50 mb-1.5")} style={monoFont}>Design phase</p>
                 <p className="text-[13px] leading-relaxed text-foreground mb-2">
                  Last year's survey had a 74% response rate. Top areas employees wanted more focus on: career development, recognition, and manager communication.
                 </p>
                 <p className="text-[12px] text-muted-foreground mb-3">
                  Workleap can suggest updated questions based on this year's signals - for example, adding items around management quality given the patterns in Engineering and Finance.
                 </p>
                </div>
                <div className="flex items-center gap-3 mt-1">
                 <button className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-lg bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.12] transition-all duration-200"
                  onClick={(e) => e.stopPropagation()}
                 >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  Open survey builder in OV
                 </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-border/30">
                 <span className="text-[10px] text-muted-foreground/50 mr-1">Sources</span>
                 <SourceChip label="OV Pulse" />
                 <SourceChip label="Last year's results" />
                </div>
               </>
              )}
             </div>
            </div>
           </div>
           <div className="invisible py-4 px-6"><div className="h-6" /></div>
          </div>
         );
        }

        return (
         <div
          key={item.id}
          onClick={() => openDept(item.id)}
          className="w-full text-left rounded-2xl px-6 py-4 border border-transparent bg-transparent transition-all duration-300 cursor-pointer group hover:border-border hover:bg-card hover:shadow-sm"
          style={{ opacity: isFaded ? 0.3 : 1, transition: "opacity 0.3s ease, box-shadow 0.2s ease" }}
         >
          {headerRow}
         </div>
        );
       })}
      </div>
     </div>
    );
   })()}

   {/* Scroll clearance */}
   <div className="pb-16" />
  </div>

  {/* ─── Share Data Point Modal ─── */}
  {shareModal && (() => {
   const eng = departments.find(d => d.name === "Engineering")!;
   const isEngagement = shareModal.metric === "engagement";
   const metricLabel = isEngagement ? "Engagement" : "Turnover";
   const metricValue = isEngagement ? eng.engagement : eng.turnover;
   const metricDelta = isEngagement ? eng.engagementDelta : eng.turnoverDelta;
   const metricUnit = isEngagement ? "" : "%";
   const trendData = isEngagement ? eng.trends.engagement : eng.trends.turnover;
   const deltaColor = isEngagement ? "hsl(var(--risk))" : "hsl(var(--risk))";
   const lineColor = isEngagement ? "hsl(var(--foreground))" : "hsl(var(--risk))";
   const contextLines = isEngagement ? [
    "Dropped 8pts over 12 months - steepest decline in the org.",
    "Tracks manager effectiveness on a ~4 week delay.",
    "Inflection point: September reorg announcement.",
   ] : [
    "Nearly doubled in 12 months (10% to 18%).",
    "3 flight risks flagged by converging signals.",
    "Correlated with declining manager effectiveness.",
   ];

   // Chart SVG for the modal (larger version)
   const chartW = 440, chartH = 140, padL = 36, padR = 8, padT = 8, padB = 24;
   const cW = chartW - padL - padR, cH = chartH - padT - padB;
   const min = Math.min(...trendData), max = Math.max(...trendData);
   const range = max - min || 1;
   const pts = trendData.map((v, i) =>
    `${padL + (i / (trendData.length - 1)) * cW},${padT + (1 - (v - min) / range) * cH}`
   ).join(" ");

   return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ animation: "fadeIn 0.15s ease" }}>
     <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShareModal(null)} />
     <div className="relative bg-card rounded-2xl border border-border shadow-2xl w-[520px] max-w-[90vw] overflow-hidden" style={{ animation: "modalUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-6 pb-4">
       <div>
        <p className={cn(monoLabel, "text-muted-foreground/50 mb-1")} style={monoFont}>Engineering - {metricLabel}</p>
        <div className="flex items-baseline gap-2">
         <span className="text-[32px] font-semibold tracking-tight text-card-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>
          {metricValue}{metricUnit}
         </span>
         <span className="text-[14px] font-medium" style={{ color: deltaColor }}>
          {metricDelta > 0 ? "+" : ""}{metricDelta}{isEngagement ? "pts" : "pp"} <span className="text-muted-foreground/50 font-normal">12mo</span>
         </span>
        </div>
       </div>
       <button
        onClick={() => setShareModal(null)}
        className="p-2 rounded-xl hover:bg-secondary transition-colors"
       >
        <X className="w-4 h-4 text-muted-foreground/50" />
       </button>
      </div>

      {/* Chart */}
      <div className="px-6 pb-4">
       <div className="bg-secondary/30 rounded-xl p-4">
        <svg width="100%" viewBox={`0 0 ${chartW} ${chartH}`} className="block">
         {/* Grid lines */}
         {[0, 0.5, 1].map((f, i) => {
          const yPos = padT + (1 - f) * cH;
          const val = Math.round(min + f * range);
          return (
           <g key={i}>
            <line x1={padL} y1={yPos} x2={chartW - padR} y2={yPos} className="stroke-border" strokeWidth={1} />
            <text x={padL - 6} y={yPos + 3} textAnchor="end" className="fill-muted-foreground" fontSize={9}>{val}</text>
           </g>
          );
         })}
         {/* Month labels */}
         {MONTHS_12.map((m, i) => (
          <text key={i} x={padL + (i / 11) * cW} y={chartH - 4} textAnchor="middle" className="fill-muted-foreground" fontSize={9}>{m}</text>
         ))}
         {/* Line */}
         <polyline points={pts} fill="none" stroke={lineColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
         {/* Endpoint dot */}
         {(() => {
          const lastPt = pts.split(" ").pop()!.split(",");
          return <circle cx={parseFloat(lastPt[0])} cy={parseFloat(lastPt[1])} r="4" fill={lineColor} opacity="0.9" />;
         })()}
        </svg>
       </div>
      </div>

      {/* Context */}
      <div className="px-6 pb-4">
       <p className={cn(monoLabel, "text-muted-foreground/50 mb-2")} style={monoFont}>Context</p>
       <div className="space-y-1.5">
        {contextLines.map((line, i) => (
         <div key={i} className="flex items-baseline gap-2">
          <span className="text-muted-foreground/30 text-[10px] shrink-0">-</span>
          <p className="text-[13px] leading-snug text-card-foreground/80">{line}</p>
         </div>
        ))}
       </div>
       <p className="text-[11px] text-muted-foreground/40 mt-3" style={monoFont}>
        Data from OV Pulse, Slack, Jira, HiBob · Updated Mar 14, 2026
       </p>
      </div>

      {/* Actions */}
      <div className="border-t border-border px-6 py-4 flex items-center justify-between">
       <button
        onClick={() => setShareModal(null)}
        className="text-[12px] text-muted-foreground/60 hover:text-muted-foreground transition-colors"
       >
        Cancel
       </button>
       <div className="flex items-center gap-2">
        <button
         onClick={() => setShareModal(null)}
         className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-lg bg-secondary text-card-foreground hover:bg-secondary/80 transition-all duration-200"
        >
         <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
         </svg>
         Export
        </button>
        <button
         onClick={() => setShareModal(null)}
         className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-xl text-white hover:opacity-90 transition-all duration-200"
         style={{ background: "#111827" }}
        >
         <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" />
         </svg>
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
     sources: ["NNG: skip-level best practices", "Workleap 1:1 research"],
     tag: "Build trust",
    },
    {
     title: "Explore the management layer",
     rationale: "Manager effectiveness dropped from 76 to 72. Sarah may not see the full picture from her level. This is about understanding blockers, not assigning blame.",
     opener: "What's making your leads' jobs harder right now? Anything structural I should know about?",
     sources: ["OV Pulse trend", "Manager effectiveness data"],
     tag: "Diagnose",
    },
    {
     title: "Name the engagement pattern",
     rationale: "Engagement has declined steadily from 76 to 68 over 12 months. Sarah deserves to see the data and partner on a response.",
     opener: "I want to share some patterns I'm seeing in the data and get your read on what's driving them.",
     sources: ["OV Pulse", "HiBob turnover data"],
     tag: "Align",
    },
    {
     title: "Co-create the next step",
     rationale: "The goal is for Sarah to leave with ownership, not a mandate. Stay interviews for the 3 flagged individuals should come from her, not HR.",
     opener: "If we were going to do one thing this month to shift the trajectory, what would you want it to be?",
     sources: ["Workleap retention playbook"],
     tag: "Commit",
    },
   ] : agendaModal.deptName === "Finance" ? [
    {
     title: "Check in on Tom's capacity",
     rationale: "Manager effectiveness dropped from 78 to 74. One direct report has had no 1:1 in 4 weeks. Tom may be stretched, not disengaged.",
     opener: "How's your bandwidth been lately? I noticed the team is growing and wanted to check in.",
     sources: ["OV Pulse", "1:1 cadence data"],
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
     sources: ["OV Pulse", "Workleap signals"],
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
        <span className="text-[10px] text-muted-foreground/40 ml-1">Built from signals</span>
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
       <button onClick={() => setScheduleModal(null)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors"><X className="w-4 h-4 text-muted-foreground/50" /></button>
      </div>
      <p className="text-[12px] text-muted-foreground">{scheduleModal.action.detail || "Based on calendar availability, here are some suggested times."}</p>
     </div>
     <div className="px-6 py-4 space-y-2">
      <p className={cn("text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground/50 mb-3")} style={monoFont}>Suggested times</p>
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
        <span className="text-[11px] text-muted-foreground/50 group-hover:text-muted-foreground transition-colors">{slot.note}</span>
       </button>
      ))}
     </div>
     <div className="px-6 pb-5 pt-2 flex justify-end">
      <button onClick={() => setScheduleModal(null)} className="text-[12px] text-muted-foreground/60 hover:text-muted-foreground transition-colors px-3 py-1.5">Cancel</button>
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

const agentActions = [
 { action: "Sent 1:1 cadence reminder to Tom Williams via Slack", dept: "Finance", time: "2h ago" },
 { action: "Pulled latest OV Pulse engagement data for all departments", dept: "Org-wide", time: "6h ago" },
 { action: "Generated skip-level meeting agenda from open feedback themes", dept: "Engineering", time: "1d ago" },
 { action: "Sent comp cycle preparation reminder to Marcus Johnson", dept: "Sales", time: "1d ago" },
 { action: "Dispatched 3-week post-offsite pulse survey to team", dept: "Marketing", time: "2d ago" },
 { action: "Auto-archived 4 completed Q3 action items", dept: "People Ops", time: "3d ago" },
 { action: "Refreshed engagement trend dashboard with latest data", dept: "Customer Success", time: "3d ago" },
 { action: "Flagged 3 missed tenure milestones for recognition follow-up", dept: "Engineering", time: "4d ago" },
];

// @ts-ignore - V4Minimal removed, using V3Editorial only
const _V4Minimal = () => {
 const [openSection, setOpenSection] = useState<string | null>(null);
 const [openDept, setOpenDept] = useState<string | null>(null);
 const [aiQuery, setAiQuery] = useState("");
 const [aiAnswer, setAiAnswer] = useState<string | null>(null);
 const v4Ref = useRef<HTMLInputElement>(null);

 const toggle = (s: string) => {
  if (openSection === s) { setOpenSection(null); setOpenDept(null); setAiAnswer(null); }
  else { setOpenSection(s); setOpenDept(null); setAiAnswer(null); setAiQuery(""); }
 };

 const toggleDept = (name: string) => {
  if (openDept === name) { setOpenDept(null); setAiAnswer(null); }
  else { setOpenDept(name); setAiAnswer(null); setAiQuery(""); }
 };

 const askAI = (q: string) => {
  if (!q.trim()) return;
  const l = q.toLowerCase();
  setAiAnswer(
   l.includes("engineer") ? "Engineering's declining trajectory is primarily driven by the management layer- manager effectiveness dropped 6pts over 12 months, and engagement followed on a 4-week delay. Recommend stay interviews for the 3 flagged individuals and a skip-level with Sarah Chen this week." :
   l.includes("comp") || l.includes("sales") ? "The Sales comp-to-market gap has widened to 12% below benchmark. With performance at 82%, this is a classic retention risk pattern. Prioritize the comp review before the cycle opens- the cost of adjusting bands now is far lower than backfilling senior reps." :
   l.includes("market") || l.includes("cs") || l.includes("success") ? "Both Marketing and CS show strong upward trajectories. The common driver is management effectiveness- Priya (85) and James (82) both invested in team connection. This pattern is replicable across other departments." :
   l.includes("finance") || l.includes("tom") ? "Finance is tracking the same curve as Engineering but ~3 months behind. Tom Williams has one direct report with no 1:1 in 4 weeks. Early intervention now could prevent the trajectory Engineering is already on." :
   "The strongest predictor of department health is manager effectiveness. Departments scoring above 82 show compounding engagement gains. Focus intervention on Engineering and Finance management layers for maximum impact."
  );
  setAiQuery("");
 };

 const riskDepts = departments.filter(d => d.riskLevel === "risk");
 const watchDepts = departments.filter(d => d.riskLevel === "watch");
 const healthyDepts = departments.filter(d => d.riskLevel === "healthy");

 const monoLabel = "text-[10px] font-medium tracking-[0.2em] uppercase";
 const monoFont: React.CSSProperties = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };

 // Collapsed signal chips for each severity group
 const attentionChips = riskDepts.flatMap(d => (deptSignals[d.name] || []).filter(s => s.level === "risk")).slice(0, 3);
 const radarChips = watchDepts.flatMap(d => (deptSignals[d.name] || [])).slice(0, 3);
 const thrivingChips = healthyDepts.flatMap(d => (deptSignals[d.name] || []).filter(s => s.level === "healthy")).slice(0, 3);

 // Render inline AI ask section for a department
 const renderAIAsk = (dept: Dept) => {
  const prompts = getAIPrompts(dept);
  return (
   <div className="border border-border rounded-2xl p-4 space-y-2">
    <div className="flex items-center gap-2 mb-2">
     <Sparkles className="w-3.5 h-3.5 text-muted-foreground/50" />
     <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>Ask about {dept.name}</span>
    </div>
    {prompts.map((p, i) => (
     <button key={i} onClick={() => { setOpenDept(dept.name); askAI(p); }} className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-xl bg-secondary/30 hover:bg-secondary/60 border border-transparent hover:border-border transition-all text-[12px] text-muted-foreground leading-relaxed">
      <Sparkles className="w-3 h-3 shrink-0 opacity-40" />{p}
     </button>
    ))}
    <div className="flex gap-2 mt-2">
     <input ref={v4Ref} value={openDept === dept.name ? aiQuery : ""} onChange={e => { setOpenDept(dept.name); setAiQuery(e.target.value); }} onKeyDown={e => e.key === "Enter" && askAI(aiQuery)} placeholder="Or ask your own question…" className="flex-1 text-[13px] px-3 py-2.5 rounded-xl border border-border bg-card text-card-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-1 focus:ring-ring" />
     <button onClick={() => askAI(aiQuery)} className="px-4 py-2.5 rounded-xl text-[12px] font-medium hover:opacity-90 transition-opacity" style={{ background: "#2545FF", color: "#fff" }}>Ask</button>
    </div>
    {aiAnswer && openDept === dept.name && (
     <div className="mt-3 p-4 rounded-2xl bg-secondary/30">
      <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>Workleap</span>
      <p className="text-[13px] leading-relaxed text-card-foreground mt-2">{aiAnswer}</p>
     </div>
    )}
   </div>
  );
 };

 // Render full department detail (same info as drawer, but inline)
 const renderDeptDetail = (dept: Dept) => {
  const n = narratives[dept.name];
  return (
   <div className="space-y-5 pt-5 border-t border-border/50">
    {/* Headline + Story + Chart side-by-side */}
    <div className="grid grid-cols-[1fr_220px] gap-6 items-start">
     <div className="space-y-3">
      <p className="text-[15px] font-medium leading-relaxed text-card-foreground">{n.headline}</p>
      <p className="text-[13px] leading-relaxed text-muted-foreground">{n.story}</p>
      <div>
       <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>Pattern</span>
       <p className="text-[13px] leading-relaxed text-muted-foreground mt-2">{n.correlations}</p>
      </div>
     </div>
     <div className="bg-secondary/30 rounded-2xl p-3"><MultiSignalChart dept={dept} /></div>
    </div>
    <div className={cn("p-4 rounded-2xl border-l-[3px]",
     dept.riskLevel === "risk" ? "bg-risk-bg border-risk" :
     dept.riskLevel === "watch" ? "bg-watch-bg border-watch" : "bg-healthy-bg border-healthy"
    )}>
     <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>Recommended next step</span>
     <p className="text-[13px] leading-relaxed text-card-foreground mt-2">{n.recommendation}</p>
    </div>
    <div className="flex items-center gap-4 flex-wrap">
     <div className="flex items-center gap-2 flex-wrap">
      <span className="text-[10px] text-muted-foreground/60 mr-1">Sources</span>
      {dept.sources.map(s => <SourceChip key={s} label={s} />)}
     </div>
     <div className="flex items-center gap-2 flex-wrap">
      <span className="text-[10px] text-muted-foreground/60 mr-1">Teams</span>
      {dept.teams.map(team => (
       <span key={team.name} className="text-[10px] bg-secondary px-2.5 py-0.5 rounded-full">
        <span className="text-muted-foreground/60">{team.name}</span>
        <span className={cn("ml-1.5 font-medium tabular-nums", team.health >= 78 ? "text-healthy" : team.health >= 68 ? "text-watch" : "text-risk")}>{team.health}</span>
       </span>
      ))}
     </div>
    </div>
    {renderAIAsk(dept)}
   </div>
  );
 };

 // Render clickable department list within an expanded section
 const renderDeptList = (depts: Dept[]) => (
  <div className="space-y-1 mt-4">
   {depts.map(dept => (
    <div key={dept.name}>
     <button onClick={() => toggleDept(dept.name)} className="w-full flex items-center justify-between py-3 px-1 text-left hover:opacity-80 transition-opacity">
      <div className="flex items-center gap-2.5">
       <SeverityDot level={dept.riskLevel} size="w-2 h-2" />
       <span className="text-[14px] font-medium text-card-foreground">{dept.name}</span>
       <span className="text-[11px] text-muted-foreground/50">{dept.headcount} people</span>
      </div>
      {openDept === dept.name ? <ChevronDown className="w-4 h-4 text-muted-foreground/60" /> : <ChevronRight className="w-4 h-4 text-muted-foreground/60" />}
     </button>
     {openDept === dept.name && renderDeptDetail(dept)}
    </div>
   ))}
  </div>
 );

 return (
  <>
  <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto">
   {/* ─── Editorial header ─── */}
   <div className="flex items-baseline gap-4 mb-14">
    <div className="flex items-center gap-2 self-center">
     <Leaf className="w-5 h-5 text-foreground opacity-70" />
     <span className="text-[15px] font-semibold tracking-tight text-foreground">Urban Wonders</span>
    </div>
    <div className="w-px h-8 bg-border self-center" />
    <h1 className="text-[42px] leading-none tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>Org Health</h1>
    <span className="text-[14px] text-muted-foreground/50 self-center ml-1">Mar 16, 2026</span>
   </div>

   {/* ─── THE TL;DR ─── */}
   <div className="mb-8">
    <div onClick={() => toggle("tldr")} className={cn("bg-card border border-border p-6 text-left cursor-pointer transition-all", openSection === "tldr" ? "rounded-t-2xl shadow-sm" : "rounded-2xl hover:shadow-sm")}>
     <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>THE TL;DR</span>
     <p className="text-[14px] leading-relaxed text-card-foreground mt-3">
      One department is in decline, two need watching, and two are thriving. The common thread: management effectiveness predicts everything else by 4–6 weeks.
     </p>
    </div>
    {openSection === "tldr" && (
     <div className="bg-card border border-t-0 border-border rounded-b-2xl px-6 pb-6 space-y-3">
      <div className="flex flex-wrap gap-2">
       {["Why is Engineering declining?", "What's driving the Sales comp gap?", "Compare Marketing vs CS recovery"].map((chip, i) => (
        <button key={i} onClick={() => askAI(chip)} className="text-[11px] px-3 py-1.5 rounded-full bg-secondary/60 text-muted-foreground hover:bg-secondary transition-colors">{chip}</button>
       ))}
      </div>
      <div className="flex gap-2">
       <input ref={v4Ref} value={aiQuery} onChange={e => setAiQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && askAI(aiQuery)} placeholder="Ask a follow-up…" className="flex-1 text-[13px] px-3 py-2.5 rounded-xl border border-border bg-card text-card-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-1 focus:ring-ring" />
       <button onClick={() => askAI(aiQuery)} className="px-4 py-2.5 rounded-xl text-[12px] font-medium hover:opacity-90 transition-opacity" style={{ background: "#2545FF", color: "#fff" }}>Ask</button>
      </div>
      {aiAnswer && !openDept && (
       <div className="p-4 rounded-2xl bg-secondary/30">
        <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>Workleap</span>
        <p className="text-[13px] leading-relaxed text-card-foreground mt-2">{aiAnswer}</p>
       </div>
      )}
     </div>
    )}
   </div>

   {/* ─── NEEDS ATTENTION ─── (dark tile) */}
   <div className="mb-8">
    <div onClick={() => toggle("attention")} className={cn("bg-ai-tile p-6 text-left cursor-pointer transition-all", openSection === "attention" ? "rounded-t-2xl" : "rounded-2xl hover:shadow-md")}>
     <div className="flex items-center justify-between mb-4">
      <span className={cn(monoLabel, "text-ai-tile-muted")} style={monoFont}>NEEDS ATTENTION</span>
      <ChevronRight className={cn("w-4 h-4 text-ai-tile-muted transition-transform duration-200", openSection === "attention" && "rotate-90")} />
     </div>
     <div className="flex items-start gap-2.5 mb-4">
      <SeverityDot level="risk" size="w-2.5 h-2.5 mt-[7px] shrink-0" />
      <p className="text-[17px] font-semibold leading-snug text-ai-tile-foreground">
       {riskDepts.map(d => d.name).join(" and ")}: engagement is slipping and turnover is creeping up{riskDepts.length > 1 ? " in both" : ""}.
      </p>
     </div>
     <div className="flex flex-wrap gap-1.5">
      {attentionChips.map((sig, i) => (
       <span key={i} className="text-[10px] px-2.5 py-1 rounded-full bg-ai-tile-foreground/10 text-ai-tile-foreground/80">{sig.label}</span>
      ))}
     </div>
    </div>
    {openSection === "attention" && (
     <div className="bg-card border border-t-0 border-border rounded-b-2xl px-6 pb-6">
      {riskDepts.length === 1 ? renderDeptDetail(riskDepts[0]) : renderDeptList(riskDepts)}
     </div>
    )}
   </div>

   {/* ─── Two-column: (Radar + Thriving) left │ Activity Log right ─── */}
   <div className="flex gap-6 mb-8 items-start">
    {/* LEFT COLUMN- Radar + Thriving stacked */}
    <div className="flex-1 min-w-0 space-y-6">
     {/* ON YOUR RADAR */}
     <div>
      <div onClick={() => toggle("radar")} className={cn("bg-card border border-border p-6 text-left cursor-pointer transition-all", openSection === "radar" ? "rounded-t-2xl shadow-sm" : "rounded-2xl hover:shadow-sm")}>
       <div className="flex items-center justify-between mb-4">
        <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>ON YOUR RADAR</span>
        <ChevronRight className={cn("w-4 h-4 text-muted-foreground/60 transition-transform duration-200", openSection === "radar" && "rotate-90")} />
       </div>
       <ul className="space-y-1.5 mb-4">
        {watchDepts.map(d => (
         <li key={d.name} className="flex items-start gap-2 text-[14px] text-card-foreground leading-relaxed">
          <span className="text-muted-foreground/60 mt-px shrink-0">•</span>
          <span>{narratives[d.name].headline.split("- ")[0].replace(/\.$/, "")}</span>
         </li>
        ))}
       </ul>
       <div className="flex flex-wrap gap-1.5">
        {radarChips.map((sig, i) => <SignalChip key={i} label={sig.label} level={sig.level} />)}
       </div>
      </div>
      {openSection === "radar" && (
       <div className="bg-card border border-t-0 border-border rounded-b-2xl px-6 pb-6">
        {renderDeptList(watchDepts)}
       </div>
      )}
     </div>

     {/* THRIVING */}
     <div>
      <div onClick={() => toggle("thriving")} className={cn("bg-card border border-border p-6 text-left cursor-pointer transition-all", openSection === "thriving" ? "rounded-t-2xl shadow-sm" : "rounded-2xl hover:shadow-sm")}>
       <div className="flex items-center justify-between mb-4">
        <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>THRIVING</span>
        <ChevronRight className={cn("w-4 h-4 text-muted-foreground/60 transition-transform duration-200", openSection === "thriving" && "rotate-90")} />
       </div>
       <ul className="space-y-1.5 mb-4">
        {healthyDepts.map(d => (
         <li key={d.name} className="flex items-start gap-2 text-[14px] text-card-foreground leading-relaxed">
          <span className="text-muted-foreground/60 mt-px shrink-0">•</span>
          <span>{narratives[d.name].headline.split("- ")[0].replace(/\.$/, "")}</span>
         </li>
        ))}
       </ul>
       <div className="flex flex-wrap gap-1.5">
        {thrivingChips.map((sig, i) => <SignalChip key={i} label={sig.label} level={sig.level} />)}
       </div>
      </div>
      {openSection === "thriving" && (
       <div className="bg-card border border-t-0 border-border rounded-b-2xl px-6 pb-6">
        {renderDeptList(healthyDepts)}
       </div>
      )}
     </div>
    </div>

    {/* RIGHT COLUMN- Agent Activity Log */}
    <div className="w-[300px] shrink-0">
     <div onClick={() => toggle("activity")} className={cn("bg-card border border-border p-5 text-left cursor-pointer transition-all", openSection === "activity" ? "rounded-t-2xl shadow-sm" : "rounded-2xl hover:shadow-sm")}>
      <div className="flex items-center justify-between">
       <div className="flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-muted-foreground/50" />
        <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>AGENT ACTIVITY LOG</span>
       </div>
       <ChevronDown className={cn("w-4 h-4 text-muted-foreground/60 transition-transform duration-200", openSection === "activity" && "rotate-180")} />
      </div>
     </div>
     {openSection === "activity" && (
      <div className="bg-card border border-t-0 border-border rounded-b-2xl px-5 pb-4">
       <div className="space-y-0">
        {agentActions.map((a, i) => (
         <div key={i} className={cn("py-3 flex items-start gap-3", i > 0 && "border-t border-border/50")}>
          <div className="w-1.5 h-1.5 rounded-full bg-primary/40 mt-[7px] shrink-0" />
          <div className="flex-1 min-w-0">
           <p className="text-[12px] leading-relaxed text-card-foreground">{a.action}</p>
           <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] text-muted-foreground/50">{a.dept}</span>
            <span className="text-[10px] text-muted-foreground/50">{a.time}</span>
           </div>
          </div>
         </div>
        ))}
       </div>
      </div>
     )}
    </div>
   </div>

   {/* Scroll clearance for sticky Ask bar */}
   <div className="pb-24" />
  </div>

  {/* ─── Fixed floating Ask Workleap bar- horizontally centered in content area ─── */}
  <div className="fixed bottom-16 left-[220px] right-0 z-40 pointer-events-none flex justify-center">
   <div className="pointer-events-auto" style={{ width: "min(480px, 50%)" }}>
    <AskWorkleapBar />
   </div>
  </div>
  </>
 );
};

// ═════════════════════════════════════════════════════════════════════════════
// Main export
// ═════════════════════════════════════════════════════════════════════════════

export default function OrgHealth({
 onNavigate: externalNavigate,
}: {
 onNavigate?: (target: string) => void;
} = {}) {
 // variant removed - using V3Editorial only
 const [selectedDept, setSelectedDept] = useState<string | null>(null);
 const [activityDrawerOpen, setActivityDrawerOpen] = useState(false);
 const [theme, setTheme] = useState<Theme>(() => {
  if (typeof document !== "undefined") {
   return document.documentElement.classList.contains("dark") ? "dark" : "light";
  }
  return "light";
 });

 const toggleTheme = () => {
  const next = theme === "light" ? "dark" : "light";
  setTheme(next);
  document.documentElement.classList.toggle("dark", next === "dark");
 };

 const selected = selectedDept ? departments.find(d => d.name === selectedDept) : null;
 const handleSelectDept = (name: string) => { setSelectedDept(name === selectedDept ? null : name); setActivityDrawerOpen(false); };

 return (
  <ThemeContext.Provider value={{ theme, toggle: toggleTheme }}>
   <div className="flex h-screen bg-background theme-transition">
    <Sidebar onNavigate={(target) => {
     if (externalNavigate) externalNavigate(target);
    }} />

    {/* Main content area- shrinks smoothly when drawer is open */}
    <div
     className="flex-1 overflow-auto py-8 pb-28"
     style={{
      paddingLeft: 32,
      paddingRight: activityDrawerOpen ? 16 : 48,
      transition: "padding-right 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
     }}
    >
     <V3Editorial onSelectDept={handleSelectDept} onToggleActivity={() => { setActivityDrawerOpen(o => !o); setSelectedDept(null); }} selectedDept={selectedDept} drawerOpen={activityDrawerOpen} />
    </div>

    {/* Detail drawer- always rendered, slides in/out */}
    <div
     className="shrink-0 h-screen overflow-hidden"
     style={{
      width: selected && !activityDrawerOpen ? 420 : 0,
      transition: "width 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
     }}
    >
     {selected && !activityDrawerOpen && (
      <div className="w-[420px] h-full"><DetailDrawer dept={selected} onClose={() => setSelectedDept(null)} /></div>
     )}
    </div>

    {/* Activity Log drawer- slides in/out */}
    <div
     className="shrink-0 h-screen overflow-hidden"
     style={{
      width: activityDrawerOpen ? 380 : 0,
      transition: "width 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
     }}
    >
     {activityDrawerOpen && (
      <div className="w-[380px] h-screen bg-card border-l border-border flex flex-col overflow-hidden">
       <div className="flex items-center justify-between px-6 py-6 border-b border-border">
        <div className="flex items-center gap-2.5">
         <Sparkles className="w-4 h-4 text-muted-foreground/50" />
         <h2 className="text-[17px] font-semibold tracking-tight text-card-foreground">Agent Activity Log</h2>
        </div>
        <button onClick={() => setActivityDrawerOpen(false)} className="p-2 rounded-xl hover:bg-secondary transition-colors"><X className="w-4 h-4 text-muted-foreground/50" /></button>
       </div>
       <div className="flex-1 overflow-y-auto px-6 py-4">
        <p className="text-[12px] text-muted-foreground/50 mb-4">Automated actions taken by Workleap AI on your behalf. These are routine tasks that don't require human decisions.</p>
        <div className="space-y-0">
         {agentActions.map((a, i) => (
          <div key={i} className={cn("py-4 flex items-start gap-3", i > 0 && "border-t border-border/50")}>
           <div className="w-1.5 h-1.5 rounded-full bg-primary/40 mt-[7px] shrink-0" />
           <div className="flex-1 min-w-0">
            <p className="text-[13px] leading-relaxed text-card-foreground">{a.action}</p>
            <div className="flex items-center gap-2 mt-1.5">
             <span className="text-[10px] text-muted-foreground/50 bg-secondary px-2 py-0.5 rounded-full">{a.dept}</span>
             <span className="text-[10px] text-muted-foreground/50">{a.time}</span>
            </div>
           </div>
          </div>
         ))}
        </div>
       </div>
      </div>
     )}
    </div>

    {/* Footer removed - persona switcher handled by App-level StickyFooter */}
   </div>
  </ThemeContext.Provider>
 );
}
