"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Cake,
  Award,
  Users,
  FileEdit,
  MessageSquare,
  Send,
  Presentation,
  Clock,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  timelineEvents,
  weekDays,
  currentDayIndex,
  type TimelineEvent,
} from "@/data/timeline-events";

// ─── Helpers ────────────────────────────────────────────────────────────────

function eventIcon(type: TimelineEvent["type"]) {
  switch (type) {
    case "birthday":
      return <Cake className="h-3.5 w-3.5" />;
    case "anniversary":
      return <Award className="h-3.5 w-3.5" />;
    case "one-on-one":
      return <Users className="h-3.5 w-3.5" />;
    case "review-deadline":
      return <Clock className="h-3.5 w-3.5" />;
    case "presentation":
      return <Presentation className="h-3.5 w-3.5" />;
    case "milestone":
      return <Sparkles className="h-3.5 w-3.5" />;
  }
}

function actionIcon(kind: TimelineEvent["action"]["kind"]) {
  switch (kind) {
    case "slack-message":
      return <Send className="h-3 w-3" />;
    case "prepare-agenda":
      return <FileEdit className="h-3 w-3" />;
    case "write-review":
      return <FileEdit className="h-3 w-3" />;
    case "send-kudos":
      return <MessageSquare className="h-3 w-3" />;
    case "prep-feedback":
      return <FileEdit className="h-3 w-3" />;
  }
}

function typeColor(type: TimelineEvent["type"]) {
  switch (type) {
    case "birthday":
      return "text-pink-500 bg-pink-500/10";
    case "anniversary":
      return "text-signal-purple bg-signal-purple/10";
    case "one-on-one":
      return "text-signal-green bg-signal-green/10";
    case "review-deadline":
      return "text-signal-coral bg-signal-coral/10";
    case "presentation":
      return "text-signal-amber bg-signal-amber/10";
    case "milestone":
      return "text-signal-purple bg-signal-purple/10";
  }
}

// ─── Expanded Event Detail ──────────────────────────────────────────────────

function EventDetail({
  event,
  onDone,
}: {
  event: TimelineEvent;
  onDone: () => void;
}) {
  const [sent, setSent] = useState(false);

  return (
    <div className="flex items-start gap-4 animate-entrance mt-2">
      {event.action.draft && (
        <div className="flex-1 rounded-lg bg-muted/40 border border-border/30 px-4 py-3">
          <p className="text-[13px] leading-relaxed text-foreground/70 italic">
            &ldquo;{event.action.draft}&rdquo;
          </p>
        </div>
      )}

      {!event.action.draft && (
        <p className="flex-1 text-[13px] text-muted-foreground/60 py-1">
          {event.action.description}
        </p>
      )}

      <button
        onClick={() => {
          setSent(true);
          setTimeout(onDone, 1200);
        }}
        disabled={sent}
        className={cn(
          "shrink-0 flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all",
          sent
            ? "bg-signal-green/10 text-signal-green cursor-default"
            : "bg-primary text-primary-foreground hover:bg-primary/90"
        )}
      >
        {sent ? (
          <>
            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
              <path d="M3 8.5l3.5 3.5 6.5-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Sent
          </>
        ) : (
          <>
            {actionIcon(event.action.kind)}
            {event.action.label}
          </>
        )}
      </button>
    </div>
  );
}

// ─── Event Chip ─────────────────────────────────────────────────────────────

function EventChip({
  event,
  isExpanded,
  onToggle,
}: {
  event: TimelineEvent;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <button
        onClick={onToggle}
        className={cn(
          "flex items-center gap-2.5 rounded-lg py-2 px-3 text-left transition-all group w-full",
          isExpanded
            ? "bg-muted/50"
            : "hover:bg-muted/30"
        )}
      >
        <span className={cn(
          "flex items-center justify-center h-7 w-7 rounded-md shrink-0",
          typeColor(event.type)
        )}>
          {eventIcon(event.type)}
        </span>

        <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full">
          <Image
            src={event.memberAvatarUrl}
            alt={event.memberName}
            fill
            className="object-cover"
            unoptimized
          />
        </div>

        <div className="flex-1 min-w-0">
          <span className="text-[14px] font-medium text-foreground leading-tight">
            {event.title}
          </span>
          <span className="text-[13px] text-muted-foreground/40 ml-2">
            {event.time || event.subtitle}
          </span>
        </div>

        <span className={cn(
          "shrink-0 flex items-center gap-1.5 text-[13px] font-medium transition-colors",
          isExpanded ? "text-primary" : "text-primary/60 group-hover:text-primary"
        )}>
          {actionIcon(event.action.kind)}
          {event.action.label}
        </span>
      </button>

      {isExpanded && (
        <div className="px-3 pb-2">
          <EventDetail event={event} onDone={onToggle} />
        </div>
      )}
    </div>
  );
}

// ─── Day Row ────────────────────────────────────────────────────────────────

function DayRow({
  dayIndex,
  events,
  expandedEventId,
  onToggleEvent,
}: {
  dayIndex: number;
  events: TimelineEvent[];
  expandedEventId: string | null;
  onToggleEvent: (id: string) => void;
}) {
  const day = weekDays[dayIndex];
  const isToday = dayIndex === currentDayIndex;
  const isPast = dayIndex < currentDayIndex;
  const isEmpty = events.length === 0;

  return (
    <div className={cn(
      "flex gap-0 border-b border-border/20 last:border-b-0 transition-opacity",
      isPast && "opacity-40",
    )}>
      {/* Day label — fixed left column */}
      <div className={cn(
        "w-[110px] shrink-0 py-4 flex flex-col items-center justify-start border-r border-border/20",
        isToday && "bg-primary/[0.04]"
      )}>
        <span className={cn(
          "text-[11px] font-medium uppercase tracking-wider",
          isToday ? "text-primary" : "text-muted-foreground/40"
        )}>
          {day.label}
        </span>
        <span className={cn(
          "text-[22px] font-semibold tabular-nums leading-tight mt-0.5",
          isToday ? "text-primary" : "text-foreground/70"
        )}>
          {day.date.split(" ")[1]}
        </span>
        {isToday && (
          <span className="mt-1.5 text-[10px] font-medium text-primary bg-primary/10 rounded-full px-2 py-0.5">
            Today
          </span>
        )}
      </div>

      {/* Events — fill remaining width */}
      <div className={cn(
        "flex-1 min-w-0 py-2",
        isToday && "bg-primary/[0.02]"
      )}>
        {isEmpty ? (
          <div className="flex items-center h-full px-5">
            <span className="text-[13px] text-muted-foreground/25 italic">
              Nothing scheduled
            </span>
          </div>
        ) : (
          <div className="flex flex-col">
            {events.map((evt) => (
              <EventChip
                key={evt.id}
                event={evt}
                isExpanded={expandedEventId === evt.id}
                onToggle={() => onToggleEvent(evt.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Timeline ──────────────────────────────────────────────────────────

export function WeekTimeline() {
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);

  const eventsByDay = weekDays.map((_, i) =>
    timelineEvents.filter((e) => e.dayIndex === i)
  );

  const handleToggle = (id: string) => {
    setExpandedEventId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="animate-entrance" style={{ animationDelay: "300ms" }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-muted-foreground/50 uppercase tracking-wide">
          This week
        </h2>
        <span className="text-[13px] text-muted-foreground/40">
          Mar 17 – 21
        </span>
      </div>

      <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
        {weekDays.map((_, i) => (
          <DayRow
            key={i}
            dayIndex={i}
            events={eventsByDay[i]}
            expandedEventId={expandedEventId}
            onToggleEvent={handleToggle}
          />
        ))}
      </div>
    </div>
  );
}
