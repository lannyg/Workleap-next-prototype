"use client";

import Image from "next/image";
import { motion } from "motion/react";
import {
  Users,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import type { Signal } from "@/data/signals";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";

interface InsightRowProps {
  signal: Signal;
  isSelected?: boolean;
  onSelect?: () => void;
  subtle?: boolean;
  cardState: string;
}

const sharedTransition = { type: "spring" as const, stiffness: 500, damping: 35, mass: 0.5 };

function Avatar({ signal, size = "md" }: { signal: Signal; size?: "sm" | "md" }) {
  const { activeUser } = useUser();
  const dim = size === "sm" ? "h-7 w-7" : "h-7 w-7";
  const iconDim = size === "sm" ? "h-3.5 w-3.5" : "h-3.5 w-3.5";

  const primaryMember =
    signal.scope === "individual" && signal.relatedMembers.length > 0
      ? (() => {
          const member = activeUser.team.find((m) => m.id === signal.relatedMembers[0]);
          return member ? { name: member.name, avatarUrl: member.avatarUrl } : null;
        })()
      : null;

  if (primaryMember) {
    return (
      <motion.div layoutId={`avatar-${signal.id}`} transition={sharedTransition} className={cn("relative shrink-0 overflow-hidden rounded-full", dim)}>
        <Image
          src={primaryMember.avatarUrl}
          alt={primaryMember.name}
          fill
          className="object-cover"
          unoptimized
        />
      </motion.div>
    );
  }

  return (
    <motion.div layoutId={`avatar-${signal.id}`} transition={sharedTransition} className={cn("flex shrink-0 items-center justify-center rounded-full bg-secondary", dim)}>
      <Users className={cn(iconDim, "text-muted-foreground")} />
    </motion.div>
  );
}

/**
 * InsightRow — a row within a group.
 * For "todo" group: shows the insight summary with the action label as inline text hint.
 * For "radar" group (subtle=true): lighter, just a hoverable row.
 * Entire row is one click target → opens modal.
 */
export function InsightRow({ signal, isSelected, onSelect, subtle, cardState }: InsightRowProps) {
  const isDismissed = cardState === "dismissed";
  const isAct = signal.severity === "act";

  if (subtle) {
    return (
      <motion.button
        layoutId={`card-${signal.id}`}
        transition={sharedTransition}
        onClick={onSelect}
        style={{ borderRadius: 8 }}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-3 transition-all cursor-pointer text-left group",
          isSelected
            ? "bg-foreground/[0.04]"
            : "hover:bg-foreground/[0.02]"
        )}
      >
        <Avatar signal={signal} size="sm" />
        <motion.p layoutId={`summary-${signal.id}`} transition={sharedTransition} className={cn(
          "flex-1 min-w-0 text-[15px] leading-snug",
          isDismissed ? "text-foreground/30" : "text-foreground/55"
        )}>
          {signal.summary}
        </motion.p>
        {isDismissed ? (
          <span className="shrink-0 flex items-center gap-1.5 text-[12px] text-muted-foreground/35">
            <CheckCircle2 className="h-3 w-3" />
            Marked done
          </span>
        ) : (
          <ChevronRight
            className={cn(
              "h-3.5 w-3.5 shrink-0 text-foreground/15 transition-all duration-200 opacity-0 group-hover:opacity-100",
              isSelected && "opacity-100 rotate-90"
            )}
          />
        )}
      </motion.button>
    );
  }

  // "Things to do" — whole row is one click target
  return (
    <motion.button
      layoutId={`card-${signal.id}`}
      transition={sharedTransition}
      onClick={onSelect}
      style={{ borderRadius: 8 }}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-3.5 transition-colors cursor-pointer text-left group",
        isSelected && "bg-foreground/[0.04]",
        !isSelected && "hover:bg-foreground/[0.02]"
      )}
    >
      <Avatar signal={signal} />
      <div className="flex-1 min-w-0">
        <motion.p layoutId={`summary-${signal.id}`} transition={sharedTransition} className={cn(
          "text-[17px] font-medium leading-snug",
          isDismissed
            ? "text-foreground/30"
            : "text-foreground"
        )}>
          {signal.summary}
        </motion.p>
      </div>

      {isDismissed ? (
        <span className="shrink-0 flex items-center gap-1.5 text-[12px] text-muted-foreground/35">
          <CheckCircle2 className="h-3 w-3" />
          Marked done
        </span>
      ) : (
        <>
          {/* Contextual label */}
          {signal.todoLabel && (
            <span className="shrink-0 text-[14px] text-muted-foreground/40">
              {signal.todoLabel}
            </span>
          )}
          <ChevronRight
            className={cn(
              "h-3.5 w-3.5 shrink-0 text-foreground/15 transition-all duration-200",
              isSelected && "rotate-90"
            )}
          />
        </>
      )}
    </motion.button>
  );
}

/**
 * ActivityRow — ultra-compact row for the collapsed activity log.
 */
export function ActivityRow({
  signal,
  isSelected,
  onSelect,
}: {
  signal: Signal;
  isSelected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all cursor-pointer text-left",
        isSelected
          ? "bg-foreground/[0.03]"
          : "hover:bg-foreground/[0.015]"
      )}
    >
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-signal-green/30" />
      <p className="flex-1 min-w-0 text-[15px] text-muted-foreground/40 leading-snug truncate">
        <span className="text-muted-foreground/50">{signal.title}</span>
        {" — "}
        {signal.summary}
      </p>
      <span className="shrink-0 text-[10px] text-muted-foreground/25">
        {signal.generatedAt}
      </span>
    </button>
  );
}

