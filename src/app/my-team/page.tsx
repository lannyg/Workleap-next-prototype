"use client";

import { useState, useCallback } from "react";
import { TeamTriageList } from "@/components/team-triage-list";
import { InsightDetailPanel } from "@/components/insight-detail-panel";
import { CardStateProvider } from "@/components/card-state-context";
import { allSignals } from "@/data/signals";
import type { Signal } from "@/data/signals";

export default function MyTeamPage() {
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);

  const handleSelect = useCallback((signal: Signal) => {
    setSelectedSignal((prev) => (prev?.id === signal.id ? null : signal));
  }, []);

  const handleClose = useCallback(() => {
    setSelectedSignal(null);
  }, []);

  return (
    <CardStateProvider>
      <div className="flex h-full overflow-hidden">
        {/* Main list — reflows when panel opens */}
        <div
          className="flex-1 min-w-0 overflow-y-auto transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        >
          <div className="mx-auto max-w-3xl px-8 pt-20 pb-32 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={selectedSignal ? { maxWidth: "100%", paddingLeft: "2.5rem", paddingRight: "2.5rem" } : undefined}
          >
            {/* Page header — hero greeting */}
            <header className="mb-6 animate-entrance">
              <div className="flex items-baseline justify-between gap-4">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                  Good morning, Sarah
                </h1>
                <span className="shrink-0 text-[13px] text-muted-foreground/50">
                  Monday, March 17
                </span>
              </div>
              <p className="mt-2 text-xl text-muted-foreground/70">
                Here&apos;s what&apos;s worth your attention this week.
              </p>
            </header>

            {/* The brief */}
            <TeamTriageList
              selectedSignalId={selectedSignal?.id ?? null}
              onSelectSignal={handleSelect}
            />
          </div>
        </div>

        {/* Detail panel — slides in from right */}
        <div
          className="shrink-0 overflow-hidden border-l border-border/50 bg-card transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ width: selectedSignal ? "480px" : "0px", opacity: selectedSignal ? 1 : 0 }}
        >
          {selectedSignal && (
            <div className="h-full w-[480px]">
              <InsightDetailPanel
                key={selectedSignal.id}
                signal={selectedSignal}
                onClose={handleClose}
              />
            </div>
          )}
        </div>
      </div>
    </CardStateProvider>
  );
}
