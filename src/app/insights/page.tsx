"use client";

import { Sparkles } from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
} from "recharts";
import { useUser } from "@/components/user-context";

// ─── Mock data ────────────────────────────────────────────────────────────────

const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];

const HERO_CHART_DATA = WEEKS.map((w, i) => ({
  week: w,
  team: [7.1, 7.0, 7.2, 7.1, 7.3, 7.2, 7.4, 7.4][i],
  benchmark: 7.2,
}));

const TEAM_MEMBERS = [
  { name: "Jordan", score: 6.2, color: "#ef4444" },
  { name: "Marcus", score: 7.1, color: "#f59e0b" },
  { name: "Nina", score: 7.8, color: "#4a9e6b" },
  { name: "Alex", score: 7.6, color: "#4a9e6b" },
  { name: "Priya", score: 8.1, color: "#4a9e6b" },
  { name: "Sam", score: 7.4, color: "#4a9e6b" },
];

const RECOGNITION_SPARKLINE = [7.8, 7.7, 7.6, 7.5, 7.4, 7.2, 7.1, 7.0].map(
  (v, i) => ({ i, v })
);
const PEERS_SPARKLINE = [7.8, 7.9, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5].map(
  (v, i) => ({ i, v })
);

const TREND_METRICS = [
  {
    name: "Alignment",
    score: 7.3,
    trend: "declining" as const,
    data: [7.6, 7.5, 7.4, 7.4, 7.3, 7.3, 7.3, 7.3],
  },
  {
    name: "Feedback",
    score: 7.6,
    trend: "stable" as const,
    data: [7.5, 7.6, 7.5, 7.6, 7.7, 7.6, 7.6, 7.6],
  },
  {
    name: "Personal growth",
    score: 7.8,
    trend: "improving" as const,
    data: [7.3, 7.4, 7.5, 7.6, 7.6, 7.7, 7.8, 7.8],
  },
  {
    name: "Wellness",
    score: 7.2,
    trend: "stable" as const,
    data: [7.1, 7.2, 7.0, 7.2, 7.3, 7.2, 7.2, 7.2],
  },
];

const INTERVENTIONS = [
  { action: "Weekly 1:1s (started 6 wks ago)", outcome: "+0.4 engagement" },
  { action: "Feedback cadence increased", outcome: "+0.3 feedback score" },
  { action: "Team retro reinstated", outcome: "peers up 0.2" },
];

// ─── Sparkline component ──────────────────────────────────────────────────────

function Sparkline({
  data,
  color,
  width = 80,
  height = 32,
}: {
  data: number[];
  color: string;
  width?: number;
  height?: number;
}) {
  const points = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width={width} height={height}>
      <LineChart data={points}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

// ─── Widget card wrapper ──────────────────────────────────────────────────────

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

// ─── Trend badge ──────────────────────────────────────────────────────────────

function TrendBadge({ trend }: { trend: "improving" | "declining" | "stable" }) {
  if (trend === "improving")
    return (
      <span className="text-xs font-medium text-green-600">↑ improving</span>
    );
  if (trend === "declining")
    return (
      <span className="text-xs font-medium text-red-500">↓ declining</span>
    );
  return (
    <span className="text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>
      → stable
    </span>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function InsightsPage() {
  const { activeUser } = useUser();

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
              <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                Product Team · Last updated today
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button className="rounded-full px-3 py-1 text-sm font-medium bg-[var(--sidebar-primary)]/10 text-[var(--sidebar-primary)]">
                My team
              </button>
              <button
                className="rounded-full px-3 py-1 text-sm cursor-pointer"
                style={{ color: "var(--muted-foreground)" }}
              >
                Company
              </button>
            </div>
          </div>

          {/* Widget grid */}
          <div className="grid grid-cols-12 gap-4">
            {/* ── Widget 1: Hero — Team engagement overview ─────────────── */}
            <Widget className="col-span-12">
              <div className="flex gap-8">
                {/* Left column */}
                <div className="w-[40%] shrink-0">
                  <p
                    className="text-xs font-semibold uppercase tracking-wide"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    Team engagement
                  </p>

                  {/* Score */}
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-5xl font-light text-[var(--foreground)]">
                      7.4
                    </span>
                    <span
                      className="text-xl"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      /10
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-sm">
                    <span className="text-green-600">↑ 0.3 pts</span>
                    <span style={{ color: "var(--muted-foreground)" }}>
                      · Benchmark 7.2
                    </span>
                  </div>

                  {/* AI insight */}
                  <div className="mt-5">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--muted-foreground)" }} />
                      <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                        Workleap
                      </span>
                    </div>
                    <p
                      className="mt-2 text-sm leading-relaxed"
                      style={{ color: "var(--foreground)" }}
                    >
                      Your team is holding steady above the company benchmark —
                      the strongest signal is peer relationships, which are at an
                      all-time high. Recognition has been declining for 3 weeks
                      and is the one metric pulling your score down. Two team
                      members haven&apos;t received recognition in over 6 weeks.
                    </p>
                  </div>

                  {/* CTA */}
                  <button
                    className="mt-3 text-sm cursor-pointer"
                    style={{ color: "var(--sidebar-primary)" }}
                  >
                    Send recognition →
                  </button>
                </div>

                {/* Right column */}
                <div className="flex-1 min-w-0">
                  {/* Line chart */}
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={HERO_CHART_DATA}>
                        <XAxis
                          dataKey="week"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                        />
                        <Line
                          type="monotone"
                          dataKey="team"
                          stroke="var(--sidebar-primary)"
                          strokeWidth={2}
                          dot={false}
                          name="Your team"
                        />
                        <Line
                          type="monotone"
                          dataKey="benchmark"
                          stroke="var(--muted-foreground)"
                          strokeWidth={1.5}
                          strokeDasharray="4 4"
                          dot={false}
                          name="Benchmark"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legend */}
                  <div className="mt-1 flex items-center gap-4 text-xs" style={{ color: "var(--muted-foreground)" }}>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-0.5 w-4 rounded" style={{ backgroundColor: "var(--sidebar-primary)" }} />
                      Your team
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-0.5 w-4 rounded border-t border-dashed" style={{ borderColor: "var(--muted-foreground)" }} />
                      Benchmark
                    </span>
                  </div>

                  {/* Department bar strip */}
                  <div className="mt-5 flex items-end gap-3">
                    {TEAM_MEMBERS.map((member) => (
                      <div
                        key={member.name}
                        className="flex flex-col items-center gap-1 flex-1"
                      >
                        <div
                          className="w-full rounded-sm"
                          style={{
                            height: `${(member.score / 10) * 60}px`,
                            backgroundColor: member.color,
                            opacity: 0.75,
                          }}
                        />
                        <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                          {member.name}
                        </span>
                        <span className="text-xs font-medium text-[var(--foreground)]">
                          {member.score}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Widget>

            {/* ── Widget 2: Top concern ──────────────────────────────────── */}
            <Widget className="col-span-4 border-l-4 border-l-[#f59e0b]">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">
                Needs attention
              </p>
              <p className="mt-1 text-lg font-medium text-[var(--foreground)]">
                Recognition
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-light text-[var(--foreground)]">
                  7.0
                </span>
                <span className="text-sm text-red-500">↓ 0.6 pts</span>
              </div>
              <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                3-week decline
              </p>

              <p
                className="mt-3 text-sm leading-relaxed"
                style={{ color: "var(--muted-foreground)" }}
              >
                Two team members haven&apos;t received recognition in 6+ weeks.
                Recognition quality scores lower than frequency — suggesting it
                feels routine rather than meaningful.
              </p>

              <div className="mt-3">
                <Sparkline
                  data={[7.8, 7.7, 7.6, 7.5, 7.4, 7.2, 7.1, 7.0]}
                  color="#ef4444"
                  width={120}
                  height={48}
                />
              </div>

              <button
                className="mt-3 text-sm cursor-pointer"
                style={{ color: "var(--sidebar-primary)" }}
              >
                Send a Good Vibe →
              </button>
            </Widget>

            {/* ── Widget 3: Biggest strength ─────────────────────────────── */}
            <Widget className="col-span-4 border-l-4 border-l-[#4a9e6b]">
              <p className="text-xs font-semibold uppercase tracking-wide text-green-600">
                Strongest signal
              </p>
              <p className="mt-1 text-lg font-medium text-[var(--foreground)]">
                Relationship with peers
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-light text-[var(--foreground)]">
                  8.5
                </span>
                <span className="text-sm text-green-600">↑ all-time high</span>
              </div>

              <p
                className="mt-3 text-sm leading-relaxed"
                style={{ color: "var(--muted-foreground)" }}
              >
                Your team&apos;s peer relationships are in the top 10% of teams
                your size. This is rare and durable — teams with strong peer
                bonds show 40% lower turnover risk. Your team rituals are likely
                driving this.
              </p>

              <div className="mt-3">
                <Sparkline
                  data={[7.8, 7.9, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5]}
                  color="#4a9e6b"
                  width={120}
                  height={48}
                />
              </div>

              <button
                className="mt-3 text-sm cursor-pointer"
                style={{ color: "var(--sidebar-primary)" }}
              >
                Celebrate this with your team →
              </button>
            </Widget>

            {/* ── Widget 4: Manager effectiveness ────────────────────────── */}
            <Widget className="col-span-4">
              <p
                className="text-xs font-semibold uppercase tracking-wide"
                style={{ color: "var(--muted-foreground)" }}
              >
                Your impact as manager
              </p>
              <p className="mt-1 text-3xl font-light text-[var(--foreground)]">
                Top 25%
              </p>
              <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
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
                      i < arr.length - 1 ? "border-b border-[var(--border)]" : ""
                    }`}
                  >
                    <span className="text-sm text-[var(--foreground)]">
                      {row.label}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        row.green ? "text-green-600" : "text-[var(--foreground)]"
                      }`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              <p
                className="mt-3 text-sm leading-relaxed"
                style={{ color: "var(--muted-foreground)" }}
              >
                Managers with your 1:1 consistency show 0.8pt higher engagement
                over 12 weeks. Your recognition frequency is slightly below your
                peer average of 9.
              </p>
            </Widget>

            {/* ── Widget 5: Trend watch ──────────────────────────────────── */}
            <Widget className="col-span-8">
              <div className="flex items-baseline gap-2">
                <p
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  Metric trends
                </p>
                <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                  Last 8 weeks
                </span>
              </div>

              <div className="mt-3">
                {TREND_METRICS.map((metric, i) => (
                  <div
                    key={metric.name}
                    className={`flex items-center justify-between py-3 ${
                      i < TREND_METRICS.length - 1
                        ? "border-b border-[var(--border)]"
                        : ""
                    }`}
                  >
                    <span className="text-sm font-medium text-[var(--foreground)] w-[140px]">
                      {metric.name}
                    </span>
                    <span className="text-sm text-[var(--foreground)] w-[40px] text-center">
                      {metric.score}
                    </span>
                    <div className="w-[80px]">
                      <Sparkline
                        data={metric.data}
                        color={
                          metric.trend === "declining"
                            ? "#ef4444"
                            : metric.trend === "improving"
                            ? "#4a9e6b"
                            : "var(--muted-foreground)"
                        }
                      />
                    </div>
                    <div className="w-[90px] text-right">
                      <TrendBadge trend={metric.trend} />
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-2 text-xs" style={{ color: "var(--muted-foreground)" }}>
                Showing your team&apos;s 4 most watched metrics.{" "}
                <button
                  className="cursor-pointer"
                  style={{ color: "var(--sidebar-primary)" }}
                >
                  View all 9 metrics →
                </button>
              </p>
            </Widget>

            {/* ── Widget 6: What's working ───────────────────────────────── */}
            <Widget className="col-span-4">
              <p
                className="text-xs font-semibold uppercase tracking-wide"
                style={{ color: "var(--muted-foreground)" }}
              >
                Interventions
              </p>
              <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                Actions correlated to team outcomes
              </p>

              <div className="mt-3 flex flex-col gap-3">
                {INTERVENTIONS.map((item) => (
                  <div key={item.action} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-green-500" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[var(--foreground)]">
                        {item.action}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-green-100 dark:bg-green-900/30 px-2 py-0.5 text-xs font-medium text-green-700 dark:text-green-400">
                      {item.outcome}
                    </span>
                  </div>
                ))}
              </div>

              <p
                className="mt-3 text-xs italic leading-relaxed"
                style={{ color: "var(--muted-foreground)" }}
              >
                Workleap tracks correlations between your actions and team
                outcomes over time.
              </p>
            </Widget>
          </div>

          {/* Ask Workleap surface */}
          <div className="mt-4 flex items-center justify-between rounded-xl border border-[var(--sidebar-primary)]/20 bg-[var(--sidebar-primary)]/5 p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" style={{ color: "var(--sidebar-primary)" }} />
              <span className="text-sm text-[var(--foreground)]">
                Want to understand why alignment is declining, or get ideas to
                improve recognition?
              </span>
            </div>
            <button className="shrink-0 rounded-lg bg-[var(--sidebar-primary)] px-4 py-2 text-sm text-white cursor-pointer">
              Ask Workleap →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
