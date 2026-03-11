import { useState, useEffect, useRef, createContext, useContext } from "react";
import { cn } from "@/lib/utils";
import { Moon, Sun, Sparkles, X, ChevronRight, ChevronDown, Leaf } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// ORG HEALTH — 4 STORY EXPLORATIONS
//
// 1. "TL;DR"         — Department headlines + mini charts in a roomy grid
// 2. "Exec Summary"  — Severity-sorted rows with color indicators
// 3. "Editorial"     — Clean editorial layout with drawer details
// 4. "Minimal"       — Editorial severity-grouped tiles with inline expansion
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
    topSignal: "Attrition risk elevated — 3 converging signals",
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
      turnover:   [10, 10, 11, 12, 12, 13, 14, 15, 16, 17, 18, 18],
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
    topSignal: "Comp-to-market gap widening — 12% below benchmark",
    riskLevel: "watch" as const,
    teams: [
      { name: "Enterprise", headcount: 14, lead: "Dana K.", health: 72 },
      { name: "SMB", headcount: 14, lead: "Chris R.", health: 68 },
      { name: "SDR", headcount: 10, lead: "Tanya W.", health: 70 },
    ],
    sparkline: [73, 72, 71, 70, 71, 71],
    trends: {
      engagement: [75, 74, 74, 73, 73, 72, 72, 71, 71, 71, 71, 71],
      turnover:   [10, 10, 11, 11, 12, 12, 12, 13, 13, 14, 14, 14],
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
    topSignal: "Engagement up after team offsite — worth reinforcing",
    riskLevel: "healthy" as const,
    teams: [
      { name: "Brand", headcount: 12, lead: "Jess T.", health: 84 },
      { name: "Growth", headcount: 12, lead: "Nate B.", health: 80 },
    ],
    sparkline: [74, 75, 76, 77, 78, 78],
    trends: {
      engagement: [72, 73, 73, 74, 74, 75, 75, 76, 77, 77, 78, 78],
      turnover:   [12, 11, 11, 10, 10, 10, 9, 9, 8, 8, 8, 8],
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
    topSignal: "Strong rebound — engagement jumped 8pts post-offsite",
    riskLevel: "healthy" as const,
    teams: [
      { name: "Onboarding", headcount: 10, lead: "Sara N.", health: 78 },
      { name: "Support", headcount: 12, lead: "Mike D.", health: 76 },
      { name: "Renewals", headcount: 9, lead: "Ali K.", health: 82 },
    ],
    sparkline: [68, 68, 70, 72, 74, 76],
    trends: {
      engagement: [65, 65, 66, 67, 68, 68, 70, 72, 74, 75, 76, 76],
      turnover:   [16, 15, 14, 14, 13, 13, 12, 11, 11, 10, 10, 10],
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
    topSignal: "Stable — no action needed",
    riskLevel: "healthy" as const,
    teams: [
      { name: "HR", headcount: 7, lead: "Ana R.", health: 90 },
      { name: "Recruiting", headcount: 5, lead: "Ben C.", health: 85 },
    ],
    sparkline: [80, 81, 82, 82, 82, 82],
    trends: {
      engagement: [80, 80, 80, 81, 81, 81, 81, 82, 82, 82, 82, 82],
      turnover:   [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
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
      turnover:   [8, 8, 9, 9, 10, 10, 10, 11, 11, 12, 12, 12],
      performance:[78, 78, 77, 77, 77, 76, 76, 76, 76, 76, 76, 76],
      managerEff: [78, 77, 77, 76, 76, 75, 75, 74, 74, 74, 74, 74],
    },
    sources: ["OV Pulse", "Outlook", "Workleap Perf"],
  },
];

// Narratives per department
const narratives: Record<string, { headline: string; story: string; correlations: string; recommendation: string }> = {
  Engineering: {
    headline: "Engineering is heading toward a breaking point.",
    story: "Over the past 12 months, engagement has dropped steadily from 76 to 68 — a slow bleed, not a single event. Turnover risk has nearly doubled in the same period. The tipping point appears to have been September, when the reorg was announced.",
    correlations: "As manager effectiveness dropped (76→72), engagement followed on a ~4 week delay, and turnover risk rose in lockstep. The issue isn't workload — it's the management layer.",
    recommendation: "Focus on Engineering's management layer first. Stay interviews for the 3 flagged individuals, and a skip-level with Sarah Chen to understand what's blocking her leads.",
  },
  Sales: {
    headline: "Sales is stable on the surface, but comp pressure is building.",
    story: "Engagement has been gently drifting down (75→71) but not alarmingly. The real story is comp equity at 88% — the widest gap in the org. Performance remains strong at 82%, which makes this a retention risk.",
    correlations: "Performance and engagement are moving in opposite directions — people are delivering but not happy. This pattern historically precedes a wave of departures among top performers.",
    recommendation: "Prioritize the comp review for Sales before the cycle opens. The cost of adjusting bands now is much lower than backfilling senior reps later.",
  },
  Marketing: {
    headline: "Marketing is your healthiest team — and a model for others.",
    story: "Steady upward trajectory on all signals. The team offsite in November was a clear inflection point. Priya's manager effectiveness score of 85 is the second highest in the org.",
    correlations: "Manager effectiveness and engagement are tightly coupled here — both rose together. This is what good management looks like in the data.",
    recommendation: "Send recognition to Priya. Share the Marketing pattern with other department leads as a concrete example of what works.",
  },
  "Customer Success": {
    headline: "Customer Success just turned a corner — protect the momentum.",
    story: "This was the org's weakest department 12 months ago (engagement at 65). James Park invested in team connection — weekly standups, an offsite, and consistent 1:1s. Engagement jumped 11 points.",
    correlations: "The turnaround started when manager effectiveness began climbing in August. Engagement followed 6 weeks later. Same pattern as Marketing — management quality drives everything.",
    recommendation: "This recovery is fragile. Keep the cadence that got you here. A follow-up pulse in 4 weeks will tell you if the gains are sticking.",
  },
  "People Ops": {
    headline: "People Ops is steady and self-sustaining.",
    story: "Flat-line healthy across the board. Engagement at 82, turnover at 6%, manager score at 90. Ana runs a tight, well-connected team.",
    correlations: "All signals are tightly clustered and stable — this is what a healthy team's chart looks like.",
    recommendation: "No intervention needed. Consider Ana as a mentor for managers in struggling departments.",
  },
  Finance: {
    headline: "Finance has a quiet management gap forming.",
    story: "Numbers look middling (engagement 73, turnover 12%) but the trend is concerning: manager effectiveness has dropped from 78 to 74 over 12 months. Tom has one direct report with no 1:1s in 4 weeks.",
    correlations: "The same pattern emerging in Engineering — manager effectiveness declining, engagement following. Finance is ~3 months behind Engineering on the same curve.",
    recommendation: "Early intervention opportunity. A conversation with Tom about 1:1 cadence now could prevent the trajectory Engineering is already on.",
  },
};

type Dept = typeof departments[0];

// Department-specific contextual signals — what's driving the headline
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
    { label: "Mgr score 85 — 2nd highest", level: "healthy" },
  ],
  "Customer Success": [
    { label: "Engagement ↑11pts in 6mo", level: "healthy" },
    { label: "1:1 cadence restored", level: "healthy" },
    { label: "Recovery still fragile", level: "watch" },
  ],
  "People Ops": [
    { label: "All signals flat-line healthy", level: "healthy" },
    { label: "Mgr score 90 — org high", level: "healthy" },
  ],
  Finance: [
    { label: "1 mgr — no 1:1s in 4wks", level: "risk" },
    { label: "Mgr effectiveness ↓4pts", level: "watch" },
    { label: "Tracking Eng curve at -3mo", level: "watch" },
  ],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const riskOrder = { risk: 0, watch: 1, healthy: 2 } as const;
const riskColor = (level: "risk" | "watch" | "healthy") =>
  level === "risk" ? "bg-risk" : level === "watch" ? "bg-watch" : "bg-healthy";
const sortedDepts = [...departments].sort((a, b) => riskOrder[a.riskLevel] - riskOrder[b.riskLevel]);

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

const MiniTrendChart = ({ dept, w = 200, h = 60 }: { dept: Dept; w?: number; h?: number }) => {
  const padL = 4, padR = 4, padT = 4, padB = 4;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  const signals = [
    { data: dept.trends.engagement, color: "hsl(var(--foreground))" },
    { data: dept.trends.turnover, color: "hsl(var(--risk))" },
  ];

  const normalize = (data: number[]) => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    return data.map(v => ((v - min) / range) * 100);
  };

  const x = (i: number) => padL + (i / 11) * chartW;
  const y = (normVal: number) => padT + chartH - (normVal / 100) * chartH;

  return (
    <svg width={w} height={h} className="block">
      {signals.map((sig, si) => {
        const norm = normalize(sig.data);
        const points = norm.map((v, i) => `${x(i)},${y(v)}`).join(" ");
        return <polyline key={si} points={points} fill="none" stroke={sig.color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" opacity={si === 0 ? 0.8 : 0.5} />;
      })}
    </svg>
  );
};

const MultiSignalChart = ({ dept }: { dept: Dept }) => {
  const w = 560, h = 180, padL = 4, padR = 4, padT = 12, padB = 24;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  const signals = [
    { label: "Engagement", color: "hsl(var(--foreground))", data: dept.trends.engagement },
    { label: "Turnover", color: "hsl(var(--risk))", data: dept.trends.turnover },
    { label: "Performance", color: "hsl(210, 50%, 55%)", data: dept.trends.performance },
    { label: "Mgr Eff.", color: "hsl(270, 40%, 55%)", data: dept.trends.managerEff },
  ];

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
          <line key={v} x1={padL} y1={y(v)} x2={w - padR} y2={y(v)} className="stroke-border" strokeWidth={1} />
        ))}
        {MONTHS_12.map((m, i) => (
          <text key={i} x={x(i)} y={h - 4} textAnchor="middle" className="fill-muted-foreground" fontSize={9}>{m}</text>
        ))}
        {signals.map((sig, si) => {
          const norm = normalize(sig.data);
          const points = norm.map((v, i) => `${x(i)},${y(v)}`).join(" ");
          return <polyline key={si} points={points} fill="none" stroke={sig.color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />;
        })}
      </svg>
      <div className="flex gap-4 mt-2 flex-wrap">
        {signals.map(s => (
          <div key={s.label} className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 rounded-full" style={{ background: s.color }} />
            <span className="text-[10px] text-muted-foreground/60">{s.label}</span>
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
    <div className="w-[420px] shrink-0 h-screen bg-card border-l border-border flex flex-col overflow-hidden pb-14">
      {/* Header — sticky */}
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

      {/* Body — scrollable */}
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
          <span className="text-[10px] text-muted-foreground/40 mr-1">Sources</span>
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

      {/* Ask Workleap — sticky footer */}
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
            <Sparkles className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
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

const Sidebar = () => {
  const { theme, toggle } = useTheme();

  return (
    <div className="w-[220px] bg-sidebar border-r border-sidebar-border flex flex-col shrink-0 h-screen overflow-y-auto">
      {/* Logo */}
      <div className="px-5 pt-7 pb-6">
        <div className="text-[15px] font-semibold tracking-tight text-sidebar-foreground">Workleap</div>
        <div className="text-[10px] tracking-wide text-muted-foreground mt-0.5">Intelligence</div>
      </div>

      {/* Nav */}
      <div className="px-3 py-1">
        <p className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground/60 mb-2 px-2.5">Insights</p>
        <div className="text-[13px] px-2.5 py-2 bg-primary/[0.06] rounded-lg text-sidebar-foreground font-medium mb-0.5 cursor-pointer">Org Health</div>
        <div className="text-[13px] px-2.5 py-2 text-muted-foreground rounded-lg mb-0.5 cursor-pointer hover:bg-foreground/[0.03] transition-colors">My Teams</div>
      </div>

      <div className="px-3 mt-4">
        <p className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground/60 mb-2 px-2.5">Programs</p>
        {["Custom Survey", "Performance", "Compensation"].map(item => (
          <div key={item} className="text-[13px] px-2.5 py-2 text-muted-foreground rounded-lg mb-0.5 cursor-pointer hover:bg-foreground/[0.03] transition-colors">{item}</div>
        ))}
      </div>

      {/* Bottom: theme toggle + user */}
      <div className="mt-auto border-t border-sidebar-border">
        {/* Theme toggle */}
        <div className="px-5 py-3">
          <button
            onClick={toggle}
            className="flex items-center gap-2.5 w-full text-[13px] text-muted-foreground hover:text-sidebar-foreground transition-colors"
          >
            {theme === "light" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>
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

// ─── AI Synthesis Tile ──────────────────────────────────────────────────────
// Clickable tile that expands into an inline AI chat with suggestion chips

const AISynthesisTile = ({ summary, chips }: { summary: string; chips: string[] }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAsk = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setAnswer(`Based on cross-referencing 14 data sources across OV Pulse, Slack, Jira, and HiBob: ${trimmed.toLowerCase().includes("engineer") ? "Engineering's declining trajectory is primarily driven by the management layer — manager effectiveness dropped 6pts over 12 months, and engagement followed on a 4-week delay." : trimmed.toLowerCase().includes("comp") ? "The Sales comp-to-market gap has widened to 12% below benchmark. With performance at 82%, this is a classic retention risk pattern among top performers." : "The strongest predictor of department health continues to be manager effectiveness. Departments with scores above 82 show compounding engagement gains."}`);
    setQuery("");
  };

  if (!open) {
    return (
      <button
        onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 120); }}
        className="w-full flex items-start gap-3 bg-ai-tile rounded-2xl px-6 py-5 mb-8 text-left group cursor-pointer hover:shadow-md transition-all"
      >
        <Sparkles className="w-4 h-4 text-ai-tile-muted shrink-0 mt-0.5" />
        <p className="text-[13px] leading-relaxed text-ai-tile-foreground flex-1">{summary}</p>
        <ChevronRight className="w-4 h-4 text-ai-tile-muted shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
      </button>
    );
  }

  return (
    <div className="bg-ai-tile rounded-2xl px-6 py-5 mb-8 space-y-4">
      {/* Original summary */}
      <div className="flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-ai-tile-muted shrink-0 mt-0.5" />
        <p className="text-[13px] leading-relaxed text-ai-tile-foreground">{summary}</p>
      </div>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-2">
        {chips.map((chip, i) => (
          <button
            key={i}
            onClick={() => handleAsk(chip)}
            className="text-[11px] px-3 py-1.5 rounded-full bg-ai-tile-foreground/10 text-ai-tile-foreground hover:bg-ai-tile-foreground/20 transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleAsk(query)}
          placeholder="Ask a follow-up..."
          className="flex-1 text-[13px] px-4 py-2.5 rounded-xl bg-ai-tile-foreground/10 text-ai-tile-foreground placeholder:text-ai-tile-muted outline-none focus:bg-ai-tile-foreground/15 transition-colors"
        />
        <button
          onClick={() => handleAsk(query)}
          className="px-4 py-2.5 rounded-xl bg-ai-tile-foreground/15 text-ai-tile-foreground text-[12px] font-medium hover:bg-ai-tile-foreground/25 transition-colors"
        >
          Ask
        </button>
      </div>

      {/* AI answer */}
      {answer && (
        <div className="flex items-start gap-3 pt-2 border-t border-ai-tile-foreground/10">
          <Sparkles className="w-3.5 h-3.5 text-ai-tile-muted shrink-0 mt-0.5" />
          <p className="text-[13px] leading-relaxed text-ai-tile-foreground">{answer}</p>
        </div>
      )}

      {/* Collapse */}
      <button onClick={() => { setOpen(false); setAnswer(null); }} className="text-[11px] text-ai-tile-muted hover:text-ai-tile-foreground transition-colors">
        Collapse
      </button>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// VARIANT 1: TL;DR — Compact signal-rich cards in a grid
// ═════════════════════════════════════════════════════════════════════════════

const SignalChip = ({ label, level }: { label: string; level: "risk" | "watch" | "healthy" }) => (
  <span className={cn(
    "inline-flex items-center gap-1 text-[10px] leading-tight px-2.5 py-1 rounded-full",
    level === "risk" ? "bg-risk-bg text-risk" :
    level === "watch" ? "bg-watch-bg text-watch" : "bg-healthy-bg text-healthy"
  )}>
    {label}
  </span>
);

// Facepile — stacked avatar circles
const Facepile = ({ count, lead }: { count: number; lead: string }) => {
  const initials = lead.split(" ").map(w => w[0]).join("");
  const extras = Math.min(count - 1, 3);
  return (
    <div className="flex items-center -space-x-1.5">
      <div className="w-5 h-5 rounded-full border-2 border-card flex items-center justify-center text-[7px] font-medium z-10" style={{ background: "#B4ABFF30", color: "#6C5CE7" }}>{initials}</div>
      {Array.from({ length: extras }).map((_, i) => (
        <div key={i} className="w-5 h-5 rounded-full border-2 border-card" style={{ background: "#B4ABFF18", zIndex: 9 - i }} />
      ))}
      <span className="text-[9px] text-muted-foreground/40 ml-1.5">{count} members</span>
    </div>
  );
};

const V1TLDR = ({ onSelectDept }: { onSelectDept: (name: string) => void }) => (
  <>
    <div className="mb-10">
      <h1 className="text-[36px] leading-tight tracking-tight text-foreground mb-2" style={{ fontFamily: "var(--font-editorial)" }}>Org Health</h1>
      <p className="text-[13px] text-muted-foreground">203 people across 6 departments. Click any card to go deeper.</p>
    </div>

    <AISynthesisTile
      summary="Engineering and Finance need attention — engagement is slipping and turnover is creeping up in both. Sales comp gap is widening. Meanwhile, Marketing and CS are rebounding strongly post-offsite."
      chips={["Why is Engineering declining?", "What's driving the Sales comp gap?", "Compare Marketing vs CS recovery"]}
    />

    {/* Grid of department cards */}
    <div className="grid grid-cols-2 gap-4">
      {departments.map(dept => {
        const n = narratives[dept.name];
        const signals = deptSignals[dept.name] || [];
        return (
          <button
            key={dept.name}
            onClick={() => onSelectDept(dept.name)}
            className="bg-card border border-border rounded-2xl p-6 text-left hover:shadow-md hover:border-foreground/10 transition-all group cursor-pointer"
          >
            {/* Row 1: severity dot + headline */}
            <div className="flex items-start gap-2.5 mb-4">
              <SeverityDot level={dept.riskLevel} size="w-1.5 h-1.5 mt-[8px] shrink-0" />
              <p className="text-[15px] font-medium leading-snug text-card-foreground group-hover:text-foreground transition-colors">
                {n.headline}
              </p>
            </div>

            {/* Row 2: signal chips + metadata + facepile */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                {signals.map((sig, i) => (
                  <SignalChip key={i} label={sig.label} level={sig.level} />
                ))}
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <Facepile count={dept.headcount} lead={dept.lead} />
              </div>
            </div>
          </button>
        );
      })}
    </div>

    <AskWorkleapBar />
  </>
);

// ═════════════════════════════════════════════════════════════════════════════
// VARIANT 2: EXEC SUMMARY — Severity-sorted rows
// ═════════════════════════════════════════════════════════════════════════════

const V2Exec = ({ onSelectDept }: { onSelectDept: (name: string) => void }) => (
  <>
    <div className="mb-10">
      <h1 className="text-[36px] leading-tight tracking-tight text-foreground mb-2" style={{ fontFamily: "var(--font-editorial)" }}>Org Health</h1>
      <p className="text-[13px] text-muted-foreground">Departments ranked by urgency. Red needs you now, green can wait.</p>
    </div>

    <AISynthesisTile
      summary="Two departments are in decline, two need watching, and two are thriving. The common thread: management effectiveness predicts everything else by 4–6 weeks."
      chips={["Which managers need support?", "Predict next quarter's trajectory", "What intervention worked for CS?"]}
    />

    {/* Severity-sorted rows */}
    <div className="space-y-2.5">
      {sortedDepts.map(dept => {
        const n = narratives[dept.name];
        return (
          <button
            key={dept.name}
            onClick={() => onSelectDept(dept.name)}
            className="w-full bg-card border border-border rounded-2xl flex items-stretch hover:shadow-sm hover:border-foreground/8 transition-all cursor-pointer group overflow-hidden"
          >
            {/* Severity bar */}
            <div className={cn("w-[3px] shrink-0 rounded-l-2xl", riskColor(dept.riskLevel))} />

            {/* Content */}
            <div className="flex-1 flex items-center gap-6 px-6 py-5">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1">
                  <span className="text-[13px] font-medium text-card-foreground group-hover:text-foreground transition-colors">{dept.name}</span>
                  <span className="text-[11px] text-muted-foreground/50">{dept.headcount} people</span>
                </div>
                <p className="text-[13px] text-muted-foreground truncate">{n.headline}</p>
              </div>

              {/* Mini metrics */}
              <div className="flex items-center gap-6 shrink-0">
                <div className="text-center">
                  <p className="text-lg font-semibold text-card-foreground tabular-nums">{dept.engagement}</p>
                  <p className={cn("text-[10px]", dept.engagementDelta > 0 ? "text-healthy" : dept.engagementDelta < 0 ? "text-risk" : "text-muted-foreground/50")}>
                    {dept.engagementDelta > 0 ? "↑" : dept.engagementDelta < 0 ? "↓" : "–"}{Math.abs(dept.engagementDelta)}
                  </p>
                  <p className="text-[9px] text-muted-foreground/40 tracking-wider mt-0.5">ENG</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold text-card-foreground tabular-nums">{dept.turnover}%</p>
                  <p className={cn("text-[10px]", dept.turnoverDelta > 0 ? "text-risk" : dept.turnoverDelta < 0 ? "text-healthy" : "text-muted-foreground/50")}>
                    {dept.turnoverDelta > 0 ? "↑" : dept.turnoverDelta < 0 ? "↓" : "–"}{Math.abs(dept.turnoverDelta)}
                  </p>
                  <p className="text-[9px] text-muted-foreground/40 tracking-wider mt-0.5">TURN</p>
                </div>
                <MiniTrendChart dept={dept} w={100} h={36} />
              </div>

              <ChevronRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-all shrink-0" />
            </div>
          </button>
        );
      })}
    </div>

    <AskWorkleapBar />
  </>
);

// ═════════════════════════════════════════════════════════════════════════════
// VARIANT 3: EDITORIAL — Clean editorial layout with drawer details
// ═════════════════════════════════════════════════════════════════════════════

const V3Editorial = ({ onSelectDept, onToggleActivity, selectedDept }: { onSelectDept: (name: string) => void; onToggleActivity: () => void; selectedDept: string | null }) => {
  const [aiQuery, setAiQuery] = useState("");
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiVisible, setAiVisible] = useState(false);
  const [spotlightFocused, setSpotlightFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const riskDepts = departments.filter(d => d.riskLevel === "risk");
  const watchDepts = departments.filter(d => d.riskLevel === "watch");
  const healthyDepts = departments.filter(d => d.riskLevel === "healthy");

  const monoLabel = "text-[10px] font-medium tracking-[0.2em] uppercase";
  const monoFont: React.CSSProperties = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };

  const attentionChips = riskDepts.flatMap(d => (deptSignals[d.name] || []).filter(s => s.level === "risk")).slice(0, 3);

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
      l.includes("engineer") ? "Engineering's declining trajectory is primarily driven by the management layer — manager effectiveness dropped 6pts over 12 months, and engagement followed on a 4-week delay. Recommend stay interviews for the 3 flagged individuals and a skip-level with Sarah Chen this week." :
      l.includes("comp") || l.includes("sales") ? "The Sales comp-to-market gap has widened to 12% below benchmark. With performance at 82%, this is a classic retention risk pattern. Prioritize the comp review before the cycle opens — the cost of adjusting bands now is far lower than backfilling senior reps." :
      l.includes("meeting") || l.includes("sarah") ? "I can draft a skip-level agenda for Sarah Chen based on the open feedback themes from Engineering. The key topics would be: management cadence gaps, the 3 flagged attrition risks, and the Jira velocity decline. Want me to schedule it?" :
      l.includes("market") || l.includes("cs") || l.includes("success") ? "Both Marketing and CS show strong upward trajectories. The common driver is management effectiveness — Priya (85) and James (82) both invested in team connection. This pattern is replicable across other departments." :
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

  // Suggestion chips — subtle contextual actions
  const suggestions = [
    { icon: "📊", label: "Compare engineering to the rest of the org" },
    { icon: "📅", label: "Schedule a meeting with Sarah Chen" },
  ];

  return (
    <>
    <div className="max-w-[70%] mx-auto">
      {/* ─── Editorial header with Activity Log ─── */}
      <div className="flex items-baseline justify-between mb-14">
        <div className="flex items-baseline gap-4">
          <div className="flex items-center gap-2 self-center">
            <Leaf className="w-5 h-5 text-foreground opacity-70" />
            <span className="text-[15px] font-semibold tracking-tight text-foreground">Urban Wonders</span>
          </div>
          <div className="w-px h-8 bg-border self-center" />
          <h1 className="text-[42px] leading-none tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>Org Health</h1>
          <span className={cn(monoLabel, "text-muted-foreground/50 self-center ml-1")} style={monoFont}>MAR 16, 2026</span>
        </div>
        <button
          onClick={onToggleActivity}
          className="flex items-center gap-2 self-center hover:opacity-70 transition-opacity"
        >
          <Sparkles className="w-3.5 h-3.5 text-muted-foreground/50" />
          <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>AGENT ACTIVITY LOG</span>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40" />
        </button>
      </div>

      {/* ─── THE TL;DR — Dark hero tile (clickable → opens Engineering in drawer) ─── */}
      <div className="mb-8">
        <button
          onClick={() => onSelectDept("Engineering")}
          className={cn(
            "w-full text-left bg-ai-tile rounded-2xl p-8 cursor-pointer transition-all group",
            selectedDept === "Engineering"
              ? "shadow-lg ring-2 ring-primary/30 ring-offset-2 ring-offset-background"
              : "hover:shadow-lg"
          )}
        >
          <div className="flex items-start justify-between mb-5">
            <span className={cn(monoLabel, "text-ai-tile-muted")} style={monoFont}>THE TL;DR</span>
            <ChevronRight className="w-4 h-4 text-ai-tile-muted group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-[22px] font-semibold leading-snug text-ai-tile-foreground mb-5" style={{ fontFamily: "var(--font-editorial-wide)" }}>
            Two departments are in decline, two need watching, and two are thriving. The common thread: management effectiveness predicts everything else by 4–6 weeks.
          </p>
          <div className="flex items-start gap-2 mb-5">
            <SeverityDot level="risk" size="w-2.5 h-2.5 mt-[5px] shrink-0" />
            <p className="text-[14px] font-medium leading-relaxed text-ai-tile-foreground/90">
              {riskDepts.map(d => d.name).join(" and ")}: engagement is slipping and turnover is creeping up{riskDepts.length > 1 ? " in both" : ""}.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {attentionChips.map((sig, i) => (
              <span key={i} className="text-[10px] px-2.5 py-1 rounded-full bg-ai-tile-foreground/10 text-ai-tile-foreground/80 border border-ai-tile-foreground/10">{sig.label}</span>
            ))}
          </div>
        </button>
      </div>

      {/* ─── Ask Workleap — Spotlight-style unified panel ─── */}
      <div className="relative z-20 mb-10">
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
            <Sparkles className={cn("w-4 h-4 shrink-0 transition-colors duration-300", spotlightFocused ? "text-primary/60" : "text-muted-foreground/40")} />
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
            <kbd className={cn("text-[10px] bg-secondary/60 px-2 py-0.5 rounded-md shrink-0 transition-opacity duration-200", spotlightFocused ? "text-muted-foreground/30" : "text-muted-foreground/40")}>
              {spotlightFocused || aiAnswer ? "esc" : "⌘K"}
            </kbd>
          </div>

          {/* Suggestion chips — always visible when no answer, inside the panel */}
          <div className={cn(
            "transition-all duration-300 ease-out overflow-hidden",
            !aiAnswer ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
          )}>
            <div className="border-t border-border/40 px-5 py-3 flex items-center gap-5">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); handleSuggestion(s.label); }}
                  className="flex items-center gap-1.5 text-[11px] text-muted-foreground/40 hover:text-card-foreground transition-colors"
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
                    <span className={cn(monoLabel, "text-muted-foreground/40")} style={monoFont}>Workleap</span>
                    <p className="text-[13px] leading-relaxed text-card-foreground mt-2">{aiAnswer}</p>
                  </div>
                </div>
                <div className="flex items-center justify-end mt-3">
                  <button onClick={dismissAnswer} className="text-[10px] text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors">Dismiss</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── ON YOUR RADAR ─── */}
      <div className="mb-8">
        <span className={cn(monoLabel, "text-muted-foreground/50 mb-4 block")} style={monoFont}>ON YOUR RADAR</span>
        <div className="space-y-2">
          {watchDepts.map(dept => {
            const isSelected = selectedDept === dept.name;
            return (
              <button
                key={dept.name}
                onClick={() => onSelectDept(dept.name)}
                className={cn(
                  "w-full bg-card border rounded-2xl px-6 py-4 text-left flex items-center justify-between transition-all duration-200 cursor-pointer group",
                  isSelected
                    ? "border-primary/30 shadow-md shadow-primary/5 bg-primary/[0.02]"
                    : "border-border hover:border-foreground/12 hover:shadow-sm hover:bg-foreground/[0.01]"
                )}
              >
                <div className="flex items-center gap-3">
                  <SeverityDot level="watch" size="w-2.5 h-2.5" />
                  <span className={cn("text-[14px] leading-relaxed transition-colors", isSelected ? "text-foreground font-medium" : "text-card-foreground")}>{narratives[dept.name].headline}</span>
                </div>
                <ChevronRight className={cn("w-4 h-4 transition-all shrink-0", isSelected ? "text-primary/50 translate-x-0.5" : "text-muted-foreground/30 group-hover:text-muted-foreground/60 group-hover:translate-x-0.5")} />
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── STEADY ─── */}
      <div className="mb-8">
        <span className={cn(monoLabel, "text-muted-foreground/50 mb-4 block")} style={monoFont}>STEADY</span>
        <div className="space-y-2">
          {healthyDepts.map(dept => {
            const isSelected = selectedDept === dept.name;
            return (
              <button
                key={dept.name}
                onClick={() => onSelectDept(dept.name)}
                className={cn(
                  "w-full text-left flex items-center justify-between gap-3 rounded-2xl px-6 py-4 border transition-all duration-200 cursor-pointer group",
                  isSelected
                    ? "border-primary/30 shadow-md shadow-primary/5 bg-primary/[0.02]"
                    : "border-transparent bg-transparent hover:border-border hover:bg-card hover:shadow-sm"
                )}
              >
                <div className="flex items-center gap-3">
                  <SeverityDot level="healthy" size="w-2.5 h-2.5" />
                  <span className={cn("text-[14px] leading-relaxed transition-colors", isSelected ? "text-foreground font-medium" : "text-muted-foreground group-hover:text-card-foreground")}>{narratives[dept.name].headline}</span>
                </div>
                <ChevronRight className={cn("w-4 h-4 transition-all shrink-0", isSelected ? "text-primary/50 translate-x-0.5" : "text-muted-foreground/20 group-hover:text-muted-foreground/50 group-hover:translate-x-0.5")} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Scroll clearance */}
      <div className="pb-16" />
    </div>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// AGENT ACTIVITY LOG — Automated actions taken by Workleap AI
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

// ═════════════════════════════════════════════════════════════════════════════
// VARIANT 4: MINIMAL — Editorial severity-grouped expandable tiles
// ═════════════════════════════════════════════════════════════════════════════

const V4Minimal = () => {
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
      l.includes("engineer") ? "Engineering's declining trajectory is primarily driven by the management layer — manager effectiveness dropped 6pts over 12 months, and engagement followed on a 4-week delay. Recommend stay interviews for the 3 flagged individuals and a skip-level with Sarah Chen this week." :
      l.includes("comp") || l.includes("sales") ? "The Sales comp-to-market gap has widened to 12% below benchmark. With performance at 82%, this is a classic retention risk pattern. Prioritize the comp review before the cycle opens — the cost of adjusting bands now is far lower than backfilling senior reps." :
      l.includes("market") || l.includes("cs") || l.includes("success") ? "Both Marketing and CS show strong upward trajectories. The common driver is management effectiveness — Priya (85) and James (82) both invested in team connection. This pattern is replicable across other departments." :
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
            <span className="text-[10px] text-muted-foreground/40 mr-1">Sources</span>
            {dept.sources.map(s => <SourceChip key={s} label={s} />)}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] text-muted-foreground/40 mr-1">Teams</span>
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
            {openDept === dept.name ? <ChevronDown className="w-4 h-4 text-muted-foreground/40" /> : <ChevronRight className="w-4 h-4 text-muted-foreground/40" />}
          </button>
          {openDept === dept.name && renderDeptDetail(dept)}
        </div>
      ))}
    </div>
  );

  return (
    <>
    <div className="max-w-[70%] mx-auto">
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
            Two departments are in decline, two need watching, and two are thriving. The common thread: management effectiveness predicts everything else by 4–6 weeks.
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
        {/* LEFT COLUMN — Radar + Thriving stacked */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* ON YOUR RADAR */}
          <div>
            <div onClick={() => toggle("radar")} className={cn("bg-card border border-border p-6 text-left cursor-pointer transition-all", openSection === "radar" ? "rounded-t-2xl shadow-sm" : "rounded-2xl hover:shadow-sm")}>
              <div className="flex items-center justify-between mb-4">
                <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>ON YOUR RADAR</span>
                <ChevronRight className={cn("w-4 h-4 text-muted-foreground/40 transition-transform duration-200", openSection === "radar" && "rotate-90")} />
              </div>
              <ul className="space-y-1.5 mb-4">
                {watchDepts.map(d => (
                  <li key={d.name} className="flex items-start gap-2 text-[14px] text-card-foreground leading-relaxed">
                    <span className="text-muted-foreground/40 mt-px shrink-0">•</span>
                    <span>{narratives[d.name].headline.split(" — ")[0].replace(/\.$/, "")}</span>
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
                <ChevronRight className={cn("w-4 h-4 text-muted-foreground/40 transition-transform duration-200", openSection === "thriving" && "rotate-90")} />
              </div>
              <ul className="space-y-1.5 mb-4">
                {healthyDepts.map(d => (
                  <li key={d.name} className="flex items-start gap-2 text-[14px] text-card-foreground leading-relaxed">
                    <span className="text-muted-foreground/40 mt-px shrink-0">•</span>
                    <span>{narratives[d.name].headline.split(" — ")[0].replace(/\.$/, "")}</span>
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

        {/* RIGHT COLUMN — Agent Activity Log */}
        <div className="w-[300px] shrink-0">
          <div onClick={() => toggle("activity")} className={cn("bg-card border border-border p-5 text-left cursor-pointer transition-all", openSection === "activity" ? "rounded-t-2xl shadow-sm" : "rounded-2xl hover:shadow-sm")}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-muted-foreground/50" />
                <span className={cn(monoLabel, "text-muted-foreground/50")} style={monoFont}>AGENT ACTIVITY LOG</span>
              </div>
              <ChevronDown className={cn("w-4 h-4 text-muted-foreground/40 transition-transform duration-200", openSection === "activity" && "rotate-180")} />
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
                        <span className="text-[10px] text-muted-foreground/30">{a.time}</span>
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

    {/* ─── Fixed floating Ask Workleap bar — horizontally centered in content area ─── */}
    <div className="fixed bottom-16 left-[220px] right-0 z-40 pointer-events-none flex justify-center">
      <div className="pointer-events-auto" style={{ width: "min(480px, 50%)" }}>
        <AskWorkleapBar />
      </div>
    </div>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// VARIANT SWITCHER — Sticky footer
// ═════════════════════════════════════════════════════════════════════════════

const VARIANTS = [
  { id: 1, label: "TL;DR", desc: "Headlines + mini charts in a spacious grid" },
  { id: 2, label: "Exec Summary", desc: "Severity-sorted rows — red first, green last" },
  { id: 3, label: "Editorial", desc: "Clean editorial layout — drawer for details" },
  { id: 4, label: "Minimal", desc: "Editorial tiles — everything expands inline" },
];

export default function OrgHealth({
  scenario = "hr",
  onScenarioSwitch,
}: {
  scenario?: "meeting" | "hr";
  onScenarioSwitch?: (s: "meeting" | "hr") => void;
} = {}) {
  const [variant, setVariant] = useState(1);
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

  const v = VARIANTS.find(x => x.id === variant)!;
  const selected = selectedDept ? departments.find(d => d.name === selectedDept) : null;
  const handleSelectDept = (name: string) => { setSelectedDept(name); setActivityDrawerOpen(false); };

  return (
    <ThemeContext.Provider value={{ theme, toggle: toggleTheme }}>
      <div className="flex h-screen bg-background theme-transition">
        <Sidebar />

        {/* Main content area — shrinks when drawer is open */}
        <div className="flex-1 overflow-auto px-12 py-8 pb-28 transition-all duration-300">
          {variant === 1 && <V1TLDR onSelectDept={handleSelectDept} />}
          {variant === 2 && <V2Exec onSelectDept={handleSelectDept} />}
          {variant === 3 && <V3Editorial onSelectDept={handleSelectDept} onToggleActivity={() => { setActivityDrawerOpen(o => !o); setSelectedDept(null); }} selectedDept={selectedDept} />}
          {variant === 4 && <V4Minimal />}
        </div>

        {/* Inline detail drawer — sits beside content, no overlay */}
        {selected && variant !== 4 && !activityDrawerOpen && <DetailDrawer dept={selected} onClose={() => setSelectedDept(null)} />}

        {/* Activity Log drawer — right side, same position as DetailDrawer */}
        {activityDrawerOpen && variant === 3 && (
          <div className="w-[420px] shrink-0 h-screen bg-card border-l border-border flex flex-col overflow-hidden">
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
                        <span className="text-[10px] text-muted-foreground/30">{a.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Sticky dark footer */}
        <div className="fixed bottom-0 left-0 right-0 z-[300] px-7 py-2.5 flex items-center justify-between gap-4 backdrop-blur-xl" style={{ background: "#0C1754", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          {/* Left: variant switcher */}
          <div className="flex gap-1.5 items-center">
            {VARIANTS.map(vt => (
              <button
                key={vt.id}
                onClick={() => setVariant(vt.id)}
                className={cn(
                  "text-[12px] font-medium px-3.5 py-1.5 rounded-lg transition-all",
                  variant === vt.id
                    ? "bg-white/10 text-white"
                    : "text-white/25 hover:text-white/45"
                )}
              >
                {vt.label}
              </button>
            ))}
          </div>

          {/* Center: description */}
          <span className="text-[11px] text-white/15 truncate max-w-[300px]">{v.desc}</span>

          {/* Right: scenario toggle */}
          {onScenarioSwitch && (
            <div className="flex items-center gap-3">
              <div className="w-px h-5 bg-white/[0.06]" />
              <div className="flex gap-0.5 bg-white/[0.04] p-[3px] rounded-lg">
                {([["meeting", "Meeting"], ["hr", "HR View"]] as const).map(([s, label]) => (
                  <button
                    key={s}
                    onClick={() => onScenarioSwitch(s)}
                    className={cn(
                      "text-[11px] font-medium px-3 py-1 rounded-md transition-all",
                      scenario === s ? "bg-white/10 text-white" : "text-white/25 hover:text-white/45"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </ThemeContext.Provider>
  );
}
