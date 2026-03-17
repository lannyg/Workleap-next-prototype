"use client";

import Image from "next/image";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  Calendar,
  ChevronRight,
  MessageSquare,
  FileText,
  Target,
  ArrowUpRight,
  CheckCircle2,
  FileEdit,
  Circle,
} from "lucide-react";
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
        "animate-entrance rounded-2xl border border-border/60 bg-card px-6 py-6 flex flex-col",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function WidgetLabel({
  title,
  icon: Icon,
  meta,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  meta?: string;
}) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-muted-foreground/60" />
        <span className="text-[13px] font-medium text-muted-foreground/70">
          {title}
        </span>
      </div>
      {meta && (
        <span className="text-[12px] text-muted-foreground/50">{meta}</span>
      )}
    </div>
  );
}

function MemberAvatar({
  src,
  name,
  size = "sm",
}: {
  src: string;
  name: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims = { sm: "h-7 w-7", md: "h-10 w-10", lg: "h-12 w-12" };
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full",
        dims[size]
      )}
    >
      <Image
        src={src}
        alt={name}
        fill
        className="object-cover"
        unoptimized
      />
    </div>
  );
}

function WidgetLink({ label }: { label: string }) {
  return (
    <div className="mt-auto pt-5">
      <div className="border-t border-border/30 pt-4">
        <button className="flex items-center gap-1.5 text-[13px] font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer">
          {label}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── Team Engagement ─────────────────────────────────────────────────────────

function DeltaBar({ score, previousScore }: { score: number; previousScore: number }) {
  const diff = score - previousScore;
  if (diff === 0) {
    return (
      <div className="h-1.5 rounded-full bg-foreground/[0.05] overflow-hidden">
        <div className="h-full rounded-full bg-primary/50" style={{ width: `${score}%` }} />
      </div>
    );
  }
  if (diff > 0) {
    return (
      <div className="h-1.5 rounded-full bg-foreground/[0.05] overflow-hidden flex">
        <div className="h-full bg-primary/50 shrink-0" style={{ width: `${previousScore}%` }} />
        <div className="h-full bg-signal-green/70 shrink-0 rounded-r-full" style={{ width: `${diff}%` }} />
      </div>
    );
  }
  return (
    <div className="h-1.5 rounded-full bg-foreground/[0.05] overflow-hidden flex">
      <div className="h-full bg-primary/50 shrink-0" style={{ width: `${score}%` }} />
      <div className="h-full bg-signal-coral/60 shrink-0 rounded-r-full" style={{ width: `${Math.abs(diff)}%` }} />
    </div>
  );
}

export function EngagementWidget({ delay = 0 }: { delay?: number }) {
  const data = engagementData;
  const diff = data.overallScore - data.previousScore;
  const TrendIcon = data.trend === "up" ? TrendingUp : data.trend === "down" ? TrendingDown : Minus;
  const trendColor = data.trend === "up" ? "text-signal-green" : data.trend === "down" ? "text-signal-coral" : "text-muted-foreground";

  return (
    <WidgetCard delay={delay}>
      <WidgetLabel title="Team Engagement" icon={MessageSquare} meta="Past 30 days" />

      {/* Hero score */}
      <div className="flex items-end gap-3 mb-8">
        <span className="text-5xl font-bold tracking-tight text-foreground tabular-nums leading-none">
          {data.overallScore}
        </span>
        <span className="text-lg text-muted-foreground/45 mb-0.5">/100</span>
        <div className={cn("flex items-center gap-1 mb-1 text-[13px] font-medium ml-1", trendColor)}>
          <TrendIcon className="h-3.5 w-3.5" />
          <span>{diff > 0 ? "+" : ""}{diff}</span>
        </div>
      </div>

      {/* Category delta bars — top 4 biggest movers, each row clickable */}
      <div className="space-y-3">
        {[...data.highlights]
          .sort((a, b) => Math.abs(b.score - b.previousScore) - Math.abs(a.score - a.previousScore))
          .slice(0, 4)
          .map((h) => {
            const catDiff = h.score - h.previousScore;
            return (
              <button
                key={h.label}
                className="w-full text-left rounded-lg px-3 py-2.5 -mx-3 hover:bg-foreground/[0.03] transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[13px] text-foreground/70 group-hover:text-foreground/90 transition-colors">{h.label}</span>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-[12px] tabular-nums font-medium",
                      catDiff > 0 ? "text-signal-green/70" : catDiff < 0 ? "text-signal-coral/70" : "text-muted-foreground/40"
                    )}>
                      {h.score} <span className="font-normal">({catDiff > 0 ? "+" : ""}{catDiff})</span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors" />
                  </div>
                </div>
                <DeltaBar score={h.score} previousScore={h.previousScore} />
              </button>
            );
          })}
      </div>

      <WidgetLink label="View full report" />
    </WidgetCard>
  );
}

// ─── Team Performance ────────────────────────────────────────────────────────

export function PerformanceWidget({ delay = 0 }: { delay?: number }) {
  const review = performanceReview;

  const statusConfig: Record<string, { label: string; style: string; icon: React.ComponentType<{ className?: string }> }> = {
    ready_for_manager: { label: "Write review", style: "text-primary", icon: FileEdit },
    complete: { label: "Complete", style: "text-signal-green/70", icon: CheckCircle2 },
    in_progress: { label: "In progress", style: "text-muted-foreground/55", icon: Circle },
    not_started: { label: "Not started", style: "text-muted-foreground/40", icon: Circle },
  };

  return (
    <WidgetCard delay={delay}>
      <WidgetLabel title="Performance Reviews" icon={FileText} meta={review.cycleName} />

      {/* Hero: reviews ready for you */}
      <div className="flex items-end gap-2 mb-2">
        <span className="text-5xl font-bold tracking-tight text-foreground tabular-nums leading-none">
          {review.managerReviewsToWrite}
        </span>
        <span className="text-[14px] text-muted-foreground/55 mb-0.5 ml-1">
          ready to review
        </span>
      </div>

      {/* Deadline */}
      <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground/60 mb-8">
        <Clock className="h-3.5 w-3.5" />
        <span>Due {review.deadline}</span>
      </div>

      {/* Per-member status — interactive rows */}
      <div className="space-y-1">
        {review.members.map((m) => {
          const config = statusConfig[m.status];
          const StatusIcon = config.icon;
          const isActionable = m.status === "ready_for_manager";

          return (
            <button
              key={m.memberId}
              className={cn(
                "w-full flex items-center gap-3 rounded-lg px-3 py-2.5 -mx-3 transition-colors cursor-pointer group",
                isActionable ? "hover:bg-primary/[0.04]" : "hover:bg-foreground/[0.03]"
              )}
            >
              <StatusIcon className={cn("h-4 w-4 shrink-0", config.style)} />
              <span className="flex-1 text-[14px] text-foreground/70 text-left group-hover:text-foreground/90 transition-colors">
                {m.name}
              </span>
              <span className={cn("text-[12px]", config.style)}>{config.label}</span>
              {isActionable && (
                <ChevronRight className="h-3.5 w-3.5 text-primary/50 group-hover:text-primary/80 transition-colors" />
              )}
            </button>
          );
        })}
      </div>

      <WidgetLink label="View all reviews" />
    </WidgetCard>
  );
}

// ─── Your Team ───────────────────────────────────────────────────────────────

export function TeamWidget({ delay = 0 }: { delay?: number }) {
  const { activeUser } = useUser();
  const members = activeUser.team;

  return (
    <div
      className="animate-entrance"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-2 mb-5 px-1">
        <span className="text-[13px] font-medium text-muted-foreground/70">Your team</span>
      </div>

      <div className="flex flex-wrap gap-3">
        {members.map((member) => (
          <button
            key={member.id}
            className="flex flex-col items-center gap-2 px-3 py-3 rounded-2xl hover:bg-foreground/[0.03] transition-colors cursor-pointer group"
          >
            <MemberAvatar src={member.avatarUrl} name={member.name} size="lg" />
            <span className="text-[13px] text-foreground/60 group-hover:text-foreground/80 transition-colors">
              {member.name.split(" ")[0]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Goals ───────────────────────────────────────────────────────────────────

export function GoalsWidget({ delay = 0 }: { delay?: number }) {
  const data = goalsData;

  // Include members without goals
  const allMembers = [
    ...data.members,
    ...data.membersWithoutGoals.map((name) => ({
      memberId: name.toLowerCase().replace(/\s/g, "-"),
      name,
      avatarUrl: "",
      goalCount: 0,
      onTrack: 0,
      atRisk: 0,
      offTrack: 0,
      overdue: 0,
      progressDelta: 0,
    })),
  ];

  return (
    <WidgetCard delay={delay}>
      <WidgetLabel title="Goals" icon={Target} meta="Past 7 days" />

      {/* Hero */}
      <div className="flex items-end gap-2 mb-2">
        <span className="text-5xl font-bold tracking-tight text-foreground tabular-nums leading-none">
          {data.onTrack}
        </span>
        <span className="text-lg text-muted-foreground/45 mb-0.5">/{data.totalGoals}</span>
        <span className="text-[14px] text-muted-foreground/55 mb-0.5 ml-1">on track</span>
      </div>

      {/* Progress delta */}
      <div className={cn(
        "flex items-center gap-1.5 text-[13px] mb-8",
        data.progressLast7Days > 0 ? "text-signal-green/70" : data.progressLast7Days < 0 ? "text-signal-coral/70" : "text-muted-foreground/45"
      )}>
        {data.progressLast7Days > 0 ? <TrendingUp className="h-3.5 w-3.5" /> : data.progressLast7Days < 0 ? <TrendingDown className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
        <span>{data.progressLast7Days > 0 ? "+" : ""}{data.progressLast7Days}% progress this week</span>
      </div>

      {/* Per-member goal dots — clickable rows */}
      <div className="space-y-1">
        {allMembers.map((m) => {
          const dots: { color: string }[] = [];
          for (let i = 0; i < m.onTrack; i++) dots.push({ color: "bg-signal-green/70" });
          for (let i = 0; i < m.atRisk; i++) dots.push({ color: "bg-signal-amber/70" });
          for (let i = 0; i < m.offTrack; i++) dots.push({ color: "bg-signal-coral/70" });
          for (let i = 0; i < m.overdue; i++) dots.push({ color: "bg-signal-coral" });

          return (
            <button
              key={m.memberId}
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 -mx-3 hover:bg-foreground/[0.03] transition-colors cursor-pointer group"
            >
              <span className="text-[13px] text-foreground/70 w-20 shrink-0 truncate text-left group-hover:text-foreground/90 transition-colors">
                {m.name.split(" ")[0]}
              </span>
              <div className="flex-1 flex items-center gap-1.5">
                {dots.length > 0 ? (
                  dots.map((d, i) => (
                    <span key={i} className={cn("inline-block h-2.5 w-2.5 rounded-full", d.color)} />
                  ))
                ) : (
                  <span className="text-[12px] text-muted-foreground/40">No goals</span>
                )}
              </div>
              <span className="text-[12px] text-primary/60 opacity-0 group-hover:opacity-100 transition-opacity">
                View goals
              </span>
            </button>
          );
        })}
      </div>

      <WidgetLink label="View all goals" />
    </WidgetCard>
  );
}

// ─── One-on-Ones ─────────────────────────────────────────────────────────────

export function OneOnOnesWidget({ delay = 0 }: { delay?: number }) {
  const data = oneOnOnes;
  const thisWeek = data.filter((d) => d.nextDate);
  const hasAnyScheduled = thisWeek.length > 0;

  return (
    <WidgetCard delay={delay}>
      <WidgetLabel title="One-on-Ones" icon={Calendar} meta="This week" />

      {hasAnyScheduled ? (
        <>
          {/* Hero: count this week */}
          <div className="flex items-end gap-2 mb-8">
            <span className="text-5xl font-bold tracking-tight text-foreground tabular-nums leading-none">
              {thisWeek.length}
            </span>
            <span className="text-[14px] text-muted-foreground/55 mb-0.5 ml-1">
              scheduled this week
            </span>
          </div>

          {/* Upcoming meetings — interactive rows with agenda status */}
          <div className="space-y-1">
            {thisWeek.map((item) => {
              const hasAgenda = item.agendaItems > 0;
              return (
                <button
                  key={item.memberId}
                  className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 -mx-3 hover:bg-foreground/[0.03] transition-colors cursor-pointer group"
                >
                  <span className="flex-1 text-[14px] text-foreground/70 text-left group-hover:text-foreground/90 transition-colors">
                    {item.memberName}
                  </span>
                  <span className="text-[12px] text-muted-foreground/50">{item.nextDate}</span>
                  {hasAgenda ? (
                    <span className="text-[12px] text-primary/60 group-hover:text-primary transition-colors flex items-center gap-1">
                      View agenda
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  ) : (
                    <span className="text-[12px] text-signal-amber/60 group-hover:text-signal-amber transition-colors flex items-center gap-1">
                      Add agenda
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="mb-4">
          <p className="text-[15px] text-foreground/60">No one-on-ones scheduled</p>
          <p className="text-[13px] text-muted-foreground/50 mt-1">
            Schedule meetings with your team to stay connected.
          </p>
        </div>
      )}

      <WidgetLink label="Manage one-on-ones" />
    </WidgetCard>
  );
}

// ─── Combined Layout ─────────────────────────────────────────────────────────

export function DashboardWidgets() {
  const baseDelay = 400;
  return (
    <div className="mt-16 space-y-10">
      {/* Team avatars — full width, not in a card */}
      <TeamWidget delay={baseDelay} />

      {/* Widget grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <EngagementWidget delay={baseDelay + 80} />
        <PerformanceWidget delay={baseDelay + 160} />
        <GoalsWidget delay={baseDelay + 240} />
        <OneOnOnesWidget delay={baseDelay + 320} />
      </div>
    </div>
  );
}
