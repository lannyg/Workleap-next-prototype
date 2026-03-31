"use client";

import { useState, useRef, useEffect, useCallback, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { Bell, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type NotifType = "ai-action" | "needs-attention" | "fyi" | "program";

interface Notification {
  id: string;
  type: NotifType;
  person: string | null;
  text: string;
  cta: string;
  timestamp: string;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "ai-action",
    person: "Nina Patel",
    text: "I drafted a recognition message for Nina after her test automation framework shipped.",
    cta: "Review & Send",
    timestamp: "2 min ago",
  },
  {
    id: "2",
    type: "needs-attention",
    person: "Jordan Kim",
    text: "Jordan may be stretched too thin — meetings nearly doubled this week and a key goal moved to at-risk.",
    cta: "View",
    timestamp: "14 min ago",
  },
  {
    id: "3",
    type: "fyi",
    person: "Nina Patel",
    text: "Nina's 3-year work anniversary is this Thursday, March 20.",
    cta: "Celebrate",
    timestamp: "1 hr ago",
  },
  {
    id: "4",
    type: "program",
    person: null,
    text: "Performance reviews are due in 1 week. You have 2 reviews still to write.",
    cta: "Start writing",
    timestamp: "3 hr ago",
  },
];

// ─── Badge config ─────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<NotifType, { label: string; badgeClass: string }> = {
  "ai-action": {
    label: "AI did this",
    badgeClass: "bg-[var(--sidebar-primary)]/15 text-[var(--sidebar-primary)]",
  },
  "needs-attention": {
    label: "Needs attention",
    badgeClass: "bg-signal-amber/15 text-signal-amber",
  },
  fyi: {
    label: "FYI",
    badgeClass: "bg-foreground/[0.06] text-muted-foreground",
  },
  program: {
    label: "Program",
    badgeClass: "bg-signal-purple/15 text-signal-purple",
  },
};

// ─── Easing ───────────────────────────────────────────────────────────────────

const EASE_OUT_QUART = "cubic-bezier(0.25, 1, 0.5, 1)";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// ─── Notification card ────────────────────────────────────────────────────────

interface NotifCardProps {
  notif: Notification;
  index: number;
  trayOpen: boolean;
  onDismiss: (id: string) => void;
}

function NotifCard({ notif, index, trayOpen, onDismiss }: NotifCardProps) {
  const [entered, setEntered]     = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [collapsing, setCollapsing] = useState(false);

  // Staggered entry
  useEffect(() => {
    if (!trayOpen) {
      setEntered(false);
      return;
    }
    const t = setTimeout(() => setEntered(true), index * 40);
    return () => clearTimeout(t);
  }, [trayOpen, index]);

  // Two-phase dismiss: slide out → collapse gap
  const handleDismiss = useCallback(() => {
    setDismissed(true);
    setTimeout(() => {
      setCollapsing(true);
      setTimeout(() => onDismiss(notif.id), 200);
    }, 200);
  }, [notif.id, onDismiss]);

  const config = TYPE_CONFIG[notif.type];

  return (
    // Outer wrapper — collapses gap after card slides away
    <div
      style={{
        maxHeight: collapsing ? "0px" : "400px",
        marginBottom: collapsing ? "0px" : "8px",
        overflow: collapsing ? "hidden" : "visible",
        transition: collapsing
          ? "max-height 180ms ease-out, margin-bottom 180ms ease-out"
          : "none",
      }}
    >
      {/* Inner card — slide in/out */}
      <div
        style={{
          opacity: dismissed ? 0 : entered ? 1 : 0,
          transform: dismissed
            ? "translateX(120%)"
            : entered
            ? "translateX(0)"
            : "translateX(32px)",
          transition: dismissed
            ? "opacity 200ms ease-in, transform 200ms ease-in"
            : entered
            ? `opacity 200ms ${EASE_OUT_QUART}, transform 200ms ${EASE_OUT_QUART}`
            : "none",
        }}
        className="w-[340px] rounded-2xl border border-foreground/[0.10] bg-white p-4 shadow-lg dark:bg-[#1c1f35]"
      >
        {/* Row 1: type badge + dismiss */}
        <div className="mb-3 flex items-center justify-between">
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-semibold",
              config.badgeClass
            )}
          >
            {config.label}
          </span>
          <button
            onClick={handleDismiss}
            className="text-muted-foreground/50 transition-colors hover:text-foreground"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Row 2: avatar + name + timestamp */}
        <div className="mb-2 flex items-center gap-2">
          {notif.person && (
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground/[0.08] text-[10px] font-semibold text-foreground/70">
              {getInitials(notif.person)}
            </div>
          )}
          <div className="flex items-baseline gap-1.5">
            {notif.person && (
              <span className="text-sm font-medium text-foreground">
                {notif.person}
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">
              {notif.timestamp}
            </span>
          </div>
        </div>

        {/* Insight text */}
        <p className="mb-3 text-sm leading-relaxed text-foreground/80">
          {notif.text}
        </p>

        {/* Primary CTA */}
        <div className="flex justify-end">
          <button className="text-sm font-medium text-[var(--sidebar-primary)] hover:underline">
            {notif.cta}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Dismiss toast ────────────────────────────────────────────────────────────

interface DismissToastProps {
  onUndo: () => void;
}

function DismissToast({ onUndo }: DismissToastProps) {
  const [barActive, setBarActive] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  // Double-rAF: ensures browser paints the initial width:100% state before
  // the transition starts, so the animation always runs the full 4000ms.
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
        <span className="text-sm text-foreground/70">Notification dismissed</span>
        <button
          onClick={onUndo}
          className="ml-4 text-sm font-medium text-[var(--sidebar-primary)] hover:underline"
        >
          Undo
        </button>
      </div>
      {/* Progress bar — shrinks 100% → 0% over 4s */}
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

// ─── NotificationTray ─────────────────────────────────────────────────────────

export function NotificationTray() {
  const [open, setOpen]                   = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [pendingDismiss, setPendingDismiss] = useState<Notification | null>(null);
  const [progressKey, setProgressKey]     = useState(0);
  const trayRef        = useRef<HTMLDivElement>(null);
  const dismissTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Ref mirror so handleDismiss can read current notifications without stale closure
  const notificationsRef = useRef(notifications);
  useEffect(() => { notificationsRef.current = notifications; }, [notifications]);

  const unreadCount = notifications.length;

  const clearDismissTimer = useCallback(() => {
    if (dismissTimer.current) {
      clearTimeout(dismissTimer.current);
      dismissTimer.current = null;
    }
  }, []);

  // Outside click — closes tray and clears any pending toast
  useEffect(() => {
    if (!open && !pendingDismiss) return;
    const handler = (e: MouseEvent) => {
      if (trayRef.current && !trayRef.current.contains(e.target as Node)) {
        setOpen(false);
        clearDismissTimer();
        setPendingDismiss(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, pendingDismiss, clearDismissTimer]);

  // Escape — closes tray and clears any pending toast
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (open || pendingDismiss)) {
        e.preventDefault();
        setOpen(false);
        clearDismissTimer();
        setPendingDismiss(null);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, pendingDismiss, clearDismissTimer]);

  const handleDismiss = useCallback((id: string) => {
    const dismissed = notificationsRef.current.find((n) => n.id === id) ?? null;

    setNotifications((prev) => {
      const next = prev.filter((n) => n.id !== id);
      if (next.length === 0) setOpen(false);
      return next;
    });

    if (dismissed) {
      clearDismissTimer();
      setPendingDismiss(dismissed);
      setProgressKey((k) => k + 1); // remounts DismissToast, resetting the bar

      dismissTimer.current = setTimeout(() => {
        setPendingDismiss(null);
      }, 4000);
    }
  }, [clearDismissTimer]);

  const handleUndo = useCallback(() => {
    clearDismissTimer();
    if (pendingDismiss) {
      setNotifications((prev) => [pendingDismiss, ...prev]);
      setOpen(true);
      setPendingDismiss(null);
    }
  }, [pendingDismiss, clearDismissTimer]);

  return (
    <div ref={trayRef} className="absolute right-4 top-4 z-50 flex flex-col items-end">
      {/* Bell chip */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
          "bg-foreground/[0.06] border-foreground/[0.12] hover:border-foreground/[0.25]",
          unreadCount === 0 && "opacity-60"
        )}
      >
        <Bell className="h-4 w-4 text-[var(--sidebar-primary)]" />
        {unreadCount > 0 && (
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--sidebar-primary)] px-1 text-[10px] font-bold leading-none text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Card tray — max 4 visible, scrollable if more */}
      {open && (
        <div
          className="mt-2 max-h-[calc(100vh-80px)] overflow-y-auto"
          style={{ scrollbarWidth: "none" }}
        >
          {notifications.map((notif, i) => (
            <NotifCard
              key={notif.id}
              notif={notif}
              index={i}
              trayOpen={open}
              onDismiss={handleDismiss}
            />
          ))}
        </div>
      )}

      {/* Dismiss toast — portalled to document.body, fixed bottom-right */}
      {pendingDismiss && (
        <DismissToast key={progressKey} onUndo={handleUndo} />
      )}
    </div>
  );
}
