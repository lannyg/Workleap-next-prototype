"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { InsightRow, ActivityRow } from "@/components/insight-card";
import { SignalDetail } from "@/components/signal-detail";
import { useCardState } from "@/components/card-state-context";
import { useUser } from "@/components/user-context";
import type { Signal } from "@/data/signals";
import { cn } from "@/lib/utils";

type Group = "todo" | "radar" | "activity";

interface TeamTriageListProps {
  selectedSignalId: string | null;
  onSelectSignal: (signal: Signal) => void;
  onCloseSignal: () => void;
  onDeselectSignal: () => void;
}

function classifySignal(
  signal: Signal,
  getCardState: (id: string) => string
): Group {
  const state = getCardState(signal.id);

  if (state === "dismissed") {
    if (signal.severity === "act" || signal.cardState === "needs_review") return "todo";
    if (signal.cardState === "done_by_ai") return "activity";
    return "radar";
  }

  if (state === "done_by_ai") return "activity";
  if (signal.severity === "act" || state === "needs_review") return "todo";
  return "radar";
}

function SignalItem({
  signal,
  isSelected,
  onSelect,
  onClose,
  onDeselect,
  cardState,
  subtle,
}: {
  signal: Signal;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
  onDeselect: () => void;
  cardState: string;
  subtle?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl transition-all duration-300 ease-out",
        isSelected
          ? "-mx-5 px-5 my-4 bg-foreground/[0.03] shadow-[0_1px_12px_-2px_rgba(0,0,0,0.06)] ring-1 ring-foreground/[0.04]"
          : "-mx-3 my-0"
      )}
    >
      <InsightRow
        signal={signal}
        isSelected={isSelected}
        onSelect={onSelect}
        onClose={onDeselect}
        cardState={cardState}
        subtle={subtle}
      />
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 32, mass: 0.6 }}
            className="overflow-hidden"
          >
            <div className="pr-3 pb-9 pt-5 pl-3">
              <SignalDetail signal={signal} onClose={onClose} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TeamTriageList({ selectedSignalId, onSelectSignal, onCloseSignal, onDeselectSignal }: TeamTriageListProps) {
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
        {/* ── Things to do ── */}
        {signalsByGroup.todo.length > 0 && (
          <div
            className="animate-entrance"
            style={{ animationDelay: `${delayIndex++ * 80}ms` }}
          >
            <h2 className="text-2xl text-muted-foreground/70 mb-8" style={{ fontFamily: "var(--font-editorial-wide)" }}>
              Here&apos;s where to take action
            </h2>
            <div className="space-y-1">
              {signalsByGroup.todo.map((signal) => (
                <div
                  key={signal.id}
                  className="animate-entrance"
                  style={{ animationDelay: `${delayIndex++ * 80}ms` }}
                >
                  <SignalItem
                    signal={signal}
                    isSelected={selectedSignalId === signal.id}
                    onSelect={() => onSelectSignal(signal)}
                    onClose={onCloseSignal}
                    onDeselect={onDeselectSignal}
                    cardState={getCardState(signal.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── On your radar ── */}
        {signalsByGroup.radar.length > 0 && (
          <div
            className="animate-entrance"
            style={{ animationDelay: `${delayIndex++ * 80}ms` }}
          >
            <h2 className="text-2xl text-muted-foreground/70 mb-8" style={{ fontFamily: "var(--font-editorial-wide)" }}>
              A few things worth knowing
            </h2>
            <div className="space-y-1">
              {signalsByGroup.radar.map((signal) => (
                <div
                  key={signal.id}
                  className="animate-entrance"
                  style={{ animationDelay: `${delayIndex++ * 80}ms` }}
                >
                  <SignalItem
                    signal={signal}
                    isSelected={selectedSignalId === signal.id}
                    onSelect={() => onSelectSignal(signal)}
                    onClose={onCloseSignal}
                    onDeselect={onDeselectSignal}
                    cardState={getCardState(signal.id)}
                    subtle
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Activity log ── */}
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
                  <div key={signal.id}>
                    <ActivityRow
                      signal={signal}
                      isSelected={selectedSignalId === signal.id}
                      onSelect={() => onSelectSignal(signal)}
                    />
                    <AnimatePresence>
                      {selectedSignalId === signal.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 400, damping: 32, mass: 0.6 }}
                          className="overflow-hidden"
                        >
                          <div className="pl-[52px] pr-3 pb-4 pt-1">
                            <SignalDetail signal={signal} onClose={onCloseSignal} />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
