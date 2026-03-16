"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import type { Signal } from "@/data/signals";
import { useUser } from "@/components/user-context";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface CommandBarState {
  isOpen: boolean;
  activeSignal: Signal | null;
  messages: ChatMessage[];
  isTyping: boolean;
  open: (signal?: Signal) => void;
  close: () => void;
  clearContext: () => void;
  sendMessage: (text: string) => void;
}

const CommandBarContext = createContext<CommandBarState | null>(null);

export function useCommandBar() {
  const ctx = useContext(CommandBarContext);
  if (!ctx) throw new Error("useCommandBar must be used within CommandBarProvider");
  return ctx;
}

export function CommandBarProvider({ children }: { children: ReactNode }) {
  const { getChatResponse } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const [activeSignal, setActiveSignal] = useState<Signal | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  const open = useCallback((signal?: Signal) => {
    if (signal && signal.id !== activeSignal?.id) {
      setActiveSignal(signal);
      setMessages([]);
    } else if (!signal && !isOpen) {
      setActiveSignal(null);
      setMessages([]);
    }
    setIsOpen(true);
  }, [activeSignal?.id, isOpen]);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const clearContext = useCallback(() => {
    setActiveSignal(null);
    setMessages([]);
  }, []);

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim() || isTyping) return;

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: text.trim(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setIsTyping(true);

      const delay = 600 + Math.random() * 400;
      setTimeout(() => {
        const signalId = activeSignal?.id ?? "";
        const responseText = getChatResponse(signalId, text.trim());
        const assistantMessage: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: responseText,
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setIsTyping(false);
      }, delay);
    },
    [isTyping, activeSignal?.id, getChatResponse]
  );

  // Cmd/Ctrl+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <CommandBarContext.Provider
      value={{
        isOpen,
        activeSignal,
        messages,
        isTyping,
        open,
        close,
        clearContext,
        sendMessage,
      }}
    >
      {children}
    </CommandBarContext.Provider>
  );
}
