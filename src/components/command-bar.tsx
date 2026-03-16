"use client";

import { useRef, useEffect, useCallback } from "react";
import { Brain, ArrowUp, Sparkles, X, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCommandBar } from "@/components/command-bar-context";
import { useUser } from "@/components/user-context";
import { useState } from "react";

/**
 * Custom spring animation hook. Runs a real spring physics simulation
 * via requestAnimationFrame — no libraries, no weird curves.
 */
function useSpringEntrance(
  count: number,
  opts: {
    stiffness?: number;
    damping?: number;
    mass?: number;
    staggerMs?: number;
  } = {}
) {
  const {
    stiffness = 220,
    damping = 18,
    mass = 0.6,
    staggerMs = 25,
  } = opts;

  const refs = useRef<(HTMLElement | null)[]>([]);
  const setRef = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      refs.current[index] = el;
    },
    []
  );

  const animate = useCallback(() => {
    const elements = refs.current.filter(Boolean) as HTMLElement[];
    if (elements.length === 0) return;

    const reversed = [...elements].reverse();

    reversed.forEach((el, staggerIndex) => {
      el.style.opacity = "0.01";
      el.style.transform = "translateY(40px) scale(0.98)";

      const delay = staggerIndex * staggerMs;

      setTimeout(() => {
        let position = 0;
        let velocity = 0;
        let lastTime = performance.now();

        const tick = (now: number) => {
          const dt = Math.min((now - lastTime) / 1000, 0.032);
          lastTime = now;

          const displacement = position - 1;
          const springForce = -stiffness * displacement;
          const dampingForce = -damping * velocity;
          const acceleration = (springForce + dampingForce) / mass;

          velocity += acceleration * dt;
          position += velocity * dt;

          const y = (1 - position) * 40;
          const scale = 0.98 + position * 0.02;
          el.style.opacity = String(Math.min(Math.max(position, 0), 1));
          el.style.transform = `translateY(${y}px) scale(${scale})`;

          if (Math.abs(velocity) < 0.01 && Math.abs(displacement) < 0.001) {
            el.style.opacity = "1";
            el.style.transform = "translateY(0px) scale(1)";
            return;
          }

          requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      }, delay);
    });
  }, [stiffness, damping, mass, staggerMs]);

  return { setRef, animate };
}

export function CommandBar() {
  const {
    isOpen,
    activeSignal,
    messages,
    isTyping,
    open,
    close,
    clearContext,
    sendMessage,
  } = useCommandBar();

  const { getSuggestedQuestions } = useUser();
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = activeSignal
    ? getSuggestedQuestions(activeSignal.id)
    : [];

  const animatedItemCount = activeSignal
    ? suggestedQuestions.length + 1
    : 0;

  const { setRef: setPromptRef, animate: animatePrompts } = useSpringEntrance(
    animatedItemCount,
    { stiffness: 220, damping: 18, mass: 0.6, staggerMs: 25 }
  );

  // Trigger entrance animation when command bar opens with a signal
  useEffect(() => {
    if (isOpen && activeSignal && messages.length === 0) {
      requestAnimationFrame(() => animatePrompts());
    }
  }, [isOpen, activeSignal, messages.length, animatePrompts]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 350);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, close]);

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        close();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, close]);

  const handleSubmit = (text: string) => {
    if (!text.trim() || isTyping) return;
    sendMessage(text.trim());
    setInput("");
  };

  // The easing curve used throughout
  const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 z-[60] flex justify-center px-8">
      <div
        ref={barRef}
        className={cn(
          "pointer-events-auto flex flex-col items-stretch w-full max-w-3xl",
          isOpen && "gap-2"
        )}
      >
        {/* Context chip + suggested questions — only when open with signal */}
        {isOpen && activeSignal && messages.length === 0 && (
          <div className="flex flex-col gap-1.5 pl-1">
            <div ref={setPromptRef(0)} className="self-start inline-flex items-center gap-2 rounded-lg border border-dashed border-foreground/[0.08] bg-black/[0.15] dark:bg-black/[0.35] backdrop-blur-xl px-3 py-2 text-sm opacity-[0.01]">
              <Paperclip className="h-3 w-3 shrink-0 text-foreground/30" />
              <span className="max-w-[400px] truncate text-foreground/45 font-medium">
                {activeSignal.title}
              </span>
              <button
                onClick={clearContext}
                className="shrink-0 rounded-full p-0.5 text-foreground/25 transition-colors hover:bg-foreground/10 hover:text-foreground/50"
              >
                <X className="h-3 w-3" />
              </button>
            </div>

            {suggestedQuestions.map((q, i) => (
              <button
                key={q}
                ref={setPromptRef(i + 1)}
                onClick={() => handleSubmit(q)}
                className="cursor-pointer self-start rounded-xl border border-foreground/[0.15] bg-foreground/[0.06] dark:bg-black/[0.4] backdrop-blur-md px-4 py-3 text-base text-foreground/75 dark:text-foreground/80 shadow-xl shadow-black/[0.08] dark:shadow-black/30 opacity-0 transition-[background-color,color,border-color,box-shadow] hover:bg-foreground/[0.10] dark:hover:bg-black/[0.5] hover:text-foreground/90 hover:shadow-2xl"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Context chip only (when messages exist) */}
        {isOpen && activeSignal && messages.length > 0 && (
          <div className="flex justify-start pl-1">
            <div className="inline-flex items-center gap-2 rounded-lg border border-dashed border-foreground/[0.08] bg-black/[0.15] dark:bg-black/[0.35] backdrop-blur-xl px-3 py-2 text-sm">
              <Paperclip className="h-3 w-3 shrink-0 text-foreground/30" />
              <span className="max-w-[400px] truncate text-foreground/45 font-medium">
                {activeSignal.title}
              </span>
              <button
                onClick={clearContext}
                className="shrink-0 rounded-full p-0.5 text-foreground/25 transition-colors hover:bg-foreground/10 hover:text-foreground/50"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        {/* Messages panel */}
        {isOpen && messages.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-foreground/[0.06] bg-card/80 dark:bg-black/60 dark:border-white/[0.06] backdrop-blur-2xl shadow-2xl dark:shadow-black/50">
            <div className="max-h-[420px] overflow-y-auto px-5 py-5">
              <div className="space-y-5">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex gap-3",
                      msg.role === "user" && "justify-end"
                    )}
                  >
                    {msg.role === "assistant" && (
                      <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-signal-purple/10 dark:bg-signal-purple/15">
                        <Brain className="h-4 w-4 text-signal-purple" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] text-[15px] leading-[1.65]",
                        msg.role === "assistant"
                          ? "rounded-2xl rounded-tl-md bg-secondary/70 dark:bg-white/[0.06] px-4 py-3 text-foreground/85 dark:text-foreground/90"
                          : "rounded-2xl rounded-tr-md bg-signal-purple px-4 py-3 text-white"
                      )}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex items-start gap-3">
                    <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-signal-purple/10 dark:bg-signal-purple/15">
                      <Brain className="h-4 w-4 animate-pulse text-signal-purple" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-secondary/70 dark:bg-white/[0.06] px-4 py-4">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-foreground/25 [animation-delay:0ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-foreground/25 [animation-delay:150ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-foreground/25 [animation-delay:300ms]" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>
          </div>
        )}

        {/*
          Morphing bar — wrapper handles center-origin width transition,
          form inside is always full-width within the wrapper.
        */}
        <div
          style={{ transition: `max-width 300ms ${ease}` }}
          className={cn(
            "mx-auto w-full",
            isOpen ? "max-w-full" : "max-w-[280px]"
          )}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(input);
            }}
            onClick={() => { if (!isOpen) open(); }}
            style={{ borderRadius: isOpen ? '1rem' : '9999px', transition: `border-radius 300ms ${ease}, padding 300ms ${ease}, background-color 150ms ${ease}, border-color 150ms ${ease}, box-shadow 150ms ${ease}, transform 75ms ${ease}` }}
            className={cn(
              "relative flex items-center w-full h-14 border border-foreground/[0.15] bg-foreground/[0.06] dark:bg-black/[0.4] backdrop-blur-md shadow-xl shadow-black/[0.08] dark:shadow-black/30 gap-3",
              isOpen
                ? "px-3"
                : "px-5 cursor-pointer hover:shadow-2xl hover:bg-foreground/[0.10] dark:hover:bg-black/[0.5] hover:border-signal-purple/30 hover:scale-[1.02]"
            )}
          >
            <div className="flex flex-1 items-center gap-3 min-w-0 px-1">
              <Sparkles
                style={{ transition: `color 300ms ${ease}` }}
                className={cn(
                  "h-5 w-5 shrink-0",
                  isOpen ? "text-signal-purple/50" : "text-signal-purple"
                )}
              />
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isOpen && activeSignal
                    ? "Ask about this signal..."
                    : "Talk to Workleap..."
                }
                disabled={isTyping || !isOpen}
                style={{ transition: `color 300ms ${ease}` }}
                className={cn(
                  "flex-1 min-w-0 bg-transparent text-base focus:outline-none disabled:opacity-100",
                  isOpen
                    ? "text-foreground placeholder:text-foreground/30 cursor-text"
                    : "text-foreground/70 placeholder:text-foreground/70 cursor-pointer pointer-events-none"
                )}
              />
            </div>

            {/* ⌘K badge — visible when closed, collapses when open */}
            <div
              style={{ transition: `max-width 250ms ${ease}, opacity 200ms ${ease}` }}
              className={cn(
                "flex items-center overflow-clip shrink-0",
                isOpen
                  ? "max-w-0 opacity-0"
                  : "max-w-[60px] opacity-100"
              )}
            >
              <kbd className="whitespace-nowrap rounded-md border border-foreground/[0.1] bg-foreground/[0.04] dark:bg-black/[0.2] px-2 py-1 text-[11px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </div>

            {/* Send button — visible when open, collapses when closed */}
            <div
              style={{ transition: `max-width 250ms ${ease}, opacity 200ms ${ease}` }}
              className={cn(
                "overflow-hidden shrink-0",
                isOpen
                  ? "max-w-[40px] opacity-100"
                  : "max-w-0 opacity-0"
              )}
            >
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-signal-purple text-white transition-colors hover:bg-signal-purple/90 disabled:opacity-30 disabled:hover:bg-signal-purple"
              >
                <ArrowUp className="h-4.5 w-4.5" strokeWidth={2.5} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
