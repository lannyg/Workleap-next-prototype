"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { LayoutGroup, AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TeamTriageList } from "@/components/team-triage-list";
import { SignalDetail } from "@/components/signal-detail";
import { DashboardWidgets } from "@/components/dashboard-widgets";
import { CardStateProvider, useCardState } from "@/components/card-state-context";
import { useCommandBar } from "@/components/command-bar-context";
import { useUser } from "@/components/user-context";
import type { Signal } from "@/data/signals";
import { cn } from "@/lib/utils";

function MyTeamPageInner() {
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);
  const { getCardState } = useCardState();
  const { isOpen: isCommandBarOpen } = useCommandBar();
  const { activeUser } = useUser();

  const handleSelect = useCallback((signal: Signal) => {
    setSelectedSignal((prev) => (prev?.id === signal.id ? null : signal));
  }, []);

  const handleClose = useCallback(() => {
    setSelectedSignal(null);
  }, []);

  // Close modal on user switch
  useEffect(() => {
    setSelectedSignal(null);
  }, [activeUser.id]);

  // Build flat ordered list of visible signals for prev/next navigation
  const visibleSignals = useMemo(() => {
    return activeUser.signals.filter((s) => getCardState(s.id) !== "dismissed");
  }, [getCardState, activeUser.signals]);

  const selectedIndex = useMemo(() => {
    if (!selectedSignal) return -1;
    return visibleSignals.findIndex((s) => s.id === selectedSignal.id);
  }, [selectedSignal, visibleSignals]);

  const goToPrev = useCallback(() => {
    if (selectedIndex > 0) {
      setSelectedSignal(visibleSignals[selectedIndex - 1]);
    }
  }, [selectedIndex, visibleSignals]);

  const goToNext = useCallback(() => {
    if (selectedIndex < visibleSignals.length - 1) {
      setSelectedSignal(visibleSignals[selectedIndex + 1]);
    }
  }, [selectedIndex, visibleSignals]);

  // Arrow key navigation when modal is open
  useEffect(() => {
    if (!selectedSignal) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); goToPrev(); }
      if (e.key === "ArrowRight") { e.preventDefault(); goToNext(); }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [selectedSignal, goToPrev, goToNext]);

  return (
    <LayoutGroup>
      <div className="relative flex h-full overflow-hidden">
        {/* Main list */}
        <motion.div className="flex-1 min-w-0 overflow-y-auto" layoutScroll>
          <div>
            <div className="mx-auto max-w-3xl px-8 pt-20 pb-32">
              {/* Page header */}
              <header className="mb-6 animate-entrance">
                <div className="flex items-baseline justify-between gap-4">
                  <h1 className="text-3xl font-bold tracking-tight text-foreground">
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

              {/* The brief */}
              <TeamTriageList
                selectedSignalId={selectedSignal?.id ?? null}
                onSelectSignal={handleSelect}
              />
            </div>

            {/* Dashboard widgets — original page width */}
            <div className="mx-auto max-w-4xl pb-40">
              <DashboardWidgets />
            </div>
          </div>
        </motion.div>

        {/* Detail modal overlay */}
        <AnimatePresence>
          {selectedSignal && (
            <>
              {/* Backdrop */}
              <motion.div
                key="backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 z-40 bg-background/60 backdrop-blur-sm"
                onClick={handleClose}
              />
              {/* Modal + nav buttons — shifts up when the command bar is open so they share space */}
              <div
                style={{
                  transition: "transform 400ms cubic-bezier(0.16, 1, 0.3, 1)",
                  transform: isCommandBarOpen ? "translateY(-220px)" : "translateY(0)",
                }}
                className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none"
              >
                <div className="flex items-center gap-4">
                  {/* Previous button */}
                  <button
                    onClick={goToPrev}
                    disabled={selectedIndex <= 0}
                    className={cn(
                      "pointer-events-auto flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-border/50 bg-card/90 backdrop-blur-sm shadow-lg transition-all cursor-pointer",
                      selectedIndex <= 0
                        ? "opacity-0 pointer-events-none"
                        : "opacity-100 hover:bg-card hover:scale-105 hover:shadow-xl active:scale-95"
                    )}
                  >
                    <ChevronLeft className="h-9 w-9 text-foreground/60" />
                  </button>

                  {/* Modal card */}
                  <motion.div
                    key={selectedSignal.id}
                    layoutId={`card-${selectedSignal.id}`}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 35,
                      mass: 0.5,
                    }}
                    style={{ borderRadius: 16 }}
                    className="pointer-events-auto flex flex-col w-[720px] max-h-[calc(100vh-6rem)] shadow-2xl shadow-black/20 ring-1 ring-border/50 overflow-hidden bg-card"
                  >
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1, delay: 0.05 }}
                      className="h-full"
                    >
                      <SignalDetail
                        signal={selectedSignal}
                        onClose={handleClose}
                      />
                    </motion.div>
                  </motion.div>

                  {/* Next button */}
                  <button
                    onClick={goToNext}
                    disabled={selectedIndex >= visibleSignals.length - 1}
                    className={cn(
                      "pointer-events-auto flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-border/50 bg-card/90 backdrop-blur-sm shadow-lg transition-all cursor-pointer",
                      selectedIndex >= visibleSignals.length - 1
                        ? "opacity-0 pointer-events-none"
                        : "opacity-100 hover:bg-card hover:scale-105 hover:shadow-xl active:scale-95"
                    )}
                  >
                    <ChevronRight className="h-9 w-9 text-foreground/60" />
                  </button>
                </div>
              </div>
            </>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}

export default function MyTeamPage() {
  return (
    <CardStateProvider>
      <MyTeamPageInner />
    </CardStateProvider>
  );
}
