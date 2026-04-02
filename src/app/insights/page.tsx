"use client";

import { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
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
    oneliner: "Activity down across Slack, calendar, and Confluence — this preceded past departures.",
    sources: ["Slack", "Calendar", "Confluence"],
    action: "Review drafted check-in →",
    color: "#e55353",
    severity: "HIGH PRIORITY" as const,
  },
  {
    id: "recognition-gap",
    headline: "Recognition isn't landing meaningfully",
    oneliner: "Public shoutouts up 40%, but quality scores declining.",
    sources: ["Pulse", "Slack"],
    action: "Review 1:1 agenda updates →",
    color: "#f59e0b",
    severity: "NEEDS ATTENTION" as const,
  },
  {
    id: "deep-work",
    headline: "Deep work dropped 30% this month",
    oneliner: "No 2-hour focus blocks for 3 people in two weeks.",
    sources: ["Calendar", "Jira"],
    action: "Set up focus time blocks →",
    color: "#3b82f6",
    severity: "MONITOR" as const,
  },
];

const FEEDBACK_SNIPPETS = [
  "Would appreciate more personal recognition for individual wins",
  "Love the new team retro format — feels more productive",
  "Meetings are eating into focus time, hard to get deep work done",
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
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [narrativeVersion, setNarrativeVersion] = useState<"J" | "K" | "L">("J");
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());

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

  const toggleCard = (id: string) => {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ─── Insight cards (shared across all versions) ───────────────────────────
  const insightCards = (
    <div className="grid grid-cols-3 gap-4">
      {NARRATIVE_INSIGHTS.map((insight) => {
        const isOpen = expandedCards.has(insight.id);
        return (
          <button
            key={insight.id}
            onClick={() => toggleCard(insight.id)}
            className="text-left rounded-xl bg-[var(--card)] border border-[var(--border)]/50 p-5 cursor-pointer transition-all duration-200"
          >
            {/* Severity dot + label */}
            <div className="flex items-center gap-2">
              <span className="shrink-0 rounded-full" style={{ width: 10, height: 10, backgroundColor: insight.color }} />
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: insight.color }}>
                {insight.severity}
              </span>
            </div>
            {/* Headline */}
            <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">{insight.headline}</p>
            {/* Source badges + expand hint */}
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 flex-wrap">
                {insight.sources.map((s) => (<SourceBadge key={s} label={s} />))}
              </div>
              <ChevronDown
                size={16}
                className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                style={{ color: "var(--muted-foreground)" }}
              />
            </div>
            {/* Expanded: one-liner + action */}
            {isOpen && (
              <div className="mt-3 pt-3" style={{ borderTop: "1px solid color-mix(in srgb, var(--border) 30%, transparent)" }}>
                <p className="text-sm text-[var(--foreground)]" style={{ opacity: 0.7 }}>{insight.oneliner}</p>
                <div className="mt-3">
                  <span className="rounded-full bg-[var(--sidebar-primary)]/10 px-3 py-1.5 text-sm font-medium inline-block" style={{ color: "var(--sidebar-primary)" }}>
                    {insight.action}
                  </span>
                </div>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );

  // ─── Chapter break: 64px whitespace + rule ────────────────────────────────
  const chapterBreak = (
    <div className="pt-16">
      <div className="border-t border-[var(--border)]" />
    </div>
  );

  // ─── Team engagement widget (shared) ──────────────────────────────────────
  const engagementWidget = (
    <Widget className="mt-6 mb-4">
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
  );

  // ─── Page header ──────────────────────────────────────────────────────────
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

  // ─── Reusable feedback snippets (blockquote style) ────────────────────────
  const feedbackBlockquotes = (
    <div className="flex flex-col gap-2">
      {FEEDBACK_SNIPPETS.map((snippet) => (
        <p key={snippet} className="text-sm text-[var(--foreground)] border-l-2 pl-3" style={{ borderColor: "color-mix(in srgb, var(--muted-foreground) 20%, transparent)" }}>
          &ldquo;{snippet}&rdquo;
        </p>
      ))}
    </div>
  );

  // ─── How you compare stats ────────────────────────────────────────────────
  const compareStats = [
    { label: "1:1 consistency", value: "92%", green: true },
    { label: "Avg response to signals", value: "1.4 days", green: false },
    { label: "Recognition sent (30d)", value: "6", green: false },
  ];

  return (
    <div className="flex h-full flex-col">
      {/* Prototype picker */}
      <div className="shrink-0 border-b border-[var(--border)] bg-[var(--muted)]/50 px-6 py-2 flex items-center gap-3">
        <span className="text-xs font-normal" style={{ color: "var(--muted-foreground)" }}>Version:</span>
        {(["J", "K", "L"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setNarrativeVersion(v)}
            className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
              narrativeVersion === v
                ? "bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            {v === "J" ? "J — Full" : v === "K" ? "K — Streamlined" : "L — Minimal"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* VERSION J — Full */}
        {narrativeVersion === "J" && (
          <div className="mx-auto max-w-6xl w-full px-8 pt-10 pb-32">
            {pageHeader}
            {insightCards}
            {chapterBreak}
            {engagementWidget}

            {/* Bento: Recent feedback | How you compare | Your actions */}
            <div className="grid grid-cols-3 gap-4">
              {/* Recent feedback */}
              <div className="rounded-xl border border-[var(--border)]/50 bg-[var(--card)] p-6 flex flex-col">
                <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">Recent feedback</h3>
                {feedbackBlockquotes}
                <div className="mt-auto pt-4">
                  <button className="text-sm font-medium cursor-pointer" style={{ color: "var(--muted-foreground)" }}>View all feedback →</button>
                </div>
              </div>

              {/* How you compare */}
              <div className="rounded-xl border border-[var(--border)]/50 bg-[var(--card)] p-6 flex flex-col">
                <h3 className="text-lg font-bold text-[var(--foreground)]">How you compare</h3>
                <div className="mt-3">
                  <span className="text-2xl font-semibold text-[var(--foreground)]">Top 25%</span>
                  <p className="text-sm font-normal mt-0.5" style={{ color: "var(--muted-foreground)" }}>of managers your size</p>
                </div>
                <div className="mt-4 flex flex-col">
                  {compareStats.map((stat, i, arr) => (
                    <div key={stat.label} className={`flex items-center justify-between py-2 ${i < arr.length - 1 ? "border-b border-[var(--border)]" : ""}`}>
                      <span className="text-sm font-normal" style={{ color: "var(--muted-foreground)" }}>{stat.label}</span>
                      <span className={`text-sm font-semibold ${stat.green ? "text-green-600" : "text-[var(--foreground)]"}`}>{stat.value}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-auto pt-4 text-sm" style={{ color: "var(--foreground)", opacity: 0.7 }}>Your 1:1s correlate with +0.4 engagement</p>
              </div>

              {/* Your actions, measured */}
              <div className="rounded-xl border border-[var(--border)]/50 bg-[var(--card)] p-6 flex flex-col">
                <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">Your actions, measured</h3>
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
              </div>
            </div>
          </div>
        )}

        {/* VERSION K — Streamlined */}
        {narrativeVersion === "K" && (
          <div className="mx-auto max-w-6xl w-full px-8 pt-10 pb-32">
            {pageHeader}
            {insightCards}
            {chapterBreak}
            {engagementWidget}

            {/* Two cards: Recent feedback | How you compare */}
            <div className="grid grid-cols-2 gap-5">
              {/* Recent feedback */}
              <div className="rounded-xl border border-[var(--border)]/50 bg-[var(--card)] p-6 flex flex-col">
                <h3 className="text-lg font-bold text-[var(--foreground)]">Recent feedback</h3>
                <div className="mt-3 mb-4 flex items-start gap-2">
                  <Sparkles
                    className="mt-0.5 shrink-0"
                    style={{ width: 18, height: 18, color: "var(--foreground)", opacity: 0.6 }}
                  />
                  <p className="text-base font-normal italic leading-snug text-[var(--foreground)]">
                    Your team is sharing — 3 new responses this week.
                  </p>
                </div>
                {feedbackBlockquotes}
                <div className="mt-auto pt-4">
                  <button className="text-sm font-medium cursor-pointer" style={{ color: "var(--muted-foreground)" }}>View all feedback →</button>
                </div>
              </div>

              {/* How you compare */}
              <div className="rounded-xl border border-[var(--border)]/50 bg-[var(--card)] p-6 flex flex-col">
                <h3 className="text-lg font-bold text-[var(--foreground)]">How you compare</h3>
                <div className="mt-3">
                  <span className="text-3xl font-bold text-[var(--foreground)]">Top 25%</span>
                  <p className="text-sm font-normal mt-0.5" style={{ color: "var(--muted-foreground)" }}>of managers your size</p>
                </div>
                <div className="mt-5 flex flex-col">
                  {compareStats.map((stat, i, arr) => (
                    <div key={stat.label} className={`flex items-center justify-between py-2.5 ${i < arr.length - 1 ? "border-b border-[var(--border)]" : ""}`}>
                      <span className="text-sm font-normal" style={{ color: "var(--muted-foreground)" }}>{stat.label}</span>
                      <span className={`text-sm font-semibold ${stat.green ? "text-green-600" : "text-[var(--foreground)]"}`}>{stat.value}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-auto pt-4 text-sm" style={{ color: "var(--foreground)", opacity: 0.7 }}>Your weekly 1:1s correlate with +0.4 engagement over 12 weeks</p>
              </div>
            </div>
          </div>
        )}

        {/* VERSION L — Minimal */}
        {narrativeVersion === "L" && (
          <div className="mx-auto max-w-6xl w-full px-8 pt-10 pb-32">
            {pageHeader}
            {insightCards}
            {chapterBreak}
            {engagementWidget}

            {/* Recent feedback — full width, horizontal snippets */}
            <div className="rounded-xl border border-[var(--border)]/50 bg-[var(--card)] p-6 mb-4">
              <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">Recent feedback</h3>
              <div className="grid grid-cols-3 gap-4">
                {FEEDBACK_SNIPPETS.map((snippet) => (
                  <p key={snippet} className="text-sm text-[var(--foreground)] border-l-2 pl-3" style={{ borderColor: "color-mix(in srgb, var(--muted-foreground) 20%, transparent)" }}>
                    &ldquo;{snippet}&rdquo;
                  </p>
                ))}
              </div>
              <div className="mt-4 flex justify-end">
                <button className="text-sm font-medium cursor-pointer" style={{ color: "var(--muted-foreground)" }}>View all feedback →</button>
              </div>
            </div>

            {/* How you compare — full width, two-column layout */}
            <div className="rounded-xl border border-[var(--border)]/50 bg-[var(--card)] p-6">
              <div className="flex gap-8">
                <div className="w-1/2 shrink-0">
                  <h3 className="text-lg font-bold text-[var(--foreground)]">How you compare</h3>
                  <div className="mt-3">
                    <span className="text-3xl font-bold text-[var(--foreground)]">Top 25%</span>
                    <p className="text-sm font-normal mt-0.5" style={{ color: "var(--muted-foreground)" }}>of managers your size</p>
                  </div>
                </div>
                <div className="flex-1 flex flex-col justify-center border-l border-[var(--border)] pl-8">
                  {compareStats.map((stat, i, arr) => (
                    <div key={stat.label} className={`flex items-center justify-between py-2.5 ${i < arr.length - 1 ? "border-b border-[var(--border)]" : ""}`}>
                      <span className="text-sm font-normal" style={{ color: "var(--muted-foreground)" }}>{stat.label}</span>
                      <span className={`text-sm font-semibold ${stat.green ? "text-green-600" : "text-[var(--foreground)]"}`}>{stat.value}</span>
                    </div>
                  ))}
                  <p className="mt-3 text-sm" style={{ color: "var(--foreground)", opacity: 0.7 }}>Your weekly 1:1s correlate with +0.4 engagement over 12 weeks</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
