"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  MessageCircle,
  AlarmClock,
  CheckCircle2,
  ArrowRight,
  Clock,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { motion } from "motion/react";
import { useCommandBar } from "@/components/command-bar-context";
import { useCardState } from "@/components/card-state-context";
import type { Signal } from "@/data/signals";
import { cn } from "@/lib/utils";

const staggerItem = {
  hidden: { opacity: 0, y: 6 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.07,
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1],
    },
  }),
};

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

  // Skip stagger animation on initial page load — only animate on user-triggered expand
  const isInitialMount = useRef(true);
  useEffect(() => {
    isInitialMount.current = false;
  }, []);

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

  const shouldAnimate = !isInitialMount.current;
  let staggerIndex = 0;

  return (
    <div className="space-y-6">
      {/* 1. Context — why this matters */}
      <motion.p
        variants={staggerItem}
        initial={shouldAnimate ? "hidden" : "visible"}
        animate="visible"
        custom={staggerIndex++}
        className="text-[17px] leading-[1.65] text-foreground/50"
      >
        {signal.whyItMatters}
      </motion.p>

      {/* 2. Supporting signals — collapsible drawer with title + chips */}
      {signal.details.length > 0 && (
        <motion.div
          variants={staggerItem}
          initial="hidden"
          animate="visible"
          custom={staggerIndex++}
          className={cn(
            "rounded-xl overflow-hidden"
          )}
        >
          <button
            onClick={() => setSignalsExpanded(!signalsExpanded)}
            className={cn(
              "flex w-full items-center gap-2.5 py-2.5 text-left cursor-pointer transition-opacity duration-150",
              signalsExpanded ? "opacity-100" : "opacity-[0.85] hover:opacity-100"
            )}
          >
            {signalsExpanded ? (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-foreground/25 transition-transform duration-200" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-foreground/25 transition-transform duration-200" />
            )}
            <span className="shrink-0 text-[13px] font-medium text-foreground/30 uppercase tracking-wide">
              Based on
            </span>
            <div className="flex flex-wrap gap-1.5 flex-1">
              {signal.signalTags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium",
                    isAct
                      ? "bg-signal-coral/8 text-signal-coral/50"
                      : "bg-foreground/[0.04] text-muted-foreground/45"
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
          </button>
          {signalsExpanded && (
            <div className="pb-3.5 pt-0.5 space-y-2.5">
              {signal.details.map((detail, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div
                    className={cn(
                      "mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full",
                      isAct ? "bg-signal-coral/40" : "bg-signal-amber/30"
                    )}
                  />
                  <p className="text-[15px] leading-[1.6] text-foreground/50">
                    {detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* 3. Recommendation + primary action */}
      {snoozed ? (
        <motion.div
          variants={staggerItem}
          initial="hidden"
          animate="visible"
          custom={staggerIndex++}
          className="rounded-xl border border-signal-amber/15 bg-signal-amber/5 px-4 py-3.5"
        >
          <div className="flex items-center gap-2.5">
            <AlarmClock className="h-4 w-4 text-signal-amber/50" />
            <p className="text-[15px] text-foreground/55">
              Snoozed — I&apos;ll remind you {snoozed}
            </p>
            <button
              onClick={() => { setSnoozed(null); setSnoozeOpen(false); }}
              className="ml-auto text-[13px] text-muted-foreground/50 hover:text-foreground/60 transition-colors cursor-pointer"
            >
              Undo
            </button>
          </div>
        </motion.div>
      ) : isDone ? (
        <motion.div
          variants={staggerItem}
          initial="hidden"
          animate="visible"
          custom={staggerIndex++}
          className="flex items-center gap-2.5 py-1"
        >
          <div className="flex items-center gap-2 flex-1 text-[15px] text-signal-green/70">
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span className="font-medium">
              {cardState === "done_by_ai" ? "Handled by AI" : "Dismissed"}
            </span>
          </div>
          <button
            onClick={handleUndone}
            className="rounded-lg border border-border px-3.5 py-2 text-[13px] text-muted-foreground/60 transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            Undo
          </button>
        </motion.div>
      ) : (
          <motion.div
            variants={staggerItem}
            initial="hidden"
            animate="visible"
            custom={staggerIndex++}
            className="space-y-0"
          >
            {/* Unified action block */}
            <div className="rounded-xl bg-foreground/[0.03] border border-foreground/[0.06] p-6 shadow-lg shadow-black/[0.08]">
              {signal.suggestedAction && (
                <div className="pb-3 mb-3 border-b border-foreground/[0.06]">
                  <p className="text-[13px] font-medium text-foreground/30 uppercase tracking-wide mb-1">Suggested action</p>
                  <p className="text-[17px] leading-[1.5] text-foreground/70 font-medium">
                    {signal.suggestedAction}
                  </p>
                </div>
              )}
              <div className="flex items-center gap-2">
              {signal.actionLabel && (
                <button
                  onClick={handleMarkDone}
                  className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[15px] font-semibold transition-all cursor-pointer bg-foreground text-background hover:bg-foreground/90"
                >
                  {signal.actionLabel}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              <button
                onClick={() => open(signal)}
                className="flex items-center gap-2 rounded-lg border border-foreground/[0.08] px-4 py-2.5 text-[15px] font-medium text-foreground/50 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/70 hover:border-foreground/[0.12] cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                Ask about this
              </button>

              <div className="relative">
                <button
                  onClick={() => setSnoozeOpen(!snoozeOpen)}
                  className="flex items-center gap-2 rounded-lg border border-foreground/[0.08] px-4 py-2.5 text-[15px] font-medium text-foreground/50 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/70 hover:border-foreground/[0.12] cursor-pointer"
                >
                  <AlarmClock className="h-4 w-4" />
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
                className="flex items-center gap-2 rounded-lg border border-foreground/[0.08] px-4 py-2.5 text-[15px] font-medium text-foreground/50 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/70 hover:border-foreground/[0.12] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Dismiss
              </button>
            </div>
            </div>
          </motion.div>
      )}
    </div>
  );
}
