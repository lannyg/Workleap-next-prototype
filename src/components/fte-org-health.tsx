"use client";

import { ArrowRight, Zap, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OnboardingResult } from "@/components/onboarding-flow";

const monoFont: React.CSSProperties = {
  fontFamily: "'SF Mono', 'Fira Code', Menlo, monospace",
};
const monoLabel = "text-[10px] font-medium tracking-[0.2em] uppercase";

interface FTEOrgHealthProps {
  onboardingResult: OnboardingResult;
  onNavigate?: (target: string) => void;
}

const NEXT_INTEGRATIONS = [
  { label: "HRIS (BambooHR, Rippling)", desc: "Headcount, tenure, org structure" },
  { label: "Performance data", desc: "Review cycles, goals, ratings" },
  { label: "Calendar", desc: "Meeting load, 1:1 frequency, focus time" },
  { label: "Survey responses", desc: "Engagement scores, eNPS, open feedback" },
];

export default function FTEOrgHealth({ onboardingResult, onNavigate }: FTEOrgHealthProps) {
  const { userName } = onboardingResult;
  const firstName = userName.split(" ")[0] || "there";

  return (
    <div className="max-w-full lg:max-w-[85%] xl:max-w-[72%] mx-auto pb-16 px-6 pt-10">
      {/* Header */}
      <div className="mb-8">
        <h1
          className="text-[32px] font-normal tracking-tight text-foreground mb-2"
          style={{ fontFamily: "var(--font-editorial-wide)" }}
        >
          Org Health
        </h1>
        <p className="text-[15px] text-muted-foreground">
          Hi {firstName}, here&apos;s what needs attention:
        </p>
      </div>

      {/* HERO TILE: Risk signal */}
      <div className="w-full bg-ai-tile rounded-2xl p-8 mb-8">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2.5 h-2.5 rounded-full bg-ai-tile-risk shrink-0" />
          <span className={cn(monoLabel, "text-ai-tile-foreground/55")} style={monoFont}>
            Risk
          </span>
        </div>

        <p
          className="text-[22px] font-semibold leading-snug text-ai-tile-foreground mb-4"
          style={{ fontFamily: "var(--font-editorial-wide)" }}
        >
          3 people may be quietly disengaging
        </p>

        <p className="text-[14px] font-medium leading-relaxed text-ai-tile-foreground/85 mb-6">
          Three employees have not been mentioned, replied to, or tagged in any channel for over
          30 days. Silent withdrawal often precedes attrition.
        </p>

        <span
          className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-medium text-ai-tile-foreground/60 bg-ai-tile-foreground/[0.08]"
          style={monoFont}
        >
          Slack · 30 days
        </span>
      </div>

      {/* THINGS TO KEEP IN MIND */}
      <div className="mb-10">
        <span
          className={cn(monoLabel, "text-muted-foreground/70 mb-4 block")}
          style={monoFont}
        >
          THINGS TO KEEP IN MIND
        </span>

        <div className="space-y-2">
          <div className="w-full bg-card rounded-2xl px-6 py-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-2.5 h-2.5 rounded-full bg-signal-amber shrink-0" />
                <span className="text-[14px] leading-relaxed text-card-foreground">
                  Manager touchpoints are below benchmark
                </span>
              </div>
              <span
                className="text-[10px] font-medium text-muted-foreground bg-secondary px-2.5 py-1 rounded-full shrink-0"
                style={monoFont}
              >
                Slack · 30 days
              </span>
            </div>
            <p className="text-[13px] leading-relaxed text-muted-foreground mt-2 pl-[22px]">
              For a team this size, peer data suggests around 2 check-ins per direct report per
              month. Your average is 1.4.
            </p>
          </div>

          <div className="w-full bg-card rounded-2xl px-6 py-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-2.5 h-2.5 rounded-full bg-signal-green shrink-0" />
                <span className="text-[14px] leading-relaxed text-card-foreground">
                  Collaboration is healthy in most teams
                </span>
              </div>
              <span
                className="text-[10px] font-medium text-muted-foreground bg-secondary px-2.5 py-1 rounded-full shrink-0"
                style={monoFont}
              >
                Slack · 30 days
              </span>
            </div>
            <p className="text-[13px] leading-relaxed text-muted-foreground mt-2 pl-[22px]">
              Cross-functional response times are above average. Async handoffs in product and
              design are working well.
            </p>
          </div>
        </div>
      </div>

      {/* UNLOCK THE FULL PICTURE */}
      <div className="bg-card rounded-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-border/30">
          <Zap size={16} className="text-primary shrink-0" />
          <span className="text-[14px] font-semibold text-card-foreground">
            Unlock the full picture
          </span>
        </div>

        {NEXT_INTEGRATIONS.map((item, i) => (
          <div
            key={item.label}
            className={cn(
              "flex items-center gap-4 px-6 py-3.5 cursor-pointer hover:bg-secondary/40 transition-colors",
              i < NEXT_INTEGRATIONS.length - 1 && "border-b border-border/20"
            )}
            onClick={() => onNavigate?.("settings/integrations")}
          >
            <div
              className="shrink-0 rounded-full border-[1.5px] border-dashed border-muted-foreground/30"
              style={{ width: 18, height: 18 }}
            />
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-medium text-card-foreground">{item.label}</div>
              <div className="text-[12px] text-muted-foreground">{item.desc}</div>
            </div>
            <ArrowRight size={14} className="text-muted-foreground/40 shrink-0" />
          </div>
        ))}
      </div>

      {/* Slack connected note */}
      <div className="flex items-center gap-1.5 mt-3 px-1">
        <CheckCircle size={13} className="text-signal-green" />
        <span className="text-[12px] text-muted-foreground">Slack connected · 48 channels</span>
      </div>
    </div>
  );
}
