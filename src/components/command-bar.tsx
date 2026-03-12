"use client";

import { useRef, useEffect, useCallback } from "react";
import { Brain, ArrowUp, Sparkles, X, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCommandBar } from "@/components/command-bar-context";
import { getSuggestedQuestions } from "@/data/signal-chat-data";
import { useState } from "react";

/**
 * Custom spring animation hook. Runs a real spring physics simulation
 * via requestAnimationFrame — no libraries, no weird curves.
 *
 * Animates from 0 → 1. Apply the progress value however you like.
 * Returns refs to attach to each element + a trigger function.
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

    // Reverse order: bottom items (closest to input) animate first
    const reversed = [...elements].reverse();

    reversed.forEach((el, staggerIndex) => {
      // Initial state — collapsed down to the input origin
      // Use 0.01 instead of 0 so backdrop-blur compositing stays active
      el.style.opacity = "0.01";
      el.style.transform = "translateY(40px) scale(0.98)";

      const delay = staggerIndex * staggerMs;

      setTimeout(() => {
        let position = 0; // 0 = start, 1 = end
        let velocity = 0;
        let lastTime = performance.now();

        const tick = (now: number) => {
          const dt = Math.min((now - lastTime) / 1000, 0.032); // cap at ~30fps min
          lastTime = now;

          // Spring force: F = -k * (x - 1) - c * v
          const displacement = position - 1;
          const springForce = -stiffness * displacement;
          const dampingForce = -damping * velocity;
          const acceleration = (springForce + dampingForce) / mass;

          velocity += acceleration * dt;
          position += velocity * dt;

          // Apply
          const y = (1 - position) * 40;
          const scale = 0.98 + position * 0.02;
          el.style.opacity = String(Math.min(Math.max(position, 0), 1));
          el.style.transform = `translateY(${y}px) scale(${scale})`;

          // Stop when settled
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

  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = activeSignal
    ? getSuggestedQuestions(activeSignal.id)
    : [];

  // Total animated items: suggested questions + context chip (if signal active)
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
      // Run on next frame so refs are attached
      requestAnimationFrame(() => animatePrompts());
    }
  }, [isOpen, activeSignal, messages.length, animatePrompts]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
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

  // Idle pill
  if (!isOpen) {
    return (
      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
        <button
          onClick={() => open()}
          className="pointer-events-auto flex items-center gap-3.5 rounded-full border border-border bg-card px-7 py-4 shadow-xl shadow-black/[0.08] backdrop-blur-md transition-all hover:shadow-2xl hover:border-signal-purple/30 hover:scale-[1.02] dark:shadow-black/30 dark:hover:shadow-black/40"
        >
          <Sparkles className="h-5 w-5 text-signal-purple" />
          <span className="text-base text-foreground/70">
            Talk to Workleap...
          </span>
          <kbd className="ml-2 rounded-md border border-border bg-secondary/80 px-2 py-1 text-[11px] font-medium text-muted-foreground">
            ⌘K
          </kbd>
        </button>
      </div>
    );
  }

  // Active state — no backdrop overlay, doesn't block scroll
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center px-8">
      <div ref={barRef} className="pointer-events-auto w-full max-w-3xl flex flex-col items-stretch gap-2">
        {/* Context chip + suggested questions */}
        {activeSignal && messages.length === 0 && (
          <div className="flex flex-col gap-1.5 pl-1">
            {/* Context attachment chip */}
            <div ref={setPromptRef(0)} className="self-start opacity-[0.01]">
              <div className="inline-flex items-center gap-2.5 rounded-xl border border-dashed border-foreground/[0.08] bg-foreground/[0.03] dark:bg-white/[0.04] backdrop-blur-xl px-4 py-3 text-base">
                <Paperclip className="h-3 w-3 shrink-0 text-foreground/25" />
                <span className="max-w-[400px] truncate text-foreground/40 font-medium">
                  {activeSignal.title}
                </span>
                <button
                  onClick={clearContext}
                  className="shrink-0 rounded-full p-1 text-foreground/20 backdrop-blur-sm transition-colors hover:bg-foreground/10 hover:text-foreground/50"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Suggested questions */}
            {suggestedQuestions.map((q, i) => (
              <button
                key={q}
                ref={setPromptRef(i + 1)}
                onClick={() => handleSubmit(q)}
                className="cursor-pointer self-start rounded-xl border border-foreground/[0.1] bg-card/90 dark:bg-white/[0.07] backdrop-blur-md px-4 py-3 text-base text-foreground/60 shadow-md opacity-0 transition-[background-color,color,border-color,box-shadow] hover:bg-foreground/[0.04] dark:hover:bg-white/[0.10] hover:text-foreground/75 hover:shadow-lg"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Context chip only (when messages exist) */}
        {activeSignal && messages.length > 0 && (
          <div className="flex justify-start pl-1">
            <div className="inline-flex items-center gap-2.5 rounded-xl border border-dashed border-foreground/[0.08] bg-foreground/[0.03] dark:bg-white/[0.04] backdrop-blur-xl px-4 py-3 text-base">
              <Paperclip className="h-3 w-3 shrink-0 text-foreground/25" />
              <span className="max-w-[400px] truncate text-foreground/40 font-medium">
                {activeSignal.title}
              </span>
              <button
                onClick={clearContext}
                className="shrink-0 rounded-full p-1 text-foreground/20 backdrop-blur-sm transition-colors hover:bg-foreground/10 hover:text-foreground/50"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        {/* Messages panel — only when there are messages */}
        {messages.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-foreground/[0.08] bg-card/80 dark:bg-card/90 backdrop-blur-xl shadow-lg">
            <div className="max-h-[360px] overflow-y-auto px-5 py-4">
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex gap-3",
                      msg.role === "user" && "justify-end"
                    )}
                  >
                    {msg.role === "assistant" && (
                      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal-purple/10">
                        <Brain className="h-3.5 w-3.5 text-signal-purple" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] text-[13px] leading-[1.6]",
                        msg.role === "assistant"
                          ? "rounded-2xl rounded-tl-md bg-secondary/70 px-4 py-3 text-foreground/80"
                          : "rounded-2xl rounded-tr-md bg-signal-purple px-4 py-3 text-white"
                      )}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal-purple/10">
                      <Brain className="h-3.5 w-3.5 animate-pulse text-signal-purple" />
                    </div>
                    <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-secondary/70 px-4 py-3.5">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-foreground/25 [animation-delay:0ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-foreground/25 [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-foreground/25 [animation-delay:300ms]" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>
          </div>
        )}

        {/* Input area — the main bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(input);
          }}
          className="flex items-center gap-3 rounded-2xl border border-border bg-card backdrop-blur-xl p-3 shadow-xl shadow-black/[0.08] dark:shadow-black/30"
        >
          <div className="flex flex-1 items-center gap-3 rounded-xl bg-foreground/[0.04] dark:bg-black/[0.15] px-4 py-3 transition-colors focus-within:bg-foreground/[0.06] dark:focus-within:bg-black/[0.2]">
            <Sparkles className="h-5 w-5 shrink-0 text-signal-purple/50" />
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                activeSignal
                  ? "Ask about this signal..."
                  : "Talk to Workleap..."
              }
              disabled={isTyping}
              className="flex-1 bg-transparent text-base text-foreground placeholder:text-foreground/30 focus:outline-none disabled:opacity-50"
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-signal-purple text-white transition-all hover:bg-signal-purple/90 disabled:opacity-30 disabled:hover:bg-signal-purple"
          >
            <ArrowUp className="h-4.5 w-4.5" strokeWidth={2.5} />
          </button>
        </form>
      </div>
    </div>
  );
}
