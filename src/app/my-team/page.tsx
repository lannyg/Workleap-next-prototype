"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Check, Sparkles, X } from "lucide-react";
import { WeekTimeline } from "@/components/week-timeline";
import { DashboardWidgets } from "@/components/dashboard-widgets";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant = "delivered" | "narrated" | "feed";

// ─── Mock data ────────────────────────────────────────────────────────────────

const ZONE1_ITEMS = [
  {
    id: "z1-1",
    borderClass: "border-l-2 border-signal-amber",
    title: "Jordan may be stretched too thin",
    context: "Meetings doubled, one goal at risk",
    detail: "Sprint velocity dropped 30% this week and he flagged burnout risk in his last check-in.",
    cta: "View Jordan",
  },
  {
    id: "z1-2",
    borderClass: "border-l-2 border-[var(--sidebar-primary)]",
    title: "Review the recognition draft for Nina",
    context: "Ready to personalize and send",
    detail: "The draft references her test automation framework shipping on Thursday — one personalization step before sending.",
    cta: "Review & send →",
  },
];

const ZONE2_ITEMS = [
  {
    id: "z2-1",
    title: "Marcus and Priya may have a communication gap forming",
    context: "Different expectations surfaced in recent surveys",
    severity: "Above average for teams your size",
    askQuestion: "Tell me more about the communication gap between Marcus and Priya",
  },
  {
    id: "z2-2",
    title: "Alex is getting pulled into work outside his core role",
    context: "3 tasks flagged outside core responsibilities this week",
    severity: "3 of 5 tracked tasks outside core role this week",
    askQuestion: "What's pulling Alex outside his core role and what should I do about it?",
  },
  {
    id: "z2-3",
    title: "Clarity of expectations declining across your team",
    context: "eNPS question scores dropped 8 points vs last month",
    severity: null,
    askQuestion: "Why is clarity of expectations declining and what can I do this week?",
  },
];

const ZONE3_ITEMS = [
  {
    id: "z3-1",
    title: "Added talking points to your 1:1 with Marcus",
    context: "Release timeline + Priya communication gap",
  },
  {
    id: "z3-2",
    title: "Org Health brief ready for this week",
    context: "3 signals worth your attention",
  },
];

const ZONE3_LS_KEY = "wl-zone3-open";

const INTRO_COPY =
  "Jordan and Nina need your attention this week. I\u2019ve also flagged 3 signals worth a look, and handled 2 things while you were out.";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function focusAIInputWithQuestion(question: string) {
  const input = document.querySelector<HTMLInputElement>(
    'input[placeholder="Talk to Workleap..."]'
  );
  if (!input) return;
  const nativeSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set;
  nativeSetter?.call(input, question);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.focus();
}

// ─── Zone label ───────────────────────────────────────────────────────────────

function ZoneLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.10em] text-foreground/40">
      {children}
    </p>
  );
}

// ─── Sender row ───────────────────────────────────────────────────────────────

function SenderRow({ timestamp = "Today, 7:02 AM" }: { timestamp?: string }) {
  return (
    <div className="mb-2 flex items-center gap-1.5">
      <Sparkles className="h-4 w-4 text-muted-foreground/60" />
      <span className="text-xs text-muted-foreground">Workleap</span>
      <span className="ml-auto text-xs text-muted-foreground">{timestamp}</span>
    </div>
  );
}

// ─── Undo toast (same design as notification tray dismiss toast) ───────────────

function BriefUndoToast({ onUndo }: { onUndo: () => void }) {
  const [barActive, setBarActive] = useState(false);
  const [mounted, setMounted]     = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useLayoutEffect(() => {
    let outer: number;
    let inner: number;
    outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setBarActive(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  const toast = (
    <div
      className="relative w-[320px] overflow-hidden rounded-xl border border-foreground/[0.10] bg-white shadow-lg dark:bg-[#1c1f35]"
      style={{ position: "fixed", bottom: 24, right: 24, zIndex: 70 }}
    >
      <div className="flex items-center justify-between px-3 py-2.5">
        <span className="text-sm text-foreground/70">Item removed</span>
        <button
          onClick={onUndo}
          className="ml-4 text-sm font-medium text-[var(--sidebar-primary)] hover:underline"
        >
          Undo
        </button>
      </div>
      <div
        style={{
          width: barActive ? "0%" : "100%",
          transition: barActive ? "width 4000ms linear" : "none",
          borderRadius: "0 0 inherit inherit",
        }}
        className="absolute bottom-0 left-0 h-[3px] bg-[var(--sidebar-primary)]"
      />
    </div>
  );

  if (!mounted) return null;
  return createPortal(toast, document.body);
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MyTeamPage() {
  const { activeUser } = useUser();

  const [variant, setVariant]         = useState<Variant>("delivered");
  const [zone3Open, setZone3Open]     = useState(true);
  const [zone3Mounted, setZone3Mounted] = useState(false);

  // Dismiss state
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [lastDismissed, setLastDismissed] = useState<string | null>(null);
  const [undoKey, setUndoKey]           = useState(0);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(ZONE3_LS_KEY);
    if (saved === "false") setZone3Open(false);
    setZone3Mounted(true);
  }, []);

  const toggleZone3 = () => {
    const next = !zone3Open;
    setZone3Open(next);
    localStorage.setItem(ZONE3_LS_KEY, String(next));
  };

  const handleDismissRow = (id: string) => {
    setDismissedIds((prev) => new Set([...prev, id]));
    setLastDismissed(id);
    setUndoKey((k) => k + 1);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => setLastDismissed(null), 4000);
  };

  const handleUndoDismiss = () => {
    if (lastDismissed) {
      setDismissedIds((prev) => {
        const next = new Set(prev);
        next.delete(lastDismissed);
        return next;
      });
      setLastDismissed(null);
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    }
  };

  // ── Shared row renderers ──────────────────────────────────────────────────
  // Fix 4: Zone 2 + Zone 3 rows have no borderClass
  // Fix 5: Zone 1 rows always show detail, no chevron
  // Fix 6: every row has a dismiss X button (group-hover)

  const renderZone1 = () =>
    ZONE1_ITEMS.filter((item) => !dismissedIds.has(item.id)).map((item, i, arr) => (
      <div
        key={item.id}
        className={cn(
          "group flex items-start py-4 pl-3 transition-colors hover:bg-foreground/[0.02]",
          item.borderClass,
          i < arr.length - 1 && "border-b border-foreground/[0.06]"
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium text-foreground leading-snug">
            {item.title}
          </p>
          <p className="text-[13px] font-normal text-foreground/60 leading-snug mt-0.5">
            {item.context}
          </p>
          <p className="text-[13px] font-normal text-foreground/60 leading-relaxed mt-0.5">
            {item.detail}
          </p>
        </div>
        <button className="mx-3 shrink-0 self-start rounded-full border border-foreground/[0.12] bg-foreground/[0.06] px-4 py-2 text-[14px] font-medium text-foreground transition-colors hover:border-foreground/[0.25]">
          {item.cta}
        </button>
        <button
          onClick={() => handleDismissRow(item.id)}
          className="shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-muted-foreground hover:text-foreground"
          aria-label="Dismiss"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    ));

  const renderZone2 = () =>
    ZONE2_ITEMS.filter((item) => !dismissedIds.has(item.id)).map((item, i, arr) => (
      <div
        key={item.id}
        className={cn(
          "group flex items-start py-4",
          i < arr.length - 1 && "border-b border-foreground/[0.06]"
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium text-foreground/75 leading-snug">
            {item.title}
          </p>
          <p className="text-[13px] font-normal text-foreground/60 leading-snug mt-0.5">
            {item.context}
          </p>
          {item.severity && (
            <p className="mt-0.5 text-[13px] text-signal-amber">{item.severity}</p>
          )}
        </div>
        <button
          onClick={() => focusAIInputWithQuestion(item.askQuestion)}
          className="mx-3 shrink-0 self-start mt-0.5 cursor-pointer text-[13px] font-medium text-[var(--sidebar-primary)] hover:underline"
        >
          Ask Workleap →
        </button>
        <button
          onClick={() => handleDismissRow(item.id)}
          className="shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-muted-foreground hover:text-foreground"
          aria-label="Dismiss"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    ));

  const renderZone3 = () => (
    <>
      {(!zone3Mounted || zone3Open) && (
        <div>
          {ZONE3_ITEMS.filter((item) => !dismissedIds.has(item.id)).map((item, i, arr) => (
            <div
              key={item.id}
              className={cn(
                "group flex items-center py-4",
                i < arr.length - 1 && "border-b border-foreground/[0.06]"
              )}
            >
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium text-foreground/55 leading-snug">
                  {item.title}
                </p>
                <p className="truncate text-[13px] font-normal text-foreground/60 leading-snug mt-0.5">
                  {item.context}
                </p>
              </div>
              <div className="mx-3 flex shrink-0 items-center gap-1 text-[12px] font-medium text-foreground/50 uppercase tracking-wide">
                <Check className="h-3 w-3" />
                Done
              </div>
              <button
                onClick={() => handleDismissRow(item.id)}
                className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-muted-foreground hover:text-foreground"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="mt-2">
        <button
          onClick={toggleZone3}
          className="text-[12px] text-muted-foreground/35 transition-colors hover:text-muted-foreground"
        >
          {zone3Open ? "↑ Hide" : `↓ Show more`}
        </button>
      </div>
    </>
  );

  // ── Variation A — Delivered ───────────────────────────────────────────────
  // Fix 1: explicit dark header bg + white text
  // Fix 2: text-3xl greeting, mt-3
  // Fix 3: speech bubble pointer, rounded-bl-none on card

  const VariationA = (
    <div className="rounded-t-2xl rounded-tr-2xl rounded-br-2xl rounded-bl-none border border-border bg-card">
      {/* Card header — dark agent panel with speech bubble pointer */}
      <div
        className="relative rounded-t-2xl px-6 py-5"
        style={{ backgroundColor: "var(--sidebar-accent, #1e1f2e)" }}
      >
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-white/50" />
          <span className="text-xs text-white/50">Workleap</span>
          <span className="ml-auto text-xs text-white/50">Today, 7:02 AM</span>
        </div>
        <p className="mt-3 text-3xl font-serif font-normal text-white leading-snug">
          Good morning, {activeUser.manager.firstName}
        </p>
        <p className="mt-1 text-sm text-white/75 leading-relaxed">{INTRO_COPY}</p>

        {/* Speech bubble tail — points down-left */}
        <div
          style={{
            position: "absolute",
            bottom: "-10px",
            left: "24px",
            width: 0,
            height: 0,
            borderLeft: "10px solid transparent",
            borderRight: "0px solid transparent",
            borderTop: "10px solid var(--sidebar-accent, #1e1f2e)",
          }}
        />
      </div>

      {/* Card body */}
      <div className="px-6 py-6">
        {renderZone1()}
        <div className="border-t border-border my-4" />
        <ZoneLabel>On your radar</ZoneLabel>
        {renderZone2()}
        <div className="border-t border-border my-4" />
        <ZoneLabel>Handled by Workleap</ZoneLabel>
        {renderZone3()}
      </div>
    </div>
  );

  // ── Variation B — Narrated ────────────────────────────────────────────────

  const VariationB = (
    <div>
      <SenderRow />
      <div className="w-full rounded-tr-2xl rounded-br-2xl rounded-bl-2xl rounded-tl-sm bg-sidebar-accent px-5 py-4">
        <p className="text-xl font-serif leading-snug text-sidebar-accent-foreground">
          Good morning, {activeUser.manager.firstName}
        </p>
        <p className="mt-2 text-sm font-normal text-sidebar-accent-foreground/80 leading-relaxed">
          {INTRO_COPY}
        </p>
      </div>
      <div
        className="ml-[20px] w-[2px] bg-[var(--sidebar-primary)]/30"
        style={{ height: "24px" }}
      />
      <div className="border-l-2 border-[var(--sidebar-primary)]/20 pl-4">
        {renderZone1()}
      </div>
      <div className="mt-8 border-t border-foreground/[0.06] pt-6">
        <ZoneLabel>On your radar</ZoneLabel>
        {renderZone2()}
      </div>
      <div className="mt-8 border-t border-foreground/[0.06] pt-6">
        <ZoneLabel>Handled by Workleap</ZoneLabel>
        {renderZone3()}
      </div>
    </div>
  );

  // ── Variation C — Feed ────────────────────────────────────────────────────

  const VariationC = (
    <div>
      <p className="text-2xl font-serif text-foreground leading-snug">
        Good morning, {activeUser.manager.firstName}
      </p>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{INTRO_COPY}</p>
      <div className="mt-6">
        <SenderRow timestamp="Today, 7:02 AM" />
        <div className="rounded-2xl border border-border bg-card px-5 py-4">
          <ZoneLabel>Act on these</ZoneLabel>
          {renderZone1()}
        </div>
      </div>
      <div className="mt-3">
        <SenderRow timestamp="Today, 7:02 AM" />
        <div className="rounded-2xl border border-border bg-card px-5 py-4">
          <ZoneLabel>On your radar</ZoneLabel>
          {renderZone2()}
        </div>
      </div>
      <div className="mt-3">
        <SenderRow timestamp="Today, 7:03 AM" />
        <div className="rounded-2xl border border-border bg-card px-5 py-4">
          <ZoneLabel>Handled by Workleap</ZoneLabel>
          {renderZone3()}
        </div>
      </div>
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────────

  const VARIANTS: { id: Variant; label: string }[] = [
    { id: "delivered", label: "Delivered" },
    { id: "narrated",  label: "Narrated"  },
    { id: "feed",      label: "Feed"      },
  ];

  return (
    <div className="flex h-full overflow-y-auto">
      <div className="w-full">
        <div className="mx-auto max-w-3xl px-8 pt-20 pb-32">

          {/* Variant toggle */}
          <div className="mb-6 flex justify-end">
            <div className="flex items-center gap-0.5 rounded-full border border-foreground/[0.10] bg-foreground/[0.03] p-0.5">
              {VARIANTS.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setVariant(id)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    variant === id
                      ? "bg-[var(--sidebar-primary)]/10 text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Brief */}
          <div key={variant} className="animate-in fade-in duration-200">
            {variant === "delivered" && VariationA}
            {variant === "narrated"  && VariationB}
            {variant === "feed"      && VariationC}
          </div>

        </div>

        <div className="mx-auto max-w-4xl mt-8">
          <WeekTimeline />
        </div>
        <div className="mx-auto max-w-4xl pb-40">
          <DashboardWidgets />
        </div>
      </div>

      {/* Undo toast */}
      {lastDismissed && (
        <BriefUndoToast key={undoKey} onUndo={handleUndoDismiss} />
      )}
    </div>
  );
}
