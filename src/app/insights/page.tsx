"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, MessageCircle, Sparkles } from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { useUser } from "@/components/user-context";

// ─── Mock data ────────────────────────────────────────────────────────────────

const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];

const OVERALL_CHART_DATA = WEEKS.map((w, i) => ({
  week: w,
  value: [7.0, 6.8, 7.1, 6.9, 7.2, 7.0, 7.3, 7.4][i],
  benchmark: 7.2,
}));

const DIMENSION_METRICS = [
  {
    id: "recognition",
    name: "Recognition",
    score: 7.0,
    delta: -0.6,
    trend: "declining" as const,
    data: [7.8, 7.7, 7.6, 7.5, 7.4, 7.2, 7.1, 7.0],
  },
  {
    id: "peers",
    name: "Peer relationships",
    score: 8.5,
    delta: 0.3,
    trend: "improving" as const,
    data: [7.8, 7.9, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5],
  },
  {
    id: "alignment",
    name: "Alignment",
    score: 7.3,
    delta: -0.3,
    trend: "declining" as const,
    data: [7.6, 7.5, 7.4, 7.4, 7.3, 7.3, 7.3, 7.3],
  },
  {
    id: "feedback",
    name: "Feedback",
    score: 7.6,
    delta: 0.0,
    trend: "stable" as const,
    data: [7.5, 7.6, 7.5, 7.6, 7.7, 7.6, 7.6, 7.6],
  },
  {
    id: "growth",
    name: "Personal growth",
    score: 7.8,
    delta: 0.5,
    trend: "improving" as const,
    data: [7.3, 7.4, 7.5, 7.6, 7.6, 7.7, 7.8, 7.8],
  },
  {
    id: "wellness",
    name: "Wellness",
    score: 7.2,
    delta: 0.0,
    trend: "stable" as const,
    data: [7.1, 7.2, 7.0, 7.2, 7.3, 7.2, 7.2, 7.2],
  },
];

const INTERVENTIONS = [
  { action: "Weekly 1:1s (started 6 wks ago)", outcome: "+0.4 engagement" },
  { action: "Feedback cadence increased", outcome: "+0.3 feedback score" },
  { action: "Team retro reinstated", outcome: "peers up 0.2" },
];

const NARRATIVE_INSIGHTS = [
  {
    id: "quiet-disengage",
    headline: "Two team members have gone quiet",
    oneliner: "Slack, calendar, and Confluence activity down significantly \u2014 this pattern preceded past departures.",
    sources: ["Slack", "Calendar", "Confluence"],
    action: "Schedule a check-in \u2192",
    color: "#e55353",
    severity: "HIGH PRIORITY" as const,
  },
  {
    id: "recognition-gap",
    headline: "Recognition is up publicly, but not meaningfully",
    oneliner: "Slack shoutouts up 40%, but survey quality scores are declining \u2014 gestures aren\u2019t landing.",
    sources: ["Pulse", "Slack"],
    action: "Send personal recognition \u2192",
    color: "#f59e0b",
    severity: "NEEDS ATTENTION" as const,
  },
  {
    id: "deep-work",
    headline: "Deep work dropped 30% this month",
    oneliner: "3 people haven\u2019t had a 2-hour focus block in two weeks \u2014 output is flat despite more hours.",
    sources: ["Calendar", "Jira"],
    action: "Review team calendar \u2192",
    color: "#3b82f6",
    severity: "MONITOR" as const,
  },
];

// ─── Reusable components ──────────────────────────────────────────────────────

function Widget({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 ${className}`}
    >
      {children}
    </div>
  );
}

/** Editorial AI insight — spark icon + italic text, no container */
function AiInsight({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`mt-3 mb-5 flex items-start gap-2 ${className}`}>
      <Sparkles
        className="mt-0.5 shrink-0"
        style={{ width: 18, height: 18, color: "var(--foreground)", opacity: 0.6 }}
      />
      <p className="text-base font-normal italic leading-snug text-[var(--foreground)]">
        {children}
      </p>
    </div>
  );
}

function SourceBadge({ label }: { label: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-[var(--muted)]/40 px-2 py-0.5 text-xs"
      style={{ color: "var(--muted-foreground)" }}
    >
      {label}
    </span>
  );
}

function TrendBadge({
  trend,
  delta,
}: {
  trend: "improving" | "declining" | "stable";
  delta: number;
}) {
  const absDelta = Math.abs(delta).toFixed(1);
  if (trend === "improving")
    return (
      <span className="text-sm font-normal text-green-600">
        ↑ {absDelta}
      </span>
    );
  if (trend === "declining")
    return (
      <span className="text-sm font-normal text-red-500">
        ↓ {absDelta}
      </span>
    );
  return (
    <span
      className="text-sm font-normal"
      style={{ color: "var(--muted-foreground)" }}
    >
      →
    </span>
  );
}

// ─── Donut / radial ring ──────────────────────────────────────────────────────

function ScoreRing({ score, size = 80 }: { score: number; size?: number }) {
  const pct = (score / 10) * 100;
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} className="shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--border)"
        strokeWidth={6}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--sidebar-primary)"
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x={size / 2}
        y={size / 2}
        textAnchor="middle"
        dominantBaseline="central"
        className="text-sm font-semibold"
        fill="var(--foreground)"
      >
        {score}
      </text>
    </svg>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function InsightsPage() {
  const { activeUser } = useUser();
  const [timeScale, setTimeScale] = useState("8w");
  const [timeDropdownOpen, setTimeDropdownOpen] = useState(false);
  const [recognitionExpanded, setRecognitionExpanded] = useState(false);
  const [feedbackExpanded, setFeedbackExpanded] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [narrativeVersion, setNarrativeVersion] = useState<"D" | "E" | "F">("D");
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  const timeLabels: Record<string, string> = {
    "4w": "Last 4 weeks",
    "8w": "Last 8 weeks",
    q: "Last quarter",
  };

  const chartData = WEEKS.map((w, i) => {
    if (selectedMetric) {
      const metric = DIMENSION_METRICS.find((m) => m.id === selectedMetric);
      return { week: w, value: metric ? metric.data[i] : 0, benchmark: 7.2 };
    }
    return OVERALL_CHART_DATA[i];
  });

  // ─── Shared metric widgets (rendered in each version) ─────────────────────
  const metricWidgets = (
    <>
      {/* ── HERO — Team Engagement ──────────────────────────────────────── */}
      <Widget className="mb-4">
        <div className="flex items-start justify-between">
          <h2 className="text-lg font-bold text-[var(--foreground)]">
            Team engagement
          </h2>
          <div className="relative">
            <button
              onClick={() => setTimeDropdownOpen(!timeDropdownOpen)}
              className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-normal cursor-pointer"
              style={{ color: "var(--muted-foreground)" }}
            >
              {timeLabels[timeScale]}
              <ChevronDown size={14} />
            </button>
            {timeDropdownOpen && (
              <div className="absolute right-0 top-full z-50 mt-1 rounded-lg border border-[var(--border)] bg-[var(--card)] py-1 shadow-md">
                {Object.entries(timeLabels).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setTimeScale(key);
                      setTimeDropdownOpen(false);
                    }}
                    className="block w-full px-4 py-1.5 text-left text-sm font-normal cursor-pointer hover:bg-[var(--accent)]"
                    style={{
                      color:
                        key === timeScale
                          ? "var(--sidebar-primary)"
                          : "var(--foreground)",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <AiInsight>
          Peer relationships are your strongest signal — recognition
          needs your attention.
        </AiInsight>

        <div className="flex gap-8">
          <div className="w-[38%] shrink-0">
            <ScoreRing score={7.4} size={64} />
            <div className="mt-2 flex items-center gap-2 text-sm font-normal">
              <span className="text-green-600">↑ 0.3 pts</span>
              <span style={{ color: "var(--muted-foreground)" }}>
                · Benchmark 7.2
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="h-[150px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis
                    dataKey="week"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis domain={[6.5, 8.5]} hide />
                  <Line type="monotone" dataKey="value" stroke="var(--sidebar-primary)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="benchmark" stroke="var(--muted-foreground)" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-1 flex items-center gap-4 text-sm font-normal" style={{ color: "var(--muted-foreground)" }}>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4 rounded" style={{ backgroundColor: "var(--sidebar-primary)" }} />
                {selectedMetric ? DIMENSION_METRICS.find((m) => m.id === selectedMetric)?.name : "Your team"}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4 rounded border-t border-dashed" style={{ borderColor: "var(--muted-foreground)" }} />
                Benchmark
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <span className="text-sm font-normal shrink-0" style={{ color: "var(--muted-foreground)" }}>Team range: 1.9 pts</span>
          <div className="relative flex-1 h-3 rounded-full bg-[var(--border)]">
            <div className="absolute top-0 h-full rounded-full" style={{ left: `${((6.2 - 5) / 5) * 100}%`, right: `${100 - ((8.1 - 5) / 5) * 100}%`, background: "linear-gradient(90deg, #ef4444 0%, #f59e0b 25%, #4a9e6b 60%, #4a9e6b 100%)", opacity: 0.6 }} />
            <div className="absolute top-[-2px] h-[18px] w-0.5 rounded-full bg-[var(--foreground)]" style={{ left: `${((7.4 - 5) / 5) * 100}%` }} />
          </div>
          <div className="flex shrink-0 gap-3 text-sm font-normal" style={{ color: "var(--muted-foreground)" }}>
            <span>Low 6.2</span><span>Med 7.4</span><span>High 8.1</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 border-t border-[var(--border)] pt-4">
          {DIMENSION_METRICS.map((m, i) => (
            <button
              key={m.id}
              onClick={() => setSelectedMetric(selectedMetric === m.id ? null : m.id)}
              className={`flex items-center justify-between px-3 py-2.5 text-sm cursor-pointer transition-colors border-b border-[var(--border)] ${i % 2 === 0 ? "border-r" : ""} ${selectedMetric === m.id ? "bg-[var(--sidebar-primary)]/8" : "hover:bg-[var(--muted)]/30"}`}
            >
              <span className="font-medium text-[var(--foreground)]">{m.name}</span>
              <span className="flex items-center gap-1.5">
                <span className="font-semibold text-[var(--foreground)]">{m.score}</span>
                <TrendBadge trend={m.trend} delta={m.delta} />
              </span>
            </button>
          ))}
        </div>
      </Widget>

      {/* ── BENTO GRID — 3 cards ───────────────────────────────────────── */}
      <div className="grid grid-cols-12 gap-4 mb-4">
        <Widget className="col-span-4 border-t-4 border-t-[#f59e0b] flex flex-col">
          <h3 className="text-lg font-bold text-[var(--foreground)]">Needs attention</h3>
          <AiInsight>Feels routine — quality matters more than frequency.</AiInsight>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-normal" style={{ color: "var(--muted-foreground)" }}>Recognition</span>
            <span className="text-2xl font-semibold text-[var(--foreground)]">7.0</span>
            <span className="text-sm font-normal text-red-500">↓ 0.6 pts</span>
          </div>
          <div className="mt-4">
            <button onClick={() => setFeedbackExpanded(!feedbackExpanded)} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-sm font-normal cursor-pointer transition-colors hover:bg-[var(--muted)]/80" style={{ color: "var(--muted-foreground)" }}>
              <MessageCircle size={14} />2 mentions in recent feedback
            </button>
            {feedbackExpanded && (
              <div className="mt-2 rounded-lg p-3" style={{ backgroundColor: "var(--muted)", opacity: 0.6 }}>
                <p className="text-sm font-normal leading-relaxed" style={{ color: "var(--muted-foreground)" }}>&ldquo;Would appreciate more personal recognition&rdquo;</p>
                <p className="mt-1.5 text-sm font-normal leading-relaxed" style={{ color: "var(--muted-foreground)" }}>&ldquo;Team shoutouts feel generic lately&rdquo;</p>
              </div>
            )}
          </div>
          <div className="mt-auto pt-4">
            <button onClick={() => setRecognitionExpanded(!recognitionExpanded)} className="rounded-full bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)] px-3 py-1.5 text-sm font-medium cursor-pointer">
              Send your team recognition →
            </button>
            {recognitionExpanded && (
              <div className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
                <p className="text-sm font-normal mb-2" style={{ color: "var(--muted-foreground)" }}>Draft prepared by Workleap</p>
                <p className="text-sm font-normal text-[var(--foreground)] leading-relaxed">&ldquo;Great work on the test automation framework — the team is shipping faster because of it.&rdquo;</p>
                <div className="mt-2 flex gap-2">
                  <button className="rounded-lg bg-[var(--sidebar-primary)] px-3 py-1.5 text-sm font-medium text-white cursor-pointer">Send</button>
                  <button className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-normal cursor-pointer" style={{ color: "var(--foreground)" }}>Edit</button>
                </div>
              </div>
            )}
          </div>
        </Widget>

        <Widget className="col-span-4 border-t-4 border-t-[#4a9e6b] flex flex-col">
          <h3 className="text-lg font-bold text-[var(--foreground)]">Team strength</h3>
          <AiInsight>Top 10% — strong peer bonds cut turnover 40%.</AiInsight>
          <p className="text-sm font-medium text-[var(--foreground)]">Relationship with peers</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-[var(--foreground)]">8.5</span>
            <span className="text-sm font-normal text-green-600">↑ all-time high</span>
          </div>
          <p className="mt-3 text-sm font-normal" style={{ color: "var(--muted-foreground)" }}>Consistent for 8 weeks — your team rituals are driving this.</p>
          <div className="mt-auto pt-4">
            <button className="rounded-full bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)] px-3 py-1.5 text-sm font-medium cursor-pointer">Send a Good Vibe →</button>
          </div>
        </Widget>

        <Widget className="col-span-4 border-t-4 border-t-[var(--border)] flex flex-col">
          <h3 className="text-lg font-bold text-[var(--foreground)]">Your actions, measured</h3>
          <AiInsight>Workleap tracks what you do and measures impact over time.</AiInsight>
          <div className="flex flex-col gap-3">
            {INTERVENTIONS.map((item) => (
              <div key={item.action} className="flex items-center gap-3">
                <span className="h-2 w-2 shrink-0 rounded-full bg-green-500" />
                <span className="flex-1 text-sm font-normal text-[var(--foreground)]">{item.action}</span>
                <span className="shrink-0 text-sm font-medium text-green-600 text-right">{item.outcome}</span>
              </div>
            ))}
          </div>
          <div className="mt-auto pt-4">
            <button className="text-sm font-medium text-[var(--sidebar-primary)] cursor-pointer">View all actions →</button>
          </div>
        </Widget>
      </div>

      {/* ── HOW YOU COMPARE ─────────────────────────────────────────────── */}
      <Widget className="py-7">
        <div className="flex gap-8">
          <div className="w-1/2 shrink-0">
            <h3 className="text-lg font-bold text-[var(--foreground)]">How you compare</h3>
            <AiInsight>Your 1:1 consistency drives{" "}<span className="text-green-600">+0.8pt</span> engagement.</AiInsight>
            <span className="text-3xl font-bold text-[var(--foreground)]">Top 25%</span>
            <p className="text-sm font-normal mt-1" style={{ color: "var(--muted-foreground)" }}>of managers your size</p>
          </div>
          <div className="flex-1 flex flex-col justify-center border-l border-[var(--border)] pl-8">
            {[
              { label: "1:1 consistency", value: "92%", green: true },
              { label: "Avg response to signals", value: "1.4 days", green: false },
              { label: "Recognition sent (30d)", value: "6", green: false },
            ].map((stat, i, arr) => (
              <div key={stat.label} className={`flex items-center justify-between py-2.5 ${i < arr.length - 1 ? "border-b border-[var(--border)]" : ""}`}>
                <span className="text-sm font-normal" style={{ color: "var(--muted-foreground)" }}>{stat.label}</span>
                <span className={`text-sm font-semibold ${stat.green ? "text-green-600" : "text-[var(--foreground)]"}`}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </Widget>
    </>
  );

  // ─── Page header (shared across versions) ────────────────────────────────
  const toggleCard = (id: string) => {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const pageHeader = (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--foreground)]">Product Team insights</h1>
        <p className="text-sm font-normal" style={{ color: "var(--muted-foreground)" }}>
          Last updated 2h ago
        </p>
      </div>
      <div className="flex items-center gap-1">
        <button className="rounded-full px-3 py-1 text-sm font-medium bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)]">My team</button>
        <button className="rounded-full px-3 py-1 text-sm font-normal cursor-pointer" style={{ color: "var(--muted-foreground)" }}>Company</button>
      </div>
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      {/* Prototype picker — fixed strip above content */}
      <div className="shrink-0 border-b border-[var(--border)] bg-[var(--muted)]/50 px-6 py-2 flex items-center gap-3">
        <span className="text-xs font-normal" style={{ color: "var(--muted-foreground)" }}>Narrative:</span>
        {(["D", "E", "F"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setNarrativeVersion(v)}
            className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
              narrativeVersion === v
                ? "bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            {v === "D" ? "D \u2014 Priority cards" : v === "E" ? "E \u2014 Structured brief" : "F \u2014 Spotlight"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* VERSION D — Priority cards (stoplight) */}
        {narrativeVersion === "D" && (
          <div className="mx-auto max-w-6xl w-full px-8 pt-10 pb-32">
            {pageHeader}

            <div className="mb-10">
              <p className="text-xs uppercase tracking-wide mb-4" style={{ color: "var(--muted-foreground)", opacity: 0.5 }}>
                Cross-signal insights
              </p>
              <div className="grid grid-cols-3 gap-4">
                {NARRATIVE_INSIGHTS.map((insight) => {
                  const isOpen = expandedCards.has(insight.id);
                  return (
                    <div key={insight.id}>
                      <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: insight.color }}>
                        {insight.severity}
                      </p>
                      <button
                        onClick={() => toggleCard(insight.id)}
                        className="w-full text-left rounded-xl bg-[var(--card)] border border-[var(--border)]/50 p-4 cursor-pointer transition-all"
                        style={{ borderLeftWidth: 4, borderLeftColor: insight.color }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-[var(--foreground)]">{insight.headline}</p>
                          <ChevronRight
                            size={16}
                            className={`shrink-0 mt-0.5 transition-transform ${isOpen ? "rotate-90" : ""}`}
                            style={{ color: "var(--muted-foreground)" }}
                          />
                        </div>
                        {isOpen && (
                          <div className="mt-3">
                            <p className="text-sm font-normal text-[var(--foreground)]" style={{ opacity: 0.8 }}>{insight.oneliner}</p>
                            <div className="mt-3 flex items-center gap-2 flex-wrap">
                              {insight.sources.map((s) => (<SourceBadge key={s} label={s} />))}
                            </div>
                            <div className="mt-3">
                              <span className="rounded-full bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)] px-3 py-1.5 text-sm font-medium inline-block">{insight.action}</span>
                            </div>
                          </div>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {metricWidgets}
          </div>
        )}

        {/* VERSION E — Structured brief */}
        {narrativeVersion === "E" && (
          <div className="mx-auto max-w-6xl w-full px-8 pt-10 pb-32">
            {pageHeader}

            <div className="mb-10">
              <div className="rounded-xl bg-[var(--card)] p-6">
                <div className="flex items-center gap-2 mb-5">
                  <Sparkles className="shrink-0" style={{ width: 18, height: 18, color: "var(--muted-foreground)" }} />
                  <span className="text-sm font-medium" style={{ color: "var(--muted-foreground)" }}>This week&apos;s signals</span>
                </div>
                <div className="flex flex-col gap-4">
                  {NARRATIVE_INSIGHTS.map((insight, i) => (
                    <div key={insight.id}>
                      <div className="flex gap-3">
                        <span className="text-lg font-bold text-[var(--sidebar-primary)] shrink-0" style={{ opacity: 0.4 }}>{i + 1}</span>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-[var(--foreground)]">{insight.headline}</p>
                          <p className="mt-1 text-sm font-normal text-[var(--foreground)]" style={{ opacity: 0.7 }}>{insight.oneliner}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              {insight.sources.map((s) => (<SourceBadge key={s} label={s} />))}
                            </div>
                            <span className="text-sm font-medium text-[var(--sidebar-primary)] cursor-pointer">{insight.action}</span>
                          </div>
                        </div>
                      </div>
                      {i < NARRATIVE_INSIGHTS.length - 1 && (
                        <div className="mt-4 border-b" style={{ borderColor: "color-mix(in srgb, var(--border) 20%, transparent)" }} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {metricWidgets}
          </div>
        )}

        {/* VERSION F — Spotlight */}
        {narrativeVersion === "F" && (
          <div className="mx-auto max-w-6xl w-full px-8 pt-10 pb-32">
            {pageHeader}

            <div className="mb-10">
              {(() => {
                const active = NARRATIVE_INSIGHTS[spotlightIndex];
                return (
                  <div
                    className="pl-6"
                    style={{ borderLeftWidth: 4, borderLeftStyle: "solid", borderLeftColor: active.color }}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: active.color }}>
                      {active.severity}
                    </p>
                    <p className="mt-2 text-xl font-semibold text-[var(--foreground)]">{active.headline}</p>
                    <p className="mt-2 text-base font-normal leading-relaxed text-[var(--foreground)]" style={{ opacity: 0.8 }}>
                      {active.oneliner}
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {active.sources.map((s) => (<SourceBadge key={s} label={s} />))}
                      </div>
                      <button className="rounded-full bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)] px-3 py-1.5 text-sm font-medium cursor-pointer">
                        {active.action}
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Other headlines as navigation */}
              <div className="mt-5 flex items-center gap-1 text-sm" style={{ color: "var(--muted-foreground)" }}>
                <span>Also:</span>
                {NARRATIVE_INSIGHTS.map((insight, i) => {
                  if (i === spotlightIndex) return null;
                  return (
                    <span key={insight.id}>
                      <button
                        onClick={() => setSpotlightIndex(i)}
                        className="text-sm font-medium cursor-pointer hover:underline"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        {insight.headline}
                      </button>
                      {i < NARRATIVE_INSIGHTS.length - 1 && i !== spotlightIndex - 1 && (
                        <span className="mx-1">&middot;</span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>

            {metricWidgets}
          </div>
        )}
      </div>
    </div>
  );
}
