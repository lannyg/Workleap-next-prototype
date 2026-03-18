"use client";

import { useState, useEffect, useCallback } from "react";
import {
  MessageCircle,
  AlarmClock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Clock,
  ChevronDown,
} from "lucide-react";
import { useCommandBar } from "@/components/command-bar-context";
import { useCardState } from "@/components/card-state-context";
import type { Signal } from "@/data/signals";
import { cn } from "@/lib/utils";

interface SignalDetailProps {
  signal: Signal;
  onClose: () => void;
}

export function SignalDetail({ signal, onClose }: SignalDetailProps) {
  const { open } = useCommandBar();
  const { getCardState, dismiss, undoDismiss } = useCardState();
  const cardState = getCardState(signal.id);
  const isDone = cardState === "dismissed" || cardState === "done_by_ai";
  const isAct = signal.severity === "act";

  const [snoozed, setSnoozed] = useState<string | null>(null);
  const [snoozeOpen, setSnoozeOpen] = useState(false);
  const [signalsExpanded, setSignalsExpanded] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleMarkDone = () => {
    dismiss(signal.id);
    onClose();
  };

  const handleUndone = () => {
    undoDismiss(signal.id);
  };

  return (
    <div className="space-y-5">
      {/* 1. Context — why this matters */}
      <p className="text-[15px] leading-[1.65] text-foreground/50">
        {signal.whyItMatters}
      </p>

      {/* 2. Supporting signals — collapsible drawer with chip trigger */}
      {signal.details.length > 0 && (
        <div className={cn(
          "rounded-xl border overflow-hidden transition-colors duration-150",
          signalsExpanded ? "border-foreground/[0.10]" : "border-foreground/[0.06] hover:border-foreground/[0.12]"
        )}>
          <button
            onClick={() => setSignalsExpanded(!signalsExpanded)}
            className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left cursor-pointer"
          >
            <div className="flex flex-1 flex-wrap gap-1.5">
              {signal.signalTags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                    isAct
                      ? "bg-signal-coral/8 text-signal-coral/50"
                      : "bg-foreground/[0.04] text-muted-foreground/45"
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 shrink-0 text-foreground/25 transition-transform duration-200",
                signalsExpanded && "rotate-180"
              )}
            />
          </button>
          {signalsExpanded && (
            <div className="px-3.5 pb-3.5 pt-0.5 space-y-2.5">
              {signal.details.map((detail, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div
                    className={cn(
                      "mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full",
                      isAct ? "bg-signal-coral/40" : "bg-signal-amber/30"
                    )}
                  />
                  <p className="text-[14px] leading-[1.6] text-foreground/50">
                    {detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Recommendation + primary action */}
      {snoozed ? (
        <div className="rounded-xl border border-signal-amber/15 bg-signal-amber/5 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <AlarmClock className="h-4 w-4 text-signal-amber/50" />
            <p className="text-[14px] text-foreground/55">
              Snoozed — I&apos;ll remind you {snoozed}
            </p>
            <button
              onClick={() => { setSnoozed(null); setSnoozeOpen(false); }}
              className="ml-auto text-[13px] text-muted-foreground/50 hover:text-foreground/60 transition-colors cursor-pointer"
            >
              Undo
            </button>
          </div>
        </div>
      ) : isDone ? (
        <div className="flex items-center gap-2.5 py-1">
          <div className="flex items-center gap-2 flex-1 text-[14px] text-signal-green/70">
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span className="font-medium">
              {cardState === "done_by_ai" ? "Handled by AI" : "Marked done"}
            </span>
          </div>
          <button
            onClick={handleUndone}
            className="rounded-lg border border-border px-3.5 py-2 text-[13px] text-muted-foreground/60 transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            Undo
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {signal.suggestedAction && (
            <div className="flex items-start gap-3">
              <Sparkles className="mt-[3px] h-4 w-4 shrink-0 text-signal-purple/45" />
              <p className="flex-1 text-[15px] leading-[1.55] text-foreground/65">
                {signal.suggestedAction}
              </p>
            </div>
          )}

          {signal.actionLabel && (
            <button
              onClick={handleMarkDone}
              className="flex w-full items-center justify-between rounded-xl px-5 py-3.5 text-[15px] font-semibold transition-all cursor-pointer bg-signal-blue text-white hover:bg-signal-blue/90 shadow-sm shadow-signal-blue/20"
            >
              {signal.actionLabel}
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          )}

          {/* 4. Secondary actions — compact row */}
          <div className="flex items-center gap-0.5 -ml-2.5 pt-1">
            <button
              onClick={() => open(signal)}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] text-foreground/35 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/55 cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Ask
            </button>

            <div className="relative">
              <button
                onClick={() => setSnoozeOpen(!snoozeOpen)}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] text-foreground/35 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/55 cursor-pointer"
              >
                <AlarmClock className="h-3.5 w-3.5" />
                Snooze
              </button>
              {snoozeOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setSnoozeOpen(false)} />
                  <div className="absolute left-0 bottom-full mb-1 z-20 w-52 rounded-xl border border-border bg-card p-1.5 shadow-lg">
                    {[
                      { label: "Tomorrow morning", value: "tomorrow" },
                      { label: "Next week", value: "next week" },
                      { label: "In 30 days", value: "in 30 days" },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => { setSnoozed(option.value); setSnoozeOpen(false); }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-[13px] text-foreground/50 transition-colors hover:bg-signal-amber/5 hover:text-foreground/65 cursor-pointer"
                      >
                        <Clock className="h-3.5 w-3.5 text-signal-amber/40" />
                        {option.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={handleMarkDone}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] text-foreground/35 transition-colors hover:bg-signal-green/5 hover:text-signal-green/60 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
