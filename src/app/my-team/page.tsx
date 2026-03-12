"use client";

import { TeamTriageList } from "@/components/team-triage-list";
import { SignalDetailPanel } from "@/components/signal-detail-panel";
import { CardStateProvider, useCardState } from "@/components/card-state-context";

export default function MyTeamPage() {
  return (
    <CardStateProvider>
      <PageLayout />
    </CardStateProvider>
  );
}

function PageLayout() {
  const { selectedSignalId } = useCardState();
  const panelOpen = selectedSignalId !== null;

  return (
    <div className="flex h-full overflow-hidden">
      {/* Main content — shrinks when panel opens */}
      <div
        className="flex-1 min-w-0 overflow-y-auto transition-all duration-300 ease-in-out"
      >
        <div
          className={`mx-auto px-8 pt-20 pb-32 transition-all duration-300 ease-in-out ${
            panelOpen ? "max-w-2xl" : "max-w-3xl"
          }`}
        >
          {/* Page header — hero greeting */}
          <header className="mb-6 animate-entrance">
            <div className="flex items-baseline justify-between gap-4">
              <h1 className="text-4xl font-bold tracking-tight text-foreground">
                Good morning, Sarah
              </h1>
              <span className="shrink-0 text-sm text-muted-foreground/70">
                Monday, March 17
              </span>
            </div>
            <p className="mt-1.5 text-[15px] text-muted-foreground">
              I pulled together a few things for your week.
            </p>
          </header>

          {/* The brief */}
          <TeamTriageList />
        </div>
      </div>

      {/* Detail panel — slides in from right */}
      <div
        className={`shrink-0 overflow-hidden transition-all duration-300 ease-in-out border-l border-border ${
          panelOpen ? "w-[420px]" : "w-0 border-l-0"
        }`}
      >
        <div className="w-[420px] h-full">
          <SignalDetailPanel />
        </div>
      </div>
    </div>
  );
}
