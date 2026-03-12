"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import {
  Sun,
  AlertCircle,
  Eye,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { InsightCard } from "@/components/insight-card";
import { useCardState } from "@/components/card-state-context";
import { allSignals } from "@/data/signals";
import type { Signal } from "@/data/signals";
import { team } from "@/data/team";
import { cn } from "@/lib/utils";

type Tier = "act" | "watch" | "handled";

function classifySignal(
  signal: Signal,
  getCardState: (id: string) => string
): Tier | null {
  const state = getCardState(signal.id);
  if (state === "dismissed") return null;
  if (state === "needs_review" || state === "done_by_ai") return "handled";
  if (signal.severity === "act") return "act";
  return "watch";
}

const tierConfig: Record<
  Tier,
  { label: string; icon: typeof AlertCircle; color: string }
> = {
  act: {
    label: "Needs your attention",
    icon: AlertCircle,
    color: "text-signal-coral",
  },
  watch: {
    label: "On your radar",
    icon: Eye,
    color: "text-signal-amber",
  },
  handled: {
    label: "Handled for you",
    icon: Sparkles,
    color: "text-signal-green",
  },
};

const tierOrder: Tier[] = ["act", "watch", "handled"];

const teamMemberMap = Object.fromEntries(team.map((m) => [m.id, m]));

// Height of the sticky bar in compact mode (py-2.5 + content ≈ 44px)
const STICKY_BAR_HEIGHT = 52;

export function TeamTriageList() {
  const { getCardState, initializeSignals } = useCardState();

  // Refs for sections and their headings (for scroll tracking)
  const sectionRefs = useRef<Record<Tier, HTMLDivElement | null>>({
    act: null,
    watch: null,
    handled: null,
  });
  const headingRefs = useRef<Record<Tier, HTMLDivElement | null>>({
    act: null,
    watch: null,
    handled: null,
  });
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLElement | null>(null);

  const [isStuck, setIsStuck] = useState(false);
  const [visibleTier, setVisibleTier] = useState<Tier>("act");
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    initializeSignals(allSignals);
  }, [initializeSignals]);

  // Find the scroll container (the overflow-y-auto ancestor)
  useEffect(() => {
    const el = sentinelRef.current?.closest(".overflow-y-auto") as HTMLElement | null;
    scrollContainerRef.current = el;
  }, []);

  const allDismissed = allSignals.every(
    (s) => getCardState(s.id) === "dismissed"
  );

  // Group signals by tier
  const signalsByTier = useMemo(() => {
    const groups: Record<Tier, Signal[]> = { act: [], watch: [], handled: [] };
    for (const signal of allSignals) {
      const tier = classifySignal(signal, getCardState);
      if (tier) groups[tier].push(signal);
    }
    return groups;
  }, [getCardState]);

  // Which tiers actually have signals
  const populatedTiers = useMemo(
    () => tierOrder.filter((t) => signalsByTier[t].length > 0),
    [signalsByTier]
  );

  // Collect unique members per tier
  const membersByTier = useMemo(() => {
    const result: Record<Tier, { id: string; count: number }[]> = {
      act: [],
      watch: [],
      handled: [],
    };
    for (const tier of tierOrder) {
      const memberCounts: Record<string, number> = {};
      for (const signal of signalsByTier[tier]) {
        for (const memberId of signal.relatedMembers) {
          memberCounts[memberId] = (memberCounts[memberId] || 0) + 1;
        }
      }
      result[tier] = Object.entries(memberCounts).map(([id, count]) => ({
        id,
        count,
      }));
    }
    return result;
  }, [signalsByTier]);

  // Detect when the overview becomes stuck
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const root = scrollContainerRef.current;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting);
        // Auto-collapse when unsticking
        if (entry.isIntersecting) setIsExpanded(false);
      },
      { root: root || undefined, threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Track which section heading has scrolled past the top of the scroll container
  useEffect(() => {
    const root = scrollContainerRef.current;
    if (!root) return;

    const onScroll = () => {
      const containerTop = root.getBoundingClientRect().top;
      let current: Tier = populatedTiers[0] ?? "act";

      // Walk through headings in order — the last one whose top edge
      // has scrolled past the container top is the active tier
      for (const tier of populatedTiers) {
        const el = headingRefs.current[tier];
        if (!el) continue;
        const headingTop = el.getBoundingClientRect().top - containerTop;
        if (headingTop <= STICKY_BAR_HEIGHT) {
          current = tier;
        }
      }
      setVisibleTier(current);
    };

    root.addEventListener("scroll", onScroll, { passive: true });
    return () => root.removeEventListener("scroll", onScroll);
  }, [populatedTiers]);

  const scrollToTier = useCallback(
    (tier: Tier) => {
      const el = sectionRefs.current[tier];
      const root = scrollContainerRef.current;
      if (!el || !root) return;
      // Calculate offset to account for sticky bar
      const containerRect = root.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const offset = elRect.top - containerRect.top + root.scrollTop - STICKY_BAR_HEIGHT - 8;
      root.scrollTo({ top: offset, behavior: "smooth" });
      setIsExpanded(false);
    },
    []
  );

  const handleTierClick = useCallback(
    (tier: Tier) => {
      if (isStuck && !isExpanded) {
        // In collapsed sticky mode, expand to show all tiers
        setIsExpanded(true);
        return;
      }
      scrollToTier(tier);
    },
    [isStuck, isExpanded, scrollToTier]
  );

  // Close expanded menu when clicking outside
  useEffect(() => {
    if (!isExpanded) return;
    const handleClick = (e: MouseEvent) => {
      if (stickyRef.current && !stickyRef.current.contains(e.target as Node)) {
        setIsExpanded(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isExpanded]);

  // Render a single tier row
  const renderTierRow = (tier: Tier, compact: boolean) => {
    const signals = signalsByTier[tier];
    if (signals.length === 0) return null;
    const config = tierConfig[tier];
    const Icon = config.icon;
    const members = membersByTier[tier];

    return (
      <button
        key={tier}
        onClick={() => handleTierClick(tier)}
        className={cn(
          "flex w-full items-center gap-3 text-left transition-all cursor-pointer",
          compact ? "px-4 py-2.5" : "px-4 py-3",
          "first:rounded-t-xl last:rounded-b-xl",
          "hover:bg-foreground/[0.03]"
        )}
      >
        <div
          className={cn(
            "flex shrink-0 items-center justify-center rounded-lg transition-all",
            compact ? "h-6 w-6" : "h-7 w-7",
            tier === "act" && "bg-signal-coral/10",
            tier === "watch" && "bg-signal-amber/10",
            tier === "handled" && "bg-signal-green/10"
          )}
        >
          <Icon
            className={cn(
              compact ? "h-3 w-3" : "h-3.5 w-3.5",
              config.color
            )}
          />
        </div>

        <div className="flex items-baseline gap-2 min-w-0">
          <span
            className={cn(
              "font-medium text-foreground",
              compact ? "text-[12px]" : "text-[13px]"
            )}
          >
            {config.label}
          </span>
          <span
            className={cn(
              "text-muted-foreground",
              compact ? "text-[11px]" : "text-[12px]"
            )}
          >
            {signals.length}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-1">
          {members.map(({ id, count }) => {
            const member = teamMemberMap[id];
            if (!member) return null;
            return (
              <div key={id} className="flex items-center gap-1">
                <div
                  className={cn(
                    "relative shrink-0 overflow-hidden rounded-full transition-all",
                    compact ? "h-4 w-4" : "h-5 w-5"
                  )}
                >
                  <Image
                    src={member.avatarUrl}
                    alt={member.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                {count > 1 && (
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {count}
                  </span>
                )}
              </div>
            );
          })}
          {signals.some((s) => s.relatedMembers.length === 0) && (
            <span className="text-[10px] font-medium text-muted-foreground bg-foreground/[0.05] rounded-full px-1.5 py-0.5">
              Team
            </span>
          )}
        </div>
      </button>
    );
  };

  return (
    <section>
      {!allDismissed && (
        <>
          {/* Static overview — normal document flow */}
          <div className="mb-5 animate-entrance rounded-xl border border-border/60 bg-card/50 overflow-hidden divide-y divide-border/40">
            {populatedTiers.map((tier) => renderTierRow(tier, false))}
          </div>

          {/* Sentinel — triggers sticky bar once the overview scrolls out */}
          <div ref={sentinelRef} className="h-0 -mt-5" />

          {/* Collapsed sticky bar — zero-height wrapper so it never affects flow */}
          <div className="h-0 sticky top-0 z-20" ref={stickyRef}>
            <div
              className={cn(
                "relative transition-all duration-150",
                isStuck
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-2 pointer-events-none"
              )}
            >
              <button
                onClick={() => setIsExpanded((v) => !v)}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left cursor-pointer rounded-b-xl border border-t-0 border-border/50 bg-background/90 backdrop-blur-2xl shadow-md hover:bg-background/95 transition-colors"
              >
                {(() => {
                  const config = tierConfig[visibleTier];
                  const Icon = config.icon;
                  const signals = signalsByTier[visibleTier];
                  const members = membersByTier[visibleTier];
                  return (
                    <>
                      <div
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg",
                          visibleTier === "act" && "bg-signal-coral/10",
                          visibleTier === "watch" && "bg-signal-amber/10",
                          visibleTier === "handled" && "bg-signal-green/10"
                        )}
                      >
                        <Icon className={cn("h-3 w-3", config.color)} />
                      </div>
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-[12px] font-medium text-foreground">
                          {config.label}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {signals.length}
                        </span>
                      </div>
                      <div className="ml-auto flex items-center gap-1.5">
                        {members.map(({ id }) => {
                          const member = teamMemberMap[id];
                          if (!member) return null;
                          return (
                            <div
                              key={id}
                              className="relative h-4 w-4 shrink-0 overflow-hidden rounded-full"
                            >
                              <Image
                                src={member.avatarUrl}
                                alt={member.name}
                                fill
                                className="object-cover"
                                unoptimized
                              />
                            </div>
                          );
                        })}
                        {signals.some(
                          (s) => s.relatedMembers.length === 0
                        ) && (
                          <span className="text-[10px] font-medium text-muted-foreground bg-foreground/[0.05] rounded-full px-1.5 py-0.5">
                            Team
                          </span>
                        )}
                        <ChevronDown
                          className={cn(
                            "h-3 w-3 text-muted-foreground ml-1 transition-transform duration-200",
                            isExpanded && "rotate-180"
                          )}
                        />
                      </div>
                    </>
                  );
                })()}
              </button>

              {/* Expanded dropdown overlay */}
              {isExpanded && (
                <div className="absolute left-0 right-0 top-full mt-1 rounded-xl border border-border/60 bg-card shadow-lg backdrop-blur-xl overflow-hidden divide-y divide-border/40 z-30">
                  {populatedTiers.map((tier) => renderTierRow(tier, true))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* All caught up state */}
      {allDismissed && (
        <div className="animate-entrance rounded-xl border border-signal-green/20 bg-signal-green/5 p-8 text-center">
          <Sun className="mx-auto h-8 w-8 text-signal-green mb-3" />
          <p className="text-sm font-medium text-foreground">
            You&apos;re all caught up
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Nothing needs your attention right now — I&apos;ll let you know when
            something comes up
          </p>
        </div>
      )}

      {/* Signal cards grouped by tier */}
      <div className="space-y-3 mt-16">
        {(() => {
          let delayIndex = 0;
          return populatedTiers.map((tier) => {
            const signals = signalsByTier[tier];
            const config = tierConfig[tier];
            const Icon = config.icon;

            return (
              <div
                key={tier}
                ref={(el) => {
                  sectionRefs.current[tier] = el;
                }}
                data-tier={tier}
                className="animate-entrance scroll-mt-16"
                style={{ animationDelay: `${delayIndex++ * 80}ms` }}
              >
                <div
                  ref={(el) => { headingRefs.current[tier] = el; }}
                  data-tier-heading={tier}
                  className="flex items-center gap-3 pt-2 pb-4"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-lg",
                        tier === "act" && "bg-signal-coral/10",
                        tier === "watch" && "bg-signal-amber/10",
                        tier === "handled" && "bg-signal-green/10"
                      )}
                    >
                      <Icon className={cn("h-3.5 w-3.5", config.color)} />
                    </div>
                    <h2 className="text-[15px] font-semibold text-foreground/80">
                      {config.label}
                    </h2>
                    <span className="rounded-full bg-foreground/[0.06] px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {signals.length}
                    </span>
                  </div>
                </div>
                <div className="space-y-3">
                  {signals.map((signal) => (
                    <div
                      key={signal.id}
                      className="animate-entrance"
                      style={{
                        animationDelay: `${delayIndex++ * 80}ms`,
                      }}
                    >
                      <InsightCard signal={signal} />
                    </div>
                  ))}
                </div>
              </div>
            );
          });
        })()}
      </div>
    </section>
  );
}
