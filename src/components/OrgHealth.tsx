import { useState, useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// ORG HEALTH — 4 EXPLORATIONS (Scenario 3: HR View)
//
// 1. "The Dashboard"  (Mild)     — Familiar structured KPI + table layout
// 2. "The Radar"      (Moderate) — Org map with signal heat overlays
// 3. "The Story"      (Bold)     — Narrative-first with multi-signal trend chart
// 4. "The Heatmap"    (Wild)     — Bubble heatmap layered on a Pingboard-style org chart
//
// All 4 share the same mock data, nav structure, and visual language.
// A sticky footer lets you switch between variants.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Design tokens ──────────────────────────────────────────────────────────
const mono = "'SF Mono', 'Fira Code', Menlo, monospace";
const serif = "Georgia, 'Times New Roman', serif";
const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

const t = {
  ink: "#111",
  rule: "#d0ccc4",
  bg: "#f7f4ef",
  white: "#fff",
  muted: "#888",
  faint: "#e8e4dc",
  accent: "#222",
  healthy: "#5a8a62",
  watch: "#b8902a",
  risk: "#b85c4f",
  healthyBg: "#e8f0e9",
  watchBg: "#faf0d8",
  riskBg: "#f5e0dc",
  positive: "#2d6b4e",
  // Additional chart colors for multi-line overlays
  chartBlue: "#4a7fb5",
  chartPurple: "#8b6aad",
  chartTeal: "#3a9e8f",
  chartOrange: "#c47a3a",
};

// ─── Mock data ──────────────────────────────────────────────────────────────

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
    // 12-month trend data for multi-signal chart
    trends: {
      engagement: [76, 75, 74, 73, 74, 72, 71, 70, 69, 68, 68, 68],
      turnover:   [10, 10, 11, 12, 12, 13, 14, 15, 16, 17, 18, 18],
      performance:[80, 80, 79, 78, 78, 77, 76, 76, 75, 74, 74, 74],
      managerEff: [78, 78, 77, 76, 75, 74, 73, 73, 72, 72, 72, 72],
    },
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
  },
];

// Triage items
const triageItems = [
  {
    urgency: "risk" as const,
    title: "Engineering team turnover risk elevated — 3 converging signals detected",
    detail: "Slack sentiment declining 3 weeks, 2 skip-level requests, Jira velocity down 15%. HiBob shows 3 tenure milestones passed without recognition.",
    sources: ["OV Pulse", "Slack", "Jira", "HiBob"],
    action: "Investigate",
  },
  {
    urgency: "watch" as const,
    title: "Q1 comp review deadline in 12 days — 4 managers haven't started",
    detail: "Marcus (Sales), Tom (Finance), and 2 Engineering leads haven't opened their comp review workflows.",
    sources: ["Workleap Comp", "Outlook"],
    action: "Nudge",
  },
  {
    urgency: "watch" as const,
    title: "DEIB survey results ready — 2 areas flagged below benchmark",
    detail: "Belonging scores in Engineering and Sales are 12pts below company average.",
    sources: ["OV DEIB", "HiBob"],
    action: "Review",
  },
];

// Agent activity log
const agentLog = [
  { time: "2h ago", type: "Nudge", desc: "Sent 1:1 reminder to 3 managers with overdue check-ins" },
  { time: "Today", type: "Flag", desc: "Flagged compensation gap in Sales — surfaced in triage above" },
  { time: "Today", type: "Report", desc: "Auto-generated DEIB survey summary — ready for your review" },
  { time: "Yesterday", type: "Recognition", desc: "Queued recognition prompts for 2 managers re: team milestones" },
  { time: "Yesterday", type: "Forecast", desc: "Updated turnover forecast with latest Jira + Slack signals" },
  { time: "Mon", type: "Brief", desc: "Compiled weekly org health brief from 14 data sources" },
];

const MONTHS_12 = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

// ─── Shared utilities ───────────────────────────────────────────────────────

const Sparkline = ({ data, color = t.muted, width = 60, height = 20 }: { data: number[]; color?: string; width?: number; height?: number }) => {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - ((v - min) / range) * height}`).join(" ");
  return (
    <svg width={width} height={height} style={{ display: "inline-block", verticalAlign: "middle" }}>
      <polyline points={points} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Tag = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <span style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: t.muted, background: t.faint, padding: "3px 7px", borderRadius: 2, ...style }}>{children}</span>
);

const UrgencyDot = ({ level }: { level: "risk" | "watch" | "healthy" }) => (
  <div style={{ width: 8, height: 8, borderRadius: "50%", background: level === "risk" ? t.risk : level === "watch" ? t.watch : t.healthy, flexShrink: 0 }} />
);

const Divider = ({ margin = "14px 0" }: { margin?: string }) => (
  <div style={{ borderTop: `1px solid ${t.rule}`, margin }} />
);

const Delta = ({ value, suffix = "" }: { value: number; suffix?: string }) => {
  const color = value === 0 ? t.muted : value > 0 ? t.healthy : t.risk;
  const arrow = value === 0 ? "–" : value > 0 ? "↑" : "↓";
  return <span style={{ fontFamily: mono, fontSize: 10, color }}>{arrow} {Math.abs(value)}{suffix}</span>;
};

const Collapsible = ({ label, defaultOpen = false, children }: { label: string; defaultOpen?: boolean; children: React.ReactNode }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button onClick={() => setOpen(o => !o)} style={{ all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: mono, fontSize: 10, color: t.muted, letterSpacing: "0.1em", padding: "6px 0" }}>
        <span style={{ fontSize: 8, width: 10 }}>{open ? "▼" : "▶"}</span> {label}
      </button>
      {open && <div style={{ paddingLeft: 16, paddingTop: 4 }}>{children}</div>}
    </div>
  );
};

// ─── Sidebar (shared, with bottom padding fix + renamed items) ──────────────

const Sidebar = () => (
  <div style={{
    width: 200, background: t.white, borderRight: `1px solid ${t.rule}`,
    padding: "24px 0 72px", // ← extra bottom padding so footer doesn't obscure
    flexShrink: 0, display: "flex", flexDirection: "column", gap: 2,
    height: "100vh", overflowY: "auto",
  }}>
    <div style={{ padding: "0 20px 20px", borderBottom: `1px solid ${t.rule}`, marginBottom: 12 }}>
      <div style={{ fontFamily: serif, fontSize: 16, fontWeight: 400, color: t.ink }}>Workleap</div>
      <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginTop: 2 }}>Intelligence Engine</div>
    </div>

    <div style={{ padding: "0 16px" }}>
      <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.18em", textTransform: "uppercase", color: t.muted, marginBottom: 8, padding: "0 4px" }}>Insights</div>
      <div style={{ fontFamily: sans, fontSize: 13, padding: "8px 12px", background: t.faint, borderRadius: 4, color: t.ink, fontWeight: 500, marginBottom: 2, cursor: "pointer" }}>Org Health</div>
      <div style={{ fontFamily: sans, fontSize: 13, padding: "8px 12px", color: t.muted, borderRadius: 4, marginBottom: 2, cursor: "pointer" }}>My Teams</div>
    </div>

    <div style={{ padding: "0 16px", marginTop: 16 }}>
      <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.18em", textTransform: "uppercase", color: t.muted, marginBottom: 8, padding: "0 4px" }}>Launch a Program</div>
      {["Custom Survey", "Performance", "Compensation"].map(item => (
        <div key={item} style={{ fontFamily: sans, fontSize: 13, padding: "8px 12px", color: t.muted, borderRadius: 4, marginBottom: 2, cursor: "pointer" }}>{item}</div>
      ))}
    </div>

    <div style={{ marginTop: "auto", padding: "16px 20px", borderTop: `1px solid ${t.rule}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: "50%", background: "#e8dff0", flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: sans, fontSize: 12, fontWeight: 600, color: "#6b4e8a",
        }}>NR</div>
        <div>
          <div style={{ fontFamily: sans, fontSize: 12, fontWeight: 500, color: t.ink, lineHeight: 1.3 }}>Nadia Rousseau</div>
          <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.1em", color: t.muted }}>HR Admin</div>
        </div>
      </div>
    </div>
  </div>
);

const PageHeader = ({ subtitle }: { subtitle: string }) => (
  <div style={{ marginBottom: 24 }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
      <h1 style={{ fontFamily: serif, fontSize: 26, fontWeight: 400, margin: 0, color: t.ink }}>Org Health</h1>
      <span style={{ fontFamily: mono, fontSize: 9, color: t.muted, letterSpacing: "0.12em" }}>203 PEOPLE · 6 DEPARTMENTS</span>
    </div>
    <div style={{ fontFamily: sans, fontSize: 13, color: t.muted }}>{subtitle}</div>
  </div>
);

// ─── Triage strip ───────────────────────────────────────────────────────────

const TriageStrip = ({ compact = false }: { compact?: boolean }) => {
  const [expanded, setExpanded] = useState<number | null>(null);

  if (compact) {
    return (
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", padding: "12px 0" }}>
        {triageItems.map((item, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: sans, fontSize: 12, color: "#555" }}>
            <UrgencyDot level={item.urgency} />
            <span style={{ maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</span>
            <button style={{ all: "unset", cursor: "pointer", fontFamily: mono, fontSize: 9, color: t.ink, letterSpacing: "0.1em", textDecoration: "underline" }}>{item.action}</button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ background: t.white, border: `1px solid ${t.rule}`, borderRadius: 6, padding: "16px 20px", marginBottom: 24 }}>
      <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 12 }}>
        Needs your attention · {triageItems.length} items
      </div>
      {triageItems.map((item, i) => (
        <div key={i}>
          <div onClick={() => setExpanded(expanded === i ? null : i)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", cursor: "pointer" }}>
            <UrgencyDot level={item.urgency} />
            <span style={{ fontFamily: sans, fontSize: 13, color: t.ink, flex: 1 }}>{item.title}</span>
            <button style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 12, background: t.ink, color: t.white, padding: "6px 14px", borderRadius: 3 }}>{item.action}</button>
            <span style={{ fontFamily: mono, fontSize: 8, color: t.rule }}>{expanded === i ? "▲" : "▼"}</span>
          </div>
          {expanded === i && (
            <div style={{ paddingLeft: 20, paddingBottom: 10 }}>
              <p style={{ fontFamily: sans, fontSize: 12, color: "#666", lineHeight: 1.65, margin: "0 0 8px" }}>{item.detail}</p>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>{item.sources.map(s => <Tag key={s}>{s}</Tag>)}</div>
            </div>
          )}
          {i < triageItems.length - 1 && <Divider margin="0" />}
        </div>
      ))}
    </div>
  );
};

// ─── Agent log ──────────────────────────────────────────────────────────────

const AgentLog = ({ inline = false }: { inline?: boolean }) => {
  if (inline) {
    return (
      <Collapsible label={`AGENT · ${agentLog.length} ACTIONS THIS WEEK`}>
        {agentLog.map((entry, i) => (
          <div key={i} style={{ display: "flex", gap: 8, alignItems: "baseline", padding: "4px 0", fontFamily: sans, fontSize: 11.5, color: "#666" }}>
            <span style={{ fontFamily: mono, fontSize: 9, color: t.muted, width: 60, flexShrink: 0 }}>{entry.time}</span>
            <Tag style={{ fontSize: 7 }}>{entry.type}</Tag>
            <span>{entry.desc}</span>
          </div>
        ))}
      </Collapsible>
    );
  }
  return (
    <div style={{ background: t.white, border: `1px solid ${t.rule}`, borderRadius: 6, padding: "16px 20px" }}>
      <Collapsible label={`AGENT ACTIVITY · ${agentLog.length} ACTIONS THIS WEEK`}>
        <div style={{ marginTop: 8 }}>
          {agentLog.map((entry, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "baseline", padding: "8px 0", borderBottom: i < agentLog.length - 1 ? `1px solid ${t.faint}` : "none" }}>
              <span style={{ fontFamily: mono, fontSize: 9, color: t.muted, width: 70, flexShrink: 0 }}>{entry.time}</span>
              <Tag style={{ fontSize: 7 }}>{entry.type}</Tag>
              <span style={{ fontFamily: sans, fontSize: 12, color: "#555" }}>{entry.desc}</span>
            </div>
          ))}
        </div>
      </Collapsible>
    </div>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// VARIANT 1: THE DASHBOARD (Mild)
// ═════════════════════════════════════════════════════════════════════════════

const KPICard = ({ label, value, delta, suffix, sparkData, sparkColor }: {
  label: string; value: string; delta: number; suffix?: string; sparkData: number[]; sparkColor?: string;
}) => (
  <div style={{ background: t.white, border: `1px solid ${t.rule}`, borderRadius: 6, padding: "16px 18px", flex: "1 1 0", minWidth: 130 }}>
    <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 8 }}>{label}</div>
    <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 8 }}>
      <span style={{ fontFamily: sans, fontSize: 28, fontWeight: 600, color: t.ink }}>{value}</span>
      <Delta value={delta} suffix={suffix} />
    </div>
    <Sparkline data={sparkData} color={sparkColor || t.muted} width={80} height={22} />
  </div>
);

const TeamTable = () => {
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const selected = departments.find(d => d.name === selectedTeam);

  return (
    <div style={{ position: "relative" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: sans, fontSize: 13 }}>
        <thead>
          <tr>
            {["Team", "Health", "Engagement", "Turnover Risk", "Top Signal"].map(h => (
              <th key={h} style={{ textAlign: "left", fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, padding: "8px 12px", borderBottom: `1px solid ${t.rule}`, fontWeight: 400 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {departments.map(dept => (
            <tr key={dept.name} onClick={() => setSelectedTeam(selectedTeam === dept.name ? null : dept.name)} style={{ cursor: "pointer", background: selectedTeam === dept.name ? t.faint : "transparent" }}>
              <td style={{ padding: "10px 12px", borderBottom: `1px solid ${t.faint}`, fontWeight: 500 }}>{dept.name}</td>
              <td style={{ padding: "10px 12px", borderBottom: `1px solid ${t.faint}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}><UrgencyDot level={dept.riskLevel} /><span>{dept.healthScore}</span></div>
              </td>
              <td style={{ padding: "10px 12px", borderBottom: `1px solid ${t.faint}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Sparkline data={dept.sparkline} color={dept.riskLevel === "risk" ? t.risk : dept.riskLevel === "watch" ? t.watch : t.healthy} width={40} height={16} />
                  <span>{dept.engagement}</span>
                </div>
              </td>
              <td style={{ padding: "10px 12px", borderBottom: `1px solid ${t.faint}` }}>
                <span style={{ fontFamily: mono, fontSize: 10, padding: "2px 8px", borderRadius: 10, background: dept.riskLevel === "risk" ? t.riskBg : dept.riskLevel === "watch" ? t.watchBg : t.healthyBg, color: dept.riskLevel === "risk" ? t.risk : dept.riskLevel === "watch" ? t.watch : t.healthy }}>{dept.turnover}%</span>
              </td>
              <td style={{ padding: "10px 12px", borderBottom: `1px solid ${t.faint}`, color: "#666", fontSize: 12 }}>{dept.topSignal}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {selected && (
        <div style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: 380, background: t.white, borderLeft: `1px solid ${t.rule}`, boxShadow: "-4px 0 20px rgba(0,0,0,0.08)", padding: "24px", overflowY: "auto", zIndex: 100 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontFamily: serif, fontSize: 20, margin: 0 }}>{selected.name}</h3>
            <button onClick={() => setSelectedTeam(null)} style={{ all: "unset", cursor: "pointer", fontFamily: mono, fontSize: 12, color: t.muted }}>✕</button>
          </div>
          <div style={{ fontFamily: mono, fontSize: 9, color: t.muted, letterSpacing: "0.1em", marginBottom: 16 }}>{selected.headcount} PEOPLE · LED BY {selected.lead.toUpperCase()}</div>
          {[
            { label: "Engagement", value: selected.engagement, delta: selected.engagementDelta },
            { label: "Turnover Risk", value: `${selected.turnover}%`, delta: selected.turnoverDelta },
            { label: "eNPS", value: `+${selected.enps}`, delta: 0 },
            { label: "Performance", value: `${selected.performance}%`, delta: 0 },
            { label: "Comp Equity", value: `${selected.compEquity}%`, delta: 0 },
            { label: "Manager Score", value: selected.managerScore, delta: 0 },
            { label: "DEIB", value: selected.deib, delta: 0 },
          ].map((kpi, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${t.faint}` }}>
              <span style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: t.muted }}>{kpi.label}</span>
              <span style={{ fontFamily: sans, fontSize: 13, fontWeight: 500 }}>{kpi.value} {kpi.delta !== 0 && <Delta value={kpi.delta} />}</span>
            </div>
          ))}
          <Divider margin="16px 0" />
          <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 8 }}>Agent's take</div>
          <p style={{ fontFamily: serif, fontSize: 13, fontStyle: "italic", lineHeight: 1.65, color: "#444", margin: 0 }}>{selected.topSignal}</p>
        </div>
      )}
    </div>
  );
};

const TrendChart = () => {
  const months = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
  const values = [74, 75, 73, 72, 70, 72];
  const w = 300, h = 140, padL = 30, padB = 24;
  const min = 65, max = 80;
  const x = (i: number) => padL + (i / (values.length - 1)) * (w - padL);
  const y = (v: number) => (1 - (v - min) / (max - min)) * (h - padB);

  return (
    <div style={{ background: t.white, border: `1px solid ${t.rule}`, borderRadius: 6, padding: "16px 18px" }}>
      <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 12 }}>Engagement Trend · 6 Months</div>
      <svg width={w} height={h} style={{ display: "block" }}>
        {[65, 70, 75, 80].map(v => (
          <g key={v}><line x1={padL} y1={y(v)} x2={w} y2={y(v)} stroke={t.faint} strokeWidth={1} /><text x={0} y={y(v) + 3} fill={t.muted} fontSize={9} fontFamily={mono}>{v}</text></g>
        ))}
        <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={t.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {values.map((v, i) => (
          <g key={i}><circle cx={x(i)} cy={y(v)} r={3} fill={t.white} stroke={t.ink} strokeWidth={1.5} /><text x={x(i)} y={h - 4} textAnchor="middle" fill={t.muted} fontSize={9} fontFamily={mono}>{months[i]}</text></g>
        ))}
        <text x={x(2)} y={y(73) - 10} textAnchor="middle" fill={t.watch} fontSize={8} fontFamily={mono}>Reorg announced</text>
      </svg>
    </div>
  );
};

const V1Dashboard = () => (
  <div style={{ display: "flex", height: "100vh", background: t.bg }}>
    <Sidebar />
    <div style={{ flex: 1, overflow: "auto", padding: "32px 36px 100px" }}>
      <PageHeader subtitle="Your org at a glance. Agent-triaged, updated in real time." />
      <TriageStrip />
      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        <KPICard label="Engagement" value="72" delta={-2} sparkData={[74, 75, 73, 72, 70, 72]} sparkColor={t.ink} />
        <KPICard label="Turnover Risk" value="14%" delta={2} suffix="pp" sparkData={[11, 12, 12, 13, 14, 14]} sparkColor={t.risk} />
        <KPICard label="eNPS" value="+32" delta={-4} sparkData={[38, 36, 35, 34, 33, 32]} sparkColor={t.watch} />
        <KPICard label="Perf. Distribution" value="78%" delta={1} suffix="" sparkData={[75, 76, 76, 77, 78, 78]} sparkColor={t.healthy} />
        <KPICard label="Comp-to-Market" value="96%" delta={-1} suffix="pp" sparkData={[98, 97, 97, 96, 96, 96]} sparkColor={t.watch} />
        <KPICard label="Manager Score" value="81" delta={2} sparkData={[77, 78, 79, 80, 81, 81]} sparkColor={t.healthy} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 16, marginBottom: 24 }}>
        <div style={{ background: t.white, border: `1px solid ${t.rule}`, borderRadius: 6, padding: "16px 0", overflow: "hidden" }}>
          <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, padding: "0 20px", marginBottom: 12 }}>Team Health</div>
          <TeamTable />
        </div>
        <TrendChart />
      </div>
      <AgentLog />
    </div>
  </div>
);


// ═════════════════════════════════════════════════════════════════════════════
// VARIANT 2: THE RADAR (Moderate)
// ═════════════════════════════════════════════════════════════════════════════

type Signal = "engagement" | "turnover" | "performance" | "compEquity" | "managerScore";

const signalLabels: Record<Signal, string> = {
  engagement: "Engagement", turnover: "Turnover Risk", performance: "Performance",
  compEquity: "Comp Equity", managerScore: "Manager Health",
};

const getSignalValue = (dept: typeof departments[0], signal: Signal) => {
  const thresholds: Record<Signal, { good: number; warn: number; flip?: boolean }> = {
    engagement: { good: 75, warn: 70 }, turnover: { good: 10, warn: 15, flip: true },
    performance: { good: 78, warn: 72 }, compEquity: { good: 95, warn: 90 }, managerScore: { good: 80, warn: 72 },
  };
  const vals: Record<Signal, number> = { engagement: dept.engagement, turnover: dept.turnover, performance: dept.performance, compEquity: dept.compEquity, managerScore: dept.managerScore };
  const v = vals[signal];
  const th = thresholds[signal];
  const isGood = th.flip ? v <= th.good : v >= th.good;
  const isWarn = th.flip ? v <= th.warn : v >= th.warn;
  return { value: v, color: isGood ? t.healthy : isWarn ? t.watch : t.risk, bg: isGood ? t.healthyBg : isWarn ? t.watchBg : t.riskBg };
};

// Get the worst (most critical) signal for a department — drives the heatmap bubble color
const getWorstSignal = (dept: typeof departments[0]) => {
  const signals: Signal[] = ["engagement", "turnover", "performance", "compEquity", "managerScore"];
  let worst = getSignalValue(dept, signals[0]);
  const priority = (color: string) => color === t.risk ? 2 : color === t.watch ? 1 : 0;
  for (const s of signals) {
    const sv = getSignalValue(dept, s);
    if (priority(sv.color) > priority(worst.color)) worst = sv;
  }
  return worst;
};

// Map a team health score to a color
const getTeamColor = (health: number) =>
  health >= 78 ? t.healthy : health >= 68 ? t.watch : t.risk;

// Ask Workleap AI bar — compact pill that expands to full-width input
const AskWorkleapAI = () => {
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
    setAnswer("Engineering's turnover risk is driven by 3 converging signals: declining Slack activity (3 weeks), 2 missed skip-levels, and Jira velocity down 15%. The pattern started after the January reorg announcement. Recommend a skip-level check-in with Sarah Chen this week.");
    setQuery("");
  };

  const handleExpand = () => {
    setExpanded(true);
    setTimeout(() => inputRef.current?.focus(), 80);
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div
        onClick={!expanded ? handleExpand : undefined}
        style={{
          display: "flex", alignItems: "center", gap: 10,
          background: t.white, border: `1px solid ${t.rule}`,
          borderRadius: expanded ? 8 : 24,
          padding: expanded ? "14px 16px" : "12px 20px",
          boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
          width: expanded ? "100%" : "fit-content",
          cursor: expanded ? "text" : "pointer",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          boxSizing: "border-box",
        }}
      >
        <span style={{ fontSize: 14, color: t.muted, flexShrink: 0 }}>✦</span>
        {expanded ? (
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") handleSubmit();
              if (e.key === "Escape") { setExpanded(false); setQuery(""); }
            }}
            placeholder="Ask anything about your org..."
            style={{
              flex: 1, border: "none", outline: "none", fontFamily: sans, fontSize: 13,
              color: t.ink, background: "transparent",
            }}
          />
        ) : (
          <span style={{ fontFamily: sans, fontSize: 13, color: t.muted }}>Ask Workleap AI</span>
        )}
        <div style={{
          fontFamily: mono, fontSize: 9, color: t.muted, letterSpacing: "0.05em",
          background: t.faint, padding: "3px 8px", borderRadius: 4, flexShrink: 0,
          border: `1px solid ${t.rule}`,
        }}>
          {expanded ? "esc" : "⌘K"}
        </div>
      </div>
      {answer && (
        <div style={{
          marginTop: 10, padding: "14px 16px",
          background: t.white, border: `1px solid ${t.rule}`, borderRadius: 8,
          borderLeft: `3px solid ${t.ink}`,
        }}>
          <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 6 }}>
            Workleap AI
          </div>
          <p style={{ fontFamily: sans, fontSize: 13, lineHeight: 1.65, color: t.ink, margin: 0 }}>{answer}</p>
        </div>
      )}
    </div>
  );
};

const V2Radar = () => {
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [hoveredDept, setHoveredDept] = useState<string | null>(null);
  const selected = departments.find(d => d.name === selectedDept);

  return (
    <div style={{ display: "flex", height: "100vh", background: t.bg }}>
      <Sidebar />
      <div style={{ flex: 1, overflow: "auto", padding: "32px 36px 100px" }}>
        <PageHeader subtitle="See your organization spatially. Color shows where attention is needed." />

        {/* ── AI synthesis tile ── */}
        <div style={{
          display: "flex", alignItems: "flex-start", gap: 12,
          background: t.white, border: `1px solid ${t.rule}`, borderRadius: 8,
          padding: "14px 18px", marginBottom: 24,
        }}>
          <span style={{ fontSize: 16, lineHeight: 1, flexShrink: 0, marginTop: 1 }}>✦</span>
          <p style={{
            fontFamily: sans, fontSize: 13, lineHeight: 1.6, color: t.ink, margin: 0,
          }}>
            Engineering and Finance need attention — engagement is slipping and turnover is creeping up in both. Sales comp gap is widening. Meanwhile, Marketing and CS are rebounding strongly post-offsite.
          </p>
        </div>

        {/* ── Org Chart with Heatmap Bubbles ── */}
        <div style={{
          background: t.white, border: `1px solid ${t.rule}`, borderRadius: 8,
          padding: "40px 24px 32px", marginBottom: 8, position: "relative", overflow: "visible",
        }}>
          {/* Root node */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{
              display: "inline-block", padding: "12px 28px",
              border: `1.5px solid ${t.ink}`, borderRadius: 8, background: t.white,
              position: "relative", zIndex: 2,
            }}>
              <div style={{ fontFamily: serif, fontSize: 16, color: t.ink }}>Acme Corp</div>
              <div style={{ fontFamily: mono, fontSize: 9, color: t.muted, letterSpacing: "0.1em" }}>203 PEOPLE · 6 DEPTS</div>
            </div>
            {/* Vertical stem */}
            <div style={{ width: 1, height: 28, background: t.rule, margin: "0 auto" }} />
            {/* Horizontal rail */}
            <div style={{ height: 1, background: t.rule, margin: "0 40px" }} />
          </div>

          {/* Department row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, position: "relative" }}>
            {departments.map(dept => {
              const worst = getWorstSignal(dept);
              const isHovered = hoveredDept === dept.name;
              const isSelected = selectedDept === dept.name;
              const initials = dept.lead.split(" ").map(w => w[0]).join("");

              return (
                <div
                  key={dept.name}
                  onClick={() => setSelectedDept(selectedDept === dept.name ? null : dept.name)}
                  onMouseEnter={() => setHoveredDept(dept.name)}
                  onMouseLeave={() => setHoveredDept(null)}
                  style={{ cursor: "pointer", textAlign: "center", position: "relative" }}
                >
                  {/* Drop connector */}
                  <div style={{ width: 1, height: 20, background: t.rule, margin: "0 auto", marginBottom: -1 }} />

                  {/* Heatmap bubble — large ambient glow behind the card */}
                  <div style={{
                    position: "absolute",
                    top: -20, left: "50%", transform: "translateX(-50%)",
                    width: 240, height: 240,
                    borderRadius: "50%",
                    background: `radial-gradient(circle, ${worst.color}55 0%, ${worst.color}30 45%, transparent 70%)`,
                    transition: "background 0.6s ease",
                    pointerEvents: "none",
                    zIndex: 0,
                  }} />

                  {/* Department card */}
                  <div style={{
                    background: t.white,
                    border: `1px solid ${isSelected ? t.ink : t.rule}`,
                    borderRadius: 8,
                    padding: "14px 10px 12px",
                    position: "relative", zIndex: 2,
                    transform: isHovered ? "translateY(-2px)" : "translateY(0)",
                    transition: "transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease",
                    boxShadow: isHovered ? "0 4px 16px rgba(0,0,0,0.08)" : "0 1px 3px rgba(0,0,0,0.03)",
                  }}>
                    {/* Lead avatar */}
                    <div style={{
                      width: 26, height: 26, borderRadius: "50%",
                      background: t.faint, border: `1px solid ${t.rule}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      margin: "0 auto 8px",
                    }}>
                      <span style={{ fontFamily: mono, fontSize: 9, color: t.muted, fontWeight: 600 }}>{initials}</span>
                    </div>
                    <div style={{ fontFamily: sans, fontSize: 12, fontWeight: 600, color: t.ink, marginBottom: 2 }}>{dept.name}</div>
                    <div style={{ fontFamily: mono, fontSize: 9, color: t.muted }}>{dept.headcount} people</div>
                  </div>

                  {/* Hover tooltip */}
                  {isHovered && (
                    <div style={{
                      position: "absolute", bottom: "100%", left: "50%",
                      transform: "translateX(-50%)", marginBottom: 8,
                      width: 220, background: t.white,
                      border: `1px solid ${t.rule}`,
                      borderLeft: `3px solid ${worst.color}`,
                      borderRadius: 6, padding: "12px 14px",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 50, textAlign: "left",
                    }}>
                      <div style={{ fontFamily: sans, fontSize: 12, fontWeight: 600, color: t.ink, marginBottom: 8 }}>{dept.name}</div>
                      {(Object.keys(signalLabels) as Signal[]).map(s => {
                        const val = getSignalValue(dept, s);
                        return (
                          <div key={s} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", fontFamily: sans, fontSize: 11 }}>
                            <span style={{ color: t.muted }}>{signalLabels[s]}</span>
                            <span style={{ fontWeight: 500, color: val.color }}>
                              {s === "turnover" || s === "compEquity" ? `${val.value}%` : val.value}
                            </span>
                          </div>
                        );
                      })}
                      <Divider margin="8px 0" />
                      <p style={{ fontFamily: sans, fontSize: 11, fontStyle: "italic", color: "#666", lineHeight: 1.5, margin: 0 }}>
                        {dept.topSignal}
                      </p>
                    </div>
                  )}

                  {/* Team sub-nodes */}
                  <div style={{ marginTop: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    {dept.teams.map(team => {
                      const teamColor = getTeamColor(team.health);
                      return (
                        <div key={team.name} style={{ position: "relative" }}>
                          {/* Team connector */}
                          <div style={{ width: 1, height: 6, background: t.rule, margin: "0 auto" }} />
                          {/* Team bubble (fainter) */}
                          <div style={{
                            position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)",
                            width: 80, height: 80, borderRadius: "50%",
                            background: `radial-gradient(circle, ${teamColor}40 0%, transparent 70%)`,
                            pointerEvents: "none", zIndex: 0,
                          }} />
                          {/* Team node */}
                          <div style={{
                            background: t.white, border: `1px solid ${t.faint}`,
                            borderRadius: 6, padding: "4px 10px",
                            position: "relative", zIndex: 1,
                          }}>
                            <div style={{ fontFamily: sans, fontSize: 10, color: "#555" }}>{team.name}</div>
                            <div style={{ fontFamily: mono, fontSize: 8, color: teamColor, fontWeight: 600 }}>{team.health}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Ask Workleap AI ── */}
        <AskWorkleapAI />
      </div>

      {/* Right-side detail panel (unchanged) */}
      {selected && (
        <div style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: 380, background: t.white, borderLeft: `1px solid ${t.rule}`, boxShadow: "-4px 0 20px rgba(0,0,0,0.08)", padding: "24px", overflowY: "auto", zIndex: 100 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontFamily: serif, fontSize: 20, margin: 0 }}>{selected.name}</h3>
            <button onClick={() => setSelectedDept(null)} style={{ all: "unset", cursor: "pointer", fontFamily: mono, fontSize: 14, color: t.muted }}>✕</button>
          </div>
          <div style={{ fontFamily: mono, fontSize: 9, color: t.muted, letterSpacing: "0.1em", marginBottom: 20 }}>{selected.headcount} PEOPLE · LED BY {selected.lead.toUpperCase()}</div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: mono, fontSize: 8, color: t.muted, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>Health — 6 month trend</div>
            <Sparkline data={selected.sparkline} color={getWorstSignal(selected).color} width={300} height={40} />
          </div>
          <Divider margin="12px 0" />
          {(Object.keys(signalLabels) as Signal[]).map(s => {
            const val = getSignalValue(selected, s);
            return <div key={s} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${t.faint}` }}><span style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: t.muted }}>{signalLabels[s]}</span><span style={{ fontFamily: sans, fontSize: 14, fontWeight: 500, color: val.color }}>{s === "turnover" || s === "compEquity" ? `${val.value}%` : val.value}</span></div>;
          })}
          <Divider margin="16px 0" />
          <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 8 }}>Teams</div>
          {selected.teams.map(team => (
            <div key={team.name} style={{ display: "flex", justifyContent: "space-between", fontFamily: sans, fontSize: 12, color: "#555", padding: "6px 0" }}>
              <span>· {team.name}</span>
              <span style={{ fontFamily: mono, fontSize: 11, fontWeight: 500, color: getTeamColor(team.health) }}>{team.health}</span>
            </div>
          ))}
          <Divider margin="16px 0" />
          <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 8 }}>Agent recommendation</div>
          <p style={{ fontFamily: serif, fontSize: 13, fontStyle: "italic", lineHeight: 1.65, color: "#444", margin: "0 0 16px" }}>{selected.topSignal}</p>

          {/* Context-specific AI deep-dive prompts */}
          <Divider margin="0 0 4px" />
          <Collapsible label="ASK AI TO GO DEEPER">
          <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingTop: 4 }}>
            {(() => {
              const worst = getWorstSignal(selected);
              const isHealthy = worst.color === t.healthy;
              const prompts = isHealthy ? [
                `How can I replicate ${selected.name}'s engagement success in other departments?`,
                `What's driving ${selected.name}'s strong retention?`,
                `Show me ${selected.name}'s best practices for manager effectiveness`,
              ] : [
                // Find the most alarming signal for this dept
                ...(getSignalValue(selected, "turnover").color === t.risk ? [`Why is turnover spiking in ${selected.name} and what can I do now?`] :
                    getSignalValue(selected, "engagement").color === t.risk ? [`What's driving the engagement drop in ${selected.name}?`] :
                    getSignalValue(selected, "managerScore").color === t.risk ? [`Which managers in ${selected.name} need coaching support?`] :
                    getSignalValue(selected, "compEquity").color === t.risk ? [`How does ${selected.name}'s comp compare to market benchmarks?`] :
                    [`What are the early warning signs in ${selected.name}?`]),
                `Compare ${selected.name} to the rest of the org over the last 6 months`,
                `What would happen if we don't intervene in ${selected.name}?`,
              ];
              return prompts.map((prompt, i) => (
                <button key={i} style={{
                  all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
                  padding: "8px 12px", borderRadius: 6,
                  background: t.faint, border: `1px solid transparent`,
                  transition: "all 0.15s ease",
                  fontFamily: sans, fontSize: 11.5, color: "#555", lineHeight: 1.4,
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = t.rule; e.currentTarget.style.background = t.white; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "transparent"; e.currentTarget.style.background = t.faint; }}
                >
                  <span style={{ flexShrink: 0, fontSize: 11, color: t.muted }}>✦</span>
                  {prompt}
                </button>
              ));
            })()}
          </div>
          </Collapsible>
        </div>
      )}
    </div>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// VARIANT 3: THE STORY (Bold) — NEW
// Narrative-first: AI tells you the story, multi-signal overlay chart shows
// correlations, then you drill in or "ask AI" about specific elements.
// ═════════════════════════════════════════════════════════════════════════════

// Multi-signal overlay chart — shows 4 metrics on one timeline to spot correlations
const MultiSignalChart = ({ dept }: { dept: typeof departments[0] }) => {
  const w = 640, h = 220, padL = 44, padR = 16, padT = 20, padB = 32;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  const signals = [
    { key: "engagement" as const, label: "Engagement", color: t.ink, data: dept.trends.engagement },
    { key: "turnover" as const, label: "Turnover", color: t.risk, data: dept.trends.turnover },
    { key: "performance" as const, label: "Performance", color: t.chartBlue, data: dept.trends.performance },
    { key: "managerEff" as const, label: "Mgr Effectiveness", color: t.chartPurple, data: dept.trends.managerEff },
  ];

  // Normalize all signals to 0–100 range for comparison
  const normalize = (data: number[]) => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    return data.map(v => ((v - min) / range) * 100);
  };

  const x = (i: number) => padL + (i / 11) * chartW;
  const y = (normVal: number) => padT + chartH - (normVal / 100) * chartH;

  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      {/* Grid */}
      {[0, 25, 50, 75, 100].map(v => (
        <line key={v} x1={padL} y1={y(v)} x2={w - padR} y2={y(v)} stroke={t.faint} strokeWidth={1} />
      ))}
      {/* Month labels */}
      {MONTHS_12.map((m, i) => (
        <text key={i} x={x(i)} y={h - 6} textAnchor="middle" fill={t.muted} fontSize={8} fontFamily={mono}>{m}</text>
      ))}
      {/* Signal lines */}
      {signals.map(sig => {
        const norm = normalize(sig.data);
        const points = norm.map((v, i) => `${x(i)},${y(v)}`).join(" ");
        return (
          <polyline key={sig.key} points={points} fill="none" stroke={sig.color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
        );
      })}
      {/* Axis label */}
      <text x={4} y={padT + chartH / 2} fill={t.muted} fontSize={7} fontFamily={mono} transform={`rotate(-90, 4, ${padT + chartH / 2})`} textAnchor="middle">NORMALIZED</text>
    </svg>
  );
};

// Legend for chart signals
const ChartLegend = () => (
  <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
    {[
      { label: "Engagement", color: t.ink },
      { label: "Turnover", color: t.risk },
      { label: "Performance", color: t.chartBlue },
      { label: "Mgr Effectiveness", color: t.chartPurple },
    ].map(s => (
      <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 16, height: 2, background: s.color, borderRadius: 1 }} />
        <span style={{ fontFamily: mono, fontSize: 8, color: t.muted, letterSpacing: "0.08em" }}>{s.label}</span>
      </div>
    ))}
  </div>
);

const V3Story = () => {
  const [selectedDept, setSelectedDept] = useState("Engineering");
  const [askAI, setAskAI] = useState(false);
  const dept = departments.find(d => d.name === selectedDept)!;

  // AI-generated narrative for each department
  const narratives: Record<string, { headline: string; story: string; correlations: string; recommendation: string }> = {
    Engineering: {
      headline: "Engineering is heading toward a breaking point.",
      story: "Over the past 12 months, engagement has dropped steadily from 76 to 68 — a slow bleed, not a single event. Turnover risk has nearly doubled in the same period. The tipping point appears to have been September, when the reorg was announced: that's where engagement's decline accelerated and manager effectiveness started tracking downward alongside it.",
      correlations: "The chart shows a clear correlation: as manager effectiveness dropped (76→72), engagement followed on a ~4 week delay, and turnover risk rose in lockstep. This suggests the issue isn't workload — it's the management layer. When managers aren't effective, people disengage, then leave.",
      recommendation: "Focus on Engineering's management layer first. The people problem is downstream of a leadership problem. Stay interviews for the 3 flagged individuals, and a skip-level with Sarah Chen to understand what's blocking her leads.",
    },
    Sales: {
      headline: "Sales is stable on the surface, but comp pressure is building.",
      story: "Engagement has been gently drifting down (75→71) but not alarmingly. The real story is comp equity at 88% — the widest gap in the org. Two departures in Q4 align with market data showing Sales roles are 12% below benchmark. Performance remains strong at 82%, which makes this a retention risk: your best performers are most likely to be recruited away.",
      correlations: "Performance and engagement are moving in opposite directions — people are delivering but not happy. Historically this pattern precedes a wave of departures among top performers.",
      recommendation: "Prioritize the comp review for Sales before the cycle opens. The cost of adjusting bands now is much lower than backfilling senior reps later.",
    },
    Marketing: {
      headline: "Marketing is your healthiest team — and a model for others.",
      story: "Steady upward trajectory on all signals. The team offsite in November was a clear inflection point, and Priya's manager effectiveness score of 85 is the second highest in the org. Turnover has halved from 12% to 8% over 12 months.",
      correlations: "Manager effectiveness and engagement are tightly coupled here — both rose together. This is what good management looks like in the data.",
      recommendation: "Send recognition to Priya. Share the Marketing pattern with other department leads as a concrete example of what works.",
    },
    "Customer Success": {
      headline: "Customer Success just turned a corner — protect the momentum.",
      story: "This was the org's weakest department 12 months ago (engagement at 65). James Park invested in team connection — weekly standups, an offsite, and consistent 1:1s. Engagement jumped 11 points. The rebound is real and showing up across all signals.",
      correlations: "The turnaround started when manager effectiveness began climbing in August. Engagement followed 6 weeks later. Same pattern as Marketing — management quality drives everything.",
      recommendation: "This recovery is fragile. Keep the cadence that got you here. A follow-up pulse in 4 weeks will tell you if the gains are sticking.",
    },
    "People Ops": {
      headline: "People Ops is steady and self-sustaining.",
      story: "Flat-line healthy across the board. Engagement at 82, turnover at 6%, manager score at 90. Ana runs a tight, well-connected team. No action required.",
      correlations: "All signals are tightly clustered and stable — this is what a healthy team's chart looks like.",
      recommendation: "No intervention needed. Consider Ana as a mentor for managers in struggling departments.",
    },
    Finance: {
      headline: "Finance has a quiet management gap forming.",
      story: "Numbers look middling (engagement 73, turnover 12%) but the trend is concerning: manager effectiveness has dropped from 78 to 74 over 12 months, the steepest decline outside of Engineering. Tom has one direct report with no 1:1s in 4 weeks.",
      correlations: "The same pattern emerging in Engineering — manager effectiveness declining, engagement following. Finance is ~3 months behind Engineering on the same curve.",
      recommendation: "Early intervention opportunity. A conversation with Tom about 1:1 cadence now could prevent the trajectory Engineering is already on.",
    },
  };

  const n = narratives[selectedDept];

  return (
    <div style={{ display: "flex", height: "100vh", background: t.bg }}>
      <Sidebar />
      <div style={{ flex: 1, overflow: "auto", padding: "32px 36px 100px" }}>
        <PageHeader subtitle="The agent reads the data. You read the story." />

        {/* Department selector — horizontal tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, flexWrap: "wrap" }}>
          {departments.map(d => (
            <button
              key={d.name}
              onClick={() => { setSelectedDept(d.name); setAskAI(false); }}
              style={{
                all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 12,
                padding: "8px 16px", borderRadius: 4,
                background: selectedDept === d.name ? t.ink : t.white,
                color: selectedDept === d.name ? t.white : "#666",
                border: `1px solid ${selectedDept === d.name ? t.ink : t.rule}`,
                display: "flex", alignItems: "center", gap: 6,
              }}
            >
              <UrgencyDot level={d.riskLevel} />
              {d.name}
            </button>
          ))}
        </div>

        {/* THE NARRATIVE — the AI-generated story */}
        <div style={{ background: t.white, border: `1px solid ${t.rule}`, borderRadius: 8, padding: "28px 32px", marginBottom: 24 }}>
          {/* Headline */}
          <div style={{ fontFamily: serif, fontSize: 22, lineHeight: 1.3, color: t.ink, marginBottom: 6 }}>
            {n.headline}
          </div>
          <div style={{ fontFamily: mono, fontSize: 9, color: t.muted, letterSpacing: "0.12em", marginBottom: 20 }}>
            {dept.headcount} PEOPLE · LED BY {dept.lead.toUpperCase()} · 12-MONTH VIEW
          </div>

          {/* The story paragraph */}
          <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.75, color: "#333", margin: "0 0 20px" }}>
            {n.story}
          </p>

          {/* Multi-signal chart */}
          <div style={{ marginBottom: 12 }}>
            <MultiSignalChart dept={dept} />
          </div>
          <ChartLegend />

          <Divider margin="20px 0" />

          {/* Correlation insight */}
          <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 8 }}>What the agent sees in the pattern</div>
          <p style={{ fontFamily: serif, fontSize: 14, lineHeight: 1.7, color: "#444", margin: "0 0 20px", fontStyle: "italic" }}>
            {n.correlations}
          </p>

          <Divider margin="20px 0" />

          {/* Recommendation */}
          <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 8 }}>Recommended next step</div>
          <div style={{ background: t.faint, padding: "14px 18px", borderRadius: 6, borderLeft: `3px solid ${t.ink}` }}>
            <p style={{ fontFamily: sans, fontSize: 13, lineHeight: 1.65, color: t.ink, margin: 0 }}>
              {n.recommendation}
            </p>
          </div>

          <Divider margin="20px 0" />

          {/* Ask AI / drill-down */}
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
              onClick={() => setAskAI(!askAI)}
              style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 12, background: t.ink, color: t.white, padding: "8px 18px", borderRadius: 4 }}
            >
              {askAI ? "Close" : "Ask AI about this"} →
            </button>
            <span style={{ fontFamily: mono, fontSize: 9, color: t.muted }}>Drill into specific signals, people, or timeframes</span>
          </div>

          {askAI && (
            <div style={{ marginTop: 16, background: t.faint, borderRadius: 6, padding: "16px 20px" }}>
              <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 10 }}>What would you like to explore?</div>
              {[
                "Why did manager effectiveness drop in September?",
                "Show me the 3 individuals flagged for flight risk",
                "Compare this to how Customer Success recovered",
                "What would happen if we do nothing for 3 months?",
              ].map((q, i) => (
                <div key={i} style={{ padding: "8px 12px", marginBottom: 4, background: t.white, borderRadius: 4, border: `1px solid ${t.rule}`, fontFamily: sans, fontSize: 12, color: "#555", cursor: "pointer" }}>
                  {q}
                </div>
              ))}
              <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                <input
                  type="text"
                  placeholder="Or ask your own question…"
                  style={{ flex: 1, fontFamily: sans, fontSize: 12, padding: "8px 12px", border: `1px solid ${t.rule}`, borderRadius: 4, outline: "none", background: t.white }}
                />
                <button style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 12, background: t.ink, color: t.white, padding: "8px 14px", borderRadius: 4 }}>Ask</button>
              </div>
            </div>
          )}
        </div>

        {/* Sources strip */}
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 16 }}>
          <span style={{ fontFamily: mono, fontSize: 8, color: t.muted, letterSpacing: "0.1em", marginRight: 8 }}>DATA SOURCES:</span>
          {["OV Pulse", "Slack", "Jira", "HiBob", "Outlook", "Workleap Perf", "Workleap Comp"].map(s => <Tag key={s} style={{ fontSize: 7 }}>{s}</Tag>)}
        </div>

        <AgentLog />
      </div>
    </div>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// VARIANT 4: THE HEATMAP (Wild) — NEW
// Pingboard-style org chart with bubble heatmap overlay.
// Each person/team node has a bubble whose SIZE = one metric and COLOR = another,
// giving a 2-dimensional read at a glance.
// ═════════════════════════════════════════════════════════════════════════════

type HeatMetric = "engagement" | "turnover" | "performance" | "managerScore";

const heatMetricLabels: Record<HeatMetric, string> = {
  engagement: "Engagement", turnover: "Turnover Risk",
  performance: "Performance", managerScore: "Manager Health",
};

const getHeatColor = (value: number, metric: HeatMetric): string => {
  // For turnover, higher = worse (flip the scale)
  const normalized = metric === "turnover" ? Math.max(0, Math.min(1, (value - 5) / 15)) : Math.max(0, Math.min(1, (value - 60) / 30));
  const isGood = metric === "turnover" ? normalized < 0.33 : normalized > 0.66;
  const isBad = metric === "turnover" ? normalized > 0.66 : normalized < 0.33;
  if (isGood) return t.healthy;
  if (isBad) return t.risk;
  return t.watch;
};

const getBubbleSize = (value: number, metric: HeatMetric): number => {
  // Normalize to a bubble radius between 8 and 28
  const normalized = metric === "turnover"
    ? Math.max(0, Math.min(1, (value - 5) / 15))
    : Math.max(0, Math.min(1, (value - 60) / 30));
  // For turnover, bigger bubble = worse. For others, bigger = better.
  const size = metric === "turnover" ? normalized : normalized;
  return 10 + size * 20;
};

const V4Heatmap = () => {
  const [colorMetric, setColorMetric] = useState<HeatMetric>("engagement");
  const [sizeMetric, setSizeMetric] = useState<HeatMetric>("turnover");
  const [hoveredDept, setHoveredDept] = useState<string | null>(null);
  const [expandedDept, setExpandedDept] = useState<string | null>(null);

  const getTeamMetric = (team: { name: string; health: number }, metric: HeatMetric): number => {
    // Simulate team-level metrics based on health score with some variance
    const base = team.health;
    switch (metric) {
      case "engagement": return base;
      case "turnover": return Math.max(4, Math.round(25 - base * 0.2));
      case "performance": return Math.min(95, base + 4);
      case "managerScore": return Math.min(95, base + 2);
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: t.bg }}>
      <Sidebar />
      <div style={{ flex: 1, overflow: "auto", padding: "32px 36px 100px" }}>
        <PageHeader subtitle="Bubble size and color reveal two signals at once. Spot trouble instantly." />

        {/* Metric selectors */}
        <div style={{ display: "flex", gap: 24, marginBottom: 24, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 6 }}>Bubble color shows</div>
            <div style={{ display: "flex", gap: 4 }}>
              {(Object.keys(heatMetricLabels) as HeatMetric[]).map(m => (
                <button key={m} onClick={() => setColorMetric(m)} style={{ all: "unset", cursor: "pointer", fontFamily: mono, fontSize: 9, letterSpacing: "0.08em", padding: "5px 10px", borderRadius: 3, background: colorMetric === m ? t.ink : t.white, color: colorMetric === m ? t.white : t.muted, border: `1px solid ${colorMetric === m ? t.ink : t.rule}` }}>
                  {heatMetricLabels[m]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 6 }}>Bubble size shows</div>
            <div style={{ display: "flex", gap: 4 }}>
              {(Object.keys(heatMetricLabels) as HeatMetric[]).map(m => (
                <button key={m} onClick={() => setSizeMetric(m)} style={{ all: "unset", cursor: "pointer", fontFamily: mono, fontSize: 9, letterSpacing: "0.08em", padding: "5px 10px", borderRadius: 3, background: sizeMetric === m ? t.ink : t.white, color: sizeMetric === m ? t.white : t.muted, border: `1px solid ${sizeMetric === m ? t.ink : t.rule}` }}>
                  {heatMetricLabels[m]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Color legend */}
        <div style={{ display: "flex", gap: 16, marginBottom: 24, alignItems: "center" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: t.healthy }} />
            <span style={{ fontFamily: mono, fontSize: 8, color: t.muted }}>Healthy</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: t.watch }} />
            <span style={{ fontFamily: mono, fontSize: 8, color: t.muted }}>Watch</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: t.risk }} />
            <span style={{ fontFamily: mono, fontSize: 8, color: t.muted }}>At risk</span>
          </div>
          <div style={{ width: 1, height: 16, background: t.rule }} />
          <span style={{ fontFamily: mono, fontSize: 8, color: t.muted }}>Larger bubble = higher {heatMetricLabels[sizeMetric].toLowerCase()} value</span>
        </div>

        {/* ORG CHART — Pingboard-style card layout with bubble overlays */}
        <div style={{ background: t.white, border: `1px solid ${t.rule}`, borderRadius: 8, padding: "32px 24px", marginBottom: 24 }}>

          {/* Company root */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ display: "inline-block", padding: "12px 24px", border: `1px solid ${t.rule}`, borderRadius: 8, background: t.white }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {/* Avatar placeholder */}
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: t.faint, border: `1px solid ${t.rule}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontSize: 12, fontWeight: 600, color: t.muted }}>AC</div>
                <div>
                  <div style={{ fontFamily: sans, fontSize: 14, fontWeight: 600, color: t.ink }}>Acme Corp</div>
                  <div style={{ fontFamily: mono, fontSize: 8, color: t.muted }}>203 people</div>
                </div>
              </div>
            </div>
            <div style={{ width: 1, height: 24, background: t.rule, margin: "0 auto" }} />
            <div style={{ height: 1, background: t.rule, margin: "0 80px" }} />
          </div>

          {/* Department cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {departments.map(dept => {
              const colorVal = colorMetric === "engagement" ? dept.engagement : colorMetric === "turnover" ? dept.turnover : colorMetric === "performance" ? dept.performance : dept.managerScore;
              const sizeVal = sizeMetric === "engagement" ? dept.engagement : sizeMetric === "turnover" ? dept.turnover : sizeMetric === "performance" ? dept.performance : dept.managerScore;
              const bubbleColor = getHeatColor(colorVal, colorMetric);
              const bubbleSize = getBubbleSize(sizeVal, sizeMetric);
              const isExpanded = expandedDept === dept.name;
              const isHovered = hoveredDept === dept.name;

              return (
                <div key={dept.name}>
                  {/* Vertical connector */}
                  <div style={{ width: 1, height: 16, background: t.rule, margin: "0 auto" }} />

                  {/* Department card — Pingboard style */}
                  <div
                    onClick={() => setExpandedDept(isExpanded ? null : dept.name)}
                    onMouseEnter={() => setHoveredDept(dept.name)}
                    onMouseLeave={() => setHoveredDept(null)}
                    style={{
                      border: `1px solid ${t.rule}`, borderRadius: 8, background: t.white,
                      padding: "16px", cursor: "pointer", position: "relative",
                      boxShadow: isHovered ? "0 4px 16px rgba(0,0,0,0.08)" : "0 1px 3px rgba(0,0,0,0.04)",
                      transition: "box-shadow 0.15s ease",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      {/* Avatar */}
                      <div style={{ width: 40, height: 40, borderRadius: "50%", background: t.faint, border: `1px solid ${t.rule}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontSize: 13, fontWeight: 600, color: t.muted, flexShrink: 0 }}>
                        {dept.lead.split(" ").map(w => w[0]).join("")}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: sans, fontSize: 13, fontWeight: 600, color: t.ink }}>{dept.lead}</div>
                        <div style={{ fontFamily: sans, fontSize: 11, color: t.muted }}>{dept.name} · {dept.headcount} people</div>
                      </div>
                      {/* Bubble overlay */}
                      <div style={{
                        width: bubbleSize, height: bubbleSize, borderRadius: "50%",
                        background: bubbleColor, opacity: 0.6, flexShrink: 0,
                        transition: "all 0.2s ease",
                      }} />
                    </div>

                    {/* Hover tooltip */}
                    {isHovered && (
                      <div style={{
                        position: "absolute", top: -8, right: -8, background: t.white,
                        border: `1px solid ${t.rule}`, borderRadius: 6, padding: "8px 12px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.12)", zIndex: 10,
                        fontFamily: sans, fontSize: 11, whiteSpace: "nowrap",
                      }}>
                        <div style={{ display: "flex", gap: 12 }}>
                          <span style={{ color: t.muted }}>Eng: <strong style={{ color: t.ink }}>{dept.engagement}</strong></span>
                          <span style={{ color: t.muted }}>Turn: <strong style={{ color: t.ink }}>{dept.turnover}%</strong></span>
                          <span style={{ color: t.muted }}>Perf: <strong style={{ color: t.ink }}>{dept.performance}%</strong></span>
                          <span style={{ color: t.muted }}>Mgr: <strong style={{ color: t.ink }}>{dept.managerScore}</strong></span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Expanded: show sub-teams */}
                  {isExpanded && (
                    <div style={{ paddingLeft: 24, marginTop: 8 }}>
                      {/* Connector line */}
                      <div style={{ width: 1, height: 12, background: t.rule, marginLeft: 20 }} />
                      {dept.teams.map((team, ti) => {
                        const tColorVal = getTeamMetric(team, colorMetric);
                        const tSizeVal = getTeamMetric(team, sizeMetric);
                        const tBubbleColor = getHeatColor(tColorVal, colorMetric);
                        const tBubbleSize = getBubbleSize(tSizeVal, sizeMetric) * 0.7;
                        return (
                          <div key={team.name}>
                            <div style={{
                              border: `1px solid ${t.faint}`, borderRadius: 6,
                              padding: "10px 14px", marginBottom: 6, background: t.white,
                              display: "flex", alignItems: "center", gap: 10,
                            }}>
                              <div style={{ width: 28, height: 28, borderRadius: "50%", background: t.faint, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontSize: 10, fontWeight: 600, color: t.muted, flexShrink: 0 }}>
                                {team.lead.split(" ").map(w => w[0]).join("")}
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontFamily: sans, fontSize: 12, fontWeight: 500, color: t.ink }}>{team.lead}</div>
                                <div style={{ fontFamily: sans, fontSize: 10, color: t.muted }}>{team.name} · {team.headcount} people</div>
                              </div>
                              <div style={{ width: tBubbleSize, height: tBubbleSize, borderRadius: "50%", background: tBubbleColor, opacity: 0.6, flexShrink: 0 }} />
                            </div>
                            {ti < dept.teams.length - 1 && <div style={{ width: 1, height: 4, background: t.rule, marginLeft: 20 }} />}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* AI summary strip */}
        <div style={{ background: t.white, border: `1px solid ${t.rule}`, borderRadius: 6, padding: "16px 20px", marginBottom: 16 }}>
          <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: t.muted, marginBottom: 8 }}>Agent's read on this view</div>
          <p style={{ fontFamily: serif, fontSize: 14, lineHeight: 1.65, color: "#333", margin: 0 }}>
            The largest, reddest bubbles cluster in Engineering and Sales — these are your two departments where {heatMetricLabels[colorMetric].toLowerCase()} and {heatMetricLabels[sizeMetric].toLowerCase()} both signal concern.
            {expandedDept && ` Within ${expandedDept}, the pattern is consistent across sub-teams — this is a department-level issue, not a single team.`}
          </p>
        </div>

        <AgentLog />
      </div>
    </div>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// VARIANT SWITCHER — Sticky footer
// ═════════════════════════════════════════════════════════════════════════════

const VARIANTS = [
  { id: 1, label: "The Dashboard", range: "Mild", desc: "Familiar structured layout — KPIs, team table, trend chart." },
  { id: 2, label: "The Radar", range: "Moderate", desc: "Org map as the page. Signal overlays. See the org spatially." },
  { id: 3, label: "The Story", range: "Bold", desc: "AI tells you the narrative. Multi-signal chart spots correlations." },
  { id: 4, label: "The Heatmap", range: "Wild", desc: "Bubble heatmap on a Pingboard-style org chart. Two signals at once." },
];

export default function OrgHealth({
  scenario = "hr",
  onScenarioSwitch,
}: {
  scenario?: "meeting" | "hr";
  onScenarioSwitch?: (s: "meeting" | "hr") => void;
} = {}) {
  const [variant, setVariant] = useState(1);
  const v = VARIANTS.find(x => x.id === variant)!;

  return (
    <div style={{ position: "relative" }}>
      {variant === 1 && <V1Dashboard />}
      {variant === 2 && <V2Radar />}
      {variant === 3 && <V3Story />}
      {variant === 4 && <V4Heatmap />}

      {/* Sticky dark footer */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 200,
        background: "#0d0d0d", borderTop: "1px solid #282828",
        padding: "10px 28px", display: "flex", alignItems: "center",
        justifyContent: "space-between", gap: 16,
      }}>
        {/* Left: variant switcher */}
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {VARIANTS.map(vt => (
            <button
              key={vt.id}
              onClick={() => setVariant(vt.id)}
              style={{
                all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 12, fontWeight: 500,
                padding: "6px 14px", borderRadius: 6,
                border: `1px solid ${variant === vt.id ? "rgba(255,255,255,0.8)" : "#333"}`,
                background: variant === vt.id ? "rgba(255,255,255,0.1)" : "transparent",
                color: variant === vt.id ? "#fff" : "rgba(255,255,255,0.35)",
              }}
            >
              {vt.id}. {vt.label}
            </button>
          ))}
        </div>

        {/* Center: range tag */}
        <div style={{ fontFamily: mono, fontSize: 10, color: "rgba(255,255,255,0.25)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
          {v.range}
        </div>

        {/* Right: scenario toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontFamily: sans, fontSize: 11, color: "rgba(255,255,255,0.25)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 240 }}>{v.desc}</span>
          {onScenarioSwitch && (
            <>
              <div style={{ width: 1, height: 24, background: "#333" }} />
              <div style={{ display: "flex", gap: 2, background: "#1a1a1a", padding: "3px 4px", borderRadius: 6 }}>
                {([["meeting", "Meeting"], ["hr", "HR View"]] as const).map(([s, label]) => (
                  <button
                    key={s}
                    onClick={() => onScenarioSwitch(s)}
                    style={{
                      all: "unset", cursor: "pointer",
                      fontFamily: sans, fontSize: 11, fontWeight: 500,
                      padding: "4px 12px", borderRadius: 5,
                      background: scenario === s ? "rgba(255,255,255,0.12)" : "transparent",
                      color: scenario === s ? "#fff" : "rgba(255,255,255,0.3)",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
