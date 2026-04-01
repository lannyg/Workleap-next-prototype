"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";

interface ActivityLogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ActionEntry = {
  description: string;
  dept: string;
  time: string;
  type: string;
};

const ACTION_TIME_SAVED: Record<string, number> = {
  "signal-detection": 8,
  "nudge-sent": 3,
  "report-generated": 12,
  "meeting-prep": 6,
  "survey-analysis": 15,
  "risk-flag": 5,
  "goal-tracking": 4,
  "compensation-review": 10,
  "onboarding-check": 7,
  "team-digest": 5,
};

function estimateTimeSaved(type: string): number {
  return ACTION_TIME_SAVED[type] ?? 5;
}

const activityLogByUser: Record<string, ActionEntry[]> = {
  "tom-nguyen": [
    { description: "Detected quiet week signal for Lena Okafor", dept: "Design", time: "2h ago", type: "signal-detection" },
    { description: "Prepared 1:1 talking points for Lena check-in", dept: "Design", time: "3h ago", type: "meeting-prep" },
    { description: "Flagged skipped optional meeting pattern", dept: "Design", time: "1d ago", type: "risk-flag" },
    { description: "Generated weekly team pulse summary", dept: "Design", time: "1d ago", type: "team-digest" },
    { description: "Tracked onboarding progress milestone (6 months)", dept: "Design", time: "2d ago", type: "onboarding-check" },
  ],
  "sarah-chen": [
    { description: "Detected attrition risk signal for Carlos Gutierrez", dept: "Engineering", time: "1h ago", type: "signal-detection" },
    { description: "Sent nudge to check in with James Whitfield", dept: "Engineering", time: "2h ago", type: "nudge-sent" },
    { description: "Generated performance avoidance report for James", dept: "Engineering", time: "4h ago", type: "report-generated" },
    { description: "Analyzed platform data team conflict signal", dept: "Engineering", time: "6h ago", type: "signal-detection" },
    { description: "Prepared skip-level meeting brief for Diana", dept: "Engineering", time: "1d ago", type: "meeting-prep" },
    { description: "Tracked Q1 goal progress across 5 direct reports", dept: "Engineering", time: "1d ago", type: "goal-tracking" },
    { description: "Flagged Mei-Lin release update pattern change", dept: "Engineering", time: "2d ago", type: "risk-flag" },
    { description: "Generated weekly team digest", dept: "Engineering", time: "2d ago", type: "team-digest" },
  ],
  "diana-morales": [
    { description: "Detected org-wide engagement dip signal", dept: "Engineering", time: "30m ago", type: "signal-detection" },
    { description: "Generated org attrition pattern analysis", dept: "Org-wide", time: "1h ago", type: "report-generated" },
    { description: "Flagged manager effectiveness gap in Platform team", dept: "Engineering", time: "2h ago", type: "risk-flag" },
    { description: "Analyzed engagement divergence across departments", dept: "Org-wide", time: "3h ago", type: "survey-analysis" },
    { description: "Prepared board metrics draft with key highlights", dept: "Executive", time: "5h ago", type: "report-generated" },
    { description: "Tracked onboarding NPS decline trend", dept: "Org-wide", time: "1d ago", type: "onboarding-check" },
    { description: "Flagged compensation equity issue", dept: "Org-wide", time: "1d ago", type: "compensation-review" },
    { description: "Generated org health weekly digest", dept: "Org-wide", time: "2d ago", type: "team-digest" },
    { description: "Sent nudge to Sarah Chen re: skip-level feedback", dept: "Engineering", time: "2d ago", type: "nudge-sent" },
  ],
  "raj-patel": [
    { description: "Detected disengagement signal for Marcus Johnson", dept: "Customer Success", time: "45m ago", type: "signal-detection" },
    { description: "Flagged churn risk for Kate Morrison account", dept: "Customer Success", time: "1h ago", type: "risk-flag" },
    { description: "Generated QBR prep for Tyler Brooks' first review", dept: "Customer Success", time: "2h ago", type: "meeting-prep" },
    { description: "Analyzed team pulse survey responses", dept: "Customer Success", time: "3h ago", type: "survey-analysis" },
    { description: "Tracked Sophia Martinez renewal pipeline", dept: "Customer Success", time: "5h ago", type: "goal-tracking" },
    { description: "Sent escalation nudge re: Emma Walsh account", dept: "Customer Success", time: "1d ago", type: "nudge-sent" },
    { description: "Flagged Derek Huang capacity overload signal", dept: "Customer Success", time: "1d ago", type: "signal-detection" },
    { description: "Generated weekly digest for 15 reports", dept: "Customer Success", time: "2d ago", type: "team-digest" },
    { description: "Prepared Olivia Taylor promotion readiness brief", dept: "Customer Success", time: "2d ago", type: "report-generated" },
    { description: "Analyzed 11-batch report summaries", dept: "Customer Success", time: "3d ago", type: "report-generated" },
  ],
  "maya-rodriguez": [
    { description: "Detected org engagement survey closing signal", dept: "People", time: "1h ago", type: "signal-detection" },
    { description: "Generated engagement survey preliminary analysis", dept: "People", time: "2h ago", type: "survey-analysis" },
    { description: "Flagged onboarding NPS decline for Q1 cohort", dept: "People", time: "4h ago", type: "risk-flag" },
    { description: "Prepared compensation equity review summary", dept: "People", time: "6h ago", type: "compensation-review" },
    { description: "Sent nudge to Claire Dubois re: open role pipeline", dept: "People", time: "1d ago", type: "nudge-sent" },
    { description: "Tracked Jason Park recruiting metrics", dept: "People", time: "1d ago", type: "goal-tracking" },
    { description: "Generated weekly people ops digest", dept: "People", time: "2d ago", type: "team-digest" },
  ],
};

export function ActivityLogModal({ isOpen, onClose }: ActivityLogModalProps) {
  const { activeUser } = useUser();

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actions = activityLogByUser[activeUser.id] ?? activityLogByUser["sarah-chen"]!;

  const totalActions = actions.length;
  const totalMinSaved = actions.reduce((sum, a) => sum + estimateTimeSaved(a.type), 0);
  const hrsPerMonth = Math.round((totalMinSaved / 7) * 30 / 60 * 10) / 10;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg max-h-[85vh] flex flex-col rounded-2xl border border-border bg-card shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-border/50">
          <h2 className="text-lg font-semibold text-foreground">Workleap activity log</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ROI Banner */}
        <div className="mx-6 mt-4 rounded-xl bg-secondary/50 p-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div
                className="text-2xl font-bold text-foreground"
                style={{ fontFamily: "var(--font-editorial-wide)" }}
              >
                ~{totalMinSaved}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">min saved this week</div>
            </div>
            <div>
              <div
                className="text-2xl font-bold text-foreground"
                style={{ fontFamily: "var(--font-editorial-wide)" }}
              >
                {totalActions}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">actions taken</div>
            </div>
            <div>
              <div
                className="text-2xl font-bold text-foreground"
                style={{ fontFamily: "var(--font-editorial-wide)" }}
              >
                ~{hrsPerMonth}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">hrs per month</div>
            </div>
          </div>
        </div>

        {/* Action list */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="flex flex-col gap-1">
            {actions.map((action, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-lg px-3 py-2.5 hover:bg-secondary/30 transition-colors"
              >
                <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-foreground/20" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-foreground leading-snug">
                    {action.description}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={cn(
                      "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
                      "bg-secondary text-muted-foreground"
                    )}>
                      {action.dept}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{action.time}</span>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground/70 mt-0.5">
                  ~{estimateTimeSaved(action.type)} min saved
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
