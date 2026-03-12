"use client";

import Image from "next/image";
import {
  Users,
  CheckCircle2,
  Undo2,
  ChevronRight,
} from "lucide-react";
import { useCardState } from "@/components/card-state-context";
import type { Signal } from "@/data/signals";
import { team } from "@/data/team";
import { cn } from "@/lib/utils";

interface InsightCardProps {
  signal: Signal;
  isSelected?: boolean;
  onSelect?: () => void;
}

function getMemberAvatar(memberId: string) {
  const member = team.find((m) => m.id === memberId);
  return member ? { name: member.name, avatarUrl: member.avatarUrl } : null;
}

export function InsightCard({ signal, isSelected, onSelect }: InsightCardProps) {
  const { getCardState, undoDismiss } = useCardState();
  const cardState = getCardState(signal.id);

  if (cardState === "dismissed") {
    return <DismissedCard signal={signal} onUndo={() => undoDismiss(signal.id)} />;
  }

  const isHandledByAI = cardState === "done_by_ai";

  const primaryMember =
    signal.scope === "individual" && signal.relatedMembers.length > 0
      ? getMemberAvatar(signal.relatedMembers[0])
      : null;

  const avatar = signal.scope === "team" ? (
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
  );

  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full rounded-xl border bg-card transition-all cursor-pointer text-left",
        isSelected
          ? "border-foreground/15 ring-1 ring-foreground/10 bg-foreground/[0.02]"
          : "border-border hover:border-foreground/10 hover:bg-foreground/[0.01]",
        isHandledByAI && "opacity-85"
      )}
    >
      <div className="flex w-full items-center gap-3 px-5 py-4">
        {avatar}
        <p className="flex-1 min-w-0 text-[17px] font-medium text-foreground/80 leading-snug">
          {signal.summary}
        </p>
        <CategoryLabel severity={signal.severity} cardState={cardState} />
        <ChevronRight
          className={cn(
            "h-4 w-4 shrink-0 text-foreground/25 transition-transform duration-200",
            isSelected && "rotate-90"
          )}
        />
      </div>
    </button>
  );
}

function CategoryLabel({
  severity,
  cardState,
}: {
  severity: "act" | "watch";
  cardState: string;
}) {
  if (cardState === "done_by_ai") {
    return (
      <div className="inline-flex shrink-0 rounded-full border border-signal-green/30 px-2.5 py-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-signal-green/60">
          Done
        </span>
      </div>
    );
  }

  if (cardState === "needs_review") {
    return (
      <div className="inline-flex shrink-0 rounded-full border border-signal-purple/30 px-2.5 py-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-signal-purple/60">
          Ready for review
        </span>
      </div>
    );
  }

  if (severity === "act") {
    return (
      <div className="inline-flex shrink-0 rounded-full bg-signal-coral px-2.5 py-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-white">
          Needs your attention
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex shrink-0 rounded-full border border-signal-amber/30 px-2.5 py-1">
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
