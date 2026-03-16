"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Users,
  Clock,
  Sparkles,
  X,
  Check,
  AlarmClock,
  ChevronRight,
  MessageCircle,
  MoreHorizontal,
  ThumbsUp,
  ThumbsDown,
  EyeOff,
} from "lucide-react";
import { useCommandBar } from "@/components/command-bar-context";
import { useCardState } from "@/components/card-state-context";
import type { Signal } from "@/data/signals";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";

interface InsightDetailPanelProps {
  signal: Signal;
  onClose: () => void;
}

export function InsightDetailPanel({ signal, onClose }: InsightDetailPanelProps) {
  const { getCardState, dismiss, sendFeedback, feedbackGiven } = useCardState();
  const { open } = useCommandBar();
  const { activeUser } = useUser();
  const cardState = getCardState(signal.id);
  const feedback = feedbackGiven[signal.id];
  const [snoozeOpen, setSnoozeOpen] = useState(false);
  const [snoozed, setSnoozed] = useState<string | null>(null);

  const isHandledByAI = cardState === "done_by_ai";

  const primaryMember =
    signal.scope === "individual" && signal.relatedMembers.length > 0
      ? (() => {
          const member = activeUser.team.find((m) => m.id === signal.relatedMembers[0]);
          return member ? { name: member.name, avatarUrl: member.avatarUrl } : null;
        })()
      : null;

  const severityBadge =
    cardState === "done_by_ai"
      ? { text: "Done", className: "border-signal-green/30 text-signal-green/70" }
      : cardState === "needs_review"
        ? { text: "Ready for review", className: "border-signal-purple/30 text-signal-purple/70" }
        : signal.severity === "act"
          ? { text: "Needs attention", className: "bg-signal-coral text-white border-transparent" }
          : { text: "On your radar", className: "border-signal-amber/30 text-signal-amber/70" };

  const displayName =
    signal.scope === "team"
      ? signal.title
      : primaryMember
        ? primaryMember.name
        : signal.title;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground/50">
          <Clock className="h-3 w-3" />
          {signal.generatedAt}
        </span>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-muted-foreground/50 transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-6 py-6 space-y-5">
          {/* Subheader: small avatar + name + severity badge */}
          <div className="flex items-center gap-2.5">
            {signal.scope === "team" ? (
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Users className="h-3 w-3 text-muted-foreground" />
              </div>
            ) : primaryMember ? (
              <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full">
                <Image
                  src={primaryMember.avatarUrl}
                  alt={primaryMember.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            ) : (
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Users className="h-3 w-3 text-muted-foreground" />
              </div>
            )}
            <span className="text-[13px] font-medium text-foreground/60">
              {displayName}
            </span>
            <span
              className={cn(
                "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                severityBadge.className
              )}
            >
              {severityBadge.text}
            </span>
          </div>

          {/* Headline */}
          <h2 className="text-[22px] font-bold tracking-tight text-foreground leading-tight">
            {signal.summary}
          </h2>

          {/* Signal tags — promoted to high position */}
          {signal.signalTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {signal.signalTags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium",
                    signal.severity === "act"
                      ? "bg-signal-coral/8 text-signal-coral/70"
                      : "bg-foreground/[0.05] text-muted-foreground/60"
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Why it matters */}
          <div className="border-l-2 border-foreground/10 pl-4">
            <p className="text-[14px] leading-relaxed text-foreground/60">
              {signal.whyItMatters}
            </p>
          </div>

          {/* What we're seeing */}
          {signal.details.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
                What we&apos;re seeing
              </h3>
              <ul className="space-y-2.5">
                {signal.details.map((detail, i) => (
                  <li
                    key={i}
                    className="text-[13px] leading-relaxed text-foreground/55 pl-4 relative before:absolute before:left-0 before:top-[0.6em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-foreground/20"
                  >
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Divider before actions */}
          <div className="border-t border-border/50" />

          {/* AI suggestion */}
          {signal.suggestedAction && (
            <div className="flex items-start gap-3">
              <Sparkles className="h-4 w-4 shrink-0 mt-0.5 text-signal-purple/50" />
              <p className="text-[13.5px] leading-relaxed text-foreground/55">
                {signal.suggestedAction}
              </p>
            </div>
          )}

          {/* Actions — bold, stacked, full-width */}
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
          ) : (
            <div className="space-y-3">
              {signal.actionLabel && (
                <button className="flex w-full items-center justify-between rounded-xl bg-foreground px-5 py-4 text-[15px] font-semibold text-background transition-colors hover:bg-foreground/90 cursor-pointer">
                  {signal.actionLabel}
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}

              <button
                onClick={() => open(signal)}
                className="flex w-full items-center gap-3 rounded-xl border border-foreground/[0.08] px-5 py-4 text-[15px] font-medium text-foreground/70 transition-colors hover:bg-foreground/[0.04] hover:text-foreground cursor-pointer"
              >
                <MessageCircle className="h-4.5 w-4.5 text-signal-purple/50" />
                Ask about this
              </button>

              {!isHandledByAI && (
                <>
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

                  <button
                    onClick={() => { dismiss(signal.id); onClose(); }}
                    className="flex w-full items-center gap-3 rounded-xl border border-foreground/[0.06] px-5 py-4 text-[15px] font-medium text-foreground/40 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/60 cursor-pointer"
                  >
                    <Check className="h-4.5 w-4.5" />
                    Done
                  </button>
                </>
              )}

              {isHandledByAI && (
                <button
                  onClick={() => { dismiss(signal.id); onClose(); }}
                  className="flex w-full items-center gap-3 rounded-xl border border-foreground/[0.06] px-5 py-4 text-[15px] font-medium text-foreground/40 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/60 cursor-pointer"
                >
                  <Check className="h-4.5 w-4.5" />
                  Dismiss
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer — feedback */}
      <div className="flex items-center justify-end gap-2 border-t border-border/50 px-6 py-3">
        <FeedbackMenu
          signalId={signal.id}
          currentFeedback={feedback}
          onFeedback={(type) => sendFeedback(signal.id, type)}
        />
      </div>
    </div>
  );
}

function FeedbackMenu({
  signalId,
  currentFeedback,
  onFeedback,
}: {
  signalId: string;
  currentFeedback?: "more" | "less" | "never";
  onFeedback: (type: "more" | "less" | "never") => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  if (currentFeedback) {
    const labels = {
      more: "More like this",
      less: "Less like this",
      never: "Won't show again",
    };
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground/50">
        <Check className="h-3 w-3 text-signal-green/50" />
        {labels[currentFeedback]}
      </span>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-lg p-1.5 text-muted-foreground/40 transition-colors hover:bg-secondary hover:text-muted-foreground cursor-pointer"
        title="Give feedback on this insight"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 bottom-full mb-1 z-20 w-56 rounded-lg border border-border bg-card p-1 shadow-lg">
            <button
              onClick={() => { onFeedback("more"); setIsOpen(false); }}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] text-foreground/70 transition-colors hover:bg-secondary cursor-pointer"
            >
              <ThumbsUp className="h-3.5 w-3.5 text-signal-green/60" />
              More like this
            </button>
            <button
              onClick={() => { onFeedback("less"); setIsOpen(false); }}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] text-foreground/70 transition-colors hover:bg-secondary cursor-pointer"
            >
              <ThumbsDown className="h-3.5 w-3.5 text-signal-amber/60" />
              Less like this
            </button>
            <div className="my-1 border-t border-border" />
            <button
              onClick={() => { onFeedback("never"); setIsOpen(false); }}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] text-foreground/70 transition-colors hover:bg-secondary cursor-pointer"
            >
              <EyeOff className="h-3.5 w-3.5 text-muted-foreground/40" />
              Don&apos;t surface this type
            </button>
          </div>
        </>
      )}
    </div>
  );
}
