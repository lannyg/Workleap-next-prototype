"use client";

import { useState, useCallback, useEffect } from "react";
import { TeamTriageList } from "@/components/team-triage-list";
import { SignalWidgets } from "@/components/dashboard-widgets";
import { CardStateProvider, useCardState } from "@/components/card-state-context";
import { useUser } from "@/components/user-context";
import type { Signal } from "@/data/signals";

// ─── Main page ─────────────────────────────────────────────────────────────

function OrgHealthPageInner() {
  const { activeUser } = useUser();
  const { getCardState } = useCardState();

  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);

  const handleSelect = useCallback((signal: Signal) => {
    setSelectedSignal((prev) => (prev?.id === signal.id ? null : signal));
  }, []);

  // Build display-ordered signal list
  const displayOrderedSignals = useCallback(() => {
    const todo: Signal[] = [];
    const radar: Signal[] = [];
    for (const s of activeUser.signals) {
      const state = getCardState(s.id);
      if (state === "done_by_ai") continue;
      if (s.severity === "act" || state === "needs_review") todo.push(s);
      else radar.push(s);
    }
    todo.sort((a, b) => (a.severity === "act" ? 0 : 1) - (b.severity === "act" ? 0 : 1));
    return [...todo, ...radar];
  }, [activeUser.signals, getCardState]);

  const handleClose = useCallback(() => {
    setSelectedSignal((prev) => {
      if (!prev) return null;
      const ordered = displayOrderedSignals();
      const currentIndex = ordered.findIndex((s) => s.id === prev.id);
      for (let i = currentIndex + 1; i < ordered.length; i++) {
        const next = ordered[i];
        const state = getCardState(next.id);
        if (state !== "dismissed" && state !== "done_by_ai") {
          return next;
        }
      }
      return null;
    });
  }, [displayOrderedSignals, getCardState]);

  const handleDeselect = useCallback(() => {
    setSelectedSignal(null);
  }, []);

  // Reset selection on user switch
  useEffect(() => {
    setSelectedSignal(null);
  }, [activeUser.id]);

  return (
    <div className="relative flex h-full overflow-hidden">
      <div className="flex-1 min-w-0 overflow-y-auto">
        <div>
          <div className="mx-auto max-w-3xl px-8 pt-20 pb-32">
            {/* Page header */}
            <header className="mb-14 animate-entrance">
              <div className="flex items-baseline justify-between gap-4">
                <h1
                  className="text-[42px] leading-none tracking-tight text-foreground"
                  style={{ fontFamily: "var(--font-editorial-wide)" }}
                >
                  Good morning, {activeUser.manager.firstName}
                </h1>
                <span className="shrink-0 text-[13px] text-muted-foreground/50">
                  Monday, March 17
                </span>
              </div>
            </header>

            {/* Org signals triage */}
            <TeamTriageList
              selectedSignalId={selectedSignal?.id ?? null}
              onSelectSignal={handleSelect}
              onCloseSignal={handleClose}
              onDeselectSignal={handleDeselect}
            />
          </div>

          {/* Signal widgets */}
          <div className="mx-auto max-w-4xl px-8 mt-8">
            <SignalWidgets />
          </div>

          {/* Bottom padding */}
          <div className="pb-40" />
        </div>
      </div>
    </div>
  );
}

export default function OrgHealthPage() {
  return (
    <CardStateProvider>
      <OrgHealthPageInner />
    </CardStateProvider>
  );
}
