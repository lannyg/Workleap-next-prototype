"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FileEdit, Heart, TrendingUp, TrendingDown, Minus, MessageSquareQuote } from "lucide-react";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";
import {
  AreaChart, Area, LineChart, Line, ResponsiveContainer,
} from "recharts";
import {
  engagementData,
  performanceReview,
  goalsData,
  oneOnOnes,
  recognitionData,
  feedbackThemesData,
  pulseParticipationData,
} from "@/data/dashboard-widgets";

const MONTHS_12 = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

// ─── Shared ──────────────────────────────────────────────────────────────────

function WidgetCard({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={cn(
        "animate-entrance rounded-2xl border border-border/60 bg-card px-7 py-6 flex flex-col",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function WidgetCta({ href, label }: { href: string; label: string }) {
  return (
    <div className="mt-auto pt-5">
      <div className="border-t border-border/30 pt-4">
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

// ─── Engagement ─────────────────────────────────────────────────────────────

function EngagementSparkline({
  label,
  score,
  previousScore,
  trend,
}: {
  label: string;
  score: number;
  previousScore: number;
  trend: number[];
}) {
  const diff = score - previousScore;
  const chartData = trend.map((v, i) => ({ month: MONTHS_12[i], value: v }));
  const isNegative = diff < 0;
  const strokeColor = isNegative ? "var(--color-signal-coral)" : "var(--color-signal-green)";

  return (
    <Link href="/engagement" className="flex-1 group/spark">
      <div className="rounded-lg border border-border/40 px-3.5 py-3 transition-all duration-200 group-hover/spark:border-border/70 group-hover/spark:bg-muted/30">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-medium tracking-wide uppercase text-muted-foreground/50">
            {label}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-[13px] font-semibold tabular-nums text-foreground/80">
              {score}
            </span>
            <span className={cn(
              "text-[10px] font-medium tabular-nums",
              isNegative ? "text-signal-coral" : diff > 0 ? "text-signal-green" : "text-muted-foreground/40"
            )}>
              {diff > 0 ? "+" : ""}{diff}
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={32}>
          <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`eng-grad-${label.replace(/\s/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={0.15} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="value"
              stroke={strokeColor}
              strokeWidth={1.5}
              fill={`url(#eng-grad-${label.replace(/\s/g, "")})`}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Link>
  );
}

export function EngagementWidget({ delay = 0 }: { delay?: number }) {
  const { activeUser } = useUser();
  const data = engagementData;
  const diff = data.overallScore - data.previousScore;
  const teamName = `${activeUser.manager.firstName}'s team`;

  // Top 3 movers by absolute change
  const sorted = [...data.highlights].sort(
    (a, b) => Math.abs(b.score - b.previousScore) - Math.abs(a.score - a.previousScore)
  );
  const topMovers = sorted.slice(0, 3);

  return (
    <WidgetCard delay={delay}>
      {/* Header */}
      <div className="flex items-baseline justify-between mb-6">
        <span className="text-sm font-medium text-muted-foreground/50 uppercase tracking-wide">
          Engagement
        </span>
        <span className="text-sm text-muted-foreground/40">Past 30 days</span>
      </div>

      {/* Score */}
      <div className="flex items-baseline gap-2.5 mb-1">
        <span className="text-5xl font-bold tracking-tight text-foreground tabular-nums leading-none">
          {data.overallScore}
        </span>
        <span className="text-lg text-muted-foreground/35">/100</span>
        <span className={cn(
          "text-lg font-semibold tabular-nums ml-1",
          diff > 0 ? "text-signal-green" : diff < 0 ? "text-signal-coral" : "text-muted-foreground/40"
        )}>
          {diff > 0 ? "+" : ""}{diff}
        </span>
      </div>

      {/* Team context */}
      <p className="text-sm text-muted-foreground/40 mb-6">{teamName} · {activeUser.team.length} people</p>

      {/* Sparkline row for top movers */}
      <div className="flex gap-2">
        {topMovers.map((h) => (
          <EngagementSparkline
            key={h.label}
            label={h.label}
            score={h.score}
            previousScore={h.previousScore}
            trend={h.trend}
          />
        ))}
      </div>

      <WidgetCta href="/engagement" label="View engagement report" />
    </WidgetCard>
  );
}

// ─── Reviews ────────────────────────────────────────────────────────────────

export function PerformanceWidget({ delay = 0 }: { delay?: number }) {
  const review = performanceReview;
  const waiting = review.members.filter((m) => m.status === "ready_for_manager");

  return (
    <WidgetCard delay={delay}>
      {/* Header */}
      <div className="flex items-baseline justify-between mb-6">
        <span className="text-sm font-medium text-muted-foreground/50 uppercase tracking-wide">
          Reviews
        </span>
        <span className="text-sm text-muted-foreground/40">
          Due {review.deadline}
        </span>
      </div>

      {/* Big number */}
      <div className="flex items-baseline gap-2.5 mb-6">
        <span className="text-5xl font-bold tracking-tight text-foreground tabular-nums leading-none">
          {review.managerReviewsToWrite}
        </span>
        <span className="text-lg text-muted-foreground/50">
          ready to write
        </span>
      </div>

      {/* Each person on their own line with a CTA */}
      <div className="flex flex-col gap-3">
        {waiting.map((m) => (
          <div key={m.memberId} className="flex items-center justify-between">
            <span className="text-[15px] font-semibold text-foreground/80">{m.name}</span>
            <Link
              href="/performance"
              className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/70 transition-colors"
            >
              <FileEdit className="h-3.5 w-3.5" />
              Begin review
            </Link>
          </div>
        ))}
      </div>

      <WidgetCta href="/performance" label="View all reviews" />
    </WidgetCard>
  );
}

// ─── Goals ──────────────────────────────────────────────────────────────────

const WEEKS_12 = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12"];

export function GoalsWidget({ delay = 0 }: { delay?: number }) {
  const data = goalsData;
  const needsAttention = data.atRisk + data.offTrack + data.overdue;
  const chartData = data.progressTrend.map((v, i) => ({ week: WEEKS_12[i], progress: v }));

  return (
    <WidgetCard delay={delay}>
      {/* Header */}
      <div className="flex items-baseline justify-between mb-6">
        <span className="text-sm font-medium text-muted-foreground/50 uppercase tracking-wide">
          Goals
        </span>
        <span className="text-sm text-muted-foreground/40">12 weeks</span>
      </div>

      {/* Big number — overall progress */}
      <div className="flex items-baseline gap-2.5 mb-1">
        <span className="text-5xl font-bold tracking-tight tabular-nums leading-none text-foreground">
          {data.progressTrend[data.progressTrend.length - 1]}%
        </span>
        <span className="text-lg text-muted-foreground/35">complete</span>
        <span className={cn(
          "text-lg font-semibold tabular-nums ml-1",
          data.progressLast7Days > 0 ? "text-signal-green" : data.progressLast7Days < 0 ? "text-signal-coral" : "text-muted-foreground/40"
        )}>
          +{data.progressLast7Days}% this week
        </span>
      </div>
      <p className="text-sm text-muted-foreground/40 mb-4">{data.totalGoals} goals across {data.membersWithGoals} people</p>

      {/* Progress sparkline */}
      <div className="rounded-lg border border-border/40 px-3.5 py-3 mb-2">
        <ResponsiveContainer width="100%" height={40}>
          <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="goals-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-signal-green)" stopOpacity={0.2} />
                <stop offset="100%" stopColor="var(--color-signal-green)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="progress"
              stroke="var(--color-signal-green)"
              strokeWidth={1.5}
              fill="url(#goals-grad)"
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Summary line */}
      <p className="text-[15px] leading-snug text-foreground/80">
        <span className="font-semibold text-signal-green">{data.onTrack}</span> on track
        {needsAttention > 0 && (
          <> · <span className="font-semibold text-signal-coral">{needsAttention}</span> need attention</>
        )}
      </p>

      <WidgetCta href="/performance" label="View all goals" />
    </WidgetCard>
  );
}

// ─── One-on-Ones ────────────────────────────────────────────────────────────

export function OneOnOnesWidget({ delay = 0 }: { delay?: number }) {
  const scheduled = oneOnOnes.filter((o) => o.nextDate !== null);
  const hasNone = scheduled.length === 0;

  return (
    <WidgetCard delay={delay}>
      {/* Header */}
      <div className="flex items-baseline justify-between mb-6">
        <span className="text-sm font-medium text-muted-foreground/50 uppercase tracking-wide">
          One-on-Ones
        </span>
        <span className="text-sm text-muted-foreground/40">This week</span>
      </div>

      {hasNone ? (
        <div>
          <p className="text-xl font-bold text-foreground mb-2">
            No 1:1s scheduled
          </p>
          <p className="text-[15px] text-foreground/60">
            Set up your weekly cadence to stay connected.
          </p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-border/30">
          {scheduled.map((item) => (
            <div
              key={item.memberId}
              className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
            >
              {/* Avatar */}
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
                <Image
                  src={item.memberAvatarUrl}
                  alt={item.memberName}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>

              {/* Name + time */}
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-semibold text-foreground leading-tight">
                  {item.memberName}
                </p>
                <p className="text-sm text-muted-foreground/50 mt-0.5">
                  {item.nextDate}
                </p>
              </div>

              {/* Agenda action */}
              <Link
                href="/performance"
                className="shrink-0 flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/70 transition-colors"
              >
                <FileEdit className="h-3.5 w-3.5" />
                Agenda
              </Link>
            </div>
          ))}
        </div>
      )}

      <WidgetCta href="/performance" label="View full schedule" />
    </WidgetCard>
  );
}

// ─── Recognition ─────────────────────────────────────────────────────────────

export function RecognitionWidget({ delay = 0 }: { delay?: number }) {
  const data = recognitionData;
  const diff = data.last30Days - data.previousPeriod;
  const latest = data.recentGoodVibes[0];

  return (
    <WidgetCard delay={delay}>
      {/* Header */}
      <div className="flex items-baseline justify-between mb-6">
        <span className="text-sm font-medium text-muted-foreground/50 uppercase tracking-wide">
          Recognition
        </span>
        <span className="text-sm text-muted-foreground/40">Past 30 days</span>
      </div>

      {/* Big number */}
      <div className="flex items-baseline gap-2.5 mb-1">
        <span className="text-5xl font-bold tracking-tight text-foreground tabular-nums leading-none">
          {data.last30Days}
        </span>
        <span className="text-lg text-muted-foreground/35">good vibes</span>
        <span className={cn(
          "text-lg font-semibold tabular-nums ml-1",
          diff > 0 ? "text-signal-green" : diff < 0 ? "text-signal-coral" : "text-muted-foreground/40"
        )}>
          {diff > 0 ? "+" : ""}{diff}
        </span>
      </div>
      <p className="text-sm text-muted-foreground/40 mb-6">{data.totalGoodVibes} all time</p>

      {/* Top receivers */}
      <div className="flex gap-4 mb-5">
        {data.topReceivers.map((r, i) => (
          <div key={r.name} className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-muted-foreground/30 tabular-nums">{i + 1}</span>
            <span className="text-[14px] font-medium text-foreground/80">{r.name}</span>
            <span className="text-[13px] text-muted-foreground/40 tabular-nums">{r.count}</span>
          </div>
        ))}
      </div>

      {/* Latest good vibe preview */}
      {latest && (
        <div className="rounded-lg border border-border/40 px-4 py-3.5">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="h-3.5 w-3.5 text-signal-coral/60" />
            <span className="text-[12px] font-medium text-muted-foreground/50">
              {latest.fromName} → {latest.toName}
            </span>
            <span className="text-[11px] text-muted-foreground/30 ml-auto">{latest.date}</span>
          </div>
          <p className="text-[13px] leading-relaxed text-foreground/70 line-clamp-2">
            &ldquo;{latest.message}&rdquo;
          </p>
        </div>
      )}

      <WidgetCta href="/engagement" label="View all recognition" />
    </WidgetCard>
  );
}

// ─── Feedback Themes ─────────────────────────────────────────────────────────

function SentimentBadge({ sentiment }: { sentiment: "positive" | "mixed" | "negative" }) {
  const config = {
    positive: { label: "Positive", className: "text-signal-green bg-signal-green/10" },
    mixed: { label: "Mixed", className: "text-signal-amber bg-signal-amber/10" },
    negative: { label: "Negative", className: "text-signal-coral bg-signal-coral/10" },
  }[sentiment];

  return (
    <span className={cn("text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded", config.className)}>
      {config.label}
    </span>
  );
}

function TrendIcon({ trend }: { trend: "up" | "down" | "stable" }) {
  if (trend === "up") return <TrendingUp className="h-3 w-3 text-muted-foreground/40" />;
  if (trend === "down") return <TrendingDown className="h-3 w-3 text-muted-foreground/40" />;
  return <Minus className="h-3 w-3 text-muted-foreground/40" />;
}

export function FeedbackThemesWidget({ delay = 0 }: { delay?: number }) {
  const data = feedbackThemesData;

  return (
    <WidgetCard delay={delay}>
      {/* Header */}
      <div className="flex items-baseline justify-between mb-6">
        <span className="text-sm font-medium text-muted-foreground/50 uppercase tracking-wide">
          Feedback themes
        </span>
        <span className="text-sm text-muted-foreground/40">Survey {data.surveyDate}</span>
      </div>

      {/* Big number */}
      <div className="flex items-baseline gap-2.5 mb-1">
        <span className="text-5xl font-bold tracking-tight text-foreground tabular-nums leading-none">
          {data.themes.length}
        </span>
        <span className="text-lg text-muted-foreground/35">key themes</span>
      </div>
      <p className="text-sm text-muted-foreground/40 mb-5">from {data.totalResponses} responses</p>

      {/* Theme list */}
      <div className="flex flex-col gap-2.5">
        {data.themes.map((theme) => (
          <div key={theme.label} className="rounded-lg border border-border/40 px-4 py-3">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-semibold text-foreground/80">{theme.label}</span>
                <SentimentBadge sentiment={theme.sentiment} />
              </div>
              <div className="flex items-center gap-1.5">
                <TrendIcon trend={theme.trend} />
                <span className="text-[12px] text-muted-foreground/40 tabular-nums">
                  {theme.mentions} mentions
                </span>
              </div>
            </div>
            <div className="flex items-start gap-1.5">
              <MessageSquareQuote className="h-3 w-3 text-muted-foreground/25 mt-0.5 shrink-0" />
              <p className="text-[12px] leading-relaxed text-muted-foreground/50 line-clamp-1">
                {theme.exampleQuote}
              </p>
            </div>
          </div>
        ))}
      </div>

      <WidgetCta href="/engagement" label="View full feedback report" />
    </WidgetCard>
  );
}

// ─── Pulse Participation ─────────────────────────────────────────────────────

export function PulseParticipationWidget({ delay = 0 }: { delay?: number }) {
  const data = pulseParticipationData;
  const diff = data.currentRate - data.previousRate;
  const chartData = data.trend.map((v, i) => ({ week: `W${i + 1}`, rate: v }));

  return (
    <WidgetCard delay={delay}>
      {/* Header */}
      <div className="flex items-baseline justify-between mb-6">
        <span className="text-sm font-medium text-muted-foreground/50 uppercase tracking-wide">
          Pulse participation
        </span>
        <span className="text-sm text-muted-foreground/40">This week</span>
      </div>

      {/* Big number */}
      <div className="flex items-baseline gap-2.5 mb-1">
        <span className="text-5xl font-bold tracking-tight text-foreground tabular-nums leading-none">
          {data.currentRate}%
        </span>
        <span className="text-lg text-muted-foreground/35">submitted</span>
        {diff !== 0 && (
          <span className={cn(
            "text-lg font-semibold tabular-nums ml-1",
            diff > 0 ? "text-signal-green" : "text-signal-coral"
          )}>
            {diff > 0 ? "+" : ""}{diff}%
          </span>
        )}
      </div>
      <p className="text-sm text-muted-foreground/40 mb-5">
        {data.submitted} of {data.teamSize} team members
      </p>

      {/* 8-week trend sparkline */}
      <div className="rounded-lg border border-border/40 px-3.5 py-3 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-medium tracking-wide uppercase text-muted-foreground/50">
            8-week trend
          </span>
        </div>
        <ResponsiveContainer width="100%" height={40}>
          <LineChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
            <Line
              type="monotone"
              dataKey="rate"
              stroke="var(--color-primary)"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Pending */}
      {data.pending.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-[13px] text-muted-foreground/50">Hasn&apos;t responded:</span>
          <span className="text-[13px] font-medium text-foreground/70">
            {data.pending.join(", ")}
          </span>
        </div>
      )}

      {data.streakWeeks > 0 && (
        <p className="text-[13px] text-signal-green font-medium mt-2">
          {data.streakWeeks}-week streak at 100%
        </p>
      )}

      <WidgetCta href="/engagement" label="View pulse details" />
    </WidgetCard>
  );
}

// ─── Combined Layout ─────────────────────────────────────────────────────────

export function DashboardWidgets() {
  const baseDelay = 400;
  return (
    <div className="mt-16">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <EngagementWidget delay={baseDelay} />
        <PerformanceWidget delay={baseDelay + 80} />
        <GoalsWidget delay={baseDelay + 160} />
        <OneOnOnesWidget delay={baseDelay + 240} />
        <RecognitionWidget delay={baseDelay + 320} />
        <FeedbackThemesWidget delay={baseDelay + 400} />
        <PulseParticipationWidget delay={baseDelay + 480} />
      </div>
    </div>
  );
}
