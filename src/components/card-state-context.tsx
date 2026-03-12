"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Signal, CardState } from "@/data/signals";

export type RuntimeCardState = CardState | "dismissed";

interface CardStateContextValue {
  getCardState: (signalId: string) => RuntimeCardState;
  dismiss: (signalId: string) => void;
  undoDismiss: (signalId: string) => void;
  markReviewed: (signalId: string) => void;
  sendFeedback: (signalId: string, type: "more" | "less" | "never") => void;
  feedbackGiven: Record<string, "more" | "less" | "never">;
  initializeSignals: (signals: Signal[]) => void;
  selectedSignalId: string | null;
  selectSignal: (signalId: string | null) => void;
}

const CardStateContext = createContext<CardStateContextValue | null>(null);

export function useCardState() {
  const ctx = useContext(CardStateContext);
  if (!ctx)
    throw new Error("useCardState must be used within CardStateProvider");
  return ctx;
}

export function CardStateProvider({ children }: { children: ReactNode }) {
  const [stateOverrides, setStateOverrides] = useState<
    Record<string, RuntimeCardState>
  >({});
  const [initialStates, setInitialStates] = useState<
    Record<string, CardState>
  >({});
  const [feedbackGiven, setFeedbackGiven] = useState<
    Record<string, "more" | "less" | "never">
  >({});
  const [selectedSignalId, setSelectedSignalId] = useState<string | null>(null);

  const selectSignal = useCallback((signalId: string | null) => {
    setSelectedSignalId(signalId);
  }, []);

  const initializeSignals = useCallback((signals: Signal[]) => {
    const states: Record<string, CardState> = {};
    for (const signal of signals) {
      states[signal.id] = signal.cardState;
    }
    setInitialStates(states);
  }, []);

  const getCardState = useCallback(
    (signalId: string): RuntimeCardState => {
      return stateOverrides[signalId] ?? initialStates[signalId] ?? "active";
    },
    [stateOverrides, initialStates]
  );

  const dismiss = useCallback((signalId: string) => {
    setStateOverrides((prev) => ({ ...prev, [signalId]: "dismissed" }));
  }, []);

  const undoDismiss = useCallback((signalId: string) => {
    setStateOverrides((prev) => {
      const next = { ...prev };
      delete next[signalId];
      return next;
    });
  }, []);

  const markReviewed = useCallback((signalId: string) => {
    setStateOverrides((prev) => ({ ...prev, [signalId]: "done_by_ai" }));
  }, []);

  const sendFeedback = useCallback(
    (signalId: string, type: "more" | "less" | "never") => {
      setFeedbackGiven((prev) => ({ ...prev, [signalId]: type }));
    },
    []
  );

  return (
    <CardStateContext.Provider
      value={{
        getCardState,
        dismiss,
        undoDismiss,
        markReviewed,
        sendFeedback,
        feedbackGiven,
        initializeSignals,
        selectedSignalId,
        selectSignal,
      }}
    >
      {children}
    </CardStateContext.Provider>
  );
}
