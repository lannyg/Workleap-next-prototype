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
            {/* Top section — full width: title, dropdown, insight */}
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

            {/* AI insight — full width */}
            <AiInsight>
              Peer relationships are your strongest signal — recognition
              needs your attention.
            </AiInsight>

            {/* Two-column section: left score, right chart */}
            <div className="flex gap-8">
              {/* Left column ~40% */}
              <div className="w-[38%] shrink-0">
                {/* Score with donut ring */}
                <div className="flex items-center gap-4">
                  <ScoreRing score={7.4} />
                  <div>
                    <span className="text-4xl font-bold text-[var(--foreground)]">
                      7.4
                    </span>
                    <span
                      className="text-sm font-normal ml-1"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      /10
                    </span>
                  </div>
                </div>

                {/* Delta + benchmark */}
                <div className="mt-2 flex items-center gap-2 text-sm font-normal">
                  <span className="text-green-600">↑ 0.3 pts</span>
                  <span style={{ color: "var(--muted-foreground)" }}>
                    · Benchmark 7.2
                  </span>
                </div>
              </div>

              {/* Right column ~60% */}
              <div className="flex-1 min-w-0">
                {/* Trend chart */}
                <div className="h-[150px]">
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
                      ? DIMENSION_METRICS.find(
                          (m) => m.id === selectedMetric
                        )?.name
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
              </div>
            </div>

            {/* Full-width below columns */}

            {/* Team range bar */}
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

            {/* Metric grid — 3 columns × 2 rows, tabular with subtle borders */}
            <div className="mt-5 grid grid-cols-3 border-t border-[var(--border)] pt-4">
              {/* Overall cell */}
              <button
                onClick={() => setSelectedMetric(null)}
                className={`flex items-center justify-between px-3 py-2.5 text-sm cursor-pointer transition-colors border-b border-r border-[var(--border)] ${
                  selectedMetric === null
                    ? "bg-[var(--sidebar-primary)]/8"
                    : "hover:bg-[var(--muted)]/30"
                }`}
              >
                <span className="font-medium text-[var(--foreground)]">
                  Overall
                </span>
                <span className="font-semibold text-[var(--foreground)]">
                  7.4
                </span>
              </button>

              {DIMENSION_METRICS.map((m, i) => (
                <button
                  key={m.id}
                  onClick={() =>
                    setSelectedMetric(selectedMetric === m.id ? null : m.id)
                  }
                  className={`flex items-center justify-between px-3 py-2.5 text-sm cursor-pointer transition-colors border-b border-[var(--border)] ${
                    (i + 1) % 3 !== 2 ? "border-r" : ""
                  } ${
                    selectedMetric === m.id
                      ? "bg-[var(--sidebar-primary)]/8"
                      : "hover:bg-[var(--muted)]/30"
                  }`}
                >
                  <span className="font-medium text-[var(--foreground)]">
                    {m.name}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="font-semibold text-[var(--foreground)]">
                      {m.score}
                    </span>
                    <TrendBadge trend={m.trend} delta={m.delta} />
                  </span>
                </button>
              ))}
            </div>
          </Widget>

          {/* ── BENTO GRID — 3 cards ───────────────────────────────────────── */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            {/* Card 1 — Needs Attention */}
            <Widget className="col-span-4 border-t-4 border-t-[#f59e0b] flex flex-col">
              <h3 className="text-lg font-bold text-[var(--foreground)]">
                Needs attention
              </h3>

              <AiInsight>
                Feels routine — quality matters more than frequency.
              </AiInsight>

              <p className="text-sm font-medium text-[var(--foreground)]">
                Recognition
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold text-[var(--foreground)]">
                  7.0
                </span>
                <span className="text-sm font-normal text-red-500">
                  ↓ 0.6 pts
                </span>
              </div>

              {/* Interactive feedback chip */}
              <div className="mt-4">
                <button
                  onClick={() => setFeedbackExpanded(!feedbackExpanded)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-sm font-normal cursor-pointer transition-colors hover:bg-[var(--muted)]/80"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  <MessageCircle size={12} />
                  2 mentions in recent feedback
                </button>
                {feedbackExpanded && (
                  <div
                    className="mt-2 rounded-lg p-3"
                    style={{ backgroundColor: "var(--muted)", opacity: 0.6 }}
                  >
                    <p
                      className="text-sm font-normal leading-relaxed"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      &ldquo;Would appreciate more personal recognition&rdquo;
                    </p>
                    <p
                      className="mt-1.5 text-sm font-normal leading-relaxed"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      &ldquo;Team shoutouts feel generic lately&rdquo;
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-auto pt-4">
                <button
                  onClick={() => setRecognitionExpanded(!recognitionExpanded)}
                  className="rounded-full bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)] px-3 py-1.5 text-sm font-medium cursor-pointer"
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

            {/* Card 2 — Team strength */}
            <Widget className="col-span-4 border-t-4 border-t-[#4a9e6b] flex flex-col">
              <h3 className="text-lg font-bold text-[var(--foreground)]">
                Team strength
              </h3>

              <AiInsight>
                Top 10% — strong peer bonds cut turnover 40%.
              </AiInsight>

              <p className="text-sm font-medium text-[var(--foreground)]">
                Relationship with peers
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold text-[var(--foreground)]">
                  8.5
                </span>
                <span className="text-sm font-normal text-green-600">
                  ↑ all-time high
                </span>
              </div>

              <div className="mt-auto pt-4">
                <button className="rounded-full bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)] px-3 py-1.5 text-sm font-medium cursor-pointer">
                  Celebrate this →
                </button>
              </div>
            </Widget>

            {/* Card 3 — Your actions, measured */}
            <Widget className="col-span-4 border-t-4 border-t-[var(--border)] flex flex-col">
              <h3 className="text-lg font-bold text-[var(--foreground)]">
                Your actions, measured
              </h3>

              <AiInsight>
                Workleap tracks what you do and measures impact over time.
              </AiInsight>

              <div className="flex flex-col gap-3">
                {INTERVENTIONS.map((item) => (
                  <div key={item.action} className="flex items-center gap-3">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-green-500" />
                    <span className="flex-1 text-sm font-normal text-[var(--foreground)]">
                      {item.action}
                    </span>
                    <span className="shrink-0 text-sm font-medium text-green-600">
                      {item.outcome}
                    </span>
                  </div>
                ))}
              </div>
            </Widget>
          </div>

          {/* ── HOW YOU COMPARE — wide bottom row ─────────────────────────── */}
          <Widget>
            <div className="flex gap-8">
              {/* Left anchor ~30%: title + insight */}
              <div className="w-[30%] shrink-0">
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  How you compare
                </h3>
                <AiInsight>
                  Your 1:1 consistency drives +0.8pt engagement.
                </AiInsight>
              </div>

              {/* Center headline stat ~30% */}
              <div className="w-[30%] shrink-0 flex flex-col justify-center">
                <span className="text-3xl font-bold text-[var(--foreground)]">
                  Top 25%
                </span>
                <span
                  className="text-sm font-normal mt-1"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  of managers your size
                </span>
              </div>

              {/* Right stats column ~40% */}
              <div className="flex-1 flex flex-col justify-center">
                {[
                  { label: "1:1 consistency", value: "92%", green: true },
                  { label: "Avg response to signals", value: "1.4 days", green: false },
                  { label: "Recognition sent (30d)", value: "6", green: false },
                ].map((stat, i, arr) => (
                  <div
                    key={stat.label}
                    className={`flex items-center justify-between py-2 ${
                      i < arr.length - 1
                        ? "border-b border-[var(--border)]"
                        : ""
                    }`}
                  >
                    <span
                      className="text-sm font-normal"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      {stat.label}
                    </span>
                    <span
                      className={`text-sm font-semibold ${
                        stat.green
                          ? "text-green-600"
                          : "text-[var(--foreground)]"
                      }`}
                    >
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Widget>
        </div>
      </div>
    </div>
  );
}
