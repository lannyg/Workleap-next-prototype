"use client";

import {
  CheckCircle2,
  X,
} from "lucide-react";
import type { Signal } from "@/data/signals";
import { cn } from "@/lib/utils";

interface InsightRowProps {
  signal: Signal;
  isSelected?: boolean;
  onSelect?: () => void;
  onClose?: () => void;
  subtle?: boolean;
  cardState: string;
}

/**
 * InsightRow — a row within a group.
 * Clicking toggles the inline detail drawer below it.
 */
export function InsightRow({ signal, isSelected, onSelect, onClose, subtle, cardState }: InsightRowProps) {
  const isDismissed = cardState === "dismissed";

  // Shared row for both "act" and "watch" signals
  return (
    <button
      onClick={isSelected ? undefined : onSelect}
      className={cn(
        "w-full flex items-start gap-3 rounded-lg transition-all duration-300 text-left group relative",
        isSelected ? "px-3 pt-7 pb-2" : "px-3 py-3.5 cursor-pointer",
        !isSelected && "hover:bg-foreground/[0.02]"
      )}
    >
      {isSelected && onClose && (
        <div
          role="button"
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          className="absolute top-6 right-1 p-2 rounded-xl text-foreground/30 hover:text-foreground/60 hover:bg-foreground/[0.06] transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "leading-snug transition-all duration-300",
            isSelected
              ? "text-[22px] font-semibold leading-[1.3]"
              : "text-[17px] font-medium",
            isDismissed
              ? "text-foreground/30"
              : "text-foreground",
          )}
        >
          {signal.summary}
        </p>
        {!isSelected && !subtle && signal.whyItMatters && (
          <p className={cn(
            "mt-1 text-[15px] leading-snug line-clamp-1",
            isDismissed ? "text-foreground/20" : "text-foreground/40"
          )}>
            {signal.whyItMatters}
          </p>
        )}
      </div>

      {!isSelected && isDismissed && (
        <span className="shrink-0 flex items-center gap-1.5 text-[12px] text-muted-foreground/35">
          <CheckCircle2 className="h-3 w-3" />
          Marked done
        </span>
      )}
    </button>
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
