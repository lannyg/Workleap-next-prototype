"use client";

import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkprintNote } from "@/components/workprint-note";
import type { TeamMember } from "@/data/team";
import type { Signal } from "@/data/signals";
import { cn } from "@/lib/utils";

const baselineLabels: Record<string, string> = {
  meetingHours: "Meeting hours",
  slackActivity: "Slack activity",
  collaboration: "Collaboration",
  goalStatus: "Goal status",
  oneOnOneAttendance: "1:1 attendance",
};

interface PersonRowProps {
  member: TeamMember;
  signals: Signal[];
  isExpanded: boolean;
  onToggle: () => void;
  isLast: boolean;
}

export function PersonRow({
  member,
  signals,
  isExpanded,
  onToggle,
  isLast,
}: PersonRowProps) {
  const isAlert = member.currentStatus === "alert";
  const isQuiet = member.currentStatus === "quiet";

  return (
    <div
      className={cn(
        !isLast && "border-b border-border",
        isAlert && "border-l-2 border-l-signal-coral bg-signal-coral/[0.03]",
        !isAlert && "border-l-2 border-l-transparent"
      )}
    >
      {/* Collapsed row */}
      <button
        onClick={onToggle}
        className={cn(
          "flex w-full items-center gap-4 px-5 py-4 text-left transition-colors",
          isAlert
            ? "hover:bg-signal-coral/[0.06]"
            : "hover:bg-secondary/40"
        )}
      >
        {/* Avatar */}
        <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full">
          <Image
            src={member.avatarUrl}
            alt={member.name}
            fill
            className="object-cover"
            unoptimized
          />
        </div>

        {/* Name + summary */}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-foreground truncate">
              {member.name}
            </span>
            <span className="text-xs text-muted-foreground truncate hidden sm:inline">
              {member.role} &middot; {member.tenure}
            </span>
          </div>
          <p
            className={cn(
              "mt-0.5 text-[13px] leading-snug",
              isQuiet ? "text-muted-foreground" : "text-foreground/70"
            )}
          >
            {member.statusSummary}
          </p>
          {member.signalTags && member.signalTags.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {member.signalTags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
                    isAlert
                      ? "bg-signal-coral/10 text-signal-coral"
                      : isQuiet
                        ? "bg-signal-green/10 text-signal-green"
                        : "bg-signal-amber/10 text-signal-amber"
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Chevron */}
        <ChevronRight
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
            isExpanded && "rotate-90"
          )}
        />
      </button>

      {/* Expanded content */}
      <div
        className="grid transition-[grid-template-rows] duration-200 ease-out"
        style={{ gridTemplateRows: isExpanded ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5 pt-1 pl-[4.25rem]">
            {signals.length > 0 ? (
              <div className="space-y-5">
                {signals.map((signal) => (
                  <SignalDetail key={signal.id} signal={signal} />
                ))}

                {/* Baseline */}
                <BaselineSection baseline={member.baseline} />
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[13px] text-muted-foreground">
                  All signals are within normal range.
                </p>
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Context
                  </h4>
                  <p className="text-[12px] leading-relaxed text-muted-foreground">
                    {member.notes}
                  </p>
                </div>
                <BaselineSection baseline={member.baseline} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function BaselineSection({
  baseline,
}: {
  baseline: TeamMember["baseline"];
}) {
  if (Object.keys(baseline).length === 0) return null;
  return (
    <div>
      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        Workprint baseline
      </h4>
      <div className="space-y-1">
        {Object.entries(baseline).map(([key, value]) => (
          <div key={key} className="flex items-start gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-signal-purple/50" />
            <span className="text-[12px] text-muted-foreground">
              <span className="text-foreground/50">
                {baselineLabels[key] ?? key}:
              </span>{" "}
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SignalDetail({ signal }: { signal: Signal }) {
  return (
    <div className="space-y-3">
      <p className="text-[13px] leading-relaxed text-foreground/70">
        {signal.summary}
      </p>

      <ul className="space-y-1.5">
        {signal.details.map((detail, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-[12px] leading-relaxed text-muted-foreground"
          >
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-foreground/20" />
            {detail}
          </li>
        ))}
      </ul>

      <WorkprintNote note={signal.workprintNote} />

      <div className="flex items-center justify-between gap-3 rounded-lg bg-secondary/50 px-3.5 py-2.5">
        <p className="text-[12px] text-foreground/70">
          {signal.suggestedAction}
        </p>
        {signal.actionLabel && (
          <Button
            size="sm"
            className={cn(
              "shrink-0 text-xs text-white",
              signal.severity === "act"
                ? "bg-signal-coral hover:bg-signal-coral/90"
                : "bg-signal-amber/80 hover:bg-signal-amber/70 text-background"
            )}
          >
            {signal.actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
