"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  ArrowUp,
  Square,
  Paperclip,
  Mic,
  Clock,
  MoreHorizontal,
  X,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCommandBar } from "@/components/command-bar-context";

// ─── Page context ──────────────────────────────────────────────────────────────

const PAGE_CONTEXT: Record<string, string> = {
  "/my-team":                  "Team Health",
  "/org-health":               "Org Health",
  "/engagement":               "Engagement",
  "/performance":              "Performance Reviews",
  "/performance/compensation": "Compensation Review",
  "/people":                   "People",
};

const PAGE_CHIPS: Record<string, string[]> = {
  "/my-team":                  ["Who needs attention?", "Prep for next 1:1", "Summarize this week"],
  "/engagement":               ["What's driving the score?", "Compare to last quarter", "Who's at risk?"],
  "/people":                   ["Who's overloaded?", "Flag disengagement risks", "Recognition opportunities"],
  "/org-health":               ["What should I focus on?", "What changed this month?", "Brief me on this page"],
  "/performance":              ["What needs my attention?", "Who's behind on reviews?", "Brief me on this page"],
  "/performance/compensation": ["What's pending approval?", "Who hasn't submitted?", "Brief me on this page"],
};

const FALLBACK_CHIPS = ["Prioritize today", "Who needs attention?", "Prep my week"];

function usePageContext() {
  const pathname = usePathname();
  return {
    label: PAGE_CONTEXT[pathname] ?? null,
    chips: PAGE_CHIPS[pathname] ?? FALLBACK_CHIPS,
  };
}

// ─── Easing constants ──────────────────────────────────────────────────────────

const EASE_OUT_QUART = "cubic-bezier(0.25, 1, 0.5, 1)";
const EASE_IN_QUART  = "cubic-bezier(0.5, 0, 0.75, 0)";

// ─── Chip button ──────────────────────────────────────────────────────────────

function ChipButton({
  label,
  index,
  onClick,
}: {
  label: string;
  index: number;
  onClick: () => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 40);
    return () => clearTimeout(t);
  }, [index]);

  return (
    <button
      onClick={onClick}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0px)" : "translateY(-4px)",
        transition: visible
          ? "opacity 160ms ease-out, transform 160ms ease-out, border-color 120ms, color 120ms"
          : "none",
      }}
      className="shrink-0 whitespace-nowrap rounded-full border border-foreground/[0.15] bg-foreground/[0.04] px-3 py-1.5 text-sm text-foreground/70 backdrop-blur-sm hover:border-[var(--sidebar-primary)]/40 hover:text-[var(--sidebar-primary)]"
    >
      {label}
    </button>
  );
}

// ─── Toolbar helpers ───────────────────────────────────────────────────────────

function ToolbarBtn({
  icon: Icon,
  label,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/60 transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
    >
      <Icon className="h-[18px] w-[18px]" />
    </button>
  );
}

// ─── Thinking indicator ────────────────────────────────────────────────────────

function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-2">
      <span
        className="h-1.5 w-1.5 rounded-full bg-[var(--sidebar-primary)] animate-pulse [animation-duration:1.2s]"
      />
      <span className="text-sm text-muted-foreground/60">Thinking...</span>
    </div>
  );
}

// ─── CommandBar ────────────────────────────────────────────────────────────────

export function CommandBar() {
  const { isOpen, messages, isTyping, open, close, sendMessage } = useCommandBar();

  const [input, setInput]             = useState("");
  const [isFocused, setIsFocused]     = useState(false);
  const [collapsing, setCollapsing]   = useState(false);
  const [sourcesOn, setSourcesOn]     = useState(false);
  const [overflowOpen, setOverflowOpen] = useState(false);

  const inputRef    = useRef<HTMLInputElement>(null);
  const scrollRef   = useRef<HTMLDivElement>(null);
  const cardRef     = useRef<HTMLDivElement>(null);
  const overflowRef = useRef<HTMLDivElement>(null);

  const { label: pageLabel, chips: pageChips } = usePageContext();

  const isExpanded = isOpen && messages.length > 0;
  const showChips  = isFocused && input.length === 0 && messages.length === 0;

  const expandDur  = collapsing ? "160ms" : "220ms";
  const expandEase = collapsing ? EASE_IN_QUART : EASE_OUT_QUART;

  // Scroll conversation to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Focus input when bar opens
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // Escape to close (overflow menu first, then bar)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (overflowOpen) { e.preventDefault(); setOverflowOpen(false); }
        else if (isOpen)  { e.preventDefault(); handleClose(); }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, overflowOpen]);

  // Click outside overflow menu
  useEffect(() => {
    if (!overflowOpen) return;
    const handler = (e: MouseEvent) => {
      if (overflowRef.current && !overflowRef.current.contains(e.target as Node)) {
        setOverflowOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [overflowOpen]);

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        handleClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setCollapsing(true);
    setTimeout(() => {
      close();
      setCollapsing(false);
      setIsFocused(false);
      setInput("");
    }, 160);
  }, [close]);

  const handleSubmit = useCallback(() => {
    if (!input.trim() || isTyping) return;
    if (!isOpen) open();
    sendMessage(input.trim());
    setInput("");
  }, [input, isTyping, isOpen, open, sendMessage]);

  const handleChipClick = useCallback(
    (chip: string) => {
      if (!isOpen) open();
      sendMessage(chip);
      setIsFocused(false);
    },
    [isOpen, open, sendMessage]
  );

  const handlePillClick = useCallback(() => {
    open();
    setTimeout(() => inputRef.current?.focus(), 60);
  }, [open]);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 z-[60] flex justify-center px-6">
      <div ref={cardRef} className="pointer-events-auto flex w-full max-w-2xl flex-col">

        {/* ── Chips — above pill, staggered entry ── */}
        {showChips && (
          <div
            className="mb-2 flex items-center gap-2 overflow-x-auto pb-1"
            style={{ scrollbarWidth: "none" }}
          >
            {pageChips.map((chip, i) => (
              <ChipButton
                key={chip}
                label={chip}
                index={i}
                onClick={() => handleChipClick(chip)}
              />
            ))}
          </div>
        )}

        {/* ── Card ── */}
        <div
          style={{
            borderRadius: isOpen ? "1rem" : "9999px",
            maxWidth: isOpen ? "100%" : "384px",
            marginInline: "auto",
            transition: [
              `border-color ${expandDur} ${expandEase}`,
              `border-radius ${expandDur} ${expandEase}`,
              `box-shadow ${expandDur} ${expandEase}`,
              `max-width ${expandDur} ${expandEase}`,
            ].join(", "),
          }}
          className={cn(
            "w-full border bg-foreground/[0.06] backdrop-blur-xl",
            isExpanded
              ? "border-foreground/[0.12] shadow-2xl"
              : isOpen
              ? "border-foreground/[0.25] shadow-lg"
              : "border-foreground/[0.12] shadow-md"
          )}
        >
          {/* ── Conversation — expands upward when messages exist ── */}
          <div
            style={{
              maxHeight: isExpanded ? "55vh" : "0px",
              transition: `max-height ${expandDur} ${expandEase}`,
            }}
            className="overflow-hidden"
          >
            <div className="flex flex-col" style={{ height: "55vh" }}>

              {/* Close button row — no label, just × top-right */}
              <div className="flex shrink-0 justify-end px-3 pt-2.5 pb-1">
                <button
                  onClick={handleClose}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground/50 transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Message list — top edge fades out via mask */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto px-4 pb-3"
                style={{
                  maskImage: "linear-gradient(to bottom, transparent 0px, black 40px)",
                  WebkitMaskImage: "linear-gradient(to bottom, transparent 0px, black 40px)",
                }}
              >
                <div className="space-y-4 pt-2">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={cn("flex gap-3", msg.role === "user" && "justify-end")}
                    >
                      {msg.role === "assistant" && (
                        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sidebar-primary)]" />
                      )}
                      <div
                        className={cn(
                          "text-[15px] leading-relaxed",
                          msg.role === "user"
                            ? "max-w-[78%] rounded-2xl bg-foreground/[0.06] px-4 py-2.5 text-foreground/85"
                            : "flex-1 text-foreground/80"
                        )}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 shrink-0 text-[var(--sidebar-primary)] opacity-60" />
                      <ThinkingIndicator />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── Row 1: spark + text input ── */}
          <div
            className={cn(
              "flex items-center gap-3 px-4",
              isOpen ? "pt-3 pb-1" : "h-[52px]",
              !isOpen && "cursor-pointer"
            )}
            onClick={!isOpen ? handlePillClick : undefined}
          >
            <Sparkles
              className={cn(
                "h-[18px] w-[18px] shrink-0 text-[var(--sidebar-primary)]",
                !isOpen && "animate-pulse [animation-duration:2.4s]"
              )}
            />
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              onFocus={() => {
                setIsFocused(true);
                if (!isOpen) open();
              }}
              onBlur={() => setTimeout(() => setIsFocused(false), 200)}
              placeholder="Talk to Workleap..."
              aria-label="Ask Workleap AI"
              className={cn(
                "min-w-0 flex-1 bg-transparent text-sm focus:outline-none",
                isOpen
                  ? "cursor-text text-foreground placeholder:text-foreground/35"
                  : "pointer-events-none cursor-pointer text-foreground/60 placeholder:text-foreground/50"
              )}
            />
            {/* ⌘K hint — resting state only */}
            {!isOpen && (
              <kbd className="pointer-events-none shrink-0 rounded border border-foreground/[0.10] bg-foreground/[0.04] px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground/40">
                ⌘K
              </kbd>
            )}
          </div>

          {/* ── Row 2: icons + send — appears on focus ── */}
          {isOpen && (
            <div className="flex items-center gap-2 px-4 pb-3">
              <ToolbarBtn icon={Paperclip} label="Attach" />
              <ToolbarBtn icon={Mic} label="Voice" />
              <div className="flex-1" />
              <ToolbarBtn icon={Clock} label="History" />
              {/* ··· overflow menu */}
              <div ref={overflowRef} className="relative">
                <button
                  onClick={() => setOverflowOpen((v) => !v)}
                  title="More"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/60 transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                >
                  <MoreHorizontal className="h-[18px] w-[18px]" />
                </button>
                {overflowOpen && (
                  <div className="absolute bottom-full right-0 mb-2 min-w-[200px] rounded-xl border border-foreground/[0.12] bg-white py-1 shadow-lg dark:bg-[#1c1f35]">
                    {["Smart Reports", "Knowledge Center"].map((item) => (
                      <button
                        key={item}
                        onClick={() => setOverflowOpen(false)}
                        className="flex w-full items-center px-3 py-2 text-sm text-foreground/80 transition-colors hover:bg-foreground/[0.06]"
                      >
                        {item}
                      </button>
                    ))}
                    <div className="mx-3 my-1 border-t border-foreground/[0.08]" />
                    <button
                      onClick={() => setSourcesOn((v) => !v)}
                      className="flex w-full items-center justify-between px-3 py-2 text-sm text-foreground/80 transition-colors hover:bg-foreground/[0.06]"
                    >
                      <span>Sources</span>
                      {sourcesOn && <Check className="h-3.5 w-3.5 text-[var(--sidebar-primary)]" />}
                    </button>
                    <div className="mx-3 my-1 border-t border-foreground/[0.08]" />
                    <button
                      onClick={() => setOverflowOpen(false)}
                      className="flex w-full items-center px-3 py-2 text-sm text-foreground/80 transition-colors hover:bg-foreground/[0.06]"
                    >
                      Preferences
                    </button>
                  </div>
                )}
              </div>
              {/* Send / Stop */}
              {isTyping ? (
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--sidebar-primary)] text-white transition-opacity hover:opacity-90"
                >
                  <Square className="h-3 w-3 fill-white" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!input.trim()}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--sidebar-primary)] text-white transition-opacity hover:opacity-90 disabled:opacity-25"
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
