"use client";

import { useState } from "react";
import { ChevronDown, MessageCircle, Sparkles } from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
} from "recharts";
import { useUser } from "@/components/user-context";

// ─── Mock data ────────────────────────────────────────────────────────────────

const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];

const OVERALL_CHART_DATA = WEEKS.map((w, i) => ({
  week: w,
  value: [7.1, 7.0, 7.2, 7.1, 7.3, 7.2, 7.4, 7.4][i],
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
      className={`rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 ${className}`}
    >
      {children}
    </div>
  );
}

function AiCaption({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mt-4">
      <div className="rounded-xl bg-[var(--sidebar-primary)]/8 px-3 py-2.5">
        <div className="flex items-start gap-2">
          <Sparkles
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            style={{ color: "var(--sidebar-primary)" }}
          />
          <p className="text-sm font-normal text-[var(--foreground)] leading-snug">
            {children}
          </p>
        </div>
      </div>
      {/* Tail */}
      <div
        style={{
          position: "absolute",
          top: "-6px",
          left: "16px",
          width: 0,
          height: 0,
          borderLeft: "6px solid transparent",
          borderRight: "6px solid transparent",
          borderBottom: "6px solid var(--sidebar-primary)",
          opacity: 0.08,
        }}
      />
    </div>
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

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function InsightsPage() {
  const { activeUser } = useUser();
  const [timeScale, setTimeScale] = useState("8w");
  const [timeDropdownOpen, setTimeDropdownOpen] = useState(false);
  const [recognitionExpanded, setRecognitionExpanded] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);

  const timeLabels: Record<string, string> = {
    "4w": "Last 4 weeks",
    "8w": "Last 8 weeks",
    q: "Last quarter",
  };

  // Build chart data based on selected metric
  const chartData = WEEKS.map((w, i) => {
    if (selectedMetric) {
      const metric = DIMENSION_METRICS.find((m) => m.id === selectedMetric);
      return {
        week: w,
        value: metric ? metric.data[i] : 0,
        benchmark: 7.2,
      };
    }
    return OVERALL_CHART_DATA[i];
  });

  return (
    <div className="flex h-full overflow-y-auto">
      <div className="w-full">
        <div className="mx-auto max-w-6xl w-full px-8 pt-10 pb-32">
          {/* Page header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-2xl font-semibold text-[var(--foreground)]">
                Your team insights
              </h1>
              <p
                className="text-sm font-normal"
                style={{ color: "var(--muted-foreground)" }}
              >
                Product Team · Last updated today
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button className="rounded-full px-3 py-1 text-sm font-medium bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)]">
                My team
              </button>
              <button
                className="rounded-full px-3 py-1 text-sm font-normal cursor-pointer"
                style={{ color: "var(--muted-foreground)" }}
              >
                Company
              </button>
            </div>
          </div>

          {/* ── HERO — Team Engagement ──────────────────────────────────────── */}
          <Widget className="mb-4">
            {/* Top row: label + time dropdown */}
            <div className="flex items-start justify-between">
              <div>
                <p
                  className="text-sm font-medium"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  Team engagement
                </p>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold text-[var(--foreground)]">
                    7.4
                  </span>
                  <span
                    className="text-sm font-normal"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    /10
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-sm font-normal">
                  <span className="text-green-600">↑ 0.3 pts</span>
                  <span style={{ color: "var(--muted-foreground)" }}>
                    · Benchmark 7.2
                  </span>
                </div>
              </div>

              {/* Time scale dropdown */}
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

            {/* AI caption — leads, above chart */}
            <AiCaption>
              Peer relationships are your strongest signal — recognition needs
              your attention.
            </AiCaption>

            {/* Trend chart */}
            <div className="mt-4 h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis
                    dataKey="week"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 11,
                      fill: "var(--muted-foreground)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="var(--sidebar-primary)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="benchmark"
                    stroke="var(--muted-foreground)"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div
              className="mt-1 flex items-center gap-4 text-sm font-normal"
              style={{ color: "var(--muted-foreground)" }}
            >
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block h-0.5 w-4 rounded"
                  style={{ backgroundColor: "var(--sidebar-primary)" }}
                />
                {selectedMetric
                  ? DIMENSION_METRICS.find((m) => m.id === selectedMetric)?.name
                  : "Your team"}
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block h-0.5 w-4 rounded border-t border-dashed"
                  style={{ borderColor: "var(--muted-foreground)" }}
                />
                Benchmark
              </span>
            </div>

            {/* Team distribution — anonymous range */}
            <div className="mt-5 flex items-center gap-3">
              <span
                className="text-sm font-normal shrink-0"
                style={{ color: "var(--muted-foreground)" }}
              >
                Team range
              </span>
              <div className="relative flex-1 h-3 rounded-full bg-[var(--border)]">
                <div
                  className="absolute top-0 h-full rounded-full"
                  style={{
                    left: `${((6.2 - 5) / 5) * 100}%`,
                    right: `${100 - ((8.1 - 5) / 5) * 100}%`,
                    background:
                      "linear-gradient(90deg, #ef4444 0%, #f59e0b 25%, #4a9e6b 60%, #4a9e6b 100%)",
                    opacity: 0.6,
                  }}
                />
                <div
                  className="absolute top-[-2px] h-[18px] w-0.5 rounded-full bg-[var(--foreground)]"
                  style={{ left: `${((7.4 - 5) / 5) * 100}%` }}
                />
              </div>
              <div
                className="flex shrink-0 gap-3 text-sm font-normal"
                style={{ color: "var(--muted-foreground)" }}
              >
                <span>Low 6.2</span>
                <span>Med 7.4</span>
                <span>High 8.1</span>
              </div>
            </div>

            {/* Interactive dimension metric cells */}
            <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
              {/* Overall chip */}
              <button
                onClick={() => setSelectedMetric(null)}
                className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm cursor-pointer transition-colors ${
                  selectedMetric === null
                    ? "bg-[var(--sidebar-primary)]/10 border border-[var(--sidebar-primary)]/30"
                    : "bg-[var(--muted)]/50 border border-transparent hover:border-[var(--border)]"
                }`}
              >
                <span className="font-medium text-[var(--foreground)]">
                  Overall
                </span>
                <span className="font-semibold text-[var(--foreground)]">
                  7.4
                </span>
              </button>

              {DIMENSION_METRICS.map((m) => (
                <button
                  key={m.id}
                  onClick={() =>
                    setSelectedMetric(selectedMetric === m.id ? null : m.id)
                  }
                  className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm cursor-pointer transition-colors ${
                    selectedMetric === m.id
                      ? "bg-[var(--sidebar-primary)]/10 border border-[var(--sidebar-primary)]/30"
                      : "bg-[var(--muted)]/50 border border-transparent hover:border-[var(--border)]"
                  }`}
                >
                  <span className="font-medium text-[var(--foreground)]">
                    {m.name}
                  </span>
                  <span className="font-semibold text-[var(--foreground)]">
                    {m.score}
                  </span>
                  <TrendBadge trend={m.trend} delta={m.delta} />
                </button>
              ))}
            </div>
          </Widget>

          {/* ── BENTO GRID — 3 cards ───────────────────────────────────────── */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            {/* Card 1 — Needs Attention */}
            <Widget className="col-span-4 border-t-4 border-t-[#f59e0b]">
              <p
                className="text-sm font-normal"
                style={{ color: "var(--muted-foreground)" }}
              >
                Needs attention
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
                Recognition
              </p>

              {/* AI caption first — lead with insight */}
              <AiCaption>
                Quality scores lower than frequency — feels routine, not
                meaningful.
              </AiCaption>

              {/* Metric proof */}
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-[var(--foreground)]">
                  7.0
                </span>
                <span className="text-sm font-normal text-red-500">
                  ↓ 0.6 pts
                </span>
              </div>

              {/* Cross-signal chip */}
              <div className="mt-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-sm font-normal" style={{ color: "var(--muted-foreground)" }}>
                  <MessageCircle size={12} />
                  2 mentions in recent feedback
                </span>
              </div>

              {/* Agentic CTA */}
              <div className="mt-4">
                <button
                  onClick={() => setRecognitionExpanded(!recognitionExpanded)}
                  className="rounded-full bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)] px-3 py-1 text-sm font-medium cursor-pointer"
                >
                  Send recognition →
                </button>
                {recognitionExpanded && (
                  <div className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
                    <p
                      className="text-sm font-normal mb-2"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      Draft prepared by Workleap
                    </p>
                    <p className="text-sm font-normal text-[var(--foreground)] leading-relaxed">
                      &ldquo;Great work on the test automation framework — the
                      team is shipping faster because of it.&rdquo;
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button className="rounded-lg bg-[var(--sidebar-primary)] px-3 py-1.5 text-sm font-medium text-white cursor-pointer">
                        Send
                      </button>
                      <button
                        className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-normal cursor-pointer"
                        style={{ color: "var(--foreground)" }}
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </Widget>

            {/* Card 2 — Strongest Signal */}
            <Widget className="col-span-4 border-t-4 border-t-[#4a9e6b]">
              <p
                className="text-sm font-normal"
                style={{ color: "var(--muted-foreground)" }}
              >
                Team strength
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
                Relationship with peers
              </p>

              {/* AI caption first */}
              <AiCaption>
                Top 10% of teams your size — strong peer bonds cut turnover risk
                40%.
              </AiCaption>

              {/* Metric proof */}
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-[var(--foreground)]">
                  8.5
                </span>
                <span className="text-sm font-normal text-green-600">
                  ↑ all-time high
                </span>
              </div>

              <div className="mt-4">
                <button className="rounded-full bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)] px-3 py-1 text-sm font-medium cursor-pointer">
                  Celebrate this →
                </button>
              </div>
            </Widget>

            {/* Card 3 — Your Impact */}
            <Widget className="col-span-4 border-t-4 border-t-[var(--border)]">
              <p
                className="text-sm font-normal"
                style={{ color: "var(--muted-foreground)" }}
              >
                Your impact
              </p>
              <p className="mt-1 text-2xl font-bold text-[var(--foreground)]">
                Top 25%
              </p>
              <p
                className="text-sm font-normal"
                style={{ color: "var(--muted-foreground)" }}
              >
                of managers your size
              </p>

              <div className="mt-3">
                {[
                  { label: "1:1 consistency", value: "92%", green: true },
                  { label: "Avg response to signals", value: "1.4 days", green: false },
                  { label: "Recognition sent (30d)", value: "6", green: false },
                ].map((row, i, arr) => (
                  <div
                    key={row.label}
                    className={`flex items-center justify-between py-2 ${
                      i < arr.length - 1
                        ? "border-b border-[var(--border)]"
                        : ""
                    }`}
                  >
                    <span className="text-sm font-medium text-[var(--foreground)]">
                      {row.label}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        row.green
                          ? "text-green-600"
                          : "text-[var(--foreground)]"
                      }`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              <AiCaption>
                Your 1:1 consistency drives +0.8pt engagement over 12 weeks.
              </AiCaption>
            </Widget>
          </div>

          {/* ── YOUR ACTIONS, MEASURED ──────────────────────────────────────── */}
          <Widget>
            <p className="text-sm font-medium text-[var(--foreground)]">
              Your actions, measured
            </p>

            <div className="mt-4 flex flex-col gap-3">
              {INTERVENTIONS.map((item) => (
                <div key={item.action} className="flex items-center gap-3">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-green-500" />
                  <span className="flex-1 text-sm font-normal text-[var(--foreground)]">
                    {item.action}
                  </span>
                  <span className="shrink-0 rounded-full bg-green-100 dark:bg-green-900/30 px-2.5 py-0.5 text-sm font-medium text-green-700 dark:text-green-400">
                    {item.outcome}
                  </span>
                </div>
              ))}
            </div>

            <AiCaption>
              Workleap tracks what you do and measures impact over time.
            </AiCaption>
          </Widget>
        </div>
      </div>
    </div>
  );
}
