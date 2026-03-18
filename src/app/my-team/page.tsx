"use client";

import { useState, useCallback, useEffect } from "react";
import { TeamTriageList } from "@/components/team-triage-list";
import { DashboardWidgets } from "@/components/dashboard-widgets";
import { TldrCard } from "@/components/tldr-card";
import { CardStateProvider } from "@/components/card-state-context";
import { useUser } from "@/components/user-context";
import type { Signal } from "@/data/signals";

function MyTeamPageInner() {
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);
  const { activeUser } = useUser();

  const handleSelect = useCallback((signal: Signal) => {
    setSelectedSignal((prev) => (prev?.id === signal.id ? null : signal));
  }, []);

  const handleClose = useCallback(() => {
    setSelectedSignal(null);
  }, []);

  // Close on user switch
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
              <p className="mt-2 text-xl text-muted-foreground/70">
                Here&apos;s what you need to know right now.
              </p>
            </header>

            {/* THE TL;DR */}
            <div className="mb-14 animate-entrance" style={{ animationDelay: "0.1s" }}>
              <TldrCard />
            </div>

            {/* The brief */}
            <TeamTriageList
              selectedSignalId={selectedSignal?.id ?? null}
              onSelectSignal={handleSelect}
              onCloseSignal={handleClose}
            />
          </div>

          {/* Dashboard widgets */}
          <div className="mx-auto max-w-4xl pb-40">
            <DashboardWidgets />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyTeamPage() {
  return (
    <CardStateProvider>
      <MyTeamPageInner />
    </CardStateProvider>
  );
}
