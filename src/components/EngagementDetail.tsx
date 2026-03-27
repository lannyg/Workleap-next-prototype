/**
 * EngagementDetail.tsx
 * ────────────────────────────────────────────────────────────────────────
 * Full engagement detail page — reached from the Engagement widget on
 * Org Health. Designed for the HR admin (Nadia) persona.
 *
 * Metrics & sub-metrics follow Officevibe's 10-metric engagement model.
 * Each metric has 2–3 sub-metrics that roll up into the parent score.
 *
 * Tabs:
 *  1. Metrics & Drivers  — 10 metric cards with sub-metrics (Officevibe)
 *  2. Comparison          — metric × department heatmap
 *  3. eNPS               — promoter/passive/detractor breakdown
 *  4. Participation       — response rates by department
 *
 * Accessibility: WCAG AAA — 7:1 contrast for body text, 4.5:1 for large
 * text, 44×44px touch targets, full keyboard nav, ARIA labeling.
 * ────────────────────────────────────────────────────────────────────────
 */

import { useState, useRef, useEffect } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Line,
} from "recharts";
import { Lightbulb, Sparkles, ChevronRight, X, TrendingDown, MessageSquare, DollarSign, Globe, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

/* ── Inline icons (Lucide-style) ──────────────────────────────────── */
const ShareIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" />
  </svg>
);
const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
const ChevronDownIcon = ({ className }: { className?: string }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const LinkIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);
const FileTextIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
);
const SlidesIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);
const ImageIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
  </svg>
);
const TableIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="3" y1="15" x2="21" y2="15" /><line x1="9" y1="3" x2="9" y2="21" />
  </svg>
);
const GlobeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);
const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
const UsersIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

/* ── Export format options for the share modal ─────────────────────── */
const EXPORT_FORMATS = [
  { key: "link", label: "Copy link", description: "Shareable URL to this report", Icon: LinkIcon },
  { key: "pdf", label: "PDF report", description: "Formatted for printing", Icon: FileTextIcon },
  { key: "slides", label: "Presentation", description: "Ready for leadership review", Icon: SlidesIcon },
  { key: "csv", label: "CSV data", description: "Raw data for analysis", Icon: TableIcon },
  { key: "image", label: "Image", description: "PNG screenshot of charts", Icon: ImageIcon },
];

/**
 * Access duration options — follows Google Drive / Power BI pattern.
 * HR tools typically use role-based permanent access for managers,
 * with time-limited options for ad-hoc sharing.
 */
const ACCESS_DURATION_OPTIONS = [
  { key: "forever", label: "No expiration" },
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
  { key: "custom", label: "Custom date…" },
];

/* ── Benchmark comparison options ────────────────────────────────────
   Based on patterns from Culture Amp, Lattice, Glint, Peakon, and
   Qualtrics. Common groupings: industry, company size, region,
   global, and high-performing cohorts. Each option stores a
   pre-computed benchmark value for the prototype.
   ─────────────────────────────────────────────────────────────────── */
/**
 * Each benchmark has a base value and a 12-month trend (one per month,
 * Apr→Mar). External benchmarks shift gradually quarter to quarter —
 * they're NOT flat lines. The trend array mirrors TREND_DATA months.
 */
const BENCHMARK_OPTIONS: {
  key: string; label: string; detail: string; value: number;
  trend: number[];
}[] = [
  { key: "tech_mid",   label: "Technology",      detail: "100–500 employees",       value: 7.5, trend: [7.6, 7.6, 7.5, 7.5, 7.5, 7.5, 7.4, 7.4, 7.5, 7.5, 7.5, 7.5] },
  { key: "tech_large", label: "Technology",      detail: "500–2 000 employees",     value: 7.3, trend: [7.4, 7.4, 7.3, 7.3, 7.3, 7.3, 7.2, 7.2, 7.3, 7.3, 7.3, 7.3] },
  { key: "all_mid",    label: "All industries",  detail: "100–500 employees",       value: 7.1, trend: [7.2, 7.2, 7.1, 7.1, 7.1, 7.0, 7.0, 7.0, 7.1, 7.1, 7.1, 7.1] },
  { key: "all_large",  label: "All industries",  detail: "500–2 000 employees",     value: 7.0, trend: [7.1, 7.1, 7.0, 7.0, 7.0, 6.9, 6.9, 7.0, 7.0, 7.0, 7.0, 7.0] },
  { key: "region",     label: "North America",   detail: "Regional benchmark",      value: 7.2, trend: [7.3, 7.3, 7.2, 7.2, 7.2, 7.1, 7.1, 7.2, 7.2, 7.2, 7.2, 7.2] },
  { key: "global",     label: "Global",          detail: "All companies worldwide", value: 6.9, trend: [7.0, 7.0, 6.9, 6.9, 6.9, 6.8, 6.8, 6.9, 6.9, 6.9, 6.9, 6.9] },
  { key: "top25",      label: "High-performing", detail: "Top 25 % of companies",   value: 8.1, trend: [8.0, 8.0, 8.1, 8.1, 8.1, 8.1, 8.2, 8.2, 8.1, 8.1, 8.1, 8.1] },
];

/** Chevron right for access row drill-in */
const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

/** Clock icon for time-limited access indicator */
const ClockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
  </svg>
);

/** Initial access list — groups and individuals */
type AccessEntry = {
  id: string;
  type: "group" | "person";
  name: string;
  detail: string;
  avatar: string;
  duration: string;
  Icon?: React.FC;
};

const INITIAL_ACCESS: AccessEntry[] = [
  { id: "org", type: "group", name: "Entire organization", detail: "All employees", avatar: "", duration: "forever", Icon: GlobeIcon },
  { id: "sc", type: "person", name: "Sarah Chen", detail: "VP People", avatar: "SC", duration: "forever" },
];

/** Format a duration key into a human-readable label */
const formatDuration = (key: string): string => {
  const opt = ACCESS_DURATION_OPTIONS.find(o => o.key === key);
  return opt?.label ?? key;
};

/* ── Typography ────────────────────────────────────────────────────── */
const monoFont: React.CSSProperties = {
  fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace",
};

/* ── Data ──────────────────────────────────────────────────────────── */

/** 12-month org-wide trend — must match OrgHealth widget */
const TREND_DATA = [
  { month: "Apr", score: 7.9 }, { month: "May", score: 7.8 },
  { month: "Jun", score: 7.7 }, { month: "Jul", score: 7.7 },
  { month: "Aug", score: 7.6 }, { month: "Sep", score: 7.5 },
  { month: "Oct", score: 7.4 }, { month: "Nov", score: 7.4 },
  { month: "Dec", score: 7.3 }, { month: "Jan", score: 7.3 },
  { month: "Feb", score: 7.2 }, { month: "Mar", score: 7.2 },
];

/** Department scores — must match OrgHealth widget department breakdown */
const DEPARTMENTS = [
  {
    name: "Engineering", short: "Eng", score: 6.8, delta: -0.4,
    headcount: 62, participation: 68,
    drivers: { management: 6.2, growth: 5.9, balance: 6.5, recognition: 6.0, purpose: 7.4, belonging: 7.1 },
    trend: [7.6, 7.5, 7.3, 7.2, 7.1, 7.0, 6.9, 6.9, 6.8, 6.8, 6.8, 6.8],
  },
  {
    name: "Sales", short: "Sales", score: 7.1, delta: -0.2,
    headcount: 38, participation: 82,
    drivers: { management: 7.0, growth: 6.8, balance: 6.2, recognition: 7.4, purpose: 7.6, belonging: 7.2 },
    trend: [7.5, 7.5, 7.4, 7.3, 7.3, 7.2, 7.2, 7.1, 7.1, 7.1, 7.1, 7.1],
  },
  {
    name: "Finance", short: "Finance", score: 7.3, delta: -0.1,
    headcount: 16, participation: 79,
    drivers: { management: 7.2, growth: 7.0, balance: 7.5, recognition: 7.1, purpose: 7.2, belonging: 7.4 },
    trend: [7.5, 7.5, 7.5, 7.4, 7.4, 7.4, 7.3, 7.3, 7.3, 7.3, 7.3, 7.3],
  },
  {
    name: "Customer Success", short: "CS", score: 7.6, delta: +0.8,
    headcount: 31, participation: 88,
    drivers: { management: 7.8, growth: 7.2, balance: 7.4, recognition: 7.6, purpose: 7.9, belonging: 7.8 },
    trend: [7.0, 7.0, 7.1, 7.2, 7.3, 7.3, 7.4, 7.5, 7.5, 7.6, 7.6, 7.6],
  },
  {
    name: "Marketing", short: "Mktg", score: 7.8, delta: +0.2,
    headcount: 24, participation: 94,
    drivers: { management: 7.9, growth: 7.6, balance: 7.8, recognition: 8.0, purpose: 8.1, belonging: 7.5 },
    trend: [7.6, 7.6, 7.7, 7.7, 7.7, 7.8, 7.8, 7.8, 7.8, 7.8, 7.8, 7.8],
  },
  {
    name: "People Ops", short: "People", score: 8.2, delta: +0.1,
    headcount: 12, participation: 100,
    drivers: { management: 8.4, growth: 8.0, balance: 8.3, recognition: 8.5, purpose: 8.1, belonging: 8.0 },
    trend: [8.1, 8.1, 8.1, 8.1, 8.2, 8.2, 8.2, 8.2, 8.2, 8.2, 8.2, 8.2],
  },
];

const TOTAL_HEADCOUNT = DEPARTMENTS.reduce((s, d) => s + d.headcount, 0);

/**
 * Officevibe's 10 engagement metrics, each with 2–3 sub-metrics.
 * Sub-metric scores average to the parent score (rounded).
 * Deltas represent change vs last quarter.
 */
const METRICS: {
  key: string;
  label: string;
  score: number;
  delta: number;
  subMetrics: { label: string; score: number; delta: number }[];
}[] = [
  {
    key: "manager", label: "Relationship with manager", score: 7.6, delta: +0.4,
    subMetrics: [
      { label: "Trust with manager", score: 8.0, delta: +0.6 },
      { label: "Communication with manager", score: 7.4, delta: +0.2 },
      { label: "Collaboration with manager", score: 7.3, delta: +0.3 },
    ],
  },
  {
    key: "peers", label: "Relationship with peers", score: 7.5, delta: +0.2,
    subMetrics: [
      { label: "Trust with peers", score: 7.6, delta: +0.1 },
      { label: "Collaboration with peers", score: 7.8, delta: +0.3 },
      { label: "Team dynamics", score: 7.2, delta: +0.1 },
    ],
  },
  {
    key: "recognition", label: "Recognition", score: 7.2, delta: -0.3,
    subMetrics: [
      { label: "Peer recognition", score: 7.6, delta: +0.1 },
      { label: "Manager recognition", score: 6.8, delta: -0.6 },
    ],
  },
  {
    key: "feedback", label: "Feedback", score: 6.9, delta: -0.2,
    subMetrics: [
      { label: "Feedback frequency", score: 6.6, delta: -0.4 },
      { label: "Feedback quality", score: 7.2, delta: +0.1 },
    ],
  },
  {
    key: "growth", label: "Personal growth", score: 7.0, delta: -0.1,
    subMetrics: [
      { label: "Autonomy", score: 7.4, delta: +0.2 },
      { label: "Mastery", score: 7.0, delta: -0.2 },
      { label: "Career progression", score: 6.6, delta: -0.4 },
    ],
  },
  {
    key: "satisfaction", label: "Satisfaction", score: 7.1, delta: -0.2,
    subMetrics: [
      { label: "Role satisfaction", score: 7.6, delta: +0.1 },
      { label: "Compensation", score: 6.4, delta: -0.5 },
      { label: "Work conditions", score: 7.2, delta: -0.1 },
    ],
  },
  {
    key: "wellness", label: "Wellness", score: 7.1, delta: -0.3,
    subMetrics: [
      { label: "Stress level", score: 6.6, delta: -0.6 },
      { label: "Work-life balance", score: 7.6, delta: +0.1 },
    ],
  },
  {
    key: "happiness", label: "Happiness", score: 7.4, delta: +0.1,
    subMetrics: [
      { label: "Daily happiness", score: 7.6, delta: +0.2 },
      { label: "Work pride", score: 7.2, delta: -0.1 },
    ],
  },
  {
    key: "ambassadorship", label: "Ambassadorship", score: 7.6, delta: +0.2,
    subMetrics: [
      { label: "Pride in company", score: 7.8, delta: +0.3 },
      { label: "Referral likelihood", score: 7.4, delta: +0.1 },
    ],
  },
  {
    key: "alignment", label: "Alignment", score: 7.5, delta: +0.1,
    subMetrics: [
      { label: "Values alignment", score: 7.4, delta: +0.2 },
      { label: "Mission connection", score: 7.8, delta: +0.1 },
      { label: "Strategic clarity", score: 7.2, delta: -0.1 },
    ],
  },
];

/**
 * Heatmap driver labels — the 6 broad categories used in the
 * Comparison tab's driver × department grid. These map to the
 * `drivers` object on each DEPARTMENT.
 */
const HEATMAP_DRIVERS: { key: string; label: string }[] = [
  { key: "management", label: "Leadership & Management" },
  { key: "growth", label: "Growth & Development" },
  { key: "balance", label: "Work-Life Balance" },
  { key: "recognition", label: "Recognition" },
  { key: "purpose", label: "Purpose & Alignment" },
  { key: "belonging", label: "Team & Belonging" },
];

const MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

/** eNPS breakdown data */
const ENPS_DATA = {
  score: 24,
  promoters: { count: 72, pct: 39 },
  passives: { count: 68, pct: 37 },
  detractors: { count: 28, pct: 15 },
  noAnswer: { count: 15, pct: 8 },
  total: 183,
  previousScore: 28,
  benchmark: 20,
};

/** Time range options */
const TIME_RANGES = [
  { key: "30d", label: "Last 30 days" },
  { key: "quarter", label: "Last quarter" },
  { key: "year", label: "Last year" },
  { key: "all", label: "All time" },
  { key: "custom", label: "Custom range" },
];

/** Tab definitions */
const TABS = [
  { key: "signals", label: "Full signal" },
  { key: "metrics", label: "Survey metrics" },
  { key: "comparison", label: "Comparison" },
  { key: "enps", label: "eNPS" },
  { key: "participation", label: "Participation" },
] as const;

type TabKey = typeof TABS[number]["key"];

/* ── Source logo SVGs (tiny inline icons for attribution tags) ─────── */
const SourceLogos: Record<string, React.ReactNode> = {
  slack: <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M14.5 2a2.5 2.5 0 00-.5 4.95V10h3.05A2.5 2.5 0 1014.5 2z" fill="#E01E5A"/><path d="M2 14.5a2.5 2.5 0 004.95.5H10v-3.05A2.5 2.5 0 102 14.5z" fill="#36C5F0"/><path d="M14.5 22a2.5 2.5 0 00.5-4.95V14h-3.05A2.5 2.5 0 1014.5 22z" fill="#2EB67D"/><path d="M22 9.5a2.5 2.5 0 00-4.95-.5H14v3.05A2.5 2.5 0 1022 9.5z" fill="#ECB22E"/></svg>,
  jira: <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12.005 2L2 12.005l4.497 4.497L12.005 11l5.508 5.502L22 12.005 12.005 2z" fill="#2684FF"/></svg>,
  linkedin: <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="3" fill="#0A66C2"/><path d="M7 10v7M7 7v.01M10 17v-4a2 2 0 014 0v4M14 13v4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  glassdoor: <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3" y="2" width="18" height="20" rx="3" fill="#0CAA41"/><rect x="7" y="6" width="10" height="3" rx="1" fill="#fff"/></svg>,
  calendar: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  survey: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="2" strokeLinecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  market: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>,
  github: <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.93 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0112 6.8c.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.16.59.67.5A10 10 0 0022 12c0-5.523-4.477-10-10-10z" fill="#333"/></svg>,
};

/** Inline source attribution tag — shows logos + overflow count
 *  WCAG: min 28px touch target, 4.5:1 contrast for text, focus-visible ring */
const SourceTag = ({ sources, onClick }: { sources: string[]; onClick: () => void }) => {
  const visible = sources.slice(0, 3);
  const overflow = sources.length - visible.length;
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-secondary hover:bg-secondary/80 transition-colors min-h-[28px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
      aria-label={`View ${sources.length} data sources`}
    >
      <span className="flex items-center gap-1">
        {visible.map(s => <span key={s} className="shrink-0">{SourceLogos[s]}</span>)}
      </span>
      {overflow > 0 && <span className="text-[11px] font-medium text-foreground/60">+{overflow}</span>}
    </button>
  );
};

/** Signal pattern data — each insight drawn from multiple sources.
 *  The first item (highest severity) renders as a "hero" card.
 *  Remaining items render as compact left-border rows. */
const SIGNAL_PATTERNS = [
  {
    id: "collab-drop",
    label: "Collaboration",
    icon: <MessageSquare className="w-5 h-5 text-[#DC2626]" aria-hidden="true" />,
    headline: "Eng × Product communication dropped 34%",
    text: <>This pattern often <strong className="font-semibold">precedes engagement dips by 4–6 weeks</strong>. The current score may not yet reflect this shift.</>,
    severity: "high" as const,
    accentColor: "#DC2626",
    sources: ["slack", "calendar", "survey"],
    action: "Schedule a cross-team sync between Eng and Product leads",
  },
  {
    id: "work-rhythm",
    label: "Work rhythm",
    icon: <TrendingDown className="w-4 h-4 text-[#D97706]" aria-hidden="true" />,
    headline: "40% of Eng commits now happen after 6pm",
    text: <>Up from 22% three months ago. Output is steady, but work is shifting later — a common <strong className="font-semibold">early burnout signal</strong>.</>,
    severity: "medium" as const,
    accentColor: "#D97706",
    sources: ["github", "jira", "slack"],
    action: "Review Eng workload distribution and sprint capacity",
  },
  {
    id: "market-comp",
    label: "Compensation",
    icon: <DollarSign className="w-4 h-4 text-[#D97706]" aria-hidden="true" />,
    headline: "Market comp for Eng roles shifted +8% in Q1",
    text: <>Your comp equity score (7.1) may come under pressure. Similar companies saw <strong className="font-semibold">12% attrition spikes</strong> when this gap exceeded 10%.</>,
    severity: "medium" as const,
    accentColor: "#D97706",
    sources: ["market", "glassdoor", "linkedin", "survey"],
    action: "Run a comp equity audit for Engineering roles",
  },
  {
    id: "industry-context",
    label: "Industry",
    icon: <Globe className="w-4 h-4 text-muted-foreground" aria-hidden="true" />,
    headline: "3 competitors announced layoffs this month",
    text: <>Industry instability correlates with a <strong className="font-semibold">0.8pt bump in job security concerns</strong> within 6 weeks. Your current score: 6.4.</>,
    severity: "low" as const,
    accentColor: "hsl(var(--muted-foreground))",
    sources: ["market", "linkedin", "glassdoor"],
    action: "Draft a leadership stability message for the next all-hands",
  },
  {
    id: "oneone-adherence",
    label: "1:1 cadence",
    icon: <Calendar className="w-4 h-4 text-[#D97706]" aria-hidden="true" />,
    headline: "Sales 1:1 adherence dropped from 89% → 72%",
    text: <>Teams with consistent 1:1s score <strong className="font-semibold">1.4pts higher on manager effectiveness</strong> — this tracks with their 0.6pt engagement dip.</>,
    severity: "medium" as const,
    accentColor: "#D97706",
    sources: ["calendar", "survey"],
    action: "Nudge Sales managers to re-commit to weekly 1:1s",
  },
];

/** Detailed source metadata for the drawer */
const SOURCE_DETAILS: Record<string, { name: string; description: string; lastSync: string; dataPoints: string }> = {
  slack: { name: "Slack", description: "Team communication volume & response patterns (never message content)", lastSync: "2 hours ago", dataPoints: "Channel activity, response times, cross-team threads" },
  jira: { name: "Jira", description: "Sprint velocity, ticket flow, and work distribution", lastSync: "6 hours ago", dataPoints: "Completion rates, cycle time, after-hours activity" },
  github: { name: "GitHub", description: "Commit patterns and review turnaround (never code content)", lastSync: "4 hours ago", dataPoints: "Commit timing, PR review speed, contributor distribution" },
  linkedin: { name: "LinkedIn", description: "Market talent movement and competitor hiring trends", lastSync: "1 day ago", dataPoints: "Role postings, talent flow, industry benchmarks" },
  glassdoor: { name: "Glassdoor", description: "Competitor sentiment and compensation benchmarks", lastSync: "1 day ago", dataPoints: "Company ratings, salary ranges, review sentiment" },
  calendar: { name: "Google Calendar", description: "Meeting load, 1:1 cadence, and focus time", lastSync: "1 hour ago", dataPoints: "Meeting frequency, 1:1 skip rates, focus blocks" },
  survey: { name: "Workleap Surveys", description: "Pulse survey scores and open-ended feedback themes", lastSync: "3 days ago", dataPoints: "10 engagement metrics, sub-metrics, eNPS, comments" },
  market: { name: "Market Intelligence", description: "Industry news, layoffs, and compensation data", lastSync: "12 hours ago", dataPoints: "Industry events, comp benchmarks, economic indicators" },
};

/* ── Helpers ───────────────────────────────────────────────────────── */

/** WCAG-safe status color based on /10 score thresholds */
const statusColor = (score: number): string =>
  score >= 7.5 ? "#059669" : score >= 7.0 ? "#D97706" : "#DC2626";

/** Participation qualifier */
const participationQualifier = (pct: number): string =>
  pct >= 80 ? "Excellent" : pct >= 60 ? "Good" : pct >= 40 ? "Fair" : "Low";

/** Small inline delta — arrow + value + context */
const DeltaBadge = ({ delta, label }: { delta: number; label?: string }) => {
  const color = delta > 0 ? "#059669" : delta < 0 ? "#DC2626" : "hsl(var(--muted-foreground))";
  const arrow = delta > 0 ? "↑" : delta < 0 ? "↓" : "–";
  return (
    <span className="text-[13px] font-medium" style={{ color }}>
      {arrow} {Math.abs(delta).toFixed(1)}{label ? ` ${label}` : ""}
    </span>
  );
};

/** Hook to close dropdown when clicking outside */
function useClickOutside(ref: React.RefObject<HTMLElement | null>, onClose: () => void) {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref, onClose]);
}

/* ── Component ─────────────────────────────────────────────────────── */

interface EngagementDetailProps {
  onBack: () => void;
}

export default function EngagementDetail({ onBack }: EngagementDetailProps) {
  /* State */
  const [selectedDepts, setSelectedDepts] = useState<string[]>(["all"]);
  const [timeRange, setTimeRange] = useState("quarter");
  const [activeTab, setActiveTab] = useState<TabKey>("signals");

  /* Source detail drawer state */
  const [sourceDrawerOpen, setSourceDrawerOpen] = useState(false);
  const [sourceDrawerSources, setSourceDrawerSources] = useState<string[]>([]);
  const openSourceDrawer = (sources: string[]) => { setSourceDrawerSources(sources); setSourceDrawerOpen(true); };

  /* eNPS bar ↔ card hover linkage */
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

  /* Dropdown + modal open states */
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [showBenchmarkDropdown, setShowBenchmarkDropdown] = useState(false);
  const [selectedBenchmark, setSelectedBenchmark] = useState("tech_mid");

  /* Access list — mutable copy of INITIAL_ACCESS */
  const [accessList, setAccessList] = useState<AccessEntry[]>(INITIAL_ACCESS);
  /* Which row's detail panel is open (by id), null = none */
  const [openAccessDetail, setOpenAccessDetail] = useState<string | null>(null);

  const timeRef = useRef<HTMLDivElement>(null);
  const deptRef = useRef<HTMLDivElement>(null);
  const benchmarkRef = useRef<HTMLDivElement>(null);

  useClickOutside(timeRef, () => setShowTimeDropdown(false));
  useClickOutside(deptRef, () => setShowDeptDropdown(false));
  useClickOutside(benchmarkRef, () => setShowBenchmarkDropdown(false));

  /** Copy link with brief "Copied" feedback */
  const handleCopyLink = () => {
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  /** Update access duration for an entry */
  const updateDuration = (id: string, duration: string) => {
    setAccessList(prev => prev.map(a => a.id === id ? { ...a, duration } : a));
  };

  /** Remove access for an entry */
  const removeAccess = (id: string) => {
    setAccessList(prev => prev.filter(a => a.id !== id));
    setOpenAccessDetail(null);
  };

  /* Filtered data — "all" means entire org, otherwise average selected depts */
  const isEntireOrg = selectedDepts.includes("all") || selectedDepts.length === 0;
  const activeDepts = isEntireOrg
    ? DEPARTMENTS
    : DEPARTMENTS.filter(d => selectedDepts.includes(d.short));

  const currentScore = isEntireOrg
    ? 7.2
    : Math.round((activeDepts.reduce((s, d) => s + d.score, 0) / activeDepts.length) * 10) / 10;
  const currentDelta = isEntireOrg
    ? -0.4
    : Math.round((activeDepts.reduce((s, d) => s + d.delta, 0) / activeDepts.length) * 10) / 10;
  /* Look up the selected benchmark's 12-month trend */
  const activeBenchmark = BENCHMARK_OPTIONS.find(b => b.key === selectedBenchmark);

  const currentTrend = isEntireOrg
    ? TREND_DATA.map((d, i) => ({ ...d, benchmark: activeBenchmark?.trend[i] ?? activeBenchmark?.value ?? 7.5 }))
    : MONTHS.map((m, i) => ({
        month: m,
        score: Math.round((activeDepts.reduce((s, d) => s + d.trend[i], 0) / activeDepts.length) * 10) / 10,
      }));
  const currentParticipation = isEntireOrg
    ? Math.round(DEPARTMENTS.reduce((s, d) => s + d.participation * d.headcount, 0) / TOTAL_HEADCOUNT)
    : Math.round(activeDepts.reduce((s, d) => s + d.participation * d.headcount, 0) / activeDepts.reduce((s, d) => s + d.headcount, 0));

  /** Toggle a department in multi-select */
  const toggleDept = (short: string) => {
    if (short === "all") {
      setSelectedDepts(["all"]);
      return;
    }
    setSelectedDepts(prev => {
      const without = prev.filter(s => s !== "all" && s !== short);
      const has = prev.includes(short);
      if (has) {
        return without.length === 0 ? ["all"] : without;
      } else {
        return [...without, short];
      }
    });
  };

  /** Department filter label */
  const deptLabel = isEntireOrg
    ? "Entire org"
    : activeDepts.length === 1
      ? activeDepts[0].name
      : `${activeDepts.length} departments`;

  return (
    <div className="pb-24">

      {/* ─── Filter Bar ─── */}
      <div className="flex items-center gap-3 mb-8 flex-wrap">

        {/* Time range picker */}
        <div className="relative" ref={timeRef}>
          <button
            onClick={() => setShowTimeDropdown(!showTimeDropdown)}
            className="min-h-[44px] px-4 py-2 rounded-xl text-[13px] font-medium border border-border bg-card text-foreground hover:bg-muted/30 transition-colors flex items-center gap-2"
            aria-label="Select time range"
            aria-expanded={showTimeDropdown}
          >
            {TIME_RANGES.find(t => t.key === timeRange)?.label}
            <ChevronDownIcon className={cn("transition-transform", showTimeDropdown && "rotate-180")} />
          </button>
          {showTimeDropdown && (
            <div className="absolute top-full left-0 mt-1 bg-card border border-border rounded-xl shadow-lg py-1 z-20 min-w-[180px]">
              {TIME_RANGES.map(t => (
                <button
                  key={t.key}
                  onClick={() => { setTimeRange(t.key); setShowTimeDropdown(false); }}
                  className={cn(
                    "w-full text-left px-4 py-2.5 text-[13px] hover:bg-muted/40 transition-colors flex items-center justify-between min-h-[44px]",
                    timeRange === t.key ? "font-semibold text-foreground" : "text-muted-foreground"
                  )}
                >
                  {t.label}
                  {timeRange === t.key && <CheckIcon />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Department multi-select */}
        <div className="relative" ref={deptRef}>
          <button
            onClick={() => setShowDeptDropdown(!showDeptDropdown)}
            className="min-h-[44px] px-4 py-2 rounded-xl text-[13px] font-medium border border-border bg-card text-foreground hover:bg-muted/30 transition-colors flex items-center gap-2"
            aria-label="Filter by department"
            aria-expanded={showDeptDropdown}
          >
            {deptLabel}
            <ChevronDownIcon className={cn("transition-transform", showDeptDropdown && "rotate-180")} />
          </button>
          {showDeptDropdown && (
            <div className="absolute top-full left-0 mt-1 bg-card border border-border rounded-xl shadow-lg py-1 z-20 min-w-[220px]">
              <button
                onClick={() => toggleDept("all")}
                className={cn(
                  "w-full text-left px-4 py-2.5 text-[13px] hover:bg-muted/40 transition-colors flex items-center justify-between min-h-[44px]",
                  isEntireOrg ? "font-semibold text-foreground" : "text-muted-foreground"
                )}
              >
                Entire org
                {isEntireOrg && <CheckIcon />}
              </button>
              <div className="border-t border-border/40 my-1" />
              {DEPARTMENTS.map(d => {
                const isSelected = selectedDepts.includes(d.short);
                return (
                  <button
                    key={d.short}
                    onClick={() => toggleDept(d.short)}
                    className={cn(
                      "w-full text-left px-4 py-2.5 text-[13px] hover:bg-muted/40 transition-colors flex items-center justify-between min-h-[44px]",
                      isSelected ? "font-semibold text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {d.name}
                    {isSelected && <CheckIcon />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Share button → opens modal */}
        <button
          onClick={() => setShowShareModal(true)}
          className="min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl text-[13px] font-medium border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors flex items-center gap-2"
          aria-label="Share or export engagement report"
        >
          <ShareIcon />
          <span className="hidden sm:inline">Share</span>
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          HERO TILE — Overall Engagement Score
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="bg-card rounded-[20px] border border-border/40 p-6 mb-8">
        {/* Title row: left = title + date, right = participation (clickable) */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-[18px] font-semibold text-foreground">
              Overall engagement score
            </h2>
            <span className="text-[12px] text-muted-foreground mt-0.5 block" style={monoFont}>
              Data updated yesterday
            </span>
          </div>
          <button
            onClick={() => setActiveTab("participation")}
            className="text-right hover:opacity-80 transition-opacity rounded-lg px-2 py-1 -mr-2"
            aria-label="View participation details"
          >
            <span className="text-[13px] text-muted-foreground" style={monoFont}>
              {currentParticipation}% participation
            </span>
            <span className="text-[12px] text-muted-foreground ml-1.5">
              · {participationQualifier(currentParticipation)}
            </span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center">

          {/* Left: Donut score — purple to match OrgHealth widget */}
          <div className="flex flex-col items-center flex-shrink-0">
            <div className="relative">
              <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label={`Engagement score ${currentScore} out of 10`}>
                <circle cx="80" cy="80" r="66" fill="none" stroke="hsl(var(--muted) / 0.3)" strokeWidth="10" />
                <circle
                  cx="80" cy="80" r="66" fill="none"
                  stroke="#6366F1" strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 66}
                  strokeDashoffset={2 * Math.PI * 66 * (1 - currentScore / 10)}
                  transform="rotate(-90 80 80)"
                  style={{ transition: "stroke-dashoffset 0.6s ease, stroke 0.3s ease" }}
                />
                <text x="80" y="70" textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize="40" fontWeight="600" letterSpacing="-2" fontFamily="Lora, Georgia, 'Times New Roman', serif">{currentScore.toFixed(1)}</text>
                <line x1="62" y1="86" x2="98" y2="86" stroke="hsl(var(--muted-foreground))" strokeWidth="1" opacity="0.3" />
                <text x="80" y="104" textAnchor="middle" dominantBaseline="central" fill="hsl(var(--muted-foreground))" fontSize="16" fontWeight="500">10</text>
              </svg>
            </div>
            <span className="text-[14px] font-semibold mt-1 text-muted-foreground">
              Good
            </span>
          </div>

          {/* Right: Trend chart with delta + benchmark dropdown */}
          <div className="flex-1 min-w-0 w-full">
            <div className="flex items-center justify-between mb-3">
              {/* Left side: delta badge */}
              <div className="flex items-center gap-4">
                <DeltaBadge delta={currentDelta} />
                <span className="text-[13px] text-muted-foreground">vs last quarter</span>
              </div>

              {/* Right side: Benchmark dropdown (only for entire org view) */}
              {isEntireOrg && (
                <div ref={benchmarkRef} className="relative">
                  <button
                    onClick={() => setShowBenchmarkDropdown(!showBenchmarkDropdown)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg text-[12px] border border-border/60 bg-muted/20 hover:bg-muted/40 transition-colors flex items-center gap-2 cursor-pointer"
                    aria-label="Change benchmark comparison"
                    aria-expanded={showBenchmarkDropdown}
                  >
                    <span className="text-muted-foreground" style={monoFont}>
                      Benchmark {BENCHMARK_OPTIONS.find(b => b.key === selectedBenchmark)?.value.toFixed(1)}
                    </span>
                    <ChevronDownIcon className={cn("text-muted-foreground transition-transform", showBenchmarkDropdown && "rotate-180")} />
                  </button>

                  {/* Benchmark dropdown menu */}
                  {showBenchmarkDropdown && (
                    <div
                      className="absolute right-0 top-full mt-1.5 w-[280px] bg-card border border-border rounded-xl shadow-xl z-50 py-1.5 overflow-hidden"
                      style={{ animation: "fadeIn 0.12s ease" }}
                    >
                      <div className="px-3 py-2 border-b border-border/40">
                        <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider" style={monoFont}>
                          Compare to
                        </span>
                      </div>
                      {BENCHMARK_OPTIONS.map((opt) => (
                        <button
                          key={opt.key}
                          onClick={() => { setSelectedBenchmark(opt.key); setShowBenchmarkDropdown(false); }}
                          className={cn(
                            "w-full text-left px-3 py-2.5 flex items-center justify-between hover:bg-muted/30 transition-colors min-h-[44px]",
                            selectedBenchmark === opt.key && "bg-muted/20"
                          )}
                        >
                          <div className="flex flex-col">
                            <span className="text-[13px] text-foreground">{opt.label}</span>
                            <span className="text-[11px] text-muted-foreground">{opt.detail}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] text-muted-foreground" style={monoFont}>{opt.value.toFixed(1)}</span>
                            {selectedBenchmark === opt.key && (
                              <CheckIcon />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="h-[170px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={currentTrend} margin={{ top: 8, right: 12, bottom: 0, left: 24 }}>
                  <defs>
                    <linearGradient id="engDetailGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366F1" stopOpacity={0.12} />
                      <stop offset="100%" stopColor="#6366F1" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="hsl(var(--foreground) / 0.04)" strokeDasharray="3 3" />
                  {/* Benchmark trend line — varies month to month */}
                  {isEntireOrg && (
                    <Line type="monotone" dataKey="benchmark" stroke="hsl(var(--muted-foreground) / 0.35)" strokeWidth={1.5} strokeDasharray="6 4" dot={false} legendType="none" isAnimationActive={false} />
                  )}
                  <Area type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={2.5} fill="url(#engDetailGrad)" dot={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    axisLine={false} tickLine={false}
                    style={monoFont}
                  />
                  <YAxis hide domain={[6, 9]} />
                  {/* Custom tooltip with readable contrast for both lines */}
                  <Tooltip
                    cursor={false}
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      const scoreEntry = payload.find(p => p.dataKey === "score");
                      const benchEntry = payload.find(p => p.dataKey === "benchmark");
                      return (
                        <div
                          style={{
                            background: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "12px",
                            padding: "10px 14px",
                            fontSize: "13px",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                            minWidth: "140px",
                          }}
                        >
                          <div style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", marginBottom: "6px", ...monoFont }}>{label}</div>
                          {/* Score row — indigo dot + high-contrast foreground text */}
                          {scoreEntry && (
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: benchEntry ? "4px" : 0 }}>
                              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#6366F1", flexShrink: 0 }} />
                              <span style={{ color: "hsl(var(--foreground))", fontWeight: 600, ...monoFont }}>
                                {Number(scoreEntry.value).toFixed(1)}
                              </span>
                              <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "12px" }}>Score</span>
                            </div>
                          )}
                          {/* Benchmark row — foreground text (not muted grey) for readability */}
                          {benchEntry && (
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <span style={{ width: 8, height: 2, borderRadius: "1px", background: "hsl(var(--foreground) / 0.45)", flexShrink: 0 }} />
                              <span style={{ color: "hsl(var(--foreground))", fontWeight: 500, ...monoFont }}>
                                {Number(benchEntry.value).toFixed(1)}
                              </span>
                              <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "12px" }}>Benchmark</span>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* AI insight card — pale blue container with lightbulb icon + dive deeper CTA */}
        <div className="mt-5 rounded-xl bg-[#6366F1]/[0.06] px-5 py-4 flex items-center gap-3">
          <Lightbulb className="w-5 h-5 shrink-0 text-[#6366F1]" aria-hidden="true" />
          <p className="text-[13px] leading-relaxed text-foreground flex-1" style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
            Surveys, Slack, and commit patterns all point the same way: <strong className="font-semibold">Engineering is pulling the org score down</strong>, and <strong className="font-semibold">comp pressure + late-night work</strong> suggest it may get worse before it gets better.
          </p>
          <button
            onClick={(e) => { e.stopPropagation(); setActiveTab("signals"); }}
            className="shrink-0 inline-flex items-center gap-1 text-[13px] font-medium text-[#6366F1] hover:text-[#4F46E5] min-h-[36px] px-3 py-1.5 rounded-lg hover:bg-[#6366F1]/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] focus-visible:ring-offset-2"
            aria-label="View full signal analysis"
          >
            Full signal
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          TAB BAR
      ═══════════════════════════════════════════════════════════════════ */}
      {/* ShadCN-style pill tabs */}
      <div className="inline-flex items-center gap-1 rounded-lg bg-muted p-1 mb-8" role="tablist" aria-label="Engagement data sections">
        {TABS.map(tab => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "min-h-[36px] px-3 py-1.5 rounded-md text-[13px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              activeTab === tab.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-background/50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          TAB: Full Signal — multi-source pattern insights
      ═══════════════════════════════════════════════════════════════════ */}
      {activeTab === "signals" && (() => {
        const hero = SIGNAL_PATTERNS[0];
        const rest = SIGNAL_PATTERNS.slice(1);
        return (
          <div className="space-y-5">
            {/* Preamble — "8 connected sources" is the drawer link */}
            <p className="text-[13px] text-muted-foreground">
              Patterns across{" "}
              <button
                onClick={() => openSourceDrawer(Object.keys(SOURCE_DETAILS))}
                className="font-medium text-[#6366F1] hover:text-[#4F46E5] underline underline-offset-2 decoration-[#6366F1]/30 hover:decoration-[#6366F1]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] rounded-sm"
              >
                8 connected sources
              </button>
              . Probabilistic signals, not certainties.
            </p>

            {/* ── Hero signal — highest severity, colored border only ── */}
            <div className="rounded-2xl border border-[#DC2626]/25 bg-card px-6 py-5">
              {/* Label + icon row */}
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${hero.accentColor}12` }}>
                  {hero.icon}
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: hero.accentColor }}>{hero.label}</span>
                <div className="ml-auto">
                  <SourceTag sources={hero.sources} onClick={() => openSourceDrawer(hero.sources)} />
                </div>
              </div>
              {/* Headline — large, scannable */}
              <h3 className="text-[18px] font-semibold tracking-tight text-foreground leading-snug mb-2" style={{ fontFamily: "Lora, Georgia, serif" }}>
                {hero.headline}
              </h3>
              {/* Supporting detail */}
              <p className="text-[13px] leading-relaxed text-muted-foreground mb-4">
                {hero.text}
              </p>
              {/* Hero action */}
              <button
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6366F1] hover:text-[#4F46E5] min-h-[36px] px-3 py-1.5 rounded-lg hover:bg-[#6366F1]/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {hero.action}
              </button>
            </div>

            {/* ── Supporting signals — clean cards, icon color carries severity ── */}
            <div className="space-y-2">
              {rest.map(pattern => (
                <div
                  key={pattern.id}
                  className="rounded-xl bg-card border border-border/40 px-5 py-4"
                >
                  {/* Top row: category label + source chips */}
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="shrink-0">{pattern.icon}</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{pattern.label}</span>
                    </div>
                    <SourceTag sources={pattern.sources} onClick={() => openSourceDrawer(pattern.sources)} />
                  </div>
                  {/* Headline — medium weight, scannable */}
                  <p className="text-[14px] font-medium text-foreground leading-snug mb-1">
                    {pattern.headline}
                  </p>
                  {/* Detail — one line of context */}
                  <p className="text-[12px] leading-relaxed text-muted-foreground mb-2.5">
                    {pattern.text}
                  </p>
                  {/* Per-signal action */}
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6366F1] hover:text-[#4F46E5] min-h-[32px] px-2.5 py-1 rounded-lg hover:bg-[#6366F1]/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]"
                  >
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    {pattern.action}
                  </button>
                </div>
              ))}
            </div>

            {/* Bottom CTA — opens AI chat with targeted remediation plan */}
            <div className="rounded-xl bg-[#6366F1]/[0.05] border border-[#6366F1]/15 px-5 py-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-foreground">5 signals need attention across Engineering and Sales.</p>
                <p className="text-[12px] text-muted-foreground mt-0.5">Get a prioritized action plan based on what's worked in similar orgs.</p>
              </div>
              <button
                onClick={(e) => e.stopPropagation()}
                className="shrink-0 inline-flex items-center gap-2 text-[13px] font-semibold min-h-[40px] px-4 py-2 rounded-xl bg-[#6366F1] text-white hover:bg-[#4F46E5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] focus-visible:ring-offset-2"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Build action plan
              </button>
            </div>
          </div>
        );
      })()}

      {/* ═══════════════════════════════════════════════════════════════════
          TAB: Metrics & Drivers
          ─────────────────────────────────────────────────────────────────
          10 Officevibe metrics in a 2-column grid. Each card shows the
          parent metric with its score prominently, and sub-metrics below
          with smaller aligned scores. No accordion, no bars — clean
          typographic hierarchy like the Officevibe reference.
      ═══════════════════════════════════════════════════════════════════ */}
      {activeTab === "metrics" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {METRICS.map(metric => (
            <div
              key={metric.key}
              className="bg-card rounded-[16px] border border-border/40 p-5"
            >
              {/* ── Parent metric row ── */}
              <div className="flex items-baseline justify-between mb-4">
                <span className="text-[14px] font-semibold text-foreground leading-tight">
                  {metric.label}
                </span>
                <div className="flex items-baseline gap-3 flex-shrink-0 ml-4">
                  <span className="text-[22px] font-semibold text-foreground leading-none tracking-tight">
                    {metric.score.toFixed(1)}
                  </span>
                  <span className="text-[13px] text-muted-foreground">/10</span>
                  <DeltaBadge delta={metric.delta} />
                </div>
              </div>

              {/* ── Sub-metrics ── */}
              <div className="flex flex-col gap-2.5 border-t border-border/30 pt-3">
                {metric.subMetrics.map(sub => (
                  <div
                    key={sub.label}
                    className="flex items-baseline justify-between"
                  >
                    <span className="text-[13px] text-muted-foreground leading-tight">
                      {sub.label}
                    </span>
                    <div className="flex items-baseline gap-3 flex-shrink-0 ml-4">
                      <span className="text-[15px] font-medium text-foreground tabular-nums">
                        {sub.score.toFixed(1)}
                      </span>
                      <DeltaBadge delta={sub.delta} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          TAB: Comparison — Metric × Department Heatmap
      ═══════════════════════════════════════════════════════════════════ */}
      {activeTab === "comparison" && (
        <div className="bg-card rounded-[20px] border border-border/40 p-6">
          <p className="text-[13px] text-muted-foreground mb-6">
            Scores by engagement driver for each team. Color intensity indicates performance.
          </p>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full border-collapse" role="grid" aria-label="Engagement scores by driver and department">
              <thead>
                <tr>
                  <th className="text-left text-[12px] font-medium text-muted-foreground pb-3 pr-3 min-w-[140px]" style={monoFont}>Driver</th>
                  {DEPARTMENTS.map(d => (
                    <th key={d.short} className="text-center text-[12px] font-medium text-muted-foreground pb-3 px-1 min-w-[60px]" style={monoFont}>{d.short}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HEATMAP_DRIVERS.map(driver => (
                  <tr key={driver.key} className="border-t border-border/20">
                    <td className="text-[13px] font-medium text-foreground py-2.5 pr-3">{driver.label}</td>
                    {DEPARTMENTS.map(dept => {
                      const s = dept.drivers[driver.key as keyof typeof dept.drivers];
                      const c = statusColor(s);
                      return (
                        <td key={dept.short} className="text-center py-2.5 px-1">
                          <span
                            className="inline-flex items-center justify-center text-[13px] font-semibold rounded-lg min-w-[44px] min-h-[44px] px-2"
                            style={{ color: c, background: `${c}10` }}
                            title={`${dept.name} — ${driver.label}: ${s.toFixed(1)}/10`}
                            aria-label={`${dept.name} ${driver.label}: ${s.toFixed(1)} out of 10`}
                          >
                            {s.toFixed(1)}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          TAB: eNPS
      ═══════════════════════════════════════════════════════════════════ */}
      {activeTab === "enps" && (
        <div className="bg-card rounded-[20px] border border-border/40 p-6">
          <p className="text-[13px] text-muted-foreground mb-6">
            Employee Net Promoter Score — "How likely are you to recommend this company as a great place to work?"
          </p>

          {/* eNPS hero score — simple filled-arc speedometer */}
          <div className="flex flex-col items-center mb-8">
            {(() => {
              const score = ENPS_DATA.score;
              const cx = 140, cy = 120, r = 100;
              /* Map score [-100, 100] → angle [π, 0] for the filled arc.
                 The full semicircle is 180° so any fill is always < 180° → largeArc = 0. */
              const pct = (score + 100) / 200;
              const fillAngle = Math.PI * (1 - pct);
              const fx = cx + r * Math.cos(fillAngle);
              const fy = cy - r * Math.sin(fillAngle);
              return (
                <svg width="280" height="170" viewBox="0 0 280 170" role="img" aria-label={`eNPS score ${score > 0 ? "+" : ""}${score} out of a range from negative 100 to positive 100`}>
                  {/* Background track — full half-circle */}
                  <path
                    d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
                    fill="none" stroke="hsl(var(--muted) / 0.25)" strokeWidth="18" strokeLinecap="round"
                  />
                  {/* Filled arc — dark green from -100 up to score */}
                  <path
                    d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${fx} ${fy}`}
                    fill="none" stroke="#059669" strokeWidth="18" strokeLinecap="round"
                  />
                  {/* Score text — centered in gauge */}
                  <text x={cx} y={cy - 28} textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize="36" fontWeight="600" letterSpacing="-1.5" fontFamily="Lora, Georgia, 'Times New Roman', serif">
                    {score > 0 ? "+" : ""}{score}
                  </text>
                  {/* Range labels */}
                  <text x={cx - r} y={cy + 28} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="11" fontWeight="500">−100</text>
                  <text x={cx} y={cy + 28} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="11" fontWeight="500">0</text>
                  <text x={cx + r} y={cy + 28} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="11" fontWeight="500">+100</text>
                </svg>
              );
            })()}
            <span className="text-[14px] font-semibold text-muted-foreground -mt-1">Good</span>
            <div className="flex items-center gap-4 mt-2">
              <DeltaBadge delta={ENPS_DATA.score - ENPS_DATA.previousScore} />
              <span className="text-[13px] text-muted-foreground">vs last quarter</span>
              <span className="text-border">·</span>
              <span className="text-[12px] text-muted-foreground" style={monoFont}>BENCHMARK +{ENPS_DATA.benchmark}</span>
            </div>
          </div>

          {/* Stacked bar — hover segments to highlight cards below */}
          {(() => {
            const segments = [
              { key: "promoters", pct: ENPS_DATA.promoters.pct, color: "#059669", label: "Promoters" },
              { key: "passives", pct: ENPS_DATA.passives.pct, color: "#EAB308", label: "Passives" },
              { key: "detractors", pct: ENPS_DATA.detractors.pct, color: "#DC2626", label: "Detractors" },
              { key: "noanswer", pct: ENPS_DATA.noAnswer.pct, color: "#9CA3AF", label: "No answer" },
            ];
            const cards = [
              { key: "promoters", label: "Promoters", sublabel: "Score 9–10", count: ENPS_DATA.promoters.count, pct: ENPS_DATA.promoters.pct, color: "#059669" },
              { key: "passives", label: "Passives", sublabel: "Score 7–8", count: ENPS_DATA.passives.count, pct: ENPS_DATA.passives.pct, color: "#EAB308" },
              { key: "detractors", label: "Detractors", sublabel: "Score 0–6", count: ENPS_DATA.detractors.count, pct: ENPS_DATA.detractors.pct, color: "#DC2626" },
              { key: "noanswer", label: "No answer", sublabel: "Did not respond", count: ENPS_DATA.noAnswer.count, pct: ENPS_DATA.noAnswer.pct, color: "#9CA3AF" },
            ];
            return (
              <>
                <div className="mb-8">
                  <div
                    className="w-full h-8 rounded-full overflow-hidden flex"
                    role="img"
                    aria-label={`Promoters ${ENPS_DATA.promoters.pct}%, Passives ${ENPS_DATA.passives.pct}%, Detractors ${ENPS_DATA.detractors.pct}%, No answer ${ENPS_DATA.noAnswer.pct}%`}
                    onMouseLeave={() => setHoveredSegment(null)}
                  >
                    {segments.map((seg, i) => (
                      <div
                        key={seg.key}
                        className={cn(
                          "h-full transition-opacity duration-200 cursor-pointer",
                          i === 0 && "rounded-l-full",
                          i === segments.length - 1 && "rounded-r-full"
                        )}
                        style={{
                          width: `${seg.pct}%`,
                          background: seg.color,
                          opacity: hoveredSegment && hoveredSegment !== seg.key ? 0.35 : 1,
                        }}
                        title={`${seg.label}: ${seg.pct}%`}
                        onMouseEnter={() => setHoveredSegment(seg.key)}
                      />
                    ))}
                  </div>
                </div>

                {/* Breakdown cards — highlight on bar hover */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {cards.map(item => {
                    const isHighlighted = hoveredSegment === item.key;
                    const isDimmed = hoveredSegment && hoveredSegment !== item.key;
                    return (
                      <div
                        key={item.key}
                        className={cn(
                          "rounded-xl p-4 transition-all duration-200 cursor-default",
                          isHighlighted
                            ? "bg-muted/40 ring-2 ring-foreground/10"
                            : "bg-muted/20"
                        )}
                        style={{ opacity: isDimmed ? 0.45 : 1 }}
                        onMouseEnter={() => setHoveredSegment(item.key)}
                        onMouseLeave={() => setHoveredSegment(null)}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: item.color }} />
                          <span className="text-[13px] font-medium text-foreground">{item.label}</span>
                        </div>
                        <div className="text-[24px] font-semibold text-foreground leading-none mb-1">{item.pct}%</div>
                        <span className="text-[12px] text-muted-foreground">{item.count} of {ENPS_DATA.total} · {item.sublabel}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}

          <div className="mt-6 pt-4 border-t border-border/20">
            <p className="text-[12px] text-muted-foreground">
              eNPS = % Promoters − % Detractors. Scale ranges from −100 to +100. Scores above +20 are considered good; above +50 is excellent.
            </p>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          TAB: Participation
      ═══════════════════════════════════════════════════════════════════ */}
      {activeTab === "participation" && (
        <div className="bg-card rounded-[20px] border border-border/40 p-6">
          <p className="text-[13px] text-muted-foreground mb-6">
            Survey response rates by department. Higher participation means more trustworthy data.
          </p>

          {/* Org-wide participation hero */}
          <div className="flex items-center gap-6 mb-8 p-4 rounded-xl bg-muted/20">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-[36px] font-semibold text-foreground leading-none" style={{ fontFamily: "Lora, Georgia, 'Times New Roman', serif" }}>
                  {currentParticipation}%
                </span>
                <span className="text-[14px] font-semibold text-muted-foreground">
                  · {participationQualifier(currentParticipation)}
                </span>
              </div>
              <span className="text-[13px] text-muted-foreground mt-1 block">Overall response rate</span>
            </div>
            <div className="ml-auto text-right">
              <span className="text-[14px] font-medium text-foreground block">{TOTAL_HEADCOUNT} people</span>
              <span className="text-[12px] text-muted-foreground" style={monoFont}>
                {Math.round(TOTAL_HEADCOUNT * currentParticipation / 100)} responded
              </span>
            </div>
          </div>

          {/* Per-department breakdown */}
          <div className="flex flex-col gap-3">
            {DEPARTMENTS
              .slice()
              .sort((a, b) => a.participation - b.participation)
              .map(dept => {
                const pctColor = dept.participation >= 80 ? "#059669" : dept.participation >= 60 ? "#D97706" : "#DC2626";
                const responded = Math.round(dept.headcount * dept.participation / 100);
                return (
                  <div key={dept.short} className="flex items-center gap-4 py-3 px-2 rounded-xl">
                    <span
                      className="text-[16px] font-semibold min-w-[56px] text-center py-1.5 rounded-lg"
                      style={{ color: pctColor, background: `${pctColor}12` }}
                    >
                      {dept.participation}%
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[14px] font-medium text-foreground">{dept.name}</span>
                        <span className="text-[12px] text-muted-foreground">{participationQualifier(dept.participation)}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-muted/40 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${dept.participation}%`, background: pctColor }}
                          role="progressbar"
                          aria-valuenow={dept.participation}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${dept.name}: ${dept.participation}% participation`}
                        />
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right min-w-[80px]">
                      <span className="text-[13px] font-medium text-foreground block">{responded} / {dept.headcount}</span>
                      <span className="text-[12px] text-muted-foreground">responded</span>
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="mt-6 pt-4 border-t border-border/20">
            <p className="text-[12px] text-muted-foreground">
              Target 80%+ participation for statistically meaningful results. Below 60%, treat scores as directional only.
            </p>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          SHARE & EXPORT MODAL
          ─────────────────────────────────────────────────────────────────
          Two sections:
            1. Export — choose a format (link, PDF, slides, CSV, image)
            2. Who can access — flat list with drill-in detail panels

          Access rows use a right-caret drill-in pattern. Clicking a row
          expands an inline detail panel (Google Drive style) where the
          admin can set access duration or remove access. Duration options
          follow Power BI / Google Drive conventions: No expiration,
          7 / 30 / 90 days, or a custom date.

          Competitive references:
          • Google Drive — time-limited sharing with preset durations
          • Power BI — role-based report access with expiry options
          • Figma — flat access list with inline permission controls
          • Notion — group + individual access in one unified list
      ═══════════════════════════════════════════════════════════════════ */}
      {showShareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
          style={{ animation: "fadeIn 0.15s ease" }}
          onClick={() => { setShowShareModal(false); setOpenAccessDetail(null); }}
        >
          <div
            className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl mx-4"
            style={{ animation: "modalUp 0.2s ease" }}
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-label="Share engagement report"
          >
            {/* ── Header ── */}
            <div className="flex items-center justify-between px-6 pt-5 pb-4">
              <div>
                <h3 className="text-[16px] font-semibold text-foreground">Share report</h3>
                <p className="text-[12px] text-muted-foreground mt-0.5">Engagement · Last quarter · {deptLabel}</p>
              </div>
              <button
                onClick={() => { setShowShareModal(false); setOpenAccessDetail(null); }}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors -mr-2"
                aria-label="Close"
              >
                <XIcon />
              </button>
            </div>

            {/* ── Export formats — single row ── */}
            <div className="px-6 pb-5">
              <p className="text-[11px] font-medium tracking-[0.08em] uppercase text-muted-foreground mb-3" style={monoFont}>
                Export as
              </p>
              <div className="grid grid-cols-5 gap-2">
                {EXPORT_FORMATS.map(fmt => (
                  <button
                    key={fmt.key}
                    onClick={fmt.key === "link" ? handleCopyLink : undefined}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-border/60 bg-muted/10 hover:bg-muted/30 hover:border-border transition-all text-center min-h-[44px]"
                  >
                    <span className="text-muted-foreground">
                      <fmt.Icon />
                    </span>
                    <span className="text-[12px] font-medium text-foreground leading-tight">
                      {fmt.key === "link" && linkCopied ? "Copied!" : fmt.label}
                    </span>
                    <span className="text-[10px] text-muted-foreground leading-tight hidden sm:block">
                      {fmt.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border/40" />

            {/* ── Who can access — drill-in list ── */}
            <div className="px-6 py-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] font-medium tracking-[0.08em] uppercase text-muted-foreground" style={monoFont}>
                  Who can access
                </p>
                <button className="text-[12px] font-medium text-primary hover:text-primary/80 transition-colors min-h-[44px] px-2">
                  + Add
                </button>
              </div>

              <div className="flex flex-col gap-0.5">
                {accessList.map(entry => {
                  const isOpen = openAccessDetail === entry.id;
                  const isTimeLimited = entry.duration !== "forever";
                  return (
                    <div key={entry.id}>
                      {/* Access row — click to expand detail panel */}
                      <button
                        onClick={() => setOpenAccessDetail(isOpen ? null : entry.id)}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-left min-h-[48px]",
                          isOpen ? "bg-muted/30" : "hover:bg-muted/20"
                        )}
                      >
                        {/* Avatar — icon for groups, initials for people */}
                        {entry.type === "group" && entry.Icon ? (
                          <span className="w-8 h-8 rounded-full bg-muted/40 text-muted-foreground flex items-center justify-center flex-shrink-0">
                            <entry.Icon />
                          </span>
                        ) : (
                          <span className="w-8 h-8 rounded-full bg-muted text-foreground text-[11px] font-semibold flex items-center justify-center flex-shrink-0">
                            {entry.avatar}
                          </span>
                        )}

                        {/* Name + detail + time indicator */}
                        <div className="flex-1 min-w-0">
                          <span className="text-[13px] font-medium text-foreground block leading-tight">{entry.name}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-muted-foreground leading-tight">{entry.detail}</span>
                            {isTimeLimited && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground bg-muted/40 px-1.5 py-0.5 rounded-md">
                                <ClockIcon />
                                {formatDuration(entry.duration)}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right caret */}
                        <span className={cn(
                          "text-muted-foreground flex-shrink-0 transition-transform",
                          isOpen && "rotate-90"
                        )}>
                          <ChevronRightIcon />
                        </span>
                      </button>

                      {/* ── Expanded detail panel ── */}
                      {isOpen && (
                        <div className="ml-14 mr-3 mt-1 mb-2 p-4 rounded-xl bg-muted/15 border border-border/30">
                          {/* Access duration */}
                          <p className="text-[11px] font-medium text-muted-foreground mb-2">Access duration</p>
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {ACCESS_DURATION_OPTIONS.map(opt => (
                              <button
                                key={opt.key}
                                onClick={() => updateDuration(entry.id, opt.key)}
                                className={cn(
                                  "px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors min-h-[32px]",
                                  entry.duration === opt.key
                                    ? "bg-foreground text-background"
                                    : "bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                )}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          {/* Remove access — destructive action at bottom */}
                          <button
                            onClick={() => removeAccess(entry.id)}
                            className="text-[12px] font-medium text-destructive hover:text-destructive/80 transition-colors min-h-[32px]"
                          >
                            Remove access
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Empty state — if all access removed */}
                {accessList.length === 0 && (
                  <div className="text-center py-6">
                    <p className="text-[13px] text-muted-foreground">No one has access to this report.</p>
                    <p className="text-[12px] text-muted-foreground mt-1">Use "+ Add" to grant access.</p>
                  </div>
                )}
              </div>
            </div>

            {/* ── Footer ── */}
            <div className="px-6 py-4 border-t border-border/40 flex items-center justify-between">
              <p className="text-[11px] text-muted-foreground">
                Changes apply immediately
              </p>
              <button
                onClick={() => { setShowShareModal(false); setOpenAccessDetail(null); }}
                className="text-[13px] font-medium bg-primary text-primary-foreground px-5 py-2 rounded-xl min-h-[44px] hover:opacity-90 transition-opacity"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          SOURCE DETAIL DRAWER — slides in from right
          Lists each connected source with description, last sync, and
          what data points are collected. Transparency builds trust.
      ═══════════════════════════════════════════════════════════════════ */}
      {sourceDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          onClick={() => setSourceDrawerOpen(false)}
          style={{ background: "rgba(0,0,0,0.3)", animation: "fadeIn 0.15s ease" }}
        >
          <div
            className="bg-card border-l border-border w-full max-w-md h-full overflow-y-auto shadow-2xl"
            onClick={e => e.stopPropagation()}
            style={{ animation: "slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)" }}
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border sticky top-0 bg-card z-10">
              <div>
                <h3 className="text-[16px] font-semibold text-foreground">Connected sources</h3>
                <p className="text-[12px] text-muted-foreground mt-0.5">{sourceDrawerSources.length} sources informing this view</p>
              </div>
              <button
                onClick={() => setSourceDrawerOpen(false)}
                className="p-2.5 rounded-xl hover:bg-secondary transition-colors min-h-[36px] min-w-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Close source details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Source list */}
            <div className="px-6 py-4 space-y-1">
              {sourceDrawerSources.map(key => {
                const source = SOURCE_DETAILS[key];
                if (!source) return null;
                return (
                  <div key={key} className="p-4 rounded-xl hover:bg-secondary/30 transition-colors">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                        {SourceLogos[key]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[14px] font-medium text-foreground">{source.name}</span>
                        <span className="text-[11px] text-muted-foreground ml-2">synced {source.lastSync}</span>
                      </div>
                    </div>
                    <p className="text-[12px] leading-relaxed text-muted-foreground mb-2">{source.description}</p>
                    <p className="text-[11px] text-muted-foreground/70"><span className="font-medium text-muted-foreground">Signals:</span> {source.dataPoints}</p>
                  </div>
                );
              })}
            </div>

            {/* Privacy note */}
            <div className="mx-6 mb-6 p-4 rounded-xl bg-secondary/30 border border-border/40">
              <p className="text-[12px] leading-relaxed text-muted-foreground">
                <strong className="font-medium text-foreground">Privacy:</strong> Workleap analyzes <strong className="font-medium">patterns and volume</strong>, never message content, code, or personal communications. All signals are aggregated at the team level.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
