"use client";

import { useState } from "react";
import Image from "next/image";
import {
  X,
  Clock,
  Users,
  ArrowRight,
  MessageCircle,
  AlarmClock,
  Sparkles,
} from "lucide-react";
import { useCommandBar } from "@/components/command-bar-context";
import { useCardState } from "@/components/card-state-context";
import type { Signal } from "@/data/signals";
import { allSignals } from "@/data/signals";
import { team } from "@/data/team";
import { cn } from "@/lib/utils";

function getMemberAvatar(memberId: string) {
  const member = team.find((m) => m.id === memberId);
  return member ? { name: member.name, avatarUrl: member.avatarUrl } : null;
}

export function SignalDetailPanel() {
  const { selectedSignalId, selectSignal, getCardState, dismiss } =
    useCardState();

  const signal = allSignals.find((s) => s.id === selectedSignalId) ?? null;

  if (!signal) return null;

  const cardState = getCardState(signal.id);
  const isHandledByAI = cardState === "done_by_ai";
  const isNeedsReview = cardState === "needs_review";
  const isHandledSection = isHandledByAI || isNeedsReview;
  const isAct = signal.severity === "act";

  const primaryMember =
    signal.scope === "individual" && signal.relatedMembers.length > 0
      ? getMemberAvatar(signal.relatedMembers[0])
      : null;

  return (
    <div className="h-full flex flex-col bg-card border-l border-border overflow-hidden">
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Top bar: timestamp + close */}
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground/50">
              <Clock className="h-3 w-3" />
              {signal.generatedAt}
            </span>
            <button
              onClick={() => selectSignal(null)}
              className="rounded-lg p-1.5 text-muted-foreground/60 transition-colors hover:bg-secondary hover:text-muted-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Avatar + name */}
          <div className="flex items-center gap-3">
            {signal.scope === "team" ? (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
            ) : primaryMember ? (
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                <Image
                  src={primaryMember.avatarUrl}
                  alt={primaryMember.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
            )}
            <span className="text-[15px] font-medium text-foreground">
              {signal.title}
            </span>
          </div>

          {/* Headline */}
          <h2
            className={cn(
              "leading-[1.25] tracking-[-0.02em]",
              isAct
                ? "text-[24px] font-bold text-foreground"
                : "text-[22px] font-semibold text-foreground/90"
            )}
          >
            {signal.summary}
          </h2>

          {/* Tags row: severity + sources */}
          <div className="flex flex-wrap items-center gap-2">
            <SeverityTag severity={signal.severity} isHandled={isHandledSection} />
            {signal.sources.map((source) => (
              <span
                key={source}
                className="inline-flex items-center rounded-full bg-foreground/[0.06] px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
              >
                {source}
              </span>
            ))}
          </div>

          {/* Why it matters */}
          <p className="text-[14px] leading-relaxed text-foreground/60">
            {signal.whyItMatters}
          </p>

          {/* What we're seeing */}
          {signal.details.length > 0 && (
            <div className="space-y-3">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-foreground/40">
                What we&apos;re seeing
              </span>
              <ul className="space-y-2.5">
                {signal.details.map((detail, i) => (
                  <li
                    key={i}
                    className="text-[13px] leading-relaxed text-foreground/65 pl-4 relative before:absolute before:left-0 before:top-[0.6em] before:h-1 before:w-1 before:rounded-full before:bg-foreground/30"
                  >
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Signal tags */}
          {signal.signalTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {signal.signalTags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "inline-flex items-center rounded-full px-3 py-1.5 text-[12px] font-medium",
                    isAct
                      ? "bg-signal-coral/10 text-signal-coral/80"
                      : "bg-foreground/[0.06] text-foreground/60"
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Suggested action */}
          {signal.suggestedAction && (
            <div
              className={cn(
                "rounded-xl p-4 space-y-4",
                isHandledSection
                  ? "bg-signal-green/5 border border-signal-green/15"
                  : "bg-foreground/[0.03] border border-foreground/[0.06]"
              )}
            >
              <div className="flex items-start gap-2.5">
                <Sparkles
                  className={cn(
                    "h-4 w-4 mt-0.5 shrink-0",
                    isHandledSection
                      ? "text-signal-green/60"
                      : "text-foreground/30"
                  )}
                />
                <p className="text-[13.5px] leading-relaxed text-foreground/70">
                  {signal.suggestedAction}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fixed bottom actions */}
      <PanelActions signal={signal} />
    </div>
  );
}

function PanelActions({ signal }: { signal: Signal }) {
  const { open } = useCommandBar();
  const { dismiss, selectSignal } = useCardState();
  const [snoozed, setSnoozed] = useState<string | null>(null);

  if (snoozed) {
    return (
      <div className="border-t border-border p-4">
        <div className="rounded-lg border border-signal-amber/15 bg-signal-amber/5 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <AlarmClock className="h-3.5 w-3.5 text-signal-amber/50" />
            <p className="text-[13px] text-foreground/60">
              Snoozed — I&apos;ll remind you {snoozed}
            </p>
            <button
              onClick={() => setSnoozed(null)}
              className="ml-auto text-[12px] text-muted-foreground/50 hover:text-foreground/60 transition-colors cursor-pointer"
            >
              Undo
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-border p-4 space-y-2">
      {/* Primary CTA */}
      {signal.actionLabel && (
        <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-foreground px-4 py-3 text-[13px] font-semibold text-background transition-colors hover:bg-foreground/90 cursor-pointer">
          {signal.actionLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Secondary actions row */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => open(signal)}
          className="flex-1 flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-[12px] text-foreground/60 transition-colors hover:bg-foreground/[0.04] cursor-pointer"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          Ask about this
        </button>
        <button
          onClick={() => setSnoozed("later")}
          className="flex-1 flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-[12px] text-foreground/60 transition-colors hover:bg-foreground/[0.04] cursor-pointer"
        >
          <AlarmClock className="h-3.5 w-3.5" />
          Later
        </button>
        <button
          onClick={() => {
            dismiss(signal.id);
            selectSignal(null);
          }}
          className="flex-1 flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-[12px] text-foreground/60 transition-colors hover:bg-foreground/[0.04] cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}

function SeverityTag({
  severity,
  isHandled,
}: {
  severity: "act" | "watch";
  isHandled: boolean;
}) {
  if (isHandled) {
    return (
      <span className="inline-flex items-center rounded-full border border-signal-green/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-signal-green/60">
        Handled for you
      </span>
    );
  }
  if (severity === "act") {
    return (
      <span className="inline-flex items-center rounded-full bg-signal-coral px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
        Needs attention
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-signal-amber/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-signal-amber/70">
      On your radar
    </span>
  );
}
