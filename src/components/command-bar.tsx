"use client";

import { useRef, useEffect } from "react";
import { Brain, ArrowUp, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCommandBar } from "@/components/command-bar-context";
import { getSuggestedQuestions } from "@/data/signal-chat-data";
import { useState } from "react";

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

  const suggestedQuestions = activeSignal
    ? getSuggestedQuestions(activeSignal.id)
    : [];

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
          className="pointer-events-auto flex items-center gap-3 rounded-full border border-border bg-card/80 px-5 py-3 shadow-lg backdrop-blur-sm transition-all hover:shadow-xl hover:border-signal-purple/20 hover:shadow-signal-purple/5"
        >
          <Sparkles className="h-4 w-4 text-signal-purple" />
          <span className="text-sm text-muted-foreground">
            Ask Workleap AI...
          </span>
          <kbd className="ml-2 rounded-md border border-border bg-secondary/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            ⌘K
          </kbd>
        </button>
      </div>
    );
  }

  // Active state
  return (
    <>
      {/* Backdrop — transparent click-to-close layer */}
      <div
        className="absolute inset-0"
        onClick={close}
      />

      {/* Command bar */}
      <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center px-8 animate-in slide-in-from-bottom-2 fade-in-0 duration-200">
        <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border/60 bg-card shadow-2xl shadow-black/8 dark:shadow-black/30">
          {/* Context chip + messages panel */}
          {(activeSignal || messages.length > 0) && (
            <div>
              {/* Context chip */}
              {activeSignal && (
                <div className="px-5 pt-4 pb-1">
                  <div className="inline-flex items-center gap-2 rounded-full border border-signal-purple/15 bg-signal-purple/5 px-3 py-1.5 text-[12px]">
                    <Brain className="h-3 w-3 shrink-0 text-signal-purple/60" />
                    <span className="max-w-[400px] truncate text-signal-purple/70">
                      {activeSignal.title}
                    </span>
                    <button
                      onClick={clearContext}
                      className="shrink-0 rounded-full p-0.5 text-signal-purple/30 transition-colors hover:bg-signal-purple/10 hover:text-signal-purple/60"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )}

              {/* Suggested questions */}
              {messages.length === 0 &&
                activeSignal &&
                suggestedQuestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 px-5 pt-3 pb-2">
                    {suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        onClick={() => handleSubmit(q)}
                        className="rounded-full border border-border bg-secondary/50 px-3 py-1.5 text-[12px] text-foreground/60 transition-all hover:bg-secondary hover:text-foreground/80"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

              {/* Messages */}
              {messages.length > 0 && (
                <div className="max-h-[360px] overflow-y-auto px-5 pt-3 pb-1">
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
              )}
            </div>
          )}

          {/* Input area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(input);
            }}
            className="flex items-center gap-3 p-3"
          >
            <div className="flex flex-1 items-center gap-3 rounded-xl border border-border/60 bg-secondary/30 px-4 py-2.5 transition-colors focus-within:border-signal-purple/25 focus-within:bg-secondary/50">
              <Sparkles className="h-4 w-4 shrink-0 text-signal-purple/50" />
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  activeSignal
                    ? "Ask about this signal..."
                    : "Ask Workleap AI anything..."
                }
                disabled={isTyping}
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none disabled:opacity-50"
              />
            </div>
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-signal-purple text-white transition-all hover:bg-signal-purple/90 disabled:opacity-30 disabled:hover:bg-signal-purple"
            >
              <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
