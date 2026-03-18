"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowDown, ArrowUp, FileEdit } from "lucide-react";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";
import {
  engagementData,
  performanceReview,
  goalsData,
  oneOnOnes,
} from "@/data/dashboard-widgets";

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

export function EngagementWidget({ delay = 0 }: { delay?: number }) {
  const { activeUser } = useUser();
  const data = engagementData;
  const diff = data.overallScore - data.previousScore;
  const teamName = `${activeUser.manager.firstName}'s team`;

  // Top 2 movers — one drop, one gain
  const sorted = [...data.highlights].sort(
    (a, b) => Math.abs(b.score - b.previousScore) - Math.abs(a.score - a.previousScore)
  );
  const biggestDrop = sorted.find((h) => h.score - h.previousScore < 0);
  const biggestGain = sorted.find((h) => h.score - h.previousScore > 0);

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

      {/* Biggest movers as inline links */}
      <div className="flex flex-col gap-2">
        {biggestDrop && (() => {
          const d = biggestDrop.score - biggestDrop.previousScore;
          return (
            <Link href="/engagement" className="flex items-center gap-2 text-[15px] text-foreground/80 hover:text-foreground transition-colors group/link">
              <ArrowDown className="h-4 w-4 text-signal-coral shrink-0" />
              <span>
                <span className="font-semibold group-hover/link:underline">{biggestDrop.label}</span>
                {" "}<span className="text-signal-coral font-medium">{d}</span> to {biggestDrop.score}
              </span>
            </Link>
          );
        })()}
        {biggestGain && (() => {
          const d = biggestGain.score - biggestGain.previousScore;
          return (
            <Link href="/engagement" className="flex items-center gap-2 text-[15px] text-foreground/80 hover:text-foreground transition-colors group/link">
              <ArrowUp className="h-4 w-4 text-signal-green shrink-0" />
              <span>
                <span className="font-semibold group-hover/link:underline">{biggestGain.label}</span>
                {" "}<span className="text-signal-green font-medium">+{d}</span> to {biggestGain.score}
              </span>
            </Link>
          );
        })()}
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

export function GoalsWidget({ delay = 0 }: { delay?: number }) {
  const data = goalsData;
  const needsAttention = data.atRisk + data.offTrack + data.overdue;

  return (
    <WidgetCard delay={delay}>
      {/* Header */}
      <div className="flex items-baseline justify-between mb-6">
        <span className="text-sm font-medium text-muted-foreground/50 uppercase tracking-wide">
          Goals
        </span>
        <span className="text-sm text-muted-foreground/40">Past 7 days</span>
      </div>

      {/* Big number — overall progress */}
      <div className="flex items-baseline gap-2.5 mb-1">
        <span className={cn(
          "text-5xl font-bold tracking-tight tabular-nums leading-none",
          data.progressLast7Days > 0 ? "text-signal-green" : data.progressLast7Days < 0 ? "text-signal-coral" : "text-foreground"
        )}>
          {data.progressLast7Days > 0 ? "+" : ""}{data.progressLast7Days}%
        </span>
      </div>
      <p className="text-sm text-muted-foreground/40 mb-6">avg. progress across {data.totalGoals} goals</p>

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
      </div>
    </div>
  );
}
