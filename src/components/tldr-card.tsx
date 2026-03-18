"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUser } from "@/components/user-context";
import { getTldrForUser, MONTHS_12 } from "@/data/tldr";
import type { TldrData, TldrSparkline, TldrChartLine } from "@/data/tldr";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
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
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<{ index: number; val: number; month: string } | null>(null);

  const deltaStr = isUp ? `+${Math.abs(delta)}` : `${delta}`;
  const lineColor = color === "risk"
    ? "hsl(var(--ai-tile-risk))"
    : "hsl(var(--ai-tile-foreground) / 0.9)";
  const deltaColor = color === "risk" || delta < 0
    ? "hsl(var(--ai-tile-risk))"
    : "hsl(var(--ai-tile-foreground) / 0.5)";

  const sparkW = 100, sparkH = 36, pad = 6;
  const min = Math.min(...trendData), max = Math.max(...trendData), range = max - min || 1;
  const pts = trendData.map((v, i) => ({
    x: pad + (i / (trendData.length - 1)) * (sparkW - pad * 2),
    y: pad + (1 - (v - min) / range) * (sparkH - pad * 2),
    val: v,
    month: MONTHS_12[i],
  }));

  const fgSoft = "hsl(var(--ai-tile-foreground) / 0.45)";
  const fgMed = "hsl(var(--ai-tile-foreground) / 0.88)";
  const fgFaint = "hsl(var(--ai-tile-foreground) / 0.06)";
  const fgHover = "hsl(var(--ai-tile-foreground) / 0.10)";
  const fgBorder = "hsl(var(--ai-tile-foreground) / 0.10)";
  const fgBorderHover = "hsl(var(--ai-tile-foreground) / 0.18)";

  const hp = hoveredPoint;

  return (
    <div
      className="flex-1 rounded-lg px-3.5 py-3 transition-all duration-200"
      style={{
        background: isHovered ? fgHover : fgFaint,
        border: isHovered ? `1px solid ${fgBorderHover}` : `1px solid ${fgBorder}`,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setHoveredPoint(null); }}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] font-medium tracking-wide uppercase" style={{ color: fgSoft }}>{label}</span>
        <span className="text-[13px] font-semibold tabular-nums" style={{ color: fgMed }}>
          {hp ? hp.val : value}{unit}
          {!hp && <span className="text-[10px] ml-1" style={{ color: deltaColor }}>{deltaStr}</span>}
          {hp && <span className="text-[10px] ml-1" style={{ color: fgSoft }}>{hp.month}</span>}
        </span>
      </div>
      <div className="flex items-end justify-between gap-2">
        <svg
          width={sparkW} height={sparkH} viewBox={`0 0 ${sparkW} ${sparkH}`} fill="none"
          style={{ display: "block", cursor: "crosshair", overflow: "visible" }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const mx = (e.clientX - rect.left) / rect.width * sparkW;
            const closest = pts.reduce((best, p, i) => Math.abs(p.x - mx) < Math.abs(pts[best].x - mx) ? i : best, 0);
            setHoveredPoint({ index: closest, val: pts[closest].val, month: pts[closest].month });
          }}
          onMouseLeave={() => setHoveredPoint(null)}
        >
          <polyline
            points={pts.map(p => `${p.x},${p.y}`).join(" ")}
            stroke={lineColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.6"
          />
          <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="2.5" fill={lineColor} opacity={hp ? 0.3 : 0.9} />
          {hp && (
            <>
              <line x1={pts[hp.index].x} y1={0} x2={pts[hp.index].x} y2={sparkH} stroke={fgSoft} strokeWidth="1" />
              <circle cx={pts[hp.index].x} cy={pts[hp.index].y} r="3" fill={lineColor} opacity="1" />
            </>
          )}
        </svg>
        <span className="text-[10px] shrink-0" style={{ color: "hsl(var(--ai-tile-foreground) / 0.3)" }}>12mo</span>
      </div>
      <div className="flex justify-end mt-1.5" style={{ opacity: isHovered ? 1 : 0, transition: "opacity 0.15s ease" }}>
        <button
          className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium transition-all duration-150 hover:shadow-sm shrink-0"
          style={{
            background: "hsl(var(--ai-tile-foreground) / 0.08)",
            border: "1px solid hsl(var(--ai-tile-foreground) / 0.12)",
            color: "hsl(var(--ai-tile-foreground) / 0.55)",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "hsl(var(--ai-tile-foreground) / 0.15)";
            e.currentTarget.style.color = "hsl(var(--ai-tile-foreground) / 0.8)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "hsl(var(--ai-tile-foreground) / 0.08)";
            e.currentTarget.style.color = "hsl(var(--ai-tile-foreground) / 0.55)";
          }}
        >
          <ShareIconSvg size={11} />
          <span>Share</span>
        </button>
      </div>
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

function MultiSignalChart({ chartLines, chartData }: { chartLines: TldrChartLine[]; chartData: Record<string, number>[] }) {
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
              <div className="p-5 rounded-xl bg-ai-tile-foreground/[0.06] border-l-[3px] border-ai-tile-risk">
                <p className={cn(sectionLabel, "text-ai-tile-muted mb-1.5")}>Recommended next step</p>
                <p className="text-[14px] leading-relaxed text-ai-tile-foreground/90 mb-3">
                  {tldr.recommendation}
                </p>
                <button
                  className="inline-flex items-center gap-2 text-[13px] font-medium px-4 py-2 rounded-lg bg-white/10 text-ai-tile-foreground hover:bg-white/15 transition-all duration-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  {tldr.actionLabel}
                </button>
              </div>

              {/* Signals + Chart */}
              <div className="grid grid-cols-2 gap-6 items-start">
                <div className="space-y-2">
                  <p className={cn(sectionLabel, "text-ai-tile-muted mb-1")}>Converging signals</p>
                  {tldr.signals.map((bullet, i) => (
                    <div key={i} className="flex items-baseline gap-2">
                      <span className="text-ai-tile-foreground/20 text-[10px] shrink-0">&ndash;</span>
                      <p className="text-[13px] leading-snug text-ai-tile-foreground/70">{bullet}</p>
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
