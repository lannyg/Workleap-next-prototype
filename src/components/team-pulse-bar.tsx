"use client";

import { useState } from "react";
import { Activity, ChevronRight } from "lucide-react";
import { WorkprintNote } from "@/components/workprint-note";
import { AskAboutThis } from "@/components/ask-about-this";
import { SignalSourceTag } from "@/components/signal-source-tag";
import type { Signal } from "@/data/signals";
import { cn } from "@/lib/utils";

export function TeamPulseBar({ signal }: { signal: Signal }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden bg-signal-amber/[0.03]">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-signal-amber/[0.06] transition-colors"
      >
        <Activity className="h-4 w-4 shrink-0 text-signal-amber" />
        <span className="flex-1 text-[13px] text-foreground/70">
          {signal.title} — down to 66 from a 78-82 baseline
        </span>
        <SignalSourceTag source="Pulse" />
        <ChevronRight
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            isExpanded && "rotate-90"
          )}
        />
      </button>

      <div
        className="grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ gridTemplateRows: isExpanded ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-4 pt-1 pl-12 space-y-3">
            <p className="text-[13px] leading-relaxed text-foreground/70">
              {signal.summary}
            </p>

            <ul className="space-y-1.5">
              {signal.details.map((detail, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-[12px] leading-relaxed text-muted-foreground"
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-signal-amber/50" />
                  {detail}
                </li>
              ))}
            </ul>

            <WorkprintNote note={signal.workprintNote} />

            <AskAboutThis signal={signal} />

            <div className="rounded-lg bg-secondary/50 px-3.5 py-2.5">
              <p className="text-[12px] text-foreground/70">
                {signal.suggestedAction}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
