"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUser } from "@/components/user-context";
import { getTldrForUser, MONTHS_12 } from "@/data/tldr";
import type { TldrData, TldrSparkline, TldrChartLine } from "@/data/tldr";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Area, AreaChart,
} from "recharts";

// ─── Share icon SVG ──────────────────────────────────────────────────────────

const ShareIconSvg = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
    <polyline points="16 6 12 2 8 6" />
    <line x1="12" y1="2" x2="12" y2="15" />
  </svg>
);

// Section label style — matches dashboard widget headers (sans-serif, text-sm)
const sectionLabel = "text-sm font-medium uppercase tracking-wide";

// ─── Sparkline mini widget ───────────────────────────────────────────────────

function SparklineWidget({ spark }: { spark: TldrSparkline }) {
  const { label, value, delta, isUp, unit, trendData, color } = spark;

  const deltaStr = isUp ? `+${Math.abs(delta)}` : `${delta}`;
  const deltaColor = color === "risk" || delta < 0
    ? "hsl(var(--ai-tile-risk))"
    : "hsl(var(--ai-tile-foreground) / 0.4)";

  const fgSoft = "hsl(var(--ai-tile-foreground) / 0.45)";
  const fgMed = "hsl(var(--ai-tile-foreground) / 0.88)";
  const fgFaint = "hsl(var(--ai-tile-foreground) / 0.06)";
  const fgBorder = "hsl(var(--ai-tile-foreground) / 0.10)";

  const chartData = trendData.map((v, i) => ({ month: MONTHS_12[i], value: v }));
  const sparkStroke = color === "risk" ? "hsl(var(--ai-tile-risk))" : "hsl(var(--ai-tile-foreground) / 0.35)";

  return (
    <div
      className="flex-1 rounded-lg px-3.5 py-3 transition-all duration-200 hover:bg-[hsl(var(--ai-tile-foreground)/0.10)]"
      style={{
        background: fgFaint,
        border: `1px solid ${fgBorder}`,
      }}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] font-medium tracking-wide uppercase" style={{ color: fgSoft }}>{label}</span>
        <span className="text-[13px] font-semibold tabular-nums" style={{ color: fgMed }}>
          {value}{unit}
          <span className="text-[10px] ml-1" style={{ color: deltaColor }}>{deltaStr}</span>
        </span>
      </div>
      <ResponsiveContainer width="100%" height={32}>
        <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={`spark-grad-${label.replace(/\s/g, "")}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sparkStroke} stopOpacity={0.15} />
              <stop offset="100%" stopColor={sparkStroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={sparkStroke}
            strokeWidth={1.5}
            fill={`url(#spark-grad-${label.replace(/\s/g, "")})`}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Multi-signal chart (expanded view) ──────────────────────────────────────

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-lg px-3 py-2 shadow-lg text-[11px]"
      style={{
        background: "hsl(var(--ai-tile) / 0.95)",
        border: "1px solid hsl(var(--ai-tile-foreground) / 0.15)",
        backdropFilter: "blur(8px)",
      }}
    >
      <div className="font-medium mb-1" style={{ color: "hsl(var(--ai-tile-foreground) / 0.6)" }}>{label}</div>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2">
          <div className="w-2 h-0.5 rounded-full" style={{ background: entry.color }} />
          <span style={{ color: "hsl(var(--ai-tile-foreground) / 0.8)" }}>
            {entry.name}: {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function MultiSignalChart({ chartLines, chartData }: { chartLines: TldrChartLine[]; chartData: Record<string, string | number>[] }) {
  const gridColor = "hsl(var(--ai-tile-foreground) / 0.08)";
  const axisColor = "hsl(var(--ai-tile-foreground) / 0.35)";
  const cursorColor = "hsl(var(--ai-tile-foreground) / 0.15)";
  const legendColor = "hsl(var(--ai-tile-legend) / 0.55)";

  const shareBtnStyle = {
    background: "hsl(var(--ai-tile-foreground) / 0.08)",
    border: "1px solid hsl(var(--ai-tile-foreground) / 0.12)",
    color: "hsl(var(--ai-tile-foreground) / 0.55)",
  };

  return (
    <div>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={chartData} margin={{ top: 8, right: 4, bottom: 0, left: -20 }}>
          <CartesianGrid stroke={gridColor} strokeDasharray="none" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 9, fill: axisColor }}
            axisLine={false}
            tickLine={false}
            interval={0}
          />
          <YAxis hide />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ stroke: cursorColor, strokeWidth: 1 }}
          />
          {chartLines.map(sig => (
            <Line
              key={sig.key}
              type="monotone"
              dataKey={sig.key}
              name={sig.shortName}
              stroke={`hsl(var(${sig.cssVar}))`}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3, strokeWidth: 0, fill: `hsl(var(${sig.cssVar}))` }}
              opacity={0.85}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-between mt-2">
        <div className="flex gap-3 flex-wrap">
          {chartLines.map(s => (
            <div key={s.key} className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 rounded-full" style={{ background: `hsl(var(${s.cssVar}))` }} />
              <span className="text-[10px]" style={{ color: legendColor }}>{s.shortName}</span>
            </div>
          ))}
        </div>
        <button
          className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium transition-all duration-150 hover:shadow-sm shrink-0"
          style={{ ...shareBtnStyle, cursor: "pointer" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "hsl(var(--ai-tile-foreground) / 0.15)";
            e.currentTarget.style.color = "hsl(var(--ai-tile-foreground) / 0.8)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = shareBtnStyle.background;
            e.currentTarget.style.color = shareBtnStyle.color;
          }}
        >
          <ShareIconSvg size={11} />
          <span>Share</span>
        </button>
      </div>
    </div>
  );
}

// ─── Main TldrCard component ─────────────────────────────────────────────────

export function TldrCard({ className }: { className?: string }) {
  const { activeUser } = useUser();
  const tldr = getTldrForUser(activeUser.id);
  const [expanded, setExpanded] = useState(false);
  const [expandVisible, setExpandVisible] = useState(false);

  const toggle = () => {
    if (expanded) {
      setExpandVisible(false);
      setTimeout(() => setExpanded(false), 350);
    } else {
      setExpanded(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setExpandVisible(true)));
    }
  };

  return (
    <div
      className={cn(
        "w-full text-left bg-ai-tile rounded-2xl transition-all duration-300",
        expanded ? "shadow-lg" : "cursor-pointer group hover:shadow-lg",
        className,
      )}
    >
      {/* Collapsed header — always visible, clickable to toggle */}
      <div
        className="p-8"
        onClick={toggle}
        onKeyDown={e => e.key === "Enter" && toggle()}
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
      >
        <div className="flex items-start justify-between mb-5">
          <span className={cn(sectionLabel, "text-ai-tile-muted")}>
            THE TL;DR
          </span>
          {expanded ? (
            <ChevronDown className="w-4 h-4 text-ai-tile-muted transition-transform duration-300" />
          ) : (
            <ChevronRight className="w-4 h-4 text-ai-tile-muted transition-transform duration-300" />
          )}
        </div>

        <p
          className="text-[22px] font-semibold leading-snug text-ai-tile-foreground mb-5"
          style={{ fontFamily: "var(--font-editorial-wide)" }}
        >
          {tldr.headline}
        </p>

        <div className="flex items-start gap-2 mb-5">
          <div className="w-2.5 h-2.5 mt-[5px] shrink-0 rounded-full bg-ai-tile-risk" />
          <p className="text-[15px] leading-relaxed text-ai-tile-foreground/80">
            {tldr.riskCallout}
          </p>
        </div>

        {/* Sparkline widgets — animate out when expanding */}
        <div
          style={{
            maxHeight: expanded ? 0 : 120,
            opacity: expanded ? 0 : 1,
            transform: expanded ? "scale(1.02) translateY(-8px)" : "scale(1) translateY(0)",
            transition: "max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease, transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            overflow: "hidden",
          }}
        >
          <div className="flex gap-3 w-full">
            {tldr.sparklines.map(spark => (
              <SparklineWidget key={spark.label} spark={spark} />
            ))}
          </div>
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div className="px-8 pb-8">
          <div
            className="overflow-hidden"
            style={{
              maxHeight: expandVisible ? 900 : 0,
              opacity: expandVisible ? 1 : 0,
              transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease 0.1s",
            }}
          >
            <div className="border-t border-ai-tile-foreground/10 pt-6 space-y-5">
              {/* Recommendation */}
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-[3px] h-4 w-4 shrink-0 text-ai-tile-foreground/35" />
                  <p className="flex-1 text-[15px] leading-[1.55] text-ai-tile-foreground/75">
                    {tldr.recommendation}
                  </p>
                </div>
                <button
                  className="flex w-full items-center justify-between rounded-xl px-5 py-3.5 text-[15px] font-semibold transition-all cursor-pointer bg-ai-tile-foreground/15 text-ai-tile-foreground hover:bg-ai-tile-foreground/20"
                  onClick={(e) => e.stopPropagation()}
                >
                  {tldr.actionLabel}
                  <ArrowRight className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Signals + Chart */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className={cn(sectionLabel, "text-ai-tile-muted mb-1")}>Converging signals</p>
                  {tldr.signals.map((bullet, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <div className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-ai-tile-risk/40" />
                      <p className="text-[14px] leading-[1.6] text-ai-tile-foreground/60">{bullet}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-ai-tile-foreground/[0.06] rounded-xl p-3">
                  <MultiSignalChart chartLines={tldr.chartLines} chartData={tldr.chartData} />
                </div>
              </div>

              {/* Sources + Teams */}
              <div className="flex items-center gap-5 flex-wrap pt-3 border-t border-ai-tile-foreground/10">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] text-ai-tile-muted mr-1">Sources</span>
                  {tldr.sources.map(s => (
                    <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-ai-tile-foreground/10 text-ai-tile-foreground/60">{s}</span>
                  ))}
                </div>
                {tldr.teams && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] text-ai-tile-muted mr-1">Teams</span>
                    {tldr.teams.map(team => (
                      <span key={team.name} className="text-[10px] bg-ai-tile-foreground/10 px-2.5 py-0.5 rounded-full">
                        <span className="text-ai-tile-foreground/60">{team.name}</span>
                        <span className={cn(
                          "ml-1.5 font-medium tabular-nums",
                          team.health >= 78 ? "text-green-400" : team.health >= 68 ? "text-amber-400" : "text-ai-tile-risk"
                        )}>
                          {team.health}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
