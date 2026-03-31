"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Check, Clock, MoreHorizontal, Sparkles, X } from "lucide-react";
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

const HEADER_BG = "#1c1f2e";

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

// ─── Brief toast (dismiss + snooze, same design as notification tray) ─────────

interface BriefToastProps {
  message: string;
  canUndo: boolean;
  onUndo: () => void;
}

function BriefToast({ message, canUndo, onUndo }: BriefToastProps) {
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
        <span className="text-sm text-foreground/70">{message}</span>
        {canUndo && (
          <button
            onClick={onUndo}
            className="ml-4 text-sm font-medium text-[var(--sidebar-primary)] hover:underline"
          >
            Undo
          </button>
        )}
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

  const [variant, setVariant]           = useState<Variant>("delivered");
  const [zone3Open, setZone3Open]       = useState(true);
  const [zone3Mounted, setZone3Mounted] = useState(false);

  // Dismiss / snooze state
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [toastState, setToastState]     = useState<{
    key: number;
    message: string;
    canUndo: boolean;
    undoId: string | null;
  } | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Zone 2 dropdown state
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(ZONE3_LS_KEY);
    if (saved === "false") setZone3Open(false);
    setZone3Mounted(true);
  }, []);

  // Close Zone 2 dropdown on outside click
  useEffect(() => {
    if (!openMenuId) return;
    const handler = () => setOpenMenuId(null);
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [openMenuId]);

  const toggleZone3 = () => {
    const next = !zone3Open;
    setZone3Open(next);
    localStorage.setItem(ZONE3_LS_KEY, String(next));
  };

  const handleDismissRow = (id: string, type: "dismiss" | "snooze" = "dismiss") => {
    setDismissedIds((prev) => new Set([...prev, id]));
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    const canUndo = type === "dismiss";
    setToastState({
      key: (toastState?.key ?? 0) + 1,
      message: type === "snooze" ? "Snoozed for 3 days" : "Item removed",
      canUndo,
      undoId: canUndo ? id : null,
    });
    undoTimerRef.current = setTimeout(() => setToastState(null), 4000);
  };

  const handleUndoDismiss = () => {
    if (toastState?.undoId) {
      setDismissedIds((prev) => {
        const next = new Set(prev);
        next.delete(toastState.undoId!);
        return next;
      });
      setToastState(null);
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    }
  };

  // ── Shared row renderers ──────────────────────────────────────────────────

  const renderZone1 = () =>
    ZONE1_ITEMS.filter((item) => !dismissedIds.has(item.id)).map((item) => (
      // Fix 2: left/right split. Fix 3: no border-b, only left accent border.
      <div
        key={item.id}
        className={cn(
          "group flex items-start justify-between gap-3 py-3 pl-3",
          item.borderClass
        )}
      >
        {/* Left — text block */}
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

        {/* Right — CTA + dismiss */}
        <div className="flex flex-shrink-0 items-center gap-2">
          <button className="shrink-0 rounded-full border border-foreground/[0.12] bg-foreground/[0.06] px-4 py-2 text-[14px] font-medium text-foreground transition-colors hover:border-foreground/[0.25]">
            {item.cta}
          </button>
          <button
            onClick={() => handleDismissRow(item.id)}
            className="cursor-pointer p-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    ));

  const renderZone2 = () =>
    ZONE2_ITEMS.filter((item) => !dismissedIds.has(item.id)).map((item, i, arr) => (
      <div
        key={item.id}
        className={cn(
          "group flex items-start justify-between gap-3 py-4",
          i < arr.length - 1 && "border-b border-foreground/[0.06]"
        )}
      >
        {/* Left — text block */}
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

        {/* Right — Ask Workleap + snooze/dismiss dropdown */}
        <div className="flex flex-shrink-0 items-center gap-2">
          <button
            onClick={() => focusAIInputWithQuestion(item.askQuestion)}
            className="cursor-pointer text-[13px] font-medium text-[var(--sidebar-primary)] hover:underline"
          >
            Ask Workleap →
          </button>

          {/* Dropdown trigger */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenuId(openMenuId === item.id ? null : item.id);
              }}
              className="cursor-pointer p-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 text-[var(--muted-foreground)]"
              aria-label="More options"
            >
              <MoreHorizontal size={14} />
            </button>

            {openMenuId === item.id && (
              <div
                className="absolute right-0 top-full z-50 mt-1 w-[160px] rounded-lg border border-border bg-card p-1 shadow-md"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => { handleDismissRow(item.id, "dismiss"); setOpenMenuId(null); }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-[var(--foreground)] hover:bg-[var(--accent)] cursor-pointer"
                >
                  <X size={13} />
                  Dismiss
                </button>
                <button
                  onClick={() => { handleDismissRow(item.id, "snooze"); setOpenMenuId(null); }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-[var(--foreground)] hover:bg-[var(--accent)] cursor-pointer"
                >
                  <Clock size={13} />
                  Snooze 3 days
                </button>
              </div>
            )}
          </div>
        </div>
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
              <div className="ml-3 flex shrink-0 items-center gap-1 text-[12px] font-medium text-foreground/50 uppercase tracking-wide">
                <Check className="h-3 w-3" />
                Done
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-2">
        <button
          onClick={toggleZone3}
          className="text-[12px] text-muted-foreground/35 transition-colors hover:text-muted-foreground"
        >
          {zone3Open ? "↑ Hide" : "↓ Show more"}
        </button>
      </div>
    </>
  );

  // ── Variation A — Delivered ───────────────────────────────────────────────

  const VariationA = (
    <div className="rounded-t-2xl rounded-tr-2xl rounded-br-2xl rounded-bl-none border border-border bg-card">
      {/* Card header — Fix 1: hardcoded dark bg */}
      <div
        className="relative rounded-t-2xl px-6 py-5"
        style={{ backgroundColor: HEADER_BG }}
      >
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4" style={{ color: "rgba(255,255,255,0.5)" }} />
          <span className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>Workleap</span>
          <span className="ml-auto text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>Today, 7:02 AM</span>
        </div>
        <p className="mt-3 text-3xl font-serif font-normal leading-snug" style={{ color: "#ffffff" }}>
          Good morning, {activeUser.manager.firstName}
        </p>
        <p className="mt-1 text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.75)" }}>
          {INTRO_COPY}
        </p>

        {/* Speech bubble tail — Fix 1: color matches header */}
        <div
          style={{
            position: "absolute",
            bottom: "-10px",
            left: "24px",
            width: 0,
            height: 0,
            borderLeft: "10px solid transparent",
            borderRight: "0px solid transparent",
            borderTop: `10px solid ${HEADER_BG}`,
          }}
        />
      </div>

      {/* Card body */}
      <div className="px-6 py-6">
        {renderZone1()}
        <div className="my-4 border-t border-border" />
        <ZoneLabel>On your radar</ZoneLabel>
        {renderZone2()}
        <div className="my-4 border-t border-border" />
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

      {/* Brief toast */}
      {toastState && (
        <BriefToast
          key={toastState.key}
          message={toastState.message}
          canUndo={toastState.canUndo}
          onUndo={handleUndoDismiss}
        />
      )}
    </div>
  );
}
