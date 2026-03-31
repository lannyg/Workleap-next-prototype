"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

// ─── Mock data ────────────────────────────────────────────────────────────────

const STATS = [
  { value: "~241 min", label: "saved this week" },
  { value: "8",        label: "actions taken" },
  { value: "~17.3 hrs", label: "per month at this pace" },
];

const ACTIONS = [
  {
    id: "1",
    description: "Sent 1:1 cadence reminder to Tom Williams via Slack",
    department: "Finance",
    timeAgo: "2h ago",
    timeSaved: "–18 min saved",
  },
  {
    id: "2",
    description: "Pulled latest pulse engagement data for all departments",
    department: "Org-wide",
    timeAgo: "6h ago",
    timeSaved: "–40 min saved",
  },
  {
    id: "3",
    description: "Generated skip-level meeting agenda from open feedback themes",
    department: "Engineering",
    timeAgo: "1d ago",
    timeSaved: "–60 min saved",
  },
  {
    id: "4",
    description: "Sent comp cycle preparation reminder to Marcus Johnson",
    department: "Sales",
    timeAgo: "1d ago",
    timeSaved: "–18 min saved",
  },
  {
    id: "5",
    description: "Dispatched 3-week post-offsite pulse survey to team",
    department: "Marketing",
    timeAgo: "2d ago",
    timeSaved: "–30 min saved",
  },
  {
    id: "6",
    description: "Auto-archived 4 completed Q3 action items",
    department: "People Ops",
    timeAgo: "3d ago",
    timeSaved: "–15 min saved",
  },
  {
    id: "7",
    description: "Refreshed engagement trend dashboard with latest data",
    department: "Customer Success",
    timeAgo: "3d ago",
    timeSaved: "–25 min saved",
  },
  {
    id: "8",
    description: "Flagged 3 missed tenure milestones for recognition follow-up",
    department: "Engineering",
    timeAgo: "4d ago",
    timeSaved: "–35 min saved",
  },
];

// ─── Modal ────────────────────────────────────────────────────────────────────

interface HandledForYouModalProps {
  onClose: () => void;
}

export function HandledForYouModal({ onClose }: HandledForYouModalProps) {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const modal = (
    // Backdrop
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Modal card */}
      <div className="relative flex max-h-[82vh] w-full max-w-[560px] flex-col rounded-xl border border-border bg-card shadow-2xl mx-4">

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Stat bar */}
        <div className="flex items-stretch border-b border-border px-6 py-5">
          {STATS.map((stat, i) => (
            <div key={stat.label} className="flex flex-1 items-center">
              {/* Divider before stat 2 and 3 */}
              {i > 0 && (
                <div className="mr-6 h-8 w-px shrink-0 bg-border" />
              )}
              <div className="flex flex-col gap-0.5">
                <span className="text-[22px] font-semibold leading-none tracking-tight text-foreground">
                  {stat.value}
                </span>
                <span className="text-[12px] text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Subheading */}
        <div className="px-6 pt-5 pb-3">
          <p className="text-[13px] text-muted-foreground">
            Automated actions taken on your behalf this week.
          </p>
        </div>

        {/* Action log — scrollable */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="flex flex-col">
            {ACTIONS.map((action, i) => (
              <div
                key={action.id}
                className="flex items-start gap-3 py-3 border-b border-border/50 last:border-b-0"
              >
                {/* Dot */}
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sidebar-primary)]/40" />

                {/* Description + department chip */}
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-foreground leading-snug">
                    {action.description}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-[var(--sidebar-primary)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--sidebar-primary)]">
                      {action.department}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {action.timeAgo}
                    </span>
                  </div>
                </div>

                {/* Time saved */}
                <span className="shrink-0 text-[12px] text-muted-foreground mt-0.5">
                  {action.timeSaved}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
