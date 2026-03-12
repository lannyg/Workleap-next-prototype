"use client";

import {
  useEffect,
  useMemo,
} from "react";
import {
  Sun,
  AlertCircle,
  Eye,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { InsightCard } from "@/components/insight-card";
import { useCardState } from "@/components/card-state-context";
import { allSignals } from "@/data/signals";
import type { Signal } from "@/data/signals";
import { cn } from "@/lib/utils";

type Tier = "act" | "watch" | "ready" | "done";

interface TeamTriageListProps {
  selectedSignalId: string | null;
  onSelectSignal: (signal: Signal) => void;
}

function classifySignal(
  signal: Signal,
  getCardState: (id: string) => string
): Tier | null {
  const state = getCardState(signal.id);
  if (state === "dismissed") return null;
  if (state === "needs_review") return "ready";
  if (state === "done_by_ai") return "done";
  if (signal.severity === "act") return "act";
  return "watch";
}

const tierConfig: Record<
  Tier,
  { label: string; icon: typeof AlertCircle; color: string; dotColor: string }
> = {
  act: {
    label: "Needs attention",
    icon: AlertCircle,
    color: "text-signal-coral",
    dotColor: "bg-signal-coral",
  },
  watch: {
    label: "On your radar",
    icon: Eye,
    color: "text-signal-amber",
    dotColor: "bg-signal-amber",
  },
  ready: {
    label: "Ready for review",
    icon: Sparkles,
    color: "text-signal-purple",
    dotColor: "bg-signal-purple",
  },
  done: {
    label: "Done",
    icon: CheckCircle2,
    color: "text-signal-green",
    dotColor: "bg-signal-green",
  },
};

const tierOrder: Tier[] = ["act", "watch", "ready", "done"];

export function TeamTriageList({ selectedSignalId, onSelectSignal }: TeamTriageListProps) {
  const { getCardState, initializeSignals } = useCardState();

  useEffect(() => {
    initializeSignals(allSignals);
  }, [initializeSignals]);

  const allDismissed = allSignals.every(
    (s) => getCardState(s.id) === "dismissed"
  );

  // Group signals by tier
  const signalsByTier = useMemo(() => {
    const groups: Record<Tier, Signal[]> = { act: [], watch: [], ready: [], done: [] };
    for (const signal of allSignals) {
      const tier = classifySignal(signal, getCardState);
      if (tier) groups[tier].push(signal);
    }
    return groups;
  }, [getCardState]);

  // Which tiers actually have signals
  const populatedTiers = useMemo(
    () => tierOrder.filter((t) => signalsByTier[t].length > 0),
    [signalsByTier]
  );

  return (
    <section>
      {/* All caught up state */}
      {allDismissed && (
        <div className="animate-entrance rounded-xl border border-signal-green/20 bg-signal-green/5 p-8 text-center">
          <Sun className="mx-auto h-8 w-8 text-signal-green mb-3" />
          <p className="text-sm font-medium text-foreground">
            You&apos;re all caught up
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Nothing needs your attention right now — I&apos;ll let you know when
            something comes up
          </p>
        </div>
      )}

      {/* Signal cards grouped by tier */}
      <div className="space-y-3 mt-10">
        {(() => {
          let delayIndex = 0;
          return populatedTiers.map((tier) => {
            const signals = signalsByTier[tier];
            const config = tierConfig[tier];
            const Icon = config.icon;

            return (
              <div
                key={tier}
                data-tier={tier}
                className="animate-entrance"
                style={{ animationDelay: `${delayIndex++ * 80}ms` }}
              >
                <div className="flex items-center gap-3 pt-2 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-lg",
                        tier === "act" && "bg-signal-coral/10",
                        tier === "watch" && "bg-signal-amber/10",
                        tier === "ready" && "bg-signal-purple/10",
                        tier === "done" && "bg-signal-green/10"
                      )}
                    >
                      <Icon className={cn("h-3.5 w-3.5", config.color)} />
                    </div>
                    <h2 className="text-[15px] font-semibold text-foreground/80">
                      {config.label}
                    </h2>
                    <span className="rounded-full bg-foreground/[0.06] px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {signals.length}
                    </span>
                  </div>
                </div>
                <div className="space-y-3">
                  {signals.map((signal) => (
                    <div
                      key={signal.id}
                      className="animate-entrance"
                      style={{
                        animationDelay: `${delayIndex++ * 80}ms`,
                      }}
                    >
                      <InsightCard
                        signal={signal}
                        isSelected={selectedSignalId === signal.id}
                        onSelect={() => onSelectSignal(signal)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          });
        })()}
      </div>
    </section>
  );
}
