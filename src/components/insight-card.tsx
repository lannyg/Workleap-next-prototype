"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Users,
  CheckCircle2,
  Undo2,
  MoreHorizontal,
  ThumbsUp,
  ThumbsDown,
  EyeOff,
  Check,
  Clock,
} from "lucide-react";
import { useCardState } from "@/components/card-state-context";
import type { Signal } from "@/data/signals";
import { team } from "@/data/team";
import { cn } from "@/lib/utils";

interface InsightCardProps {
  signal: Signal;
}

function getMemberAvatar(memberId: string) {
  const member = team.find((m) => m.id === memberId);
  return member ? { name: member.name, avatarUrl: member.avatarUrl } : null;
}

export function InsightCard({ signal }: InsightCardProps) {
  const {
    getCardState,
    undoDismiss,
    sendFeedback,
    feedbackGiven,
    selectedSignalId,
    selectSignal,
  } = useCardState();
  const cardState = getCardState(signal.id);

  if (cardState === "dismissed") {
    return <DismissedCard signal={signal} onUndo={() => undoDismiss(signal.id)} />;
  }

  const isAct = signal.severity === "act";
  const isHandledByAI = cardState === "done_by_ai";
  const isNeedsReview = cardState === "needs_review";
  const isHandledSection = isHandledByAI || isNeedsReview;
  const feedback = feedbackGiven[signal.id];
  const isSelected = selectedSignalId === signal.id;

  // Get avatar for individual scope
  const primaryMember =
    signal.scope === "individual" && signal.relatedMembers.length > 0
      ? getMemberAvatar(signal.relatedMembers[0])
      : null;

  return (
    <div
      onClick={() => selectSignal(isSelected ? null : signal.id)}
      className={cn(
        "rounded-xl border bg-card transition-all cursor-pointer",
        isSelected
          ? "border-foreground/20 ring-1 ring-foreground/10"
          : "border-border hover:border-foreground/15",
        isHandledSection && "opacity-85"
      )}
    >
      <div className="relative p-5">
        {/* Timestamp + kebab menu — top right */}
        <div className="absolute top-4 right-4 flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground/50">
            <Clock className="h-3 w-3" />
            {signal.generatedAt}
          </span>
          <FeedbackMenu
            signalId={signal.id}
            currentFeedback={feedback}
            onFeedback={(type) => sendFeedback(signal.id, type)}
          />
        </div>

        {/* Header: avatar + name + category label */}
        <div className="flex items-center gap-3">
          {/* Scope icon */}
          {signal.scope === "team" ? (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary">
              <Users className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          ) : primaryMember ? (
            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
              <Image
                src={primaryMember.avatarUrl}
                alt={primaryMember.name}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary">
              <Users className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <h3 className="text-[13px] font-medium text-foreground/70 whitespace-nowrap">
              {signal.title}
            </h3>
            {signal.scope === "team" && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                Team
              </span>
            )}
            <CategoryLabel severity={signal.severity} isHandled={isHandledSection} />
          </div>
        </div>

        {/* Body — indented to align with header text */}
        <div className="mt-3 pl-[2.75rem]">
          <p
            className={cn(
              "leading-[1.35]",
              isAct
                ? "text-[18px] font-semibold text-foreground tracking-[-0.01em]"
                : "text-[16px] font-medium text-foreground/90 tracking-[-0.01em]"
            )}
          >
            {signal.summary}
          </p>
        </div>
      </div>
    </div>
  );
}


function CategoryLabel({
  severity,
  isHandled,
}: {
  severity: "act" | "watch";
  isHandled: boolean;
}) {
  if (isHandled) {
    return (
      <div className="inline-flex rounded-full border border-signal-green/30 px-2.5 py-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-signal-green/60">
          Handled for you
        </span>
      </div>
    );
  }

  if (severity === "act") {
    return (
      <div className="inline-flex rounded-full bg-signal-coral px-2.5 py-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-white">
          Needs your attention
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex rounded-full border border-signal-amber/30 px-2.5 py-1">
      <span className="text-[10px] font-bold uppercase tracking-wider text-signal-amber/70">
        On your radar
      </span>
    </div>
  );
}

function DismissedCard({
  signal,
  onUndo,
}: {
  signal: Signal;
  onUndo: () => void;
}) {
  return (
    <div className="group rounded-xl border border-border bg-card/50 overflow-hidden transition-all">
      <div className="flex items-center gap-3.5 px-5 py-3">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-signal-green/40" />
        <p className="min-w-0 flex-1 text-[13px] text-muted-foreground/60 truncate">
          <span className="font-medium text-foreground/50">
            {signal.title}
          </span>
          {" — "}
          {signal.summary}
        </p>
        <button
          onClick={onUndo}
          className="shrink-0 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] text-muted-foreground/0 transition-colors group-hover:text-muted-foreground/60 hover:!text-foreground hover:bg-secondary cursor-pointer"
        >
          <Undo2 className="h-3 w-3" />
          <span>Undo</span>
        </button>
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
        className="rounded-lg p-1.5 text-muted-foreground/60 transition-colors hover:bg-secondary hover:text-muted-foreground cursor-pointer"
        title="Give feedback on this insight"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 bottom-full mb-1 z-20 w-56 rounded-lg border border-border bg-card p-1 shadow-lg">
            <button
              onClick={() => {
                onFeedback("more");
                setIsOpen(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] text-foreground/70 transition-colors hover:bg-secondary cursor-pointer"
            >
              <ThumbsUp className="h-3.5 w-3.5 text-signal-green/60" />
              More like this
            </button>
            <button
              onClick={() => {
                onFeedback("less");
                setIsOpen(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] text-foreground/70 transition-colors hover:bg-secondary cursor-pointer"
            >
              <ThumbsDown className="h-3.5 w-3.5 text-signal-amber/60" />
              Less like this
            </button>
            <div className="my-1 border-t border-border" />
            <button
              onClick={() => {
                onFeedback("never");
                setIsOpen(false);
              }}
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
