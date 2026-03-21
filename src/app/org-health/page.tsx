"use client";

import { useState, useCallback, useEffect } from "react";
import { TeamTriageList } from "@/components/team-triage-list";
import { DashboardWidgets } from "@/components/dashboard-widgets";
import { CardStateProvider, useCardState } from "@/components/card-state-context";
import { useUser } from "@/components/user-context";
import type { Signal } from "@/data/signals";
import { getTldrForUser } from "@/data/tldr";
import {
  AreaChart, Area, ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";
import {
  TrendingDown,
  TrendingUp,
  Minus,
  Users,
  AlertTriangle,
  ArrowUpRight,
  Shield,
} from "lucide-react";

// ─── Org metrics data ──────────────────────────────────────────────────────

const MONTHS_12 = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

interface OrgMetric {
  label: string;
  value: string;
  subtext: string;
  trend: "up" | "down" | "flat";
  trendLabel: string;
  isNegative: boolean; // true if this trend direction is bad
  sparkData: number[];
}

const orgMetrics: OrgMetric[] = [
  {
    label: "Org Engagement",
    value: "72",
    subtext: "across 4 departments",
    trend: "down",
    trendLabel: "-3 pts",
    isNegative: true,
    sparkData: [78, 78, 77, 77, 76, 76, 75, 75, 74, 74, 73, 72],
  },
  {
    label: "Quarterly Attrition",
    value: "7",
    subtext: "departures this quarter",
    trend: "up",
    trendLabel: "+4 vs last Q",
    isNegative: true,
    sparkData: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 5, 7],
  },
  {
    label: "Manager Effectiveness",
    value: "67",
    subtext: "avg upward feedback score",
    trend: "down",
    trendLabel: "-7 pts",
    isNegative: true,
    sparkData: [74, 74, 73, 73, 72, 72, 71, 70, 70, 69, 68, 67],
  },
  {
    label: "Onboarding NPS",
    value: "58",
    subtext: "new hire 90-day rating",
    trend: "down",
    trendLabel: "-14 pts",
    isNegative: true,
    sparkData: [72, 72, 71, 70, 70, 68, 67, 66, 64, 62, 60, 58],
  },
  {
    label: "Open Headcount",
    value: "4",
    subtext: "roles actively hiring",
    trend: "up",
    trendLabel: "+2 vs last Q",
    isNegative: true,
    sparkData: [1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 4],
  },
  {
    label: "Pay Equity",
    value: "6.2%",
    subtext: "eng gender gap (threshold 5%)",
    trend: "up",
    trendLabel: "+2.1 pts",
    isNegative: true,
    sparkData: [3.8, 3.9, 4.0, 4.0, 4.1, 4.1, 4.3, 4.5, 4.8, 5.2, 5.6, 6.2],
  },
];

interface DeptHealth {
  name: string;
  score: number;
  previousScore: number;
  headcount: number;
  openRoles: number;
  attrition: number;
  topSignal: string;
  sparkData: number[];
}

const departmentHealth: DeptHealth[] = [
  {
    name: "Product",
    score: 81,
    previousScore: 77,
    headcount: 6,
    openRoles: 0,
    attrition: 1,
    topSignal: "Strong quarter — clear goals and stable team driving engagement up",
    sparkData: [74, 75, 75, 76, 76, 77, 77, 78, 79, 79, 80, 81],
  },
  {
    name: "Design",
    score: 76,
    previousScore: 76,
    headcount: 2,
    openRoles: 0,
    attrition: 0,
    topSignal: "Small team, stable — watching Lena's recent quiet spell",
    sparkData: [74, 74, 75, 75, 76, 76, 76, 76, 76, 76, 76, 76],
  },
  {
    name: "Customer Success",
    score: 72,
    previousScore: 72,
    headcount: 15,
    openRoles: 1,
    attrition: 2,
    topSignal: "Manager availability at 58 — structural issue with 15 direct reports",
    sparkData: [74, 74, 73, 73, 73, 73, 72, 72, 72, 72, 72, 72],
  },
  {
    name: "Engineering",
    score: 62,
    previousScore: 70,
    headcount: 26,
    openRoles: 3,
    attrition: 4,
    topSignal: "Infrastructure attrition + reorg uncertainty driving confidence down",
    sparkData: [78, 77, 76, 75, 74, 72, 70, 68, 66, 64, 63, 62],
  },
];

// ─── Components ────────────────────────────────────────────────────────────

function MetricCard({ metric, delay }: { metric: OrgMetric; delay: number }) {
  const chartData = metric.sparkData.map((v, i) => ({ month: MONTHS_12[i], value: v }));
  const isBad = metric.isNegative;
  const strokeColor = isBad ? "var(--color-signal-coral)" : "var(--color-signal-green)";

  return (
    <div
      className="animate-entrance rounded-xl border border-border/60 bg-card px-5 py-4 flex flex-col gap-2"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {metric.label}
        </span>
        <span className={cn(
          "flex items-center gap-1 text-xs font-medium",
          isBad ? "text-signal-coral" : "text-signal-green"
        )}>
          {metric.trend === "up" ? <TrendingUp className="h-3 w-3" /> :
           metric.trend === "down" ? <TrendingDown className="h-3 w-3" /> :
           <Minus className="h-3 w-3" />}
          {metric.trendLabel}
        </span>
      </div>

      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="text-2xl font-semibold tracking-tight text-foreground">
            {metric.value}
          </span>
          <p className="text-[11px] text-muted-foreground mt-0.5">{metric.subtext}</p>
        </div>
        <div className="h-8 w-20 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id={`grad-${metric.label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={0.15} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke={strokeColor}
                strokeWidth={1.5}
                fill={`url(#grad-${metric.label})`}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function DepartmentCard({ dept, delay }: { dept: DeptHealth; delay: number }) {
  const diff = dept.score - dept.previousScore;
  const isDown = diff < 0;
  const isUp = diff > 0;
  const chartData = dept.sparkData.map((v, i) => ({ month: MONTHS_12[i], value: v }));
  const strokeColor = isDown ? "var(--color-signal-coral)" : isUp ? "var(--color-signal-green)" : "var(--color-foreground)";

  // Score color ring
  const scoreColor = dept.score >= 75 ? "text-signal-green" : dept.score >= 65 ? "text-amber-500" : "text-signal-coral";

  return (
    <div
      className="animate-entrance rounded-xl border border-border/60 bg-card px-6 py-5 flex flex-col gap-4"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{dept.name}</h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {dept.headcount} people · {dept.openRoles} open role{dept.openRoles !== 1 ? "s" : ""} · {dept.attrition} departure{dept.attrition !== 1 ? "s" : ""} this Q
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("text-2xl font-bold tracking-tight", scoreColor)}>
            {dept.score}
          </span>
          {diff !== 0 && (
            <span className={cn(
              "flex items-center gap-0.5 text-xs font-medium",
              isDown ? "text-signal-coral" : "text-signal-green"
            )}>
              {isDown ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
              {isDown ? diff : `+${diff}`}
            </span>
          )}
          {diff === 0 && (
            <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
              <Minus className="h-3 w-3" />
              flat
            </span>
          )}
        </div>
      </div>

      {/* Sparkline */}
      <div className="h-10 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={`dept-grad-${dept.name}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={0.12} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="value"
              stroke={strokeColor}
              strokeWidth={1.5}
              fill={`url(#dept-grad-${dept.name})`}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Top signal */}
      <p className="text-[12px] leading-relaxed text-muted-foreground">
        {dept.topSignal}
      </p>
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────

function OrgHealthPageInner() {
  const { activeUser } = useUser();
  const { getCardState } = useCardState();

  // Find first actionable signal to auto-open
  const firstActSignal = activeUser.signals.find(
    (s) => s.severity === "act" || s.cardState === "needs_review"
  ) ?? null;

  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(firstActSignal);

  const handleSelect = useCallback((signal: Signal) => {
    setSelectedSignal((prev) => (prev?.id === signal.id ? null : signal));
  }, []);

  // Build display-ordered signal list
  const displayOrderedSignals = useCallback(() => {
    const todo: Signal[] = [];
    const radar: Signal[] = [];
    for (const s of activeUser.signals) {
      const state = getCardState(s.id);
      if (state === "done_by_ai") continue;
      if (s.severity === "act" || state === "needs_review") todo.push(s);
      else radar.push(s);
    }
    todo.sort((a, b) => (a.severity === "act" ? 0 : 1) - (b.severity === "act" ? 0 : 1));
    return [...todo, ...radar];
  }, [activeUser.signals, getCardState]);

  const handleClose = useCallback(() => {
    setSelectedSignal((prev) => {
      if (!prev) return null;
      const ordered = displayOrderedSignals();
      const currentIndex = ordered.findIndex((s) => s.id === prev.id);
      for (let i = currentIndex + 1; i < ordered.length; i++) {
        const next = ordered[i];
        const state = getCardState(next.id);
        if (state !== "dismissed" && state !== "done_by_ai") {
          return next;
        }
      }
      return null;
    });
  }, [displayOrderedSignals, getCardState]);

  // Reset to first act signal on user switch
  useEffect(() => {
    const first = activeUser.signals.find(
      (s) => s.severity === "act" || s.cardState === "needs_review"
    ) ?? null;
    setSelectedSignal(first);
  }, [activeUser.id]);

  return (
    <div className="relative flex h-full overflow-hidden">
      <div className="flex-1 min-w-0 overflow-y-auto">
        <div>
          <div className="mx-auto max-w-3xl px-8 pt-20 pb-32">
            {/* Page header */}
            <header className="mb-14 animate-entrance">
              <div className="flex items-baseline justify-between gap-4">
                <h1
                  className="text-[42px] leading-none tracking-tight text-foreground"
                  style={{ fontFamily: "var(--font-editorial-wide)" }}
                >
                  Good morning, {activeUser.manager.firstName}
                </h1>
                <span className="shrink-0 text-[13px] text-muted-foreground/50">
                  Monday, March 17
                </span>
              </div>
            </header>

            {/* Org signals triage */}
            <TeamTriageList
              selectedSignalId={selectedSignal?.id ?? null}
              onSelectSignal={handleSelect}
              onCloseSignal={handleClose}
            />
          </div>

          {/* Org metrics overview */}
          <div className="mx-auto max-w-4xl px-8 mt-8">
            <div className="mb-6 animate-entrance" style={{ animationDelay: "100ms" }}>
              <h2
                className="text-lg font-semibold tracking-tight text-foreground"
                style={{ fontFamily: "var(--font-editorial-wide)" }}
              >
                Key Metrics
              </h2>
              <p className="text-[13px] text-muted-foreground mt-1">
                Organization-wide indicators — trailing 12 months
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {orgMetrics.map((metric, i) => (
                <MetricCard key={metric.label} metric={metric} delay={150 + i * 50} />
              ))}
            </div>
          </div>

          {/* Department health comparison */}
          <div className="mx-auto max-w-4xl px-8 mt-16">
            <div className="mb-6 animate-entrance" style={{ animationDelay: "200ms" }}>
              <h2
                className="text-lg font-semibold tracking-tight text-foreground"
                style={{ fontFamily: "var(--font-editorial-wide)" }}
              >
                Department Health
              </h2>
              <p className="text-[13px] text-muted-foreground mt-1">
                Engagement score by department — compared to last cycle
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {departmentHealth
                .sort((a, b) => b.score - a.score)
                .map((dept, i) => (
                  <DepartmentCard key={dept.name} dept={dept} delay={250 + i * 60} />
                ))}
            </div>
          </div>

          {/* Bottom padding */}
          <div className="pb-40" />
        </div>
      </div>
    </div>
  );
}

export default function OrgHealthPage() {
  return (
    <CardStateProvider>
      <OrgHealthPageInner />
    </CardStateProvider>
  );
}
