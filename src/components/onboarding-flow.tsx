"use client";

import { useState, useRef } from "react";
import {
  ArrowLeft, ArrowRight, CheckCircle, Upload,
  X, Send,
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, ReferenceLine, Tooltip } from "recharts";

// ─────────────────────────────────────────────────────────────────────────────
// Workleap Onboarding Flow
//
// Full-screen 5-step setup wizard. Triggered by clicking the W logomark.
// ─────────────────────────────────────────────────────────────────────────────

const sans      = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const mono      = "'SF Mono', 'Fira Code', Menlo, monospace";
const editorial = "var(--font-editorial-wide)";

const BLUE  = "#2545FF";
const NAVY  = "var(--foreground)";
const IVORY = "#F0E9E1";

// All text/bg colors use color-mix(var(--foreground/--background)) for dark mode support.

const HEADER_TOP   = 108;
const TOTAL_STEPS  = 5;
const CONTENT_WIDTH = 580;

// ─────────────────────────────────────────────────────────────────────────────
// Data options
// ─────────────────────────────────────────────────────────────────────────────

const INDUSTRIES = [
  "Technology",
  "Healthcare",
  "Financial Services",
  "Retail",
  "Professional Services",
  "Manufacturing",
] as const;
type Industry = typeof INDUSTRIES[number];

const SIZES = ["1 to 10", "11 to 50", "51 to 200", "201 to 500", "501 to 1000", "1000+"] as const;
type OrgSize = typeof SIZES[number];

const GOALS = [
  "Improve manager effectiveness",
  "Reduce turnover risk",
  "Boost engagement",
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Benchmark data per goal
// ─────────────────────────────────────────────────────────────────────────────
type ChartPoint = { q: string; industry: number; customers: number | null };

interface GoalBenchmark {
  metric: string;
  yLabel: string;
  yDomain: [number, number];
  industryTrend: string;
  improvementStat: string;
  data: ChartPoint[];
}

const GOAL_BENCHMARKS: Record<string, GoalBenchmark> = {
  "Improve manager effectiveness": {
    metric: "Manager effectiveness score",
    yLabel: "Score",
    yDomain: [45, 90],
    industryTrend: "declining in most companies your size",
    improvementStat: "Workleap customers improved manager scores by an average of 11 points in their first year.",
    data: [
      { q: "Q1 '23", industry: 68, customers: null },
      { q: "Q2 '23", industry: 66, customers: null },
      { q: "Q3 '23", industry: 65, customers: null },
      { q: "Q4 '23", industry: 63, customers: 63 },
      { q: "Q1 '24", industry: 62, customers: 66 },
      { q: "Q2 '24", industry: 61, customers: 70 },
      { q: "Q3 '24", industry: 60, customers: 73 },
      { q: "Q4 '24", industry: 59, customers: 74 },
    ],
  },
  "Reduce turnover risk": {
    metric: "Annual voluntary turnover rate (%)",
    yLabel: "%",
    yDomain: [6, 26],
    industryTrend: "rising steadily in your sector",
    improvementStat: "Workleap customers reduced voluntary turnover by an average of 6 percentage points in their first year.",
    data: [
      { q: "Q1 '23", industry: 14.8, customers: null },
      { q: "Q2 '23", industry: 15.9, customers: null },
      { q: "Q3 '23", industry: 17.1, customers: null },
      { q: "Q4 '23", industry: 18.4, customers: 18.4 },
      { q: "Q1 '24", industry: 18.9, customers: 16.2 },
      { q: "Q2 '24", industry: 19.3, customers: 14.1 },
      { q: "Q3 '24", industry: 19.1, customers: 12.8 },
      { q: "Q4 '24", industry: 19.6, customers: 11.9 },
    ],
  },
  "Boost engagement": {
    metric: "Employee engagement score",
    yLabel: "Score",
    yDomain: [50, 90],
    industryTrend: "stagnant at most companies this size",
    improvementStat: "Workleap customers improved engagement scores by an average of 9 points in their first year.",
    data: [
      { q: "Q1 '23", industry: 72, customers: null },
      { q: "Q2 '23", industry: 71, customers: null },
      { q: "Q3 '23", industry: 70, customers: null },
      { q: "Q4 '23", industry: 68, customers: 68 },
      { q: "Q1 '24", industry: 68, customers: 70 },
      { q: "Q2 '24", industry: 67, customers: 73 },
      { q: "Q3 '24", industry: 67, customers: 75 },
      { q: "Q4 '24", industry: 66, customers: 77 },
    ],
  },
};

const getBenchmark = (goal: string): GoalBenchmark =>
  GOAL_BENCHMARKS[goal] ?? GOAL_BENCHMARKS["Reduce turnover risk"];

// ─────────────────────────────────────────────────────────────────────────────
// Public props
// ─────────────────────────────────────────────────────────────────────────────
export interface OnboardingResult {
  userName: string;
  orgName: string;
  industry: Industry | null;
  orgSize: OrgSize | null;
  slackConnected: boolean;
  goal: string;
}

interface OnboardingFlowProps {
  onComplete: (result: OnboardingResult) => void;
  onDismiss: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Progress bar — 3px, fixed to viewport top
// ─────────────────────────────────────────────────────────────────────────────
const ProgressBar = ({ step }: { step: number }) => (
  <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 30, height: 3, background: "color-mix(in srgb, var(--foreground) 8%, transparent)" }}>
    <div style={{
      height: "100%",
      width: `${(step / TOTAL_STEPS) * 100}%`,
      background: BLUE,
      transition: "width 0.4s cubic-bezier(0.4,0,0.2,1)",
    }} />
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Shared type atoms
// ─────────────────────────────────────────────────────────────────────────────
const Headline = ({ children }: { children: React.ReactNode }) => (
  <h1 style={{
    fontFamily: editorial,
    fontWeight: 400,
    fontSize: "clamp(28px, 4.5vw, 40px)",
    color: NAVY,
    letterSpacing: "-0.02em",
    lineHeight: 1.15,
    margin: "0 0 12px",
  }}>
    {children}
  </h1>
);

const Subtitle = ({ children }: { children: React.ReactNode }) => (
  <p style={{
    fontFamily: sans,
    fontSize: 16,
    color: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    lineHeight: 1.6,
    margin: "0 0 32px",
    maxWidth: 460,
  }}>
    {children}
  </p>
);

const PrimaryBtn = ({
  children, onClick, disabled = false,
}: {
  children: React.ReactNode; onClick: () => void; disabled?: boolean;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    style={{
      background: disabled ? `${BLUE}45` : BLUE,
      color: "#fff",
      border: "none",
      borderRadius: 12,
      padding: "14px 32px",
      fontFamily: sans,
      fontSize: 15,
      fontWeight: 600,
      letterSpacing: "-0.01em",
      cursor: disabled ? "not-allowed" : "pointer",
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      boxShadow: disabled ? "none" : `0 4px 18px ${BLUE}35`,
      transition: "transform 0.12s ease, box-shadow 0.12s ease",
    }}
    onMouseEnter={e => {
      if (!disabled) {
        (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
        (e.currentTarget as HTMLElement).style.boxShadow = `0 6px 24px ${BLUE}45`;
      }
    }}
    onMouseLeave={e => {
      (e.currentTarget as HTMLElement).style.transform = "";
      (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 18px ${BLUE}35`;
    }}
  >
    {children}
  </button>
);

const SkipLink = ({ label = "Skip for now", onClick }: { label?: string; onClick: () => void }) => (
  <button
    onClick={onClick}
    style={{
      all: "unset" as const,
      cursor: "pointer",
      marginTop: 16,
      fontFamily: sans,
      fontSize: 13,
      color: "color-mix(in srgb, var(--foreground) 38%, transparent)",
      transition: "color 0.15s ease",
    }}
    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = "color-mix(in srgb, var(--foreground) 65%, transparent)")}
    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "color-mix(in srgb, var(--foreground) 38%, transparent)")}
  >
    {label}
  </button>
);

const ActionRow = ({ onBack, children, style }: {
  onBack?: () => void;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) => (
  <div style={{
    display: "flex",
    alignItems: "center",
    width: "100%",
    justifyContent: onBack ? "space-between" : "center",
    gap: 16,
    ...style,
  }}>
    {onBack && (
      <button
        onClick={onBack}
        aria-label="Go back"
        style={{
          all: "unset" as const,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 5,
          fontFamily: sans,
          fontSize: 13,
          color: "color-mix(in srgb, var(--foreground) 40%, transparent)",
          padding: "8px 4px",
          transition: "color 0.15s ease",
        }}
        onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = NAVY)}
        onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "color-mix(in srgb, var(--foreground) 40%, transparent)")}
      >
        <ArrowLeft size={14} />
        Back
      </button>
    )}
    {children}
  </div>
);

const Card = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{
    background: "color-mix(in srgb, var(--background) 68%, transparent)",
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
    border: "1px solid color-mix(in srgb, var(--foreground) 8%, transparent)",
    borderRadius: 16,
    overflow: "hidden",
    width: "100%",
    ...style,
  }}>
    {children}
  </div>
);

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "13px 16px",
  fontFamily: sans,
  fontSize: 15,
  color: NAVY,
  background: "color-mix(in srgb, var(--background) 75%, transparent)",
  backdropFilter: "blur(12px)",
  border: "1.5px solid color-mix(in srgb, #2545FF 18%, transparent)",
  borderRadius: 10,
  outline: "none",
  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
};
const inputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
  e.target.style.borderColor = BLUE;
  e.target.style.boxShadow = `0 0 0 3px ${BLUE}16`;
};
const inputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
  e.target.style.borderColor = "color-mix(in srgb, #2545FF 18%, transparent)";
  e.target.style.boxShadow = "none";
};
const labelStyle: React.CSSProperties = {
  display: "block",
  fontFamily: sans,
  fontSize: 12,
  fontWeight: 600,
  color: "color-mix(in srgb, var(--foreground) 45%, transparent)",
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  marginBottom: 6,
};

// ─────────────────────────────────────────────────────────────────────────────
// Step 1: Welcome + account
// ─────────────────────────────────────────────────────────────────────────────
const WelcomeStep = ({
  userName, setUserName, onNext,
}: {
  userName: string; setUserName: (v: string) => void; onNext: () => void;
}) => {
  const [password, setPassword] = useState("workleap2026");
  const canContinue = userName.trim().length > 0 && password.length >= 6;

  return (
    <>
      <div style={{ marginBottom: 32 }}>
        <svg width="48" height="48" viewBox="0 0 316 316" fill="none" style={{ borderRadius: 12, display: "block", margin: "0 auto" }}>
          <rect width="316" height="316" rx="67.68" fill={BLUE} />
          <path fillRule="evenodd" clipRule="evenodd" d="M154.658 170.601L134.237 239.846C134.052 240.472 133.662 241.005 133.149 241.395C132.626 241.785 132.001 241.99 131.354 242H90.6851C89.9158 242 89.1671 241.744 88.5619 241.282C87.9465 240.82 87.5054 240.164 87.3003 239.425L43 82H88.9004L112.656 168.836L137.601 84.554C137.827 83.8155 138.278 83.1693 138.893 82.7077C139.498 82.2564 140.247 82 141.017 82H179.44C180.086 82 180.722 82.2051 181.245 82.5847C181.768 82.9642 182.158 83.5078 182.342 84.1232L204.374 154.056L228.037 82H273.466L231.002 208.418C230.725 209.249 230.191 209.977 229.473 210.48C228.766 210.993 227.904 211.27 227.032 211.27H185.45C184.691 211.27 183.942 211.034 183.327 210.583C182.712 210.131 182.25 209.495 182.024 208.767L143.294 88.2055C143.212 87.9388 143.047 87.7132 142.822 87.5491C142.596 87.385 142.329 87.3029 142.053 87.3029C141.776 87.3029 141.509 87.3952 141.293 87.5593C141.078 87.7234 140.914 87.9594 140.832 88.226L110.163 192.725C126.216 189.012 141.15 181.935 154.658 170.601ZM187.307 206.47L202.836 156.784C198.672 144.394 191.184 143.553 180.691 149.245C176.434 151.943 174.485 153.194 169.613 156.856L184.804 206.48C184.886 206.746 185.06 206.982 185.286 207.146C185.512 207.311 185.789 207.403 186.066 207.403C186.343 207.403 186.619 207.311 186.845 207.146C187.071 206.982 187.235 206.746 187.327 206.48H187.307V206.47ZM105.65 193.638L92.9519 235.364C92.8801 235.62 92.716 235.846 92.5006 236C92.3365 236.123 92.1519 236.194 91.957 236.225C91.7621 236.256 91.557 236.225 91.3621 236.174C91.1672 236.123 91.0031 236 90.8595 235.856C90.7159 235.712 90.6236 235.528 90.562 235.343L80.069 195.074C88.4388 195.71 96.9727 195.146 105.64 193.638H105.65Z" fill={IVORY} />
        </svg>
      </div>

      <Headline>Welcome to Workleap</Headline>
      <Subtitle>Five quick steps and you&apos;re in.</Subtitle>

      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12, marginBottom: 32, textAlign: "left" }}>
        <div>
          <label style={labelStyle}>Your name</label>
          <input
            autoFocus
            type="text"
            value={userName}
            onChange={e => setUserName(e.target.value)}
            placeholder="First and last name"
            style={inputStyle}
            onFocus={inputFocus}
            onBlur={inputBlur}
          />
        </div>
        <div>
          <label style={labelStyle}>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            style={inputStyle}
            onFocus={inputFocus}
            onBlur={inputBlur}
            onKeyDown={e => e.key === "Enter" && canContinue && onNext()}
          />
        </div>
      </div>

      <PrimaryBtn onClick={onNext} disabled={!canContinue}>
        Get started <ArrowRight size={16} />
      </PrimaryBtn>
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Step 2: About your company
// ─────────────────────────────────────────────────────────────────────────────
const AboutStep = ({
  orgName, setOrgName,
  industry, setIndustry,
  orgSize, setOrgSize,
  onNext, onBack,
}: {
  orgName: string; setOrgName: (v: string) => void;
  industry: Industry | null; setIndustry: (v: Industry) => void;
  orgSize: OrgSize | null; setOrgSize: (v: OrgSize) => void;
  onNext: () => void;
  onBack?: () => void;
}) => {
  const canContinue = Boolean(orgName.trim() && industry && orgSize);
  const [logoUploaded, setLogoUploaded] = useState(false);

  return (
    <>
      <Headline>Tell us about your company</Headline>
      <Subtitle>We use this to find relevant benchmarks for your setup.</Subtitle>

      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 24, textAlign: "left", marginBottom: 36 }}>

        {/* Logo upload — optional. Prototype: click reveals the Urban Wonders logo. */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <label style={labelStyle}>Company logo</label>
            <span style={{ fontFamily: sans, fontSize: 11, color: "rgba(12,23,84,0.35)", letterSpacing: "0.02em" }}>Optional</span>
          </div>
          <div
            onClick={() => setLogoUploaded(v => !v)}
            role="button"
            tabIndex={0}
            onKeyDown={e => (e.key === "Enter" || e.key === " ") && setLogoUploaded(v => !v)}
            aria-label={logoUploaded ? "Remove logo" : "Upload logo"}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "12px 14px",
              background: "rgba(255,255,255,0.65)",
              backdropFilter: "blur(12px)",
              border: `1.5px ${logoUploaded ? "solid" : "dashed"} ${logoUploaded ? `${BLUE}40` : "rgba(12,23,84,0.15)"}`,
              borderRadius: 12,
              cursor: "pointer",
              transition: "border-color 0.2s ease, background 0.15s ease",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.borderColor = `${BLUE}55`;
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.85)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.borderColor = logoUploaded ? `${BLUE}40` : "rgba(12,23,84,0.15)";
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.65)";
            }}
          >
            {/* Preview square — shows logo or upload icon placeholder */}
            <div style={{
              width: 44, height: 44, borderRadius: 10, flexShrink: 0,
              background: logoUploaded ? "#F0F7EE" : "rgba(12,23,84,0.05)",
              border: logoUploaded ? "none" : "1px solid rgba(12,23,84,0.08)",
              display: "flex", alignItems: "center", justifyContent: "center",
              overflow: "hidden",
              transition: "background 0.2s ease",
            }}>
              {logoUploaded ? (
                <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                  <path
                    d="M18 6C18 6 9 10 9 20C9 25.5 13.5 29 18 29C22.5 29 27 25.5 27 20C27 10 18 6 18 6Z"
                    fill="#2D6A4F"
                  />
                  <path
                    d="M18 29V33"
                    stroke="#2D6A4F"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M18 12C18 12 15 17 15 22"
                    stroke="white"
                    strokeWidth="1"
                    strokeLinecap="round"
                    opacity="0.5"
                  />
                </svg>
              ) : (
                <Upload size={16} color="rgba(12,23,84,0.3)" />
              )}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              {logoUploaded ? (
                <>
                  <div style={{ fontFamily: sans, fontSize: 13, fontWeight: 600, color: NAVY }}>
                    Urban Wonders
                  </div>
                  <div style={{ fontFamily: sans, fontSize: 12, color: "rgba(12,23,84,0.4)", marginTop: 1 }}>
                    urban-wonders-logo.svg · Click to remove
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontFamily: sans, fontSize: 13, fontWeight: 500, color: NAVY }}>
                    Upload your logo
                  </div>
                  <div style={{ fontFamily: sans, fontSize: 12, color: "rgba(12,23,84,0.4)", marginTop: 1 }}>
                    PNG or SVG recommended
                  </div>
                </>
              )}
            </div>

            {logoUploaded && (
              <div style={{
                width: 18, height: 18, borderRadius: "50%",
                background: "#22C55E",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <CheckCircle size={12} color="#fff" />
              </div>
            )}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Company name</label>
          <input
            type="text"
            value={orgName}
            onChange={e => setOrgName(e.target.value)}
            placeholder="e.g. Urban Wonders"
            autoFocus
            style={inputStyle}
            onFocus={inputFocus}
            onBlur={inputBlur}
          />
        </div>

        <div>
          <label style={labelStyle}>Industry</label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {INDUSTRIES.map(ind => (
              <GridPill key={ind} label={ind} active={industry === ind} onClick={() => setIndustry(ind)} />
            ))}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Company size</label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {SIZES.map(s => (
              <GridPill key={s} label={s} active={orgSize === s} onClick={() => setOrgSize(s)} />
            ))}
          </div>
        </div>
      </div>

      <ActionRow onBack={onBack}>
        <PrimaryBtn onClick={onNext} disabled={!canContinue}>
          Continue <ArrowRight size={16} />
        </PrimaryBtn>
      </ActionRow>
    </>
  );
};

const GridPill = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    style={{
      padding: "10px 8px",
      fontFamily: sans,
      fontSize: 13,
      fontWeight: active ? 600 : 400,
      color: active ? "#fff" : NAVY,
      background: active ? BLUE : "color-mix(in srgb, var(--background) 65%, transparent)",
      backdropFilter: "blur(10px)",
      border: active ? `1.5px solid ${BLUE}` : "1.5px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
      borderRadius: 9,
      cursor: "pointer",
      textAlign: "center",
      width: "100%",
      transition: "all 0.15s ease",
      boxShadow: active ? `0 2px 10px ${BLUE}28` : "none",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    }}
  >
    {label}
  </button>
);

// ─────────────────────────────────────────────────────────────────────────────
// Step 3: Upload HR documents
// ─────────────────────────────────────────────────────────────────────────────
type UploadState = "idle" | "uploading" | "done";

const SAMPLE_DOCS = [
  "Performance review template",
  "Onboarding checklist",
  "PTO and leave policy",
  "Remote work guidelines",
];

const UploadStep = ({ onNext, onBack }: { onNext: () => void; onBack?: () => void }) => {
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);

  const startUpload = () => {
    setUploadState("uploading");
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 22 + 8;
      if (p >= 100) {
        clearInterval(iv);
        setProgress(100);
        setTimeout(() => setUploadState("done"), 200);
      } else {
        setProgress(p);
      }
    }, 100);
  };

  if (uploadState === "done") {
    return (
      <>
        <Headline>Filed and ready.</Headline>
        <Subtitle>4 documents classified. Any gaps will surface as you use Workleap.</Subtitle>

        <Card style={{ marginBottom: 10 }}>
          {SAMPLE_DOCS.map((doc, i) => (
            <div key={doc} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "13px 18px",
              borderBottom: i < SAMPLE_DOCS.length - 1 ? "1px solid color-mix(in srgb, var(--foreground) 6%, transparent)" : "none",
              textAlign: "left",
            }}>
              <CheckCircle size={14} color="#22C55E" style={{ flexShrink: 0 }} />
              <span style={{ fontFamily: sans, fontSize: 14, color: NAVY }}>{doc}</span>
            </div>
          ))}
        </Card>

        <button
          onClick={() => setUploadState("idle")}
          style={{
            all: "unset" as const,
            cursor: "pointer",
            display: "inline-flex", alignItems: "center", gap: 5,
            fontFamily: sans, fontSize: 12, color: "color-mix(in srgb, var(--foreground) 40%, transparent)",
            padding: "6px 2px",
            marginBottom: 28,
            transition: "color 0.15s ease",
          }}
          onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = BLUE)}
          onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "color-mix(in srgb, var(--foreground) 40%, transparent)")}
        >
          <Upload size={12} />
          Add more documents
        </button>

        <ActionRow onBack={onBack}>
          <PrimaryBtn onClick={onNext}>
            Continue <ArrowRight size={16} />
          </PrimaryBtn>
        </ActionRow>
      </>
    );
  }

  return (
    <>
      <Headline>Upload your HR documents</Headline>
      <Subtitle>Policies, handbooks, and templates help Workleap understand how your team operates.</Subtitle>

      {uploadState === "idle" && (
        <>
          <div
            onClick={startUpload}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); startUpload(); }}
            style={{
              width: "100%",
              border: `2px dashed ${dragOver ? BLUE : "color-mix(in srgb, var(--foreground) 15%, transparent)"}`,
              borderRadius: 16,
              padding: "52px 24px",
              cursor: "pointer",
              background: dragOver ? `${BLUE}07` : "color-mix(in srgb, var(--background) 45%, transparent)",
              backdropFilter: "blur(12px)",
              transition: "all 0.15s ease",
              marginBottom: 28,
            }}
          >
            <div style={{
              width: 44, height: 44, borderRadius: 10,
              background: `${BLUE}12`,
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 14px",
            }}>
              <Upload size={20} color={BLUE} />
            </div>
            <div style={{ fontFamily: sans, fontSize: 15, fontWeight: 500, color: NAVY, marginBottom: 6 }}>
              Drop files here, or click to browse
            </div>
            <div style={{ fontFamily: sans, fontSize: 13, color: "color-mix(in srgb, var(--foreground) 45%, transparent)" }}>
              PDF or DOCX, up to 50 files
            </div>
          </div>

          <ActionRow onBack={onBack}>
            <PrimaryBtn onClick={startUpload}>
              Upload files <ArrowRight size={16} />
            </PrimaryBtn>
          </ActionRow>
          <SkipLink onClick={onNext} />
        </>
      )}

      {uploadState === "uploading" && (
        <Card style={{ padding: "36px 28px" }}>
          <div style={{ fontFamily: sans, fontSize: 14, color: NAVY, marginBottom: 16 }}>
            Uploading and classifying...
          </div>
          <div style={{ height: 4, borderRadius: 2, background: "color-mix(in srgb, var(--foreground) 8%, transparent)", overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 2,
              background: BLUE,
              width: `${progress}%`,
              transition: "width 0.1s ease",
            }} />
          </div>
        </Card>
      )}
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Step 4: What do you want to improve?
// ─────────────────────────────────────────────────────────────────────────────
type GoalPhase = "input" | "thinking" | "benchmark";

const GoalStep = ({
  userName, industry, orgSize,
  goal, setGoal, onNext, onBack,
}: {
  userName: string;
  industry: Industry | null;
  orgSize: OrgSize | null;
  goal: string; setGoal: (v: string) => void;
  onNext: () => void;
  onBack?: () => void;
}) => {
  const [phase, setPhase] = useState<GoalPhase>("input");
  const [selected, setSelected] = useState("");
  const [customText, setCustomText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const submit = (g: string) => {
    setSelected(g);
    setGoal(g);
    setPhase("thinking");
    setTimeout(() => setPhase("benchmark"), 2200);
  };

  const handleSend = () => {
    const text = customText.trim();
    if (text) submit(text);
  };

  const benchmark = getBenchmark(selected || goal);
  const industryLabel = industry ?? "your industry";
  const sizeLabel = orgSize ? `${orgSize}-person companies` : "companies your size";

  if (phase === "benchmark") {
    return (
      <>
        <Headline>This is a common challenge.</Headline>
        <Subtitle>
          {industryLabel} companies with {sizeLabel} are experiencing{" "}
          {benchmark.metric.toLowerCase()} {benchmark.industryTrend}.
        </Subtitle>

        <Card style={{ padding: "20px 16px 16px", marginBottom: 16 }}>
          <div style={{ fontFamily: sans, fontSize: 12, color: "color-mix(in srgb, var(--foreground) 45%, transparent)", marginBottom: 14, display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" as const }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 20, height: 2, background: "#EF4444", display: "inline-block", borderRadius: 2 }} />
              Industry average
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 20, height: 2, background: BLUE, display: "inline-block", borderRadius: 2 }} />
              Workleap customers
            </span>
          </div>

          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={benchmark.data} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
                <defs>
                  <linearGradient id="industryGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="customersGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={BLUE} stopOpacity={0.14} />
                    <stop offset="95%" stopColor={BLUE} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="q"
                  tick={{ fontFamily: mono, fontSize: 9, fill: "color-mix(in srgb, var(--foreground) 35%, transparent)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={benchmark.yDomain}
                  tick={{ fontFamily: mono, fontSize: 9, fill: "color-mix(in srgb, var(--foreground) 35%, transparent)" }}
                  axisLine={false}
                  tickLine={false}
                  tickCount={4}
                />
                <Tooltip
                  contentStyle={{
                    fontFamily: sans, fontSize: 12,
                    background: "color-mix(in srgb, var(--background) 95%, transparent)",
                    border: "1px solid color-mix(in srgb, var(--foreground) 10%, transparent)",
                    borderRadius: 8,
                  }}
                  labelStyle={{ fontFamily: mono, fontSize: 10, color: "color-mix(in srgb, var(--foreground) 50%, transparent)" }}
                />
                <ReferenceLine
                  x="Q4 '23"
                  stroke={BLUE}
                  strokeDasharray="3 3"
                  strokeWidth={1}
                  strokeOpacity={0.4}
                  label={{ value: "Workleap adopted", position: "insideTopRight", fontSize: 9, fontFamily: mono, fill: `${BLUE}80`, offset: 6 }}
                />
                <Area
                  type="monotone"
                  dataKey="industry"
                  stroke="#EF4444"
                  strokeWidth={2}
                  fill="url(#industryGrad)"
                  dot={false}
                  activeDot={{ r: 3, fill: "#EF4444" }}
                  connectNulls={false}
                />
                <Area
                  type="monotone"
                  dataKey="customers"
                  stroke={BLUE}
                  strokeWidth={2}
                  fill="url(#customersGrad)"
                  dot={false}
                  activeDot={{ r: 3, fill: BLUE }}
                  connectNulls={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div style={{
            marginTop: 14,
            padding: "12px 16px",
            background: `${BLUE}08`,
            borderRadius: 10,
            textAlign: "left",
          }}>
            <div style={{ fontFamily: sans, fontSize: 13, color: NAVY, lineHeight: 1.55 }}>
              {benchmark.improvementStat}
            </div>
            <div style={{ fontFamily: mono, fontSize: 9, color: "color-mix(in srgb, var(--foreground) 40%, transparent)", marginTop: 5, letterSpacing: "0.04em" }}>
              SOURCE: Workleap customer data, {industryLabel} segment, 2023 to 2024
            </div>
          </div>
        </Card>

        <p style={{ fontFamily: sans, fontSize: 14, color: "color-mix(in srgb, var(--foreground) 55%, transparent)", margin: "0 0 28px" }}>
          Connect Slack and we can show you how your team compares.
        </p>

        <ActionRow onBack={() => setPhase("input")}>
          <PrimaryBtn onClick={onNext}>
            Connect Slack <ArrowRight size={16} />
          </PrimaryBtn>
        </ActionRow>
        <SkipLink onClick={onNext} />
      </>
    );
  }

  return (
    <>
      <Headline>What matters most right now?</Headline>
      <Subtitle>Pick a challenge below, or describe it yourself.</Subtitle>

      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
        {phase === "input" && GOALS.map((g, i) => (
          <button
            key={g}
            onClick={() => submit(g)}
            style={{
              width: "100%",
              padding: "14px 18px",
              fontFamily: sans, fontSize: 14, fontWeight: 500,
              color: NAVY,
              background: "color-mix(in srgb, var(--background) 68%, transparent)",
              backdropFilter: "blur(14px)",
              border: "1.5px solid color-mix(in srgb, var(--foreground) 10%, transparent)",
              borderRadius: 12,
              cursor: "pointer",
              textAlign: "left",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              gap: 12,
              transition: "border-color 0.15s ease, background 0.15s ease, transform 0.1s ease",
              animation: `stepIn 0.3s ease ${i * 70}ms both`,
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = `${BLUE}55`;
              el.style.background = "color-mix(in srgb, var(--background) 92%, transparent)";
              el.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = "color-mix(in srgb, var(--foreground) 10%, transparent)";
              el.style.background = "color-mix(in srgb, var(--background) 68%, transparent)";
              el.style.transform = "";
            }}
          >
            {g}
            <ArrowRight size={14} style={{ color: "color-mix(in srgb, var(--foreground) 25%, transparent)", flexShrink: 0 }} />
          </button>
        ))}

        {phase === "thinking" && (
          <Card style={{ padding: "20px 18px", textAlign: "left" }}>
            <div style={{ fontFamily: sans, fontSize: 13, color: "color-mix(in srgb, var(--foreground) 50%, transparent)", marginBottom: 10 }}>
              Workleap
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: BLUE,
                  animation: `bounce 1.1s ease ${i * 0.18}s infinite`,
                }} />
              ))}
            </div>
          </Card>
        )}
      </div>

      {phase === "input" && onBack && (
        <div style={{ display: "flex", justifyContent: "flex-start", width: "100%", marginTop: 4 }}>
          <button
            onClick={onBack}
            aria-label="Go back"
            style={{
              all: "unset" as const,
              cursor: "pointer",
              display: "flex", alignItems: "center", gap: 5,
              fontFamily: sans, fontSize: 13, color: "color-mix(in srgb, var(--foreground) 40%, transparent)",
              padding: "8px 4px",
              transition: "color 0.15s ease",
            }}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = NAVY)}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "color-mix(in srgb, var(--foreground) 40%, transparent)")}
          >
            <ArrowLeft size={14} />
            Back
          </button>
        </div>
      )}

      {phase === "input" && (
        <div style={{ width: "100%" }}>
          <div style={{
            background: "color-mix(in srgb, var(--background) 68%, transparent)",
            backdropFilter: "blur(14px)",
            border: "1.5px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
            borderRadius: 14,
            padding: "4px 4px 4px 16px",
            display: "flex", alignItems: "flex-end", gap: 8,
            transition: "border-color 0.15s ease",
          }}
            onFocusCapture={e => ((e.currentTarget as HTMLElement).style.borderColor = `${BLUE}55`)}
            onBlurCapture={e => ((e.currentTarget as HTMLElement).style.borderColor = "color-mix(in srgb, var(--foreground) 12%, transparent)")}
          >
            <textarea
              ref={textareaRef}
              value={customText}
              onChange={e => {
                setCustomText(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              placeholder={`Or describe your challenge, ${userName.split(" ")[0] || "there"}...`}
              rows={2}
              style={{
                flex: 1,
                fontFamily: sans, fontSize: 14, color: NAVY,
                background: "transparent",
                border: "none", outline: "none",
                resize: "none",
                lineHeight: 1.5,
                padding: "10px 0",
                overflowY: "hidden",
              }}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <button
              onClick={handleSend}
              disabled={!customText.trim()}
              aria-label="Send"
              style={{
                width: 36, height: 36, borderRadius: 9,
                background: customText.trim() ? BLUE : "color-mix(in srgb, var(--foreground) 10%, transparent)",
                border: "none",
                cursor: customText.trim() ? "pointer" : "default",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0, alignSelf: "flex-end", marginBottom: 4,
                transition: "background 0.15s ease",
              }}
            >
              <Send size={15} color={customText.trim() ? "#fff" : "color-mix(in srgb, var(--foreground) 30%, transparent)"} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Step 5: Connect Slack
// ─────────────────────────────────────────────────────────────────────────────
const SlackLogo = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" fill="none">
    <path d="M19.712.133a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386h5.376V5.52A5.381 5.381 0 0 0 19.712.133m0 14.365H5.376A5.381 5.381 0 0 0 0 19.884a5.381 5.381 0 0 0 5.376 5.387h14.336a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386" fill="#E01E5A" />
    <path d="M53.76 19.884a5.381 5.381 0 0 0-5.376-5.386 5.381 5.381 0 0 0-5.376 5.386v5.387h5.376a5.381 5.381 0 0 0 5.376-5.387m-14.336 0V5.52A5.381 5.381 0 0 0 34.048.133a5.381 5.381 0 0 0-5.376 5.387v14.364a5.381 5.381 0 0 0 5.376 5.387 5.381 5.381 0 0 0 5.376-5.387" fill="#36C5F0" />
    <path d="M34.048 54a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386h-5.376v5.386A5.381 5.381 0 0 0 34.048 54m0-14.365h14.336a5.381 5.381 0 0 0 5.376-5.386 5.381 5.381 0 0 0-5.376-5.387H34.048a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386" fill="#2EB67D" />
    <path d="M0 34.249a5.381 5.381 0 0 0 5.376 5.386 5.381 5.381 0 0 0 5.376-5.386v-5.387H5.376A5.381 5.381 0 0 0 0 34.249m14.336 0v14.364A5.381 5.381 0 0 0 19.712 54a5.381 5.381 0 0 0 5.376-5.387V34.249a5.381 5.381 0 0 0-5.376-5.386 5.381 5.381 0 0 0-5.376 5.386" fill="#ECB22E" />
  </svg>
);

type SlackState = "idle" | "connecting" | "connected";

const SlackStep = ({
  slackConnected, setSlackConnected, onComplete, onSkip, onBack,
}: {
  slackConnected: boolean;
  setSlackConnected: (v: boolean) => void;
  onComplete: () => void;
  onSkip: () => void;
  onBack?: () => void;
}) => {
  const [state, setState] = useState<SlackState>(slackConnected ? "connected" : "idle");
  const [showITRequest, setShowITRequest] = useState(false);
  const [copied, setCopied] = useState(false);

  const connect = () => {
    setState("connecting");
    setTimeout(() => {
      setState("connected");
      setSlackConnected(true);
    }, 2000);
  };

  const itMessage = `Hi,

I am setting up Workleap for our People team and need to connect Slack at the workspace level. Could you approve the Workleap app install in your Slack admin settings, or point me to who handles that?

It reads channel activity patterns, not message content, to surface engagement signals.

More info: workleap.com/integrations/slack`;

  if (state === "connected") {
    return (
      <>
        <Headline>Slack is connected.</Headline>
        <Subtitle>We&apos;re reading the last 30 days. You&apos;ll see what we find on your dashboard.</Subtitle>

        <Card style={{ marginBottom: 32 }}>
          <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 12, textAlign: "left" }}>
            <CheckCircle size={20} color="#22C55E" />
            <div>
              <div style={{ fontFamily: sans, fontSize: 14, fontWeight: 600, color: NAVY }}>Urban Wonders workspace</div>
              <div style={{ fontFamily: sans, fontSize: 12, color: "color-mix(in srgb, var(--foreground) 50%, transparent)" }}>48 channels connected, reading activity patterns</div>
            </div>
          </div>
        </Card>

        <PrimaryBtn onClick={onComplete}>
          Go to my dashboard <ArrowRight size={16} />
        </PrimaryBtn>
      </>
    );
  }

  return (
    <>
      <Headline>Connect Slack</Headline>
      <Subtitle>We read communication patterns to personalize your insights. Here&apos;s exactly what that means.</Subtitle>

      <Card style={{ marginBottom: 20 }}>
        <div style={{ padding: "20px 20px", display: "flex", alignItems: "center", gap: 16, textAlign: "left" }}>
          <SlackLogo size={32} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: sans, fontSize: 14, fontWeight: 600, color: NAVY, marginBottom: 2 }}>Slack</div>
            <div style={{ fontFamily: sans, fontSize: 12, color: "color-mix(in srgb, var(--foreground) 50%, transparent)" }}>Workspace-level connection</div>
          </div>
          <button
            onClick={connect}
            disabled={state === "connecting"}
            style={{
              background: state === "connecting" ? "rgba(74,21,75,0.45)" : "#4A154B",
              color: "#fff", border: "none", borderRadius: 8,
              padding: "10px 18px",
              fontFamily: sans, fontSize: 13, fontWeight: 600,
              cursor: state === "connecting" ? "default" : "pointer",
              display: "flex", alignItems: "center", gap: 6,
              minWidth: 92, justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {state === "connecting" ? (
              <>
                <span style={{
                  width: 11, height: 11,
                  border: "1.5px solid color-mix(in srgb, var(--background) 30%, transparent)", borderTopColor: "#fff",
                  borderRadius: "50%", display: "inline-block",
                  animation: "spin 0.7s linear infinite",
                }} />
                Connecting
              </>
            ) : "Connect"}
          </button>
        </div>

        <div style={{
          borderTop: "1px solid color-mix(in srgb, var(--foreground) 6%, transparent)",
          padding: "18px 20px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "10px 24px",
          textAlign: "left",
        }}>
          <div>
            <div style={{
              fontFamily: sans, fontSize: 11, fontWeight: 700,
              color: "#166534", letterSpacing: "0.06em",
              textTransform: "uppercase", marginBottom: 10,
            }}>
              We read
            </div>
            {[
              "Channel names and topics",
              "Message frequency and timing",
              "Sentiment patterns in public channels",
              "Who responds to whom",
              "Reaction patterns",
              "Active hours",
            ].map(item => (
              <div key={item} style={{ display: "flex", gap: 7, marginBottom: 6, alignItems: "flex-start" }}>
                <CheckCircle size={11} color="#22C55E" style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontFamily: sans, fontSize: 12, color: NAVY, lineHeight: 1.45 }}>{item}</span>
              </div>
            ))}
          </div>

          <div>
            <div style={{
              fontFamily: sans, fontSize: 11, fontWeight: 700,
              color: "#991B1B", letterSpacing: "0.06em",
              textTransform: "uppercase", marginBottom: 10,
            }}>
              We never
            </div>
            {[
              "Direct messages or private channels",
              "Store or log message text",
              "Surface individual messages in reports",
              "Share your data externally",
              "Access personal account data",
            ].map(item => (
              <div key={item} style={{ display: "flex", gap: 7, marginBottom: 6, alignItems: "flex-start" }}>
                <div style={{
                  width: 11, height: 11, borderRadius: "50%",
                  flexShrink: 0, marginTop: 2,
                  background: "#EF4444",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <X size={7} color="#fff" strokeWidth={3} />
                </div>
                <span style={{ fontFamily: sans, fontSize: 12, color: NAVY, lineHeight: 1.45 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <button
        onClick={() => setShowITRequest(!showITRequest)}
        style={{
          all: "unset" as const,
          cursor: "pointer",
          display: "inline-flex", alignItems: "center", gap: 5,
          fontFamily: sans, fontSize: 13, color: "color-mix(in srgb, var(--foreground) 40%, transparent)",
          marginBottom: showITRequest ? 0 : 24,
          transition: "color 0.15s ease",
        }}
        onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = NAVY)}
        onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "color-mix(in srgb, var(--foreground) 40%, transparent)")}
      >
        <span style={{
          fontSize: 10, display: "inline-block",
          transform: showITRequest ? "rotate(90deg)" : "rotate(0)",
          transition: "transform 0.15s ease",
        }}>&#9654;</span>
        Need IT approval first?
      </button>

      {showITRequest && (
        <Card style={{ padding: 16, marginBottom: 24 }}>
          <pre style={{
            fontFamily: mono, fontSize: 11, color: NAVY, lineHeight: 1.7,
            whiteSpace: "pre-wrap", wordBreak: "break-word",
            margin: "0 0 12px", textAlign: "left",
          }}>
            {itMessage}
          </pre>
          <button
            onClick={() => {
              navigator.clipboard.writeText(itMessage).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            style={{
              background: copied ? "#22C55E" : NAVY,
              color: "#fff", border: "none", borderRadius: 7,
              padding: "8px 14px",
              fontFamily: sans, fontSize: 12, fontWeight: 600,
              cursor: "pointer", transition: "background 0.15s ease",
            }}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </Card>
      )}

      <ActionRow onBack={onBack}>
        <PrimaryBtn onClick={connect}>
          Connect Slack <ArrowRight size={16} />
        </PrimaryBtn>
      </ActionRow>
      <SkipLink label="Go to dashboard without Slack" onClick={onSkip} />
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Root component
// ─────────────────────────────────────────────────────────────────────────────
export default function OnboardingFlow({ onComplete, onDismiss }: OnboardingFlowProps) {
  const [step, setStep] = useState(1);

  const [userName,      setUserName]      = useState("Nadia Rousseau");
  const [orgName,       setOrgName]       = useState("Urban Wonders");
  const [industry,      setIndustry]      = useState<Industry | null>("Technology");
  const [orgSize,       setOrgSize]       = useState<OrgSize | null>("51 to 200");
  const [goal,          setGoal]          = useState("");
  const [slackConnected, setSlackConnected] = useState(false);

  const next = () => setStep(s => Math.min(s + 1, TOTAL_STEPS));
  const back = () => setStep(s => Math.max(s - 1, 1));

  const finish = () =>
    onComplete({ userName, orgName, industry, orgSize, slackConnected, goal });

  return (
    <>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes stepIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40%           { transform: scale(1);   opacity: 1; }
        }
      `}</style>

      <div className="bg-atmosphere" style={{ minHeight: "100vh", width: "100%" }}>
        <ProgressBar step={step} />

        <button
          onClick={onDismiss}
          aria-label="Exit setup"
          style={{
            all: "unset" as const,
            position: "fixed", top: 18, right: 22, zIndex: 100,
            cursor: "pointer",
            width: 30, height: 30, borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "color-mix(in srgb, var(--foreground) 32%, transparent)",
            transition: "color 0.15s ease, background 0.15s ease",
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLElement;
            el.style.color = NAVY;
            el.style.background = "color-mix(in srgb, var(--foreground) 7%, transparent)";
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLElement;
            el.style.color = "color-mix(in srgb, var(--foreground) 32%, transparent)";
            el.style.background = "transparent";
          }}
        >
          <X size={15} />
        </button>

        <div style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: `${HEADER_TOP}px 24px 80px`,
          boxSizing: "border-box",
        }}>
          <div
            key={step}
            style={{
              width: "100%",
              maxWidth: CONTENT_WIDTH,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              animation: "stepIn 0.32s ease",
            }}
          >
            {step === 1 && (
              <WelcomeStep
                userName={userName}
                setUserName={setUserName}
                onNext={next}
              />
            )}
            {step === 2 && (
              <AboutStep
                orgName={orgName}       setOrgName={setOrgName}
                industry={industry}     setIndustry={setIndustry}
                orgSize={orgSize}       setOrgSize={setOrgSize}
                onNext={next}
                onBack={back}
              />
            )}
            {step === 3 && <UploadStep onNext={next} onBack={back} />}
            {step === 4 && (
              <GoalStep
                userName={userName}
                industry={industry}
                orgSize={orgSize}
                goal={goal} setGoal={setGoal}
                onNext={next}
                onBack={back}
              />
            )}
            {step === 5 && (
              <SlackStep
                slackConnected={slackConnected}
                setSlackConnected={setSlackConnected}
                onComplete={finish}
                onSkip={finish}
                onBack={back}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
