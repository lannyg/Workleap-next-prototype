"use client";

import { useState } from "react";
import { Zap, Eye, Sun } from "lucide-react";
import { PersonRow } from "@/components/person-row";
import { TeamPulseBar } from "@/components/team-pulse-bar";
import { team } from "@/data/team";
import { topConcern, emergingSignals } from "@/data/signals";
import type { Signal } from "@/data/signals";

function getSignalsForMember(memberId: string): Signal[] {
  return [topConcern, ...emergingSignals].filter((s) =>
    s.relatedMembers.includes(memberId)
  );
}

function getTeamLevelSignals(): Signal[] {
  return [topConcern, ...emergingSignals].filter(
    (s) => s.relatedMembers.length === 0
  );
}

export function TeamTriageList() {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const teamLevelSignals = getTeamLevelSignals();
  const alertMembers = team.filter((m) => m.currentStatus === "alert");
  const watchMembers = team.filter((m) => m.currentStatus === "watch");
  const quietMembers = team.filter((m) => m.currentStatus === "quiet");

  return (
    <section className="space-y-6">
      {/* Act on this */}
      {alertMembers.length > 0 && (
        <div className="animate-entrance" style={{ animationDelay: "150ms" }}>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-signal-coral/15">
              <Zap className="h-3 w-3 text-signal-coral" />
            </div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-signal-coral">
              Act on this
            </h2>
          </div>
          <div className="space-y-3">
            {alertMembers.map((member) => (
              <PersonRow
                key={member.id}
                member={member}
                signals={getSignalsForMember(member.id)}
                isExpanded={expandedIds.has(member.id)}
                onToggle={() => toggleExpanded(member.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Watch these */}
      {(watchMembers.length > 0 || teamLevelSignals.length > 0) && (
        <div className="animate-entrance" style={{ animationDelay: "300ms" }}>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-signal-amber/15">
              <Eye className="h-3 w-3 text-signal-amber" />
            </div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-signal-amber">
              Watch these
            </h2>
          </div>
          <div className="space-y-3">
            {teamLevelSignals.map((signal) => (
              <TeamPulseBar key={signal.id} signal={signal} />
            ))}
            {watchMembers.map((member) => (
              <PersonRow
                key={member.id}
                member={member}
                signals={getSignalsForMember(member.id)}
                isExpanded={expandedIds.has(member.id)}
                onToggle={() => toggleExpanded(member.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* All clear */}
      {quietMembers.length > 0 && (
        <div className="animate-entrance" style={{ animationDelay: "450ms" }}>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-signal-green/15">
              <Sun className="h-3 w-3 text-signal-green" />
            </div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-signal-green">
              All clear
            </h2>
          </div>
          <div className="space-y-3">
            {quietMembers.map((member) => (
              <PersonRow
                key={member.id}
                member={member}
                signals={getSignalsForMember(member.id)}
                isExpanded={expandedIds.has(member.id)}
                onToggle={() => toggleExpanded(member.id)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
