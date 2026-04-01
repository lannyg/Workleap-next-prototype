"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FileEdit } from "lucide-react";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";
import {
  AreaChart, Area, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from "recharts";
import {
  engagementData,
  performanceReview,
  goalsData,
  oneOnOnes,
  recognitionData,
  feedbackSentimentData,
  retentionData,
} from "@/data/dashboard-widgets";

const MONTHS_12 = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

// ─── Shared ──────────────────────────────────────────────────────────────────

function SignalWidgetCard({
  children,
  className,
  delay = 0,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  onClick?: () => void;
}) {
  return (
    <div
      className={cn(
        "animate-entrance bg-card rounded-[20px] p-5 cursor-pointer transition-all duration-200 hover:shadow-lg group border border-border/40 flex flex-col",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
      onClick={onClick}
      role="button"
      tabIndex={0}
    >
      {children}
    </div>
  );
}

function WidgetHeader({ icon, iconBg, label }: { icon: React.ReactNode; iconBg: string; label: string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-1.5">
        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: iconBg }}>
          {icon}
        </div>
        <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{label}</span>
      </div>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50 group-hover:text-foreground/70 transition-colors"><polyline points="9 18 15 12 9 6" /></svg>
    </div>
  );
}

function WidgetCta({ href, label }: { href: string; label: string }) {
  return (
    <div className="mt-auto pt-4">
      <div className="border-t border-border/30 pt-3">
        <Link
          href={href}
          className="flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        >
          {label}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

// ─── Engagement (full-width, Colombo style) ─────────────────────────────────

export function EngagementWidget({ delay = 0 }: { delay?: number }) {
  const { activeUser } = useUser();
  const data = engagementData;
  const score = data.overallScore / 10; // Convert 0-100 to 0-10 scale
  const scorePct = data.overallScore / 100;
  const diff = (data.overallScore - data.previousScore) / 10;
  const circumference = 2 * Math.PI * 58; // ~364.4

  const chartData = data.overallTrend.map((v, i) => ({
    month: MONTHS_12[i],
    score: v / 10,
    benchmark: 7.5,
  }));

  // Department breakdown (using engagement highlights as proxy)
  const deptBreakdown = [
    { name: "Eng", score: 6.8, color: "#DC2626" },
    { name: "Sales", score: 7.1, color: "#D97706" },
    { name: "Finance", score: 7.3, color: "#D97706" },
    { name: "CS", score: 7.6, color: "#059669" },
    { name: "Mktg", score: 7.8, color: "#059669" },
    { name: "People", score: 8.2, color: "#059669" },
  ];

  return (
    <SignalWidgetCard delay={delay} className="col-span-3 p-6 pb-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(99,102,241,0.1)" }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
          </div>
          <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>Engagement</span>
        </div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50 group-hover:text-foreground/70 transition-colors"><polyline points="9 18 15 12 9 6" /></svg>
      </div>

      {/* Main content: donut (left) + trend chart (right) */}
      <div className="flex gap-6 items-center">
        {/* Left: donut score */}
        <div className="flex flex-col items-center flex-shrink-0">
          <div className="relative">
            <svg width="140" height="140" viewBox="0 0 140 140" role="img" aria-label={`Engagement score ${score.toFixed(1)} out of 10`}>
              <circle cx="70" cy="70" r="58" fill="none" stroke="var(--color-muted)" strokeWidth="10" opacity="0.4" />
              <circle
                cx="70" cy="70" r="58" fill="none"
                stroke="#6366F1" strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference.toString()}
                strokeDashoffset={circumference * (1 - scorePct)}
                transform="rotate(-90 70 70)"
                style={{ transition: "stroke-dashoffset 0.8s ease" }}
              />
              <text x="70" y="58" textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize="36" fontWeight="600" letterSpacing="-1.5" fontFamily="Lora, Georgia, 'Times New Roman', serif">{score.toFixed(1)}</text>
              <line x1="56" y1="74" x2="84" y2="74" stroke="var(--color-muted-foreground)" strokeWidth="1" opacity="0.3" />
              <text x="70" y="90" textAnchor="middle" dominantBaseline="central" fill="var(--color-muted-foreground)" fontSize="14" fontWeight="500">10</text>
            </svg>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[13px] font-semibold" style={{ color: diff < 0 ? "#DC2626" : "#059669" }}>
              {diff < 0 ? "↓" : "↑"} {Math.abs(diff).toFixed(1)} pts
            </span>
            <span className="text-[12px] text-muted-foreground">·</span>
            <span className="text-[12px] text-muted-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>Benchmark 7.5</span>
          </div>
        </div>

        {/* Right: 12-month trend chart */}
        <div className="flex-1 min-w-0">
          <div className="h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 20 }}>
                <defs>
                  <linearGradient id="engWidgetGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366F1" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#6366F1" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--color-border)" strokeOpacity={0.3} strokeDasharray="3 3" />
                <Line type="monotone" dataKey="benchmark" stroke="var(--color-muted-foreground)" strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="6 4" dot={false} legendType="none" isAnimationActive={false} />
                <Area type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={2.5} fill="url(#engWidgetGrad)" dot={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                  interval={2}
                  style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}
                />
                <YAxis hide domain={[6, 8.5]} />
                <Tooltip
                  cursor={false}
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const scoreEntry = payload.find(p => p.dataKey === "score");
                    const benchEntry = payload.find(p => p.dataKey === "benchmark");
                    return (
                      <div style={{
                        background: "var(--color-card)",
                        border: "1px solid var(--color-border)",
                        borderRadius: "12px",
                        padding: "8px 12px",
                        fontSize: "12px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        minWidth: "120px",
                      }}>
                        <div style={{ fontSize: "11px", color: "var(--color-muted-foreground)", marginBottom: "5px", fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{label}</div>
                        {scoreEntry && (
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: benchEntry ? "3px" : 0 }}>
                            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#6366F1", flexShrink: 0 }} />
                            <span style={{ color: "var(--color-foreground)", fontWeight: 600, fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{Number(scoreEntry.value).toFixed(1)}</span>
                            <span style={{ color: "var(--color-muted-foreground)", fontSize: "11px" }}>Score</span>
                          </div>
                        )}
                        {benchEntry && (
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <span style={{ width: 7, height: 2, borderRadius: "1px", background: "var(--color-muted-foreground)", flexShrink: 0 }} />
                            <span style={{ color: "var(--color-foreground)", fontWeight: 500, fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{Number(benchEntry.value).toFixed(1)}</span>
                            <span style={{ color: "var(--color-muted-foreground)", fontSize: "11px" }}>Benchmark</span>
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
      <div className="mt-5 pt-4 border-t border-border/30">
        <div className="grid grid-cols-6 gap-3">
          {deptBreakdown.map((d) => (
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
              <span className="text-[12px] text-muted-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{d.name}</span>
            </div>
          ))}
        </div>
      </div>
    </SignalWidgetCard>
  );
}

// ─── Feedback (Colombo style — sentiment breakdown) ─────────────────────────

export function FeedbackWidget({ delay = 0 }: { delay?: number }) {
  const data = feedbackSentimentData;

  return (
    <SignalWidgetCard delay={delay} className="col-span-1 aspect-square">
      <WidgetHeader
        icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>}
        iconBg="rgba(59,130,246,0.1)"
        label="Feedback"
      />

      {/* Hero: sentiment percentage */}
      <div className="flex items-baseline gap-2">
        <span className="text-[36px] font-semibold tracking-tight text-foreground leading-none" style={{ fontFamily: "var(--font-editorial-wide)" }}>{data.positive}%</span>
        <span className="text-[13px] font-medium text-muted-foreground leading-tight">positive</span>
      </div>

      {/* Stacked sentiment bar */}
      <div className="flex-1 flex flex-col justify-center gap-3 mt-3">
        <div className="w-full h-3 rounded-full overflow-hidden flex" role="img" aria-label={`Sentiment breakdown: ${data.positive}% positive, ${data.neutral}% neutral, ${data.negative}% negative`}>
          <div className="h-full" style={{ width: `${data.positive}%`, background: "#2563EB" }} />
          <div className="h-full" style={{ width: `${data.neutral}%`, background: "#D1D5DB" }} />
          <div className="h-full" style={{ width: `${data.negative}%`, background: "#DC2626" }} />
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2">
          {[
            { label: "Positive", value: `${data.positive}%`, color: "#2563EB" },
            { label: "Neutral", value: `${data.neutral}%`, color: "#D1D5DB" },
            { label: "Negative", value: `${data.negative}%`, color: "#DC2626" },
          ].map((s) => (
            <div key={s.label} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
                <span className="text-[12px] text-foreground">{s.label}</span>
              </div>
              <span className="text-[12px] font-medium text-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/30">
        <span className="text-[12px] text-muted-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{data.totalResponses} responses</span>
        <span className="text-[12px] font-medium" style={{ color: "#2563EB" }}>{data.changeLabel}</span>
      </div>
    </SignalWidgetCard>
  );
}

// ─── Recognition (Colombo style — sparkline trend) ──────────────────────────

export function RecognitionWidget({ delay = 0 }: { delay?: number }) {
  const data = recognitionData;

  return (
    <SignalWidgetCard delay={delay} className="col-span-1 aspect-square">
      <WidgetHeader
        icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>}
        iconBg="rgba(249,115,22,0.1)"
        label="Recognition"
      />

      {/* Hero count + delta */}
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-[36px] font-semibold tracking-tight text-foreground leading-none" style={{ fontFamily: "var(--font-editorial-wide)" }}>{data.last30Days}</span>
        <span className="text-[13px] font-medium text-muted-foreground">Good Vibes</span>
      </div>
      <span className="text-[12px] font-medium" style={{ color: data.last30Days >= data.previousPeriod ? "#059669" : "#D97706" }}>
        {data.last30Days >= data.previousPeriod ? "↑" : "↓"} {Math.abs(data.last30Days - data.previousPeriod)} vs last period
      </span>

      {/* Sparkline — 6-week trend */}
      <div className="flex-1 flex items-end mt-2">
        <svg
          width="100%" viewBox="0 0 160 52" preserveAspectRatio="none"
          role="img" aria-label="Recognition trend"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="recogSparkGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F97316" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#F97316" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          {(() => {
            const sparkData = [42, 38, 45, 36, 34, 31];
            const min = Math.min(...sparkData), max = Math.max(...sparkData);
            const range = max - min || 1;
            const pts = sparkData.map((v, i) => ({
              x: (i / (sparkData.length - 1)) * 152 + 4,
              y: 48 - ((v - min) / range) * 44 + 2,
            }));
            const line = pts.map(p => `${p.x},${p.y}`).join(" ");
            const area = `${pts[0].x},50 ${line} ${pts[pts.length - 1].x},50`;
            return (
              <>
                <polygon points={area} fill="url(#recogSparkGrad)" />
                <polyline points={line} fill="none" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="3.5" fill="#F97316" />
                <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="5.5" fill="none" stroke="#F97316" strokeWidth="1" opacity="0.3" />
              </>
            );
          })()}
        </svg>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/30">
        <span className="text-[12px] text-muted-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>6-week trend</span>
        <span className="text-[12px] font-medium text-muted-foreground">Eng lowest</span>
      </div>
    </SignalWidgetCard>
  );
}

// ─── Retention (Colombo style — stayed vs left bar) ─────────────────────────

export function RetentionWidget({ delay = 0 }: { delay?: number }) {
  const data = retentionData;
  const diff = data.retentionRate - data.previousRate;

  return (
    <SignalWidgetCard delay={delay} className="col-span-1 aspect-square">
      <WidgetHeader
        icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
        iconBg="rgba(16,185,129,0.1)"
        label="Retention"
      />

      {/* Hero: retention rate */}
      <div className="flex items-baseline gap-1.5">
        <span className="text-[36px] font-semibold tracking-tight text-foreground leading-none" style={{ fontFamily: "var(--font-editorial-wide)" }}>{data.retentionRate}%</span>
        <span className="text-[13px] font-medium text-muted-foreground leading-tight">retained</span>
      </div>
      <span className="text-[12px] font-medium mt-1" style={{ color: diff < 0 ? "#DC2626" : "#059669" }}>
        {diff < 0 ? "↓" : "↑"} {Math.abs(diff)}% vs last quarter
      </span>

      {/* Stayed vs Left — proportional bar */}
      <div className="flex-1 flex flex-col justify-center gap-3 mt-3">
        <div className="w-full h-4 rounded-full overflow-hidden flex" role="img" aria-label={`${data.stayed} employees stayed, ${data.departed} departed this quarter`}>
          <div className="h-full rounded-l-full" style={{ width: `${data.retentionRate}%`, background: "#059669" }} />
          <div className="h-full rounded-r-full" style={{ width: `${100 - data.retentionRate}%`, background: "#DC2626" }} />
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: "#059669" }} />
              <span className="text-[12px] text-foreground">Stayed</span>
            </div>
            <span className="text-[12px] font-medium text-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{data.stayed}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: "#DC2626" }} />
              <span className="text-[12px] text-foreground">Departed</span>
            </div>
            <span className="text-[12px] font-medium text-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{data.departed}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/30">
        <span className="text-[12px] text-muted-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{data.period}</span>
        <span className="text-[12px] font-medium text-muted-foreground">5 in {data.highestDepartment}</span>
      </div>
    </SignalWidgetCard>
  );
}

// ─── One-on-Ones (restyled to match Colombo aesthetic) ──────────────────────

export function OneOnOnesWidget({ delay = 0 }: { delay?: number }) {
  const scheduled = oneOnOnes.filter((o) => o.nextDate !== null);
  const overdue = oneOnOnes.filter((o) => o.isOverdue);

  return (
    <SignalWidgetCard delay={delay} className="col-span-1">
      <WidgetHeader
        icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 18a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2" /><rect width="18" height="18" x="3" y="4" rx="2" /><circle cx="12" cy="10" r="2" /><line x1="8" x2="8" y1="2" y2="4" /><line x1="16" x2="16" y1="2" y2="4" /></svg>}
        iconBg="rgba(139,92,246,0.1)"
        label="One-on-Ones"
      />

      {/* Hero */}
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-[36px] font-semibold tracking-tight text-foreground leading-none" style={{ fontFamily: "var(--font-editorial-wide)" }}>{scheduled.length}</span>
        <span className="text-[13px] font-medium text-muted-foreground">this week</span>
      </div>
      {overdue.length > 0 && (
        <span className="text-[12px] font-medium" style={{ color: "#DC2626" }}>
          {overdue.length} overdue
        </span>
      )}

      {/* Compact list */}
      <div className="flex flex-col gap-2 mt-4">
        {oneOnOnes.slice(0, 4).map((item) => (
          <div key={item.memberId} className="flex items-center gap-2.5">
            <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full">
              <Image
                src={item.memberAvatarUrl}
                alt={item.memberName}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-foreground leading-tight truncate">
                {item.memberName}
              </p>
            </div>
            <span className={cn(
              "text-[11px] shrink-0",
              item.isOverdue ? "text-signal-coral font-medium" : "text-muted-foreground"
            )} style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>
              {item.nextDate ?? "Overdue"}
            </span>
          </div>
        ))}
      </div>

      <WidgetCta href="/performance" label="View full schedule" />
    </SignalWidgetCard>
  );
}

// ─── Performance (restyled to match Colombo aesthetic) ───────────────────────

export function PerformanceWidget({ delay = 0 }: { delay?: number }) {
  const review = performanceReview;
  const waiting = review.members.filter((m) => m.status === "ready_for_manager");

  return (
    <SignalWidgetCard delay={delay} className="col-span-1">
      <WidgetHeader
        icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" x2="8" y1="13" y2="13" /><line x1="16" x2="8" y1="17" y2="17" /></svg>}
        iconBg="rgba(236,72,153,0.1)"
        label="Reviews"
      />

      {/* Hero */}
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-[36px] font-semibold tracking-tight text-foreground leading-none" style={{ fontFamily: "var(--font-editorial-wide)" }}>{review.managerReviewsToWrite}</span>
        <span className="text-[13px] font-medium text-muted-foreground">ready to write</span>
      </div>
      <span className="text-[12px] text-muted-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>Due {review.deadline}</span>

      {/* People list */}
      <div className="flex flex-col gap-2.5 mt-4">
        {waiting.map((m) => (
          <div key={m.memberId} className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-foreground">{m.name}</span>
            <Link
              href="/performance"
              className="flex items-center gap-1 text-[12px] font-medium text-primary hover:text-primary/70 transition-colors"
            >
              <FileEdit className="h-3 w-3" />
              Begin
            </Link>
          </div>
        ))}
      </div>

      <WidgetCta href="/performance" label="View all reviews" />
    </SignalWidgetCard>
  );
}

// ─── Goals (restyled to match Colombo aesthetic) ─────────────────────────────

export function GoalsWidget({ delay = 0 }: { delay?: number }) {
  const data = goalsData;
  const needsAttention = data.atRisk + data.offTrack + data.overdue;
  const progress = data.progressTrend[data.progressTrend.length - 1];

  return (
    <SignalWidgetCard delay={delay} className="col-span-1">
      <WidgetHeader
        icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
        iconBg="rgba(14,165,233,0.1)"
        label="Goals"
      />

      {/* Hero */}
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-[36px] font-semibold tracking-tight text-foreground leading-none" style={{ fontFamily: "var(--font-editorial-wide)" }}>{progress}%</span>
        <span className="text-[13px] font-medium text-muted-foreground">complete</span>
      </div>
      <span className="text-[12px] font-medium" style={{ color: "#059669" }}>+{data.progressLast7Days}% this week</span>

      {/* Summary */}
      <div className="flex flex-col gap-2 mt-4">
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-muted-foreground">On track</span>
          <span className="text-[12px] font-semibold text-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{data.onTrack}</span>
        </div>
        {needsAttention > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-muted-foreground">Need attention</span>
            <span className="text-[12px] font-semibold" style={{ color: "#DC2626", fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{needsAttention}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-muted-foreground">Total</span>
          <span className="text-[12px] font-medium text-foreground" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>{data.totalGoals}</span>
        </div>
      </div>

      <WidgetCta href="/performance" label="View all goals" />
    </SignalWidgetCard>
  );
}

// ─── Combined Signal Widgets Layout ─────────────────────────────────────────

export function SignalWidgets({ baseDelay = 400 }: { baseDelay?: number }) {
  return (
    <div className="mt-16">
      <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground/70 mb-5 block" style={{ fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" }}>SIGNALS</span>
      <div className="grid grid-cols-3 gap-4">
        {/* Row 1: Engagement (full width) */}
        <EngagementWidget delay={baseDelay} />

        {/* Row 2: Feedback, Recognition, Retention */}
        <FeedbackWidget delay={baseDelay + 80} />
        <RecognitionWidget delay={baseDelay + 160} />
        <RetentionWidget delay={baseDelay + 240} />

        {/* Row 3: Remaining widgets */}
        <OneOnOnesWidget delay={baseDelay + 320} />
        <PerformanceWidget delay={baseDelay + 400} />
        <GoalsWidget delay={baseDelay + 480} />
      </div>
    </div>
  );
}

// Keep DashboardWidgets as alias for backward compatibility
export function DashboardWidgets() {
  return <SignalWidgets />;
}
