"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { ChevronDown } from "lucide-react";
import { InsightRow, ActivityRow } from "@/components/insight-card";
import { useCardState } from "@/components/card-state-context";
import { useUser } from "@/components/user-context";
import type { Signal } from "@/data/signals";
import { cn } from "@/lib/utils";

type Group = "todo" | "radar" | "activity";

interface TeamTriageListProps {
  selectedSignalId: string | null;
  onSelectSignal: (signal: Signal) => void;
}

function classifySignal(
  signal: Signal,
  getCardState: (id: string) => string
): Group {
  const state = getCardState(signal.id);

  // Dismissed signals stay in their original group
  if (state === "dismissed") {
    if (signal.severity === "act" || signal.cardState === "needs_review") return "todo";
    if (signal.cardState === "done_by_ai") return "activity";
    return "radar";
  }

  if (state === "done_by_ai") return "activity";
  if (signal.severity === "act" || state === "needs_review") return "todo";
  return "radar";
}

export function TeamTriageList({ selectedSignalId, onSelectSignal }: TeamTriageListProps) {
  const { getCardState, initializeSignals } = useCardState();
  const { activeUser } = useUser();
  const [activityOpen, setActivityOpen] = useState(false);

  useEffect(() => {
    initializeSignals(activeUser.signals);
  }, [initializeSignals, activeUser.signals]);

  const signalsByGroup = useMemo(() => {
    const groups: Record<Group, Signal[]> = { todo: [], radar: [], activity: [] };
    for (const signal of activeUser.signals) {
      const group = classifySignal(signal, getCardState);
      groups[group].push(signal);
    }
    groups.todo.sort((a, b) => {
      const aIsAct = a.severity === "act" ? 0 : 1;
      const bIsAct = b.severity === "act" ? 0 : 1;
      return aIsAct - bIsAct;
    });
    return groups;
  }, [getCardState]);

  let delayIndex = 0;

  return (
    <section>
      <div className="space-y-8 mt-10">
        {/* ── Things to do ── group container with inline actions */}
        {signalsByGroup.todo.length > 0 && (
          <div
            className="animate-entrance"
            style={{ animationDelay: `${delayIndex++ * 80}ms` }}
          >
            <h2 className="text-lg font-semibold text-foreground/80 mb-3">
              Where to take action
            </h2>
            <div className="space-y-1">
              {signalsByGroup.todo.map((signal) => (
                <div
                  key={signal.id}
                  className="animate-entrance"
                  style={{ animationDelay: `${delayIndex++ * 80}ms` }}
                >
                  <InsightRow
                    signal={signal}
                    isSelected={selectedSignalId === signal.id}
                    onSelect={() => onSelectSignal(signal)}
                    cardState={getCardState(signal.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── On your radar ── lighter treatment, no heavy container */}
        {signalsByGroup.radar.length > 0 && (
          <div
            className="animate-entrance"
            style={{ animationDelay: `${delayIndex++ * 80}ms` }}
          >
            <h2 className="text-lg font-semibold text-foreground/50 mb-3">
              Things worth knowing
            </h2>
            <div className="space-y-1">
              {signalsByGroup.radar.map((signal) => (
                <div
                  key={signal.id}
                  className="animate-entrance"
                  style={{ animationDelay: `${delayIndex++ * 80}ms` }}
                >
                  <InsightRow
                    signal={signal}
                    isSelected={selectedSignalId === signal.id}
                    onSelect={() => onSelectSignal(signal)}
                    cardState={getCardState(signal.id)}
                    subtle
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Activity log ── demoted collapsible widget */}
        {signalsByGroup.activity.length > 0 && (
          <div
            className="animate-entrance"
            style={{ animationDelay: `${delayIndex++ * 80}ms` }}
          >
            <button
              onClick={() => setActivityOpen(!activityOpen)}
              className="group flex w-full items-center gap-2 py-2 cursor-pointer"
            >
              <span className="text-[15px] text-muted-foreground/40 group-hover:text-muted-foreground/60 transition-colors">
                {signalsByGroup.activity.length} handled by Workleap
              </span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 text-muted-foreground/25 transition-transform duration-200 -rotate-90",
                  activityOpen && "rotate-0"
                )}
              />
            </button>
            {activityOpen && (
              <div className="mt-1 space-y-0.5 animate-in slide-in-from-top-1 fade-in duration-200">
                {signalsByGroup.activity.map((signal) => (
                  <ActivityRow
                    key={signal.id}
                    signal={signal}
                    isSelected={selectedSignalId === signal.id}
                    onSelect={() => onSelectSignal(signal)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
