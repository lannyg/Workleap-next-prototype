"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import {
  X,
  Users,
  MessageCircle,
  AlarmClock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Clock,
  ChevronRight,
} from "lucide-react";
import { useCommandBar } from "@/components/command-bar-context";
import { useCardState } from "@/components/card-state-context";
import type { Signal } from "@/data/signals";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";

const sharedTransition = { type: "spring" as const, stiffness: 500, damping: 35, mass: 0.5 };

interface SignalDetailProps {
  signal: Signal;
  onClose: () => void;
}

export function SignalDetail({ signal, onClose }: SignalDetailProps) {
  const { open } = useCommandBar();
  const { getCardState, dismiss, undoDismiss } = useCardState();
  const { activeUser } = useUser();
  const cardState = getCardState(signal.id);
  const isDone = cardState === "dismissed" || cardState === "done_by_ai";
  const isAct = signal.severity === "act";

  const [snoozed, setSnoozed] = useState<string | null>(null);
  const [snoozeOpen, setSnoozeOpen] = useState(false);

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

  const primaryMember =
    signal.scope === "individual" && signal.relatedMembers.length > 0
      ? (() => {
          const member = activeUser.team.find((m) => m.id === signal.relatedMembers[0]);
          return member ? { name: member.name, avatarUrl: member.avatarUrl } : null;
        })()
      : null;

  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden bg-card">
      {/* ── Header ── compact: badge + avatar/name + close */}
      <div className="relative shrink-0">
        {/* Accent gradient background */}
        <div
          className={cn(
            "absolute inset-0",
            isAct
              ? "bg-gradient-to-b from-signal-coral/10 via-signal-coral/5 to-transparent"
              : "bg-gradient-to-b from-signal-amber/8 via-signal-amber/4 to-transparent"
          )}
        />

        <div className="relative px-7 pt-5 pb-6">
          {/* Top row: avatar/name ... close button */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              {isDone && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-signal-green/10 px-2.5 py-0.5 text-[11px] font-medium text-signal-green">
                  <CheckCircle2 className="h-3 w-3" />
                  Done
                </span>
              )}
              {signal.scope === "team" ? (
                <div className="flex items-center gap-2">
                  <motion.div layoutId={`avatar-${signal.id}`} transition={sharedTransition} className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-background/80 ring-1 ring-border/50">
                    <Users className="h-2.5 w-2.5 text-muted-foreground" />
                  </motion.div>
                  <span className="text-[12px] font-medium text-foreground/50">
                    {signal.title}
                  </span>
                </div>
              ) : primaryMember ? (
                <div className="flex items-center gap-2">
                  <motion.div layoutId={`avatar-${signal.id}`} transition={sharedTransition} className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full ring-1 ring-background/80">
                    <Image
                      src={primaryMember.avatarUrl}
                      alt={primaryMember.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </motion.div>
                  <span className="text-[12px] font-medium text-foreground/50">
                    {primaryMember.name}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <motion.div layoutId={`avatar-${signal.id}`} transition={sharedTransition} className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-background/80 ring-1 ring-border/50">
                    <Users className="h-2.5 w-2.5 text-muted-foreground" />
                  </motion.div>
                  <span className="text-[12px] font-medium text-foreground/50">
                    {signal.title}
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-muted-foreground/40 transition-colors hover:bg-foreground/[0.06] hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Headline */}
          <motion.h1
            layoutId={`summary-${signal.id}`}
            transition={sharedTransition}
            className={cn(
              "leading-[1.2] tracking-[-0.02em]",
              isAct
                ? "text-[26px] font-bold text-foreground"
                : "text-[24px] font-semibold text-foreground/90"
            )}
          >
            {signal.summary}
          </motion.h1>
        </div>
      </div>

      {/* ── Content body ── scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-7 pb-8 space-y-6">
          {/* Signal tags */}
          {signal.signalTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {signal.signalTags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "inline-flex items-center rounded-lg px-3 py-1.5 text-[11px] font-medium",
                    isAct
                      ? "bg-signal-coral/8 text-signal-coral/60"
                      : "bg-foreground/[0.04] text-muted-foreground/50"
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          {/* Why it matters */}
          <div
            className={cn(
              "border-l-2 pl-4 py-0.5",
              isAct ? "border-signal-coral/30" : "border-signal-amber/25"
            )}
          >
            <p className="text-[14px] leading-[1.65] text-foreground/60">
              {signal.whyItMatters}
            </p>
          </div>

          {/* Supporting signals */}
          {signal.details.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-foreground/35">
                What we&apos;re seeing
              </h3>
              <div className="space-y-2.5">
                {signal.details.map((detail, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div
                      className={cn(
                        "mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full",
                        isAct ? "bg-signal-coral/40" : "bg-signal-amber/30"
                      )}
                    />
                    <p className="text-[13px] leading-relaxed text-foreground/55">
                      {detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Actions ── full-width stacked, prominent */}
      <div className="shrink-0 border-t border-border bg-card">
        <div className="px-7 py-5 space-y-2.5">
          {snoozed ? (
            <div className="rounded-xl border border-signal-amber/15 bg-signal-amber/5 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <AlarmClock className="h-4 w-4 text-signal-amber/50" />
                <p className="text-[14px] text-foreground/60">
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
            <div className="flex items-center gap-2.5 px-1 py-2">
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
            <>
              {/* AI suggestion */}
              {signal.suggestedAction && (
                <div className="flex items-start gap-2.5 px-1 mb-1">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal-purple/40" />
                  <p className="flex-1 text-[13px] text-foreground/45 leading-snug">
                    {signal.suggestedAction}
                  </p>
                </div>
              )}

              {/* Primary action */}
              {signal.actionLabel && (
                <button
                  onClick={handleMarkDone}
                  className="flex w-full items-center justify-between rounded-xl px-5 py-4 text-[15px] font-semibold transition-all cursor-pointer bg-signal-blue text-white hover:bg-signal-blue/90 shadow-sm shadow-signal-blue/20"
                >
                  {signal.actionLabel}
                  <ArrowRight className="h-4.5 w-4.5" />
                </button>
              )}

              {/* Ask about this */}
              <button
                onClick={() => open(signal)}
                className="flex w-full items-center gap-3 rounded-xl border border-foreground/[0.08] px-5 py-4 text-[15px] font-medium text-foreground/60 transition-colors hover:bg-foreground/[0.04] hover:text-foreground cursor-pointer"
              >
                <MessageCircle className="h-4.5 w-4.5 text-signal-purple/50" />
                Ask about this
              </button>

              {/* Remind me later */}
              <div className="relative">
                <button
                  onClick={() => setSnoozeOpen(!snoozeOpen)}
                  className="flex w-full items-center gap-3 rounded-xl border border-foreground/[0.06] px-5 py-4 text-[15px] font-medium text-foreground/40 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/60 cursor-pointer"
                >
                  <AlarmClock className="h-4.5 w-4.5" />
                  Remind me later
                </button>
                {snoozeOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setSnoozeOpen(false)} />
                    <div className="absolute left-0 bottom-full mb-1 z-20 w-full rounded-xl border border-border bg-card p-1.5 shadow-lg">
                      {[
                        { label: "Tomorrow morning", value: "tomorrow" },
                        { label: "Next week", value: "next week" },
                        { label: "In 30 days", value: "in 30 days" },
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => { setSnoozed(option.value); setSnoozeOpen(false); }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-4 py-3 text-left text-[14px] text-foreground/55 transition-colors hover:bg-signal-amber/5 hover:text-foreground/70 cursor-pointer"
                        >
                          <Clock className="h-3.5 w-3.5 text-signal-amber/40" />
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Done */}
              <button
                onClick={handleMarkDone}
                className="flex w-full items-center gap-3 rounded-xl border border-foreground/[0.06] px-5 py-4 text-[15px] font-medium text-foreground/35 transition-colors hover:bg-signal-green/5 hover:text-signal-green cursor-pointer"
              >
                <CheckCircle2 className="h-4.5 w-4.5" />
                Done
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
