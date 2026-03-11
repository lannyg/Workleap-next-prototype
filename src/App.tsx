import { useState } from "react";
import OrgHealth from "@/components/OrgHealth";

// ─────────────────────────────────────────────────────────────────────────────
// WL NEXT FLOW PROTOTYPE — high-fidelity revision
//
// Visual upgrades in this version:
//  · Mac browser chrome wraps every screen ("live app" feel)
//  · Ghost Slack UI (sidebar + skeleton message history) on all notification screens
//  · Sticky dark footer replaces top flow header — just persona toggle + step nav
//  · Slack SVG logo used for Workleap bot avatar
//  · ShadCN-inspired spacing, shadows, and border treatments
// ─────────────────────────────────────────────────────────────────────────────

const mono  = "'SF Mono', 'Fira Code', Menlo, monospace";
const serif = "Georgia, 'Times New Roman', serif";
const sans  = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

// Reactive tokens — read from CSS custom properties so they respond to .dark class
const getToken = () => {
  const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  return isDark ? {
    ink:         "#e5e7eb",
    rule:        "#2d3748",
    bg:          "#0f172a",
    white:       "#1a2332",
    muted:       "#6b7280",
    faint:       "#1e293b",
    slackPurple: "#7c3aed",
    slackDark:   "#1e1b2e",
    green:       "#22c55e",
    greenBg:     "#0f2918",
    amber:       "#f59e0b",
    amberBg:     "#292211",
  } : {
    ink:         "#111827",
    rule:        "#e2dbd3",
    bg:          "#f4f0ea",
    white:       "#ffffff",
    muted:       "#9ca3af",
    faint:       "#ede8e0",
    slackPurple: "#4a154b",
    slackDark:   "#3f0e40",
    green:       "#166534",
    greenBg:     "#f0fdf4",
    amber:       "#92400e",
    amberBg:     "#fffbeb",
  };
};

// Default for module-level usage
let token = getToken();

// ─────────────────────────────────────────────────────────────────────────────
// Icons
// ─────────────────────────────────────────────────────────────────────────────

// Source-attribution micro-icons (Jira, Calendar, Slack, Officevibe)
const JiraIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12.005 2C6.48 2 2 6.48 2 12.005C2 17.52 6.48 22 12.005 22C17.52 22 22 17.52 22 12.005C22 6.48 17.52 2 12.005 2Z" fill="#2684FF"/>
    <path d="M15.37 8.63H11.08C11.08 10 12.19 11.11 13.56 11.11H14.26V11.78C14.26 13.15 15.37 14.26 16.74 14.26V9.97C16.74 9.24 16.13 8.63 15.37 8.63Z" fill="#fff"/>
    <path d="M13.21 10.82H8.92C8.92 12.19 10.03 13.3 11.4 13.3H12.1V13.97C12.1 15.34 13.21 16.45 14.58 16.45V12.16C14.58 11.43 13.97 10.82 13.21 10.82Z" fill="#fff" opacity="0.85"/>
  </svg>
);

const CalendarIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <rect x="1" y="3" width="14" height="12" rx="2" stroke="#4285F4" strokeWidth="1.5" fill="none"/>
    <path d="M1 7h14" stroke="#4285F4" strokeWidth="1.5"/>
    <path d="M5 1v4M11 1v4" stroke="#4285F4" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const SlackMiniIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" fill="none">
    <path d="M19.712.133a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386h5.376V5.52A5.381 5.381 0 0 0 19.712.133m0 14.365H5.376A5.381 5.381 0 0 0 0 19.884a5.381 5.381 0 0 0 5.376 5.387h14.336a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386" fill="#E01E5A"/>
    <path d="M53.76 19.884a5.381 5.381 0 0 0-5.376-5.386 5.381 5.381 0 0 0-5.376 5.386v5.387h5.376a5.381 5.381 0 0 0 5.376-5.387m-14.336 0V5.52A5.381 5.381 0 0 0 34.048.133a5.381 5.381 0 0 0-5.376 5.387v14.364a5.381 5.381 0 0 0 5.376 5.387 5.381 5.381 0 0 0 5.376-5.387" fill="#36C5F0"/>
    <path d="M34.048 54a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386h-5.376v5.386A5.381 5.381 0 0 0 34.048 54m0-14.365h14.336a5.381 5.381 0 0 0 5.376-5.386 5.381 5.381 0 0 0-5.376-5.387H34.048a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386" fill="#2EB67D"/>
    <path d="M0 34.249a5.381 5.381 0 0 0 5.376 5.386 5.381 5.381 0 0 0 5.376-5.386v-5.387H5.376A5.381 5.381 0 0 0 0 34.249m14.336 0v14.364A5.381 5.381 0 0 0 19.712 54a5.381 5.381 0 0 0 5.376-5.387V34.249a5.381 5.381 0 0 0-5.376-5.386 5.381 5.381 0 0 0-5.376 5.386" fill="#ECB22E"/>
  </svg>
);

const OfficevibeIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="7" fill="#6366F1"/>
    <path d="M5 8.5l2 2 4-4.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Source attribution line — small logo + label
const SourceLine = ({ sources }: { sources: { icon: React.ReactNode; label: string }[] }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4, flexWrap: "wrap" }}>
    {sources.map((s, i) => (
      <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 3, fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.02em" }}>
        {s.icon}
        {s.label}
      </span>
    ))}
  </div>
);

// Official Slack 4-color logo as an inline SVG
const SlackIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" fill="none">
    <path d="M19.712.133a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386h5.376V5.52A5.381 5.381 0 0 0 19.712.133m0 14.365H5.376A5.381 5.381 0 0 0 0 19.884a5.381 5.381 0 0 0 5.376 5.387h14.336a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386" fill="#E01E5A" />
    <path d="M53.76 19.884a5.381 5.381 0 0 0-5.376-5.386 5.381 5.381 0 0 0-5.376 5.386v5.387h5.376a5.381 5.381 0 0 0 5.376-5.387m-14.336 0V5.52A5.381 5.381 0 0 0 34.048.133a5.381 5.381 0 0 0-5.376 5.387v14.364a5.381 5.381 0 0 0 5.376 5.387 5.381 5.381 0 0 0 5.376-5.387" fill="#36C5F0" />
    <path d="M34.048 54a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386h-5.376v5.386A5.381 5.381 0 0 0 34.048 54m0-14.365h14.336a5.381 5.381 0 0 0 5.376-5.386 5.381 5.381 0 0 0-5.376-5.387H34.048a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386" fill="#2EB67D" />
    <path d="M0 34.249a5.381 5.381 0 0 0 5.376 5.386 5.381 5.381 0 0 0 5.376-5.386v-5.387H5.376A5.381 5.381 0 0 0 0 34.249m14.336 0v14.364A5.381 5.381 0 0 0 19.712 54a5.381 5.381 0 0 0 5.376-5.387V34.249a5.381 5.381 0 0 0-5.376-5.386 5.381 5.381 0 0 0-5.376 5.386" fill="#ECB22E" />
  </svg>
);

// ─────────────────────────────────────────────────────────────────────────────
// BrowserChrome — Mac-style window frame that wraps every screen
// ─────────────────────────────────────────────────────────────────────────────

const BrowserChrome = ({ url, children }: { url: string; children: React.ReactNode }) => (
  <div style={{
    borderRadius: 10,
    overflow: "hidden",
    // Layered shadow for the floating window effect
    boxShadow: "0 0 0 1px rgba(0,0,0,0.08), 0 8px 24px rgba(0,0,0,0.12), 0 32px 64px rgba(0,0,0,0.16)",
    maxWidth: 980,
    margin: "0 auto",
  }}>
    {/* Title bar */}
    <div style={{
      background: "#ececec",
      borderBottom: "1px solid #d0d0d0",
      padding: "10px 16px",
      display: "flex",
      alignItems: "center",
      gap: 12,
      userSelect: "none",
    }}>
      {/* Traffic lights */}
      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
        <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#ff5f57", border: "1px solid rgba(0,0,0,0.1)" }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#febc2e", border: "1px solid rgba(0,0,0,0.1)" }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#28c840", border: "1px solid rgba(0,0,0,0.1)" }} />
      </div>
      {/* URL bar */}
      <div style={{
        flex: 1,
        background: "#fff",
        border: "1px solid #d0d0d0",
        borderRadius: 6,
        padding: "4px 12px",
        fontFamily: mono,
        fontSize: 11,
        color: "#555",
        textAlign: "center",
        letterSpacing: "0.01em",
      }}>
        {url}
      </div>
      {/* Spacer to visually balance the traffic lights */}
      <div style={{ width: 54, flexShrink: 0 }} />
    </div>

    {/* Content */}
    <div style={{ background: token.bg }}>
      {children}
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Ghost Slack UI — used for all Slack notification / follow-up screens
// Shows a realistic Slack layout with a ghosted sidebar and skeleton message
// history. The actual bot message renders clearly in the foreground.
// ─────────────────────────────────────────────────────────────────────────────

// A single skeleton message row (purely decorative, represents prior chat history)
const GhostMessageRow = ({ wide = false, lines = 2 }: { wide?: boolean; lines?: number }) => (
  <div style={{ display: "flex", gap: 10, padding: "10px 0", opacity: 0.4 }}>
    <div style={{ width: 36, height: 36, borderRadius: 6, background: "#c8c3bc", flexShrink: 0 }} />
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
        <div style={{ width: 72, height: 9, borderRadius: 3, background: "#bbb" }} />
        <div style={{ width: 38, height: 7, borderRadius: 3, background: "#d0d0d0" }} />
      </div>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} style={{
          width: i === lines - 1 ? (wide ? "70%" : "45%") : (wide ? "90%" : "75%"),
          height: 9,
          borderRadius: 3,
          background: i === 0 ? "#c8c3bc" : "#d8d3cc",
          marginBottom: 5,
        }} />
      ))}
    </div>
  </div>
);

// Slack sidebar — purple, with ghosted channel list and highlighted active DM
const SlackSidebar = ({ person }: { person: "connie" | "doug" }) => {
  const channels = ["general", "design", "product", "engineering"];
  // Different DM lists depending on whose perspective we're seeing
  const dms = person === "connie"
    ? ["Workleap", "Doug Lim", "Sarah K.", "Jordan P."]
    : ["Workleap", "Connie Torres", "Sarah K.", "Jordan P."];

  return (
    <div style={{
      width: 232,
      background: token.slackDark,
      display: "flex",
      flexDirection: "column",
      flexShrink: 0,
      minHeight: 580,
    }}>
      {/* Workspace header */}
      <div style={{
        padding: "14px 16px 12px",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <span style={{ fontFamily: sans, fontSize: 14, fontWeight: 700, color: "#fff", letterSpacing: "-0.01em" }}>
          Workleap
        </span>
        {/* Compose icon */}
        <div style={{ width: 26, height: 26, borderRadius: 5, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <span style={{ color: "rgba(255,255,255,0.65)", fontSize: 13, lineHeight: 1 }}>✏</span>
        </div>
      </div>

      {/* Quick nav items */}
      <div style={{ padding: "8px 0" }}>
        {["🏠  Home", "💬  DMs", "🔔  Activity"].map(item => (
          <div key={item} style={{
            padding: "5px 16px",
            fontFamily: sans, fontSize: 13,
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
          }}>
            {item}
          </div>
        ))}
      </div>

      <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", margin: "4px 0" }} />

      {/* Channels */}
      <div style={{ padding: "8px 16px 4px", fontFamily: mono, fontSize: 8, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}>
        Channels
      </div>
      {channels.map(ch => (
        <div key={ch} style={{
          padding: "4px 16px",
          display: "flex", alignItems: "center", gap: 6,
          fontFamily: sans, fontSize: 13,
          color: "rgba(255,255,255,0.45)",
        }}>
          <span style={{ fontSize: 11, opacity: 0.6 }}>#</span> {ch}
        </div>
      ))}

      <div style={{ height: 10 }} />

      {/* Direct Messages */}
      <div style={{ padding: "8px 16px 4px", fontFamily: mono, fontSize: 8, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}>
        Direct Messages
      </div>
      {dms.map(dm => {
        const isActive = dm === "Workleap";
        return (
          <div key={dm} style={{
            padding: "5px 12px",
            margin: "0 4px",
            display: "flex", alignItems: "center", gap: 8,
            borderRadius: 5,
            background: isActive ? "rgba(255,255,255,0.13)" : "transparent",
            color: isActive ? "#fff" : "rgba(255,255,255,0.48)",
            fontFamily: sans, fontSize: 13,
            cursor: "pointer",
          }}>
            {/* Status dot */}
            <div style={{
              width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
              background: isActive ? "#2bac76" : "rgba(255,255,255,0.18)",
            }} />
            {dm === "Workleap" ? (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <SlackIcon size={13} />
                <span style={{ fontWeight: isActive ? 600 : 400 }}>{dm}</span>
                {isActive && (
                  <span style={{ fontFamily: mono, fontSize: 8, background: "rgba(255,255,255,0.15)", padding: "1px 5px", borderRadius: 3, color: "rgba(255,255,255,0.7)" }}>
                    APP
                  </span>
                )}
              </div>
            ) : (
              <span style={{ fontWeight: isActive ? 600 : 400 }}>{dm}</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

// Full ghost Slack layout — wraps the actual message content
const SlackFullLayout = ({
  person, children,
}: {
  person: "connie" | "doug"; children: React.ReactNode;
}) => (
  <div style={{ display: "flex" }}>
    <SlackSidebar person={person} />

    {/* Main message area */}
    <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#fff", minHeight: 580 }}>
      {/* DM header */}
      <div style={{
        padding: "12px 20px",
        borderBottom: "1px solid #e8e3df",
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}>
        <SlackIcon size={18} />
        <span style={{ fontFamily: sans, fontSize: 15, fontWeight: 700, color: "#1d1c1d" }}>
          Workleap
        </span>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#2bac76" }} />
        <span style={{ fontFamily: sans, fontSize: 12, color: "#888" }}>App · Always active</span>
      </div>

      {/* Message list */}
      <div style={{ flex: 1, padding: "16px 20px 8px", overflowY: "auto" }}>
        {/* Ghost history — just visual decoration */}
        <GhostMessageRow lines={2} />
        <GhostMessageRow lines={3} wide />
        <GhostMessageRow lines={1} />
        <GhostMessageRow lines={2} wide />

        {/* "Today" divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "18px 0 16px" }}>
          <div style={{ flex: 1, borderTop: "1px solid #e8e3df" }} />
          <span style={{ fontFamily: sans, fontSize: 12, color: "#888", background: "#fff", padding: "0 6px" }}>
            Today
          </span>
          <div style={{ flex: 1, borderTop: "1px solid #e8e3df" }} />
        </div>

        {/* Actual message content */}
        {children}
      </div>

      {/* Message input bar (decorative) */}
      <div style={{ padding: "8px 16px 14px" }}>
        <div style={{
          border: "1px solid #d0d0d0",
          borderRadius: 8,
          padding: "9px 14px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}>
          <span style={{ fontFamily: sans, fontSize: 13, color: "#c0bab4", flex: 1 }}>
            Message Workleap
          </span>
          <div style={{ display: "flex", gap: 8, color: "#c0bab4" }}>
            <span style={{ fontSize: 16 }}>😊</span>
            <span style={{ fontSize: 16 }}>📎</span>
            <span style={{ fontSize: 16 }}>⚡</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// WL Next app chrome — wraps the Brief, Agenda, and IC prep screens
// ─────────────────────────────────────────────────────────────────────────────

const WLNextChrome = ({ breadcrumb, children }: { breadcrumb: string; children: React.ReactNode }) => (
  <div>
    {/* App top nav */}
    <div style={{
      background: token.white,
      borderBottom: `1px solid ${token.rule}`,
      padding: "0 24px",
      height: 48,
      display: "flex",
      alignItems: "center",
      gap: 16,
    }}>
      <span style={{ fontFamily: sans, fontSize: 14, fontWeight: 700, color: token.ink, letterSpacing: "-0.01em" }}>
        Workleap Next
      </span>
      <div style={{ width: 1, height: 18, background: token.rule }} />
      <span style={{ fontFamily: sans, fontSize: 12, color: token.muted }}>
        {breadcrumb}
      </span>
      {/* Spacer + avatar */}
      <div style={{ marginLeft: "auto" }}>
        <div style={{
          width: 28, height: 28, borderRadius: "50%",
          background: token.slackPurple,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ fontFamily: sans, fontSize: 10, fontWeight: 700, color: "#fff" }}>CT</span>
        </div>
      </div>
    </div>

    {/* Page content */}
    <div style={{ padding: "32px 40px 48px", background: token.bg, minHeight: 540 }}>
      {children}
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Shared components
// ─────────────────────────────────────────────────────────────────────────────

const Divider = () => (
  <div style={{ borderTop: `1px solid ${token.rule}`, margin: "16px 0" }} />
);

const ExpandSection = ({ label, children }: { label: string; children: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ marginTop: 10 }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: mono, fontSize: 10, color: token.muted, letterSpacing: "0.1em" }}
      >
        <span style={{ fontSize: 8 }}>{open ? "▼" : "▶"}</span> {label}
      </button>
      {open && (
        <div style={{ marginTop: 8, paddingLeft: 14, borderLeft: `2px solid ${token.rule}` }}>
          {children}
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Signal Card types — 3-layer progressive disclosure
// ─────────────────────────────────────────────────────────────────────────────

type HistoryItem = {
  date: string;
  text: string;
  sourceIcon: React.ReactNode;
  status?: "active" | "resolved" | "open";
};

type ApproachOption = {
  label: string;
  text: string;
};

type SignalCardProps = {
  headline: string;
  tag: string;
  tagColor: string;
  sources: { icon: React.ReactNode; label: string }[];
  rationale: string;
  approaches: ApproachOption[];
  history: HistoryItem[];
  last?: boolean;
};

// ─────────────────────────────────────────────────────────────────────────────
// SignalCard — 3-layer progressive disclosure card
// Layer 1: headline, animated source icons, hover-only calibration sparkle
// Layer 2: rationale, unfoldable coaching with 2 approaches, add to agenda
// Layer 3: full history with status tags
// ─────────────────────────────────────────────────────────────────────────────

const SignalCard = ({ headline, tag: _tag, tagColor: _tagColor, sources, rationale, approaches, history, last = false }: SignalCardProps) => {
  const [layer2Open, setLayer2Open] = useState(false);
  const [layer3Open, setLayer3Open] = useState(false);
  const [coachingOpen, setCoachingOpen] = useState(false);
  const [selectedApproach, setSelectedApproach] = useState<number | null>(null);
  const [toneAdjusted, setToneAdjusted] = useState<string | null>(null);
  const [copiedApproach, setCopiedApproach] = useState(false);
  const [addedToAgenda, setAddedToAgenda] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [calibrationOpen, setCalibrationOpen] = useState(false);
  const [calibrationChoice, setCalibrationChoice] = useState<string | null>(null);
  const [calibrationText, setCalibrationText] = useState("");
  const [calibrationSubmitted, setCalibrationSubmitted] = useState(false);
  const [hovered, setHovered] = useState(false);

  const statusColor = (s: string) =>
    s === "active" ? token.amber : s === "resolved" ? token.green : token.muted;
  const statusBg = (s: string) =>
    s === "active" ? token.amberBg : s === "resolved" ? token.greenBg : token.faint;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedApproach(true);
    setTimeout(() => setCopiedApproach(false), 1500);
  };

  const displayText = toneAdjusted ?? (selectedApproach !== null ? approaches[selectedApproach].text : null);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        border: `1px solid ${token.rule}`,
        background: token.white,
        borderRadius: 4,
        padding: "16px 20px",
        marginBottom: last ? 0 : 12,
        opacity: dismissed ? 0.4 : 1,
        transition: "opacity 0.2s ease",
        position: "relative",
      }}
    >
      {/* ── Calibration sparkle — top-right, hover-only, clear of chevron ── */}
      {!dismissed && !calibrationOpen && !calibrationSubmitted && (
        <button
          onClick={(e) => { e.stopPropagation(); setCalibrationOpen(true); }}
          style={{
            all: "unset", cursor: "pointer",
            position: "absolute", top: 10, right: 12,
            opacity: hovered ? 0.6 : 0,
            transition: "opacity 0.15s ease",
            fontSize: 13, lineHeight: 1,
            color: token.muted,
          }}
          title="Calibrate this signal"
        >
          ✨
        </button>
      )}

      {/* ── Layer 1: Always visible ── */}
      <button
        onClick={() => !dismissed && setLayer2Open(o => !o)}
        style={{ all: "unset", cursor: dismissed ? "default" : "pointer", width: "100%", display: "block" }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          {/* Chevron — left side, inline with headline */}
          <span style={{ fontFamily: mono, fontSize: 8, color: token.muted, flexShrink: 0, letterSpacing: "0.05em", marginTop: 4 }}>
            {layer2Open ? "▼" : "▶"}
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: serif, fontSize: 15, fontWeight: 600, color: token.ink, lineHeight: 1.4, marginBottom: 6 }}>
              {headline}
            </div>
            {/* Sources — icons animate to reveal labels when layer2 opens */}
            <div style={{ display: "flex", alignItems: "center", gap: layer2Open ? 10 : 6, transition: "gap 0.2s ease" }}>
              {sources.map((s, i) => (
                <span key={i} style={{
                  display: "inline-flex", alignItems: "center", gap: 3,
                  opacity: layer2Open ? 0.8 : 0.55,
                  transition: "opacity 0.2s ease",
                }}>
                  {s.icon}
                  <span style={{
                    fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.02em",
                    display: "inline-block",
                    maxWidth: layer2Open ? 200 : 0,
                    opacity: layer2Open ? 1 : 0,
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    transition: "max-width 0.25s ease, opacity 0.2s ease",
                  }}>
                    {s.label}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </button>

      {/* ── Calibration inline thread (Workleap AI) ── */}
      {calibrationOpen && !calibrationSubmitted && (
        <div style={{
          marginTop: 10, padding: "12px 14px",
          background: token.faint, borderRadius: 4,
          borderLeft: `2px solid ${token.slackPurple}`,
        }}>
          <div style={{ fontFamily: sans, fontSize: 12, color: "#555", lineHeight: 1.55, marginBottom: 10 }}>
            Does this signal feel accurate to you?
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {[
              { key: "keep", label: "Yes, keep tracking" },
              { key: "dismiss", label: "Not relevant here" },
              { key: "context", label: "Context is different" },
            ].map(opt => (
              <button
                key={opt.key}
                onClick={(e) => {
                  e.stopPropagation();
                  if (opt.key === "keep") {
                    setCalibrationSubmitted(true);
                    setCalibrationOpen(false);
                    setCalibrationChoice("keep");
                  } else if (opt.key === "dismiss") {
                    setCalibrationSubmitted(true);
                    setCalibrationOpen(false);
                    setCalibrationChoice("dismiss");
                    setDismissed(true);
                    setLayer2Open(false);
                    setLayer3Open(false);
                  } else {
                    setCalibrationChoice("context");
                  }
                }}
                style={{
                  all: "unset", cursor: "pointer",
                  fontFamily: sans, fontSize: 11,
                  color: calibrationChoice === opt.key ? token.white : token.ink,
                  background: calibrationChoice === opt.key ? token.ink : token.white,
                  border: `1px solid ${calibrationChoice === opt.key ? token.ink : token.rule}`,
                  padding: "5px 12px", borderRadius: 14,
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {calibrationChoice === "context" && (
            <div style={{ marginTop: 10 }}>
              <div style={{ fontFamily: sans, fontSize: 11.5, color: token.muted, marginBottom: 6 }}>
                What’s your read? <span style={{ fontSize: 10, color: token.muted }}>(optional — helps Workleap AI calibrate)</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  type="text"
                  value={calibrationText}
                  onChange={(e) => setCalibrationText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { setCalibrationSubmitted(true); setCalibrationOpen(false); } }}
                  placeholder="e.g., He’s been heads-down on a deadline"
                  style={{
                    flex: 1, fontFamily: sans, fontSize: 12,
                    padding: "8px 12px", borderRadius: 4,
                    border: `1px solid ${token.rule}`,
                    background: token.white, color: token.ink,
                    outline: "none", boxSizing: "border-box",
                  }}
                />
                <button
                  onClick={(e) => { e.stopPropagation(); setCalibrationSubmitted(true); setCalibrationOpen(false); }}
                  style={{
                    all: "unset", cursor: "pointer",
                    fontFamily: mono, fontSize: 9, letterSpacing: "0.1em",
                    color: token.muted, border: `1px solid ${token.rule}`,
                    padding: "8px 12px", borderRadius: 4, background: token.faint,
                  }}
                >
                  SEND
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {calibrationSubmitted && (
        <div style={{
          marginTop: 8, fontFamily: sans, fontSize: 12, color: "#555",
          lineHeight: 1.55, paddingLeft: 10,
          borderLeft: `2px solid ${token.slackPurple}`,
        }}>
          {calibrationChoice === "keep" && "Noted — Workleap AI will keep tracking this signal."}
          {calibrationChoice === "dismiss" && "Got it — this signal won’t appear in future briefs for this 1:1."}
          {calibrationChoice === "context" && "Thanks — your context helps Workleap AI read this more accurately next time."}
        </div>
      )}

      {/* ── Layer 2: Rationale + Coaching + Actions ── */}
      {layer2Open && !dismissed && (
        <div style={{ marginTop: 14, paddingTop: 12, paddingLeft: 18, borderTop: `1px solid ${token.rule}` }}>
          {/* Rationale */}
          <div style={{ fontFamily: sans, fontSize: 12.5, color: "#555", lineHeight: 1.65, marginBottom: 14 }}>
            {rationale}
          </div>

          {/* Coaching — unfoldable with 2 approach options */}
          <button
            onClick={(e) => { e.stopPropagation(); setCoachingOpen(o => !o); }}
            style={{ all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: token.muted, marginBottom: coachingOpen ? 10 : 0 }}
          >
            <span style={{ fontSize: 8 }}>{coachingOpen ? "▼" : "▶"}</span> How you might approach this
          </button>
          {coachingOpen && (
            <div style={{ paddingLeft: 14, borderLeft: `2px solid ${token.rule}` }}>
              {approaches.map((a, idx) => (
                <div key={idx} style={{ marginBottom: idx === approaches.length - 1 ? 0 : 10 }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedApproach(idx);
                      setToneAdjusted(null);
                    }}
                    style={{
                      all: "unset", cursor: "pointer", width: "100%",
                      display: "block", padding: "8px 12px",
                      background: selectedApproach === idx ? token.faint : "transparent",
                      border: `1px solid ${selectedApproach === idx ? token.ink : token.rule}`,
                      borderRadius: 4,
                    }}
                  >
                    <div style={{ fontFamily: sans, fontSize: 12, fontWeight: 600, color: token.ink, marginBottom: 3 }}>
                      {a.label}
                    </div>
                    <div style={{ fontFamily: sans, fontSize: 12, fontStyle: "italic", color: "#555", lineHeight: 1.5 }}>
                      “{a.text}”
                    </div>
                  </button>

                  {/* Tone adjustment — only shows after selecting this approach */}
                  {selectedApproach === idx && (
                    <div style={{ marginTop: 8, paddingLeft: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontFamily: mono, fontSize: 8, color: token.muted, letterSpacing: "0.06em" }}>Adjust:</span>
                        {["More direct", "Warmer", "More curious"].map(tone => (
                          <button
                            key={tone}
                            onClick={(e) => {
                              e.stopPropagation();
                              // Simulated tone adjustment for prototype
                              if (tone === "More direct") setToneAdjusted(a.text.replace(/I’d like|I wanted|I’m curious/g, "I need to"));
                              else if (tone === "Warmer") setToneAdjusted(a.text.replace(/^/, "I’ve been thinking about this — "));
                              else setToneAdjusted(a.text.replace(/^/, "I’m curious — "));
                            }}
                            style={{
                              all: "unset", cursor: "pointer",
                              fontFamily: sans, fontSize: 10,
                              color: token.muted, border: `1px solid ${token.rule}`,
                              padding: "3px 8px", borderRadius: 10,
                            }}
                          >
                            {tone}
                          </button>
                        ))}
                        <button
                          onClick={(e) => { e.stopPropagation(); handleCopy(displayText ?? a.text); }}
                          style={{
                            all: "unset", cursor: "pointer",
                            fontFamily: mono, fontSize: 8, letterSpacing: "0.1em",
                            color: copiedApproach ? token.green : token.muted,
                            padding: "3px 6px",
                          }}
                        >
                          {copiedApproach ? "COPIED" : "COPY"}
                        </button>
                      </div>
                      {toneAdjusted && (
                        <div style={{
                          marginTop: 6, fontFamily: sans, fontSize: 12,
                          fontStyle: "italic", color: "#444", lineHeight: 1.5,
                          padding: "6px 10px", background: token.faint, borderRadius: 4,
                        }}>
                          “{toneAdjusted}”
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Actions row */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
            <button
              onClick={(e) => { e.stopPropagation(); setAddedToAgenda(true); }}
              style={{
                all: "unset", cursor: addedToAgenda ? "default" : "pointer",
                fontFamily: mono, fontSize: 9, letterSpacing: "0.08em",
                color: addedToAgenda ? token.green : token.muted,
              }}
            >
              {addedToAgenda ? "Added \u2713" : "Add to agenda"}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setLayer3Open(o => !o); }}
              style={{
                all: "unset", cursor: "pointer",
                fontFamily: mono, fontSize: 9, letterSpacing: "0.08em", color: token.muted,
              }}
            >
              {layer3Open ? "Hide history" : "View full history \u2192"}
            </button>
          </div>

          {/* ── Layer 3: Full History ── */}
          {layer3Open && (
            <div style={{ marginTop: 12, paddingLeft: 14, borderLeft: `2px solid ${token.rule}` }}>
              <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: token.muted, marginBottom: 8 }}>
                Signal Timeline
              </div>
              {history.map((h, idx) => (
                <div key={idx} style={{
                  display: "flex", alignItems: "flex-start", gap: 8,
                  marginBottom: idx === history.length - 1 ? 0 : 8,
                  fontFamily: sans, fontSize: 11.5, color: token.muted, lineHeight: 1.5,
                }}>
                  <span style={{ flexShrink: 0, marginTop: 1 }}>{h.sourceIcon}</span>
                  <span style={{ fontFamily: mono, fontSize: 10, color: token.ink, flexShrink: 0, minWidth: 48 }}>{h.date}</span>
                  <span style={{ flex: 1 }}>{h.text}</span>
                  {h.status && (
                    <span style={{
                      fontFamily: mono, fontSize: 7, letterSpacing: "0.12em", textTransform: "uppercase",
                      color: statusColor(h.status), background: statusBg(h.status),
                      padding: "1px 5px", borderRadius: 2, flexShrink: 0,
                    }}>
                      {h.status}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
// SignalPoint — expandable signal with optional response buttons (available for future use)
export const SignalPoint = ({ label, detail, sources, last = false, responses }: {
  label: string; detail: string;
  sources?: { icon: React.ReactNode; label: string }[];
  last?: boolean;
  responses?: { option: string; workleapAiReply: string }[];
}) => {
  const [open, setOpen] = useState(false);
  const [selectedResponse, setSelectedResponse] = useState<number | null>(null);
  return (
    <div style={{ borderBottom: last ? "none" : `1px solid ${token.rule}`, paddingBottom: 10, marginBottom: 10 }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ all: "unset", cursor: "pointer", width: "100%", display: "flex", alignItems: "baseline", gap: 10 }}
      >
        <span style={{ color: token.rule, fontSize: 16, lineHeight: 1, flexShrink: 0 }}>·</span>
        <div style={{ flex: 1, textAlign: "left" }}>
          <span style={{ fontFamily: sans, fontSize: 13, fontWeight: 600, color: token.ink, lineHeight: 1.4 }}>
            {label}
          </span>
          {sources && <SourceLine sources={sources} />}
        </div>
        <span style={{ fontFamily: mono, fontSize: 8, color: token.muted, flexShrink: 0, letterSpacing: "0.05em" }}>
          {open ? "▲" : "▼"}
        </span>
      </button>
      {open && (
        <div style={{ marginTop: 7, paddingLeft: 20 }}>
          <div style={{ fontFamily: sans, fontSize: 12.5, color: "#555", lineHeight: 1.65 }}>
            {detail}
          </div>
          {responses && responses.length > 0 && (
            <div style={{ marginTop: 10 }}>
              {selectedResponse === null ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {responses.map((r, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => { e.stopPropagation(); setSelectedResponse(idx); }}
                      style={{
                        all: "unset", cursor: "pointer",
                        fontFamily: sans, fontSize: 11, color: token.ink,
                        border: `1px solid ${token.rule}`, padding: "5px 10px",
                        borderRadius: 14, background: token.white,
                      }}
                    >
                      {r.option}
                    </button>
                  ))}
                </div>
              ) : (
                <div>
                  <div style={{
                    fontFamily: sans, fontSize: 11, color: token.ink,
                    border: `1px solid ${token.ink}`, padding: "5px 10px",
                    borderRadius: 14, display: "inline-block",
                    background: token.faint, marginBottom: 8,
                  }}>
                    {responses[selectedResponse].option}
                  </div>
                  <div style={{
                    fontFamily: sans, fontSize: 12, color: "#555",
                    lineHeight: 1.55, paddingLeft: 10, marginTop: 4,
                    borderLeft: `2px solid ${token.slackPurple}`,
                  }}>
                    {responses[selectedResponse].workleapAiReply}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Workleap bot message row — uses Slack-style avatar and APP badge
const SlackBotRow = ({ time, children }: { time: string; children: React.ReactNode }) => (
  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
    {/* Workleap avatar — purple with W */}
    <div style={{
      width: 36, height: 36, borderRadius: 6,
      background: token.slackPurple,
      flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <span style={{ fontFamily: sans, fontSize: 14, fontWeight: 700, color: "#fff" }}>W</span>
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
        <span style={{ fontFamily: sans, fontSize: 14, fontWeight: 700, color: "#1d1c1d" }}>Workleap</span>
        <span style={{ fontFamily: mono, fontSize: 9, color: "#888" }}>{time}</span>
        <span style={{
          fontFamily: mono, fontSize: 8, letterSpacing: "0.06em",
          color: "#2eb67d", background: "rgba(46,182,125,0.1)",
          padding: "1px 5px", borderRadius: 3, fontWeight: 600,
        }}>
          APP
        </span>
      </div>
      {children}
    </div>
  </div>
);

const AgendaItem = ({
  title, note, tag, tagColor, context, checked, onCheck, openers,
}: {
  title: string; note: string;
  tag?: string; tagColor?: string;
  context?: string;
  checked: boolean; onCheck: () => void;
  openers?: string[];
}) => {
  const [showOpeners, setShowOpeners] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  return (
  <div style={{ display: "flex", gap: 14, padding: "14px 0", borderBottom: `1px solid ${token.rule}`, alignItems: "flex-start" }}>
    <button
      onClick={onCheck}
      style={{ all: "unset", cursor: "pointer", width: 18, height: 18, border: `2px solid ${checked ? token.ink : token.rule}`, borderRadius: 3, flexShrink: 0, marginTop: 2, display: "flex", alignItems: "center", justifyContent: "center", background: checked ? token.ink : "transparent" }}
    >
      {checked && <span style={{ color: token.white, fontSize: 11, lineHeight: 1 }}>✓</span>}
    </button>
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
        <span style={{ fontFamily: sans, fontSize: 13.5, fontWeight: 600, color: checked ? token.muted : token.ink, textDecoration: checked ? "line-through" : "none" }}>
          {title}
        </span>
        {tag && (
          <span style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.12em", textTransform: "uppercase", color: tagColor ?? token.muted, background: `${tagColor}18`, padding: "2px 6px", borderRadius: 2 }}>
            {tag}
          </span>
        )}
      </div>
      <div style={{ fontFamily: sans, fontSize: 12, color: token.muted, lineHeight: 1.55, marginTop: 3 }}>
        {note}
      </div>
      {context && (
        <div style={{ fontFamily: sans, fontSize: 11, fontStyle: "italic", color: "#b0a89e", lineHeight: 1.5, marginTop: 6 }}>
          {context}
        </div>
      )}
      {openers && openers.length > 0 && !checked && (
        <div style={{ marginTop: 8 }}>
          <button
            onClick={() => setShowOpeners(o => !o)}
            style={{ all: "unset", cursor: "pointer", fontFamily: mono, fontSize: 9, letterSpacing: "0.05em", color: token.muted, opacity: 0.75 }}
          >
            {showOpeners ? "Hide openers" : "How might I open this?"}
          </button>
          {showOpeners && (
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
              {openers.map((opener, idx) => (
                <div key={idx} style={{
                  background: token.faint, padding: "8px 12px",
                  borderRadius: 4, fontFamily: sans, fontSize: 12,
                  fontStyle: "italic", color: "#555", lineHeight: 1.5,
                  display: "flex", alignItems: "flex-start", gap: 8,
                }}>
                  <span style={{ flex: 1 }}>{"\u201c"}{opener}{"\u201d"}</span>
                  <button
                    onClick={() => { navigator.clipboard.writeText(opener); setCopied(idx); setTimeout(() => setCopied(null), 1500); }}
                    style={{ all: "unset", cursor: "pointer", fontFamily: mono, fontSize: 8, letterSpacing: "0.1em", color: copied === idx ? token.green : token.muted, flexShrink: 0, padding: "2px 4px" }}
                  >
                    {copied === idx ? "COPIED" : "COPY"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// STEP 1: Slack — The Card notification (Manager / Connie)
// ─────────────────────────────────────────────────────────────────────────────

const Step1Slack = ({ onAdvance }: { onAdvance: () => void }) => (
  <SlackFullLayout person="connie">
    <SlackBotRow time="8:07 AM">
      <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: 0 }}>
        Hey Connie — your 1:1 with Doug is <strong>tomorrow at 10am</strong>.
      </p>
      <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "8px 0 14px" }}>
        Based on recent calendar and activity data, here are a few things worth having in mind.
      </p>

      {/* The Card — the clickable attachment */}
      <div
        onClick={onAdvance}
        role="button"
        style={{
          border: `1px solid ${token.ink}`,
          borderLeft: `4px solid ${token.slackPurple}`,
          background: token.faint,
          borderRadius: 4,
          padding: "14px 16px",
          cursor: "pointer",
          maxWidth: 380,
        }}
      >
        <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: token.muted, marginBottom: 6 }}>
          1:1 Prep Brief
        </div>
        <div style={{ fontFamily: serif, fontSize: 16, marginBottom: 6, color: token.ink }}>
          1:1 with Doug
        </div>
        <p style={{ fontFamily: sans, fontSize: 12.5, lineHeight: 1.65, color: "#444", margin: "0 0 10px" }}>
          Doug has been quieter over the last 3 weeks. No recognition sent in 6 weeks. A career conversation from December has no documented follow-up.
        </p>
        <div style={{ fontFamily: sans, fontSize: 12.5, color: token.slackPurple, fontWeight: 600 }}>
          Open prep brief →
        </div>
      </div>

      <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, marginTop: 10, letterSpacing: "0.08em" }}>
        tap the card to continue
      </div>
    </SlackBotRow>
  </SlackFullLayout>
);

// ─────────────────────────────────────────────────────────────────────────────
// STEP 2: WL Next — The Brief
// ─────────────────────────────────────────────────────────────────────────────

const Step2Brief = ({ onAdvance }: { onAdvance: () => void }) => {
  const [refineOpen, setRefineOpen] = useState(false);
  const [refineText, setRefineText] = useState("");
  const [refineReply, setRefineReply] = useState<string | null>(null);

  const defaultOpener = "\u201cI wanted to check in \u2014 it\u2019s been a few weeks since we\u2019ve had a real conversation, and I\u2019d like to hear how things are going for you.\u201d";

  const handleRefine = () => {
    if (!refineText.trim()) return;
    setRefineReply("\u201cDoug, I want to be straightforward \u2014 we haven\u2019t connected properly in a few weeks, and I\u2019d like to change that starting today.\u201d");
    setRefineText("");
  };

  const toneButtonStyle = { all: "unset" as const, cursor: "pointer" as const, fontFamily: mono, fontSize: 9, letterSpacing: "0.12em", color: token.muted, border: `1px solid ${token.rule}`, padding: "6px 10px", borderRadius: 3 };


  return (
  <WLNextChrome breadcrumb="1:1 Prep · Doug Lim">
    <div style={{ maxWidth: 520 }}>
      <div style={{ border: `1px solid ${token.ink}`, background: token.white, padding: "28px 32px", borderRadius: 4 }}>
        <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: token.muted, marginBottom: 16 }}>
          Generated 6:05am
        </div>
        <div style={{ fontFamily: serif, fontSize: 26, fontWeight: 400, letterSpacing: "-0.02em", marginBottom: 4 }}>
          1:1 with Doug
        </div>
        <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.1em", marginBottom: 20 }}>
          TUESDAY · 10:00AM · CONTEXT WINDOW: 90 DAYS
        </div>
        <Divider />

        {/* ── Signal Cards — 3-layer progressive disclosure ── */}
        <SignalCard
          headline="Participation has been lower for 3 weeks"
          tag="DECLINING 3 WKS"
          tagColor={token.amber}
          sources={[
            { icon: <SlackMiniIcon size={11} />, label: "Slack activity" },
            { icon: <CalendarIcon size={11} />, label: "Calendar" },
          ]}
          rationale="Slack message frequency dropped ~40% starting Jan 14. Two 1:1s were missed — Jan 17 and Feb 3 — with no rebooking. These data points come from separate systems and align on timing."
          approaches={[
            { label: "Name the pattern", text: "I noticed we\u2019ve missed a couple of check-ins and I wanted to understand what\u2019s going on." },
            { label: "Open with curiosity", text: "How have the last few weeks been for you? I\u2019d like to hear what\u2019s on your mind." },
          ]}
          history={[
            { date: "Jan 14", text: "Last meaningful Slack exchange with team channel", sourceIcon: <SlackMiniIcon size={10} />, status: "active" },
            { date: "Jan 17", text: "1:1 on calendar, marked as no-show; no rebook from either side", sourceIcon: <CalendarIcon size={10} />, status: "active" },
            { date: "Jan 22", text: "Slack message volume dropped below Doug\u2019s 90-day average", sourceIcon: <SlackMiniIcon size={10} /> },
            { date: "Feb 3", text: "Second 1:1 missed; calendar shows declined, no reschedule", sourceIcon: <CalendarIcon size={10} />, status: "active" },
            { date: "Feb 10", text: "Pattern holds \u2014 3 consecutive weeks below baseline", sourceIcon: <SlackMiniIcon size={10} /> },
          ]}
        />
        <SignalCard
          headline="No recognition given in the past 6 weeks"
          tag="NO RECOGNITION 6 WKS"
          tagColor={token.amber}
          sources={[
            { icon: <OfficevibeIcon size={11} />, label: "Officevibe" },
          ]}
          rationale="The last recognition sent to Doug was Dec 28. Recognition is a concrete, low-effort action available before or during the conversation."
          approaches={[
            { label: "Lead with specific recognition", text: "I want to call out [specific work] \u2014 it made a real difference." },
            { label: "Invite Doug\u2019s self-reflection", text: "What\u2019s a recent piece of work you feel good about? I want to make sure I\u2019m seeing what matters to you." },
          ]}
          history={[
            { date: "Dec 28", text: "Last recognition sent to Doug", sourceIcon: <OfficevibeIcon size={10} />, status: "resolved" },
            { date: "Jan", text: "Officevibe pulse \u2014 no new recognition logged", sourceIcon: <OfficevibeIcon size={10} /> },
            { date: "Feb 10", text: "Still no new recognition \u2014 6-week gap", sourceIcon: <OfficevibeIcon size={10} />, status: "active" },
          ]}
        />
        <SignalCard
          headline="The December career conversation is still open"
          tag="OPEN THREAD"
          tagColor={token.ink}
          sources={[
            { icon: <CalendarIcon size={11} />, label: "1:1 notes, Dec 3" },
            { icon: <JiraIcon size={11} />, label: "No follow-up ticket" },
          ]}
          rationale="Doug raised his career path in the Dec 3 1:1. No follow-up was documented afterward. Returning to this shows the thread wasn\u2019t dropped."
          approaches={[
            { label: "Reference it directly", text: "You raised your career direction in December. I want to come back to that today." },
            { label: "Open the floor", text: "Last time you brought up your career path. I\u2019m curious where your thinking is now." },
          ]}
          history={[
            { date: "Dec 3", text: "Career path raised in 1:1 notes", sourceIcon: <CalendarIcon size={10} />, status: "open" },
            { date: "Dec 28", text: "Last quarter end \u2014 no follow-up logged", sourceIcon: <JiraIcon size={10} /> },
            { date: "Feb 10", text: "No documented follow-up from Jira or calendar", sourceIcon: <JiraIcon size={10} />, status: "open" },
          ]}
          last
        />
        <Divider />

        <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: token.muted, marginBottom: 8 }}>
          Suggested Opening
        </div>
        <div style={{ background: token.faint, padding: "12px 14px", borderLeft: `3px solid ${token.ink}`, fontFamily: sans, fontSize: 13, fontStyle: "italic", lineHeight: 1.65, color: "#333" }}>
          {refineReply ?? defaultOpener}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <button style={toneButtonStyle}>EDIT</button>
          <button style={toneButtonStyle}>REGENERATE</button>
          <button
            onClick={() => setRefineOpen(o => !o)}
            style={{ ...toneButtonStyle, color: refineOpen ? token.ink : token.muted, border: `1px solid ${refineOpen ? token.ink : token.rule}` }}
          >
            Refine with Workleap AI \u2192
          </button>
        </div>
        {refineOpen && (
          <div style={{ marginTop: 10, padding: "12px 14px", background: token.faint, borderRadius: 4, borderLeft: `2px solid ${token.slackPurple}` }}>
            <div style={{ fontFamily: sans, fontSize: 12, color: "#555", lineHeight: 1.55, marginBottom: 8 }}>
              How would you like to adjust this opener?
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                value={refineText}
                onChange={(e) => setRefineText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRefine()}
                placeholder="e.g., Make this more direct / Shorter / Lead with the recognition gap"
                style={{
                  flex: 1, fontFamily: sans, fontSize: 12,
                  padding: "8px 12px", borderRadius: 4,
                  border: `1px solid ${token.rule}`,
                  background: token.white, color: token.ink,
                  outline: "none", boxSizing: "border-box",
                }}
              />
              <button
                onClick={handleRefine}
                style={{
                  all: "unset", cursor: refineText.trim() ? "pointer" : "default",
                  fontFamily: mono, fontSize: 9, letterSpacing: "0.1em",
                  color: token.muted, border: `1px solid ${token.rule}`,
                  padding: "8px 12px", borderRadius: 4,
                  background: refineText.trim() ? token.faint : "transparent",
                }}
              >
                SEND
              </button>
            </div>
          </div>
        )}
        <Divider />

        <ExpandSection label="You and Doug this quarter">
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", rowGap: 9, columnGap: 16, fontFamily: sans, fontSize: 12.5, lineHeight: 1.5, marginBottom: 4 }}>
            <span style={{ color: token.ink }}>1:1s held</span>
            <span style={{ color: token.ink, textAlign: "right", fontWeight: 500 }}>5 of 8 scheduled</span>

            <span style={{ color: token.ink }}>Feedback given</span>
            <span style={{ color: token.ink, textAlign: "right", fontWeight: 500 }}>2 instances · last on Jan 8</span>

            <span style={{ color: token.ink }}>Recognition sent</span>
            <span style={{ color: token.ink, textAlign: "right", fontWeight: 500 }}>1 this quarter · team avg: 2.4</span>

            <span style={{ color: token.ink }}>Last deep check-in</span>
            <span style={{ color: token.ink, textAlign: "right", fontWeight: 500 }}>Dec 3 (career path)</span>
          </div>
          <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.02em", marginTop: 4 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><CalendarIcon size={10} /> Calendar</span>
            {" · "}
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><OfficevibeIcon size={10} /> Officevibe</span>
          </div>
        </ExpandSection>
        <ExpandSection label="Team context">
          <div style={{ fontFamily: sans, fontSize: 11.5, color: token.muted, lineHeight: 1.65, marginBottom: 4 }}>
            Your team's meeting load has been above its quarterly average for three weeks — most of the group is carrying 15–18 hours of meetings per week. Recognition activity across the team is lower this month than last. Doug's patterns are consistent with what's happening across the team right now.
          </div>
          <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.02em" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><CalendarIcon size={10} /> Calendar</span>
            {" · "}
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><OfficevibeIcon size={10} /> Officevibe</span>
            {" · "}
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><SlackMiniIcon size={10} /> Slack</span>
          </div>
        </ExpandSection>
        <ExpandSection label="What changed — signals and timeline">
          <div style={{ fontFamily: sans, fontSize: 11.5, color: token.muted, lineHeight: 1.85 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <SlackMiniIcon size={10} />
              <span>Jan 14 — Last meaningful Slack exchange with team channel</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <CalendarIcon size={10} />
              <span>Jan 17 — 1:1 was on calendar, marked as no-show; no rebook from either side</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <SlackMiniIcon size={10} />
              <span>Jan 22 — Slack message volume dropped below Doug's 90-day average</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <CalendarIcon size={10} />
              <span>Feb 3 — Second 1:1 missed; calendar shows declined, no reschedule</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <OfficevibeIcon size={10} />
              <span>Feb 10 — Last recognition sent to Doug: Dec 28 (from Officevibe)</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <CalendarIcon size={10} />
              <span>Dec 3 — Career path raised in 1:1 notes; no documented follow-up from Jira or calendar</span>
            </div>
          </div>
        </ExpandSection>
        <ExpandSection label="Is my read fair? Check for bias">
          <p style={{ fontFamily: sans, fontSize: 11.5, color: token.muted, lineHeight: 1.6, margin: 0 }}>
            Your last three feedback items for Doug were positive. No pattern of selective criticism. The recognition data reflects frequency, not quality of work.
          </p>
        </ExpandSection>
        <Divider />

        <button
          onClick={onAdvance}
          style={{ all: "unset", cursor: "pointer", width: "100%", background: token.ink, color: token.white, fontFamily: sans, fontSize: 13, fontWeight: 600, padding: "13px 20px", textAlign: "center", borderRadius: 4, boxSizing: "border-box" }}
        >
          Build agenda for this 1:1 →
        </button>
      </div>
    </div>
  </WLNextChrome>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// STEP 3: WL Next — Generated 1:1 Agenda
// ─────────────────────────────────────────────────────────────────────────────

const Step3Agenda = ({ onAdvance }: { onAdvance: () => void }) => {
  const [checked, setChecked] = useState([false, false, false, false]);
  const toggle = (i: number) => setChecked(c => c.map((v, j) => j === i ? !v : v));
  const [workleapAiQuestion, setWlaiQuestion] = useState("");
  const [workleapAiAnswer, setWlaiAnswer] = useState<string | null>(null);

  const handleAskWorkleapAi = () => {
    if (!workleapAiQuestion.trim()) return;
    setWlaiAnswer("Based on the signals in this brief, leading with the career conversation follow-up is likely to have the most impact \u2014 it shows Doug you were listening.");
    setWlaiQuestion("");
  };

  const items: { title: string; note: string; tag?: string; tagColor?: string; context?: string; openers?: string[] }[] = [
    {
      title: "Follow up on the December career conversation",
      note: "Doug raised his career path on Dec 3. No follow-up was documented. Leading with this signals you were listening.",
      tag: "overdue", tagColor: "#a33d18",
      openers: [
        "Last time we spoke, you brought up your career direction \u2014 I wanted to come back to that today.",
        "I know we talked about your career path in December. I want to make sure that conversation didn\u2019t end there.",
      ],
    },
    {
      title: "Check in \u2014 how are things going?",
      note: "Participation patterns have shifted over the past few weeks. Open with curiosity, not concern. Avoid framing it as a performance issue.",
      openers: [
        "How have the last few weeks been for you? I\u2019d like to hear what\u2019s on your mind.",
        "We haven\u2019t caught up properly in a bit \u2014 what\u2019s been taking up most of your energy lately?",
      ],
    },
    {
      title: "Give specific recognition for recent work",
      note: "No recognition has been sent in 6 weeks. A specific, genuine acknowledgment now carries more weight than a general compliment.",
      tag: "concrete action", tagColor: token.green,
      context: "Recognition has been lighter across the team this month \u2014 a good moment to be specific with Doug.",
      openers: [
        "Before we get into anything else \u2014 I wanted to call out something specific I appreciated in your recent work.",
        "I realized I haven\u2019t said this directly, but your work on [specific area] made a real difference.",
      ],
    },
    {
      title: "Leave space for what he wants to raise",
      note: "Don\u2019t fill the full 30 minutes with your agenda. What\u2019s on his mind matters as much as what\u2019s on yours.",
      openers: [
        "I\u2019ve covered what was on my mind \u2014 what about you? Anything you want to talk through?",
        "I want to make sure we leave room for whatever\u2019s on your side. What would be most useful to spend time on?",
      ],
    },
  ];

  return (
    <WLNextChrome breadcrumb="1:1 Agenda · Doug Lim">
      <div style={{ maxWidth: 520 }}>
        <div style={{ border: `1px solid ${token.ink}`, background: token.white, padding: "28px 32px", borderRadius: 4 }}>
          <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: token.muted, marginBottom: 16 }}>
            Built from prep brief · Prioritized
          </div>
          <div style={{ fontFamily: serif, fontSize: 22, fontWeight: 400, letterSpacing: "-0.02em", marginBottom: 4 }}>
            1:1 with Doug
          </div>
          <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.1em", marginBottom: 20 }}>
            TUESDAY · 10:00AM · 30 MIN
          </div>
          <Divider />

          {items.map((item, i) => (
            <AgendaItem
              key={i}
              title={item.title}
              note={item.note}
              tag={item.tag}
              tagColor={item.tagColor}
              context={item.context}
              checked={checked[i]}
              onCheck={() => toggle(i)}
              openers={item.openers}
            />
          ))}

          <div style={{ marginTop: 20, paddingTop: 16, borderTop: `1px solid ${token.rule}` }}>
            <div style={{ fontFamily: sans, fontSize: 12, color: token.muted, marginBottom: 8 }}>
              Something still on your mind? <span style={{ color: token.ink, fontWeight: 500 }}>Ask Workleap AI</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                value={workleapAiQuestion}
                onChange={(e) => setWlaiQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAskWorkleapAi()}
                placeholder="e.g., How do I bring up the missed 1:1s?"
                style={{
                  flex: 1, fontFamily: sans, fontSize: 12,
                  padding: "8px 12px", borderRadius: 4,
                  border: `1px solid ${token.rule}`,
                  background: token.white, color: token.ink,
                  outline: "none", boxSizing: "border-box",
                }}
              />
              <button
                onClick={handleAskWorkleapAi}
                style={{
                  all: "unset", cursor: workleapAiQuestion.trim() ? "pointer" : "default",
                  fontFamily: mono, fontSize: 9, letterSpacing: "0.1em",
                  color: token.muted, border: `1px solid ${token.rule}`,
                  padding: "8px 12px", borderRadius: 4,
                  background: workleapAiQuestion.trim() ? token.faint : "transparent",
                }}
              >
                ASK
              </button>
            </div>
            {workleapAiAnswer && (
              <div style={{
                marginTop: 10, padding: "10px 14px",
                borderLeft: `2px solid ${token.slackPurple}`,
                fontFamily: sans, fontSize: 12, color: "#555",
                lineHeight: 1.55, background: token.faint,
                borderRadius: "0 4px 4px 0",
              }}>
                {workleapAiAnswer}
              </div>
            )}
          </div>

          <button
            onClick={onAdvance}
            style={{ all: "unset", cursor: "pointer", width: "100%", background: token.ink, color: token.white, fontFamily: sans, fontSize: 13, fontWeight: 600, padding: "13px 20px", textAlign: "center", borderRadius: 4, boxSizing: "border-box", marginTop: 16 }}
          >
            I'm ready for this 1:1 →
          </button>
        </div>
      </div>
    </WLNextChrome>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// STEP 4: Slack — Follow-up after the meeting (Manager / Connie)
// ─────────────────────────────────────────────────────────────────────────────

const Step4FollowUp = () => {
  const [view, setView] = useState<"connie" | "doug">("connie");

  return (
    <div>
      {/* Persona sub-toggle for this screen */}
      <div style={{ display: "flex", justifyContent: "center", gap: 4, padding: "10px 0 0", background: token.bg }}>
        {(["connie", "doug"] as const).map(p => (
          <button
            key={p}
            onClick={() => setView(p)}
            style={{
              all: "unset", cursor: "pointer",
              fontFamily: sans, fontSize: 11, fontWeight: 500,
              padding: "5px 14px", borderRadius: 20,
              border: `1px solid ${view === p ? token.ink : token.rule}`,
              background: view === p ? token.ink : "transparent",
              color: view === p ? token.white : token.muted,
            }}
          >
            {p === "connie" ? "Connie's view" : "Doug's view"}
          </button>
        ))}
      </div>

      {view === "connie" ? <ConniePostMeeting /> : <DougPostMeeting />}
    </div>
  );
};

// Connie's post-meeting card
const ConniePostMeeting = () => {
  const [carryForward, setCarryForward] = useState([false, false]);
  const [noteText, setNoteText] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const carryItems = [
    "Follow up on career path next steps — raised but not resolved",
    "Recognition — identify a specific recent contribution to acknowledge",
  ];

  return (
    <SlackFullLayout person="connie">
      <SlackBotRow time="3:42 PM">
        <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 14px" }}>
          Hey Connie — your 1:1 with Doug just ended.
        </p>

        {!submitted ? (
          <div style={{
            border: `1px solid ${token.rule}`,
            borderLeft: `3px solid ${token.slackPurple}`,
            background: "#fafaf8",
            borderRadius: 4,
            padding: "16px 18px",
            maxWidth: 400,
          }}>
            {/* Carry-forward section */}
            <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: token.muted, marginBottom: 10 }}>
              Carry to next agenda?
            </div>
            <div style={{ fontFamily: sans, fontSize: 12, color: "#666", lineHeight: 1.55, marginBottom: 12 }}>
              These items were on today's agenda but weren't fully addressed.
            </div>
            {carryItems.map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 8 }}>
                <button
                  onClick={() => setCarryForward(c => c.map((v, j) => j === i ? !v : v))}
                  style={{
                    all: "unset", cursor: "pointer",
                    width: 16, height: 16, border: `1.5px solid ${carryForward[i] ? token.ink : token.rule}`,
                    borderRadius: 3, flexShrink: 0, marginTop: 1,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: carryForward[i] ? token.ink : "transparent",
                  }}
                >
                  {carryForward[i] && <span style={{ color: token.white, fontSize: 10, lineHeight: 1 }}>✓</span>}
                </button>
                <span style={{ fontFamily: sans, fontSize: 12.5, color: token.ink, lineHeight: 1.45 }}>{item}</span>
              </div>
            ))}

            <div style={{ borderTop: `1px solid ${token.rule}`, margin: "14px 0" }} />

            {/* Open reflection prompt */}
            <div style={{ fontFamily: sans, fontSize: 12.5, color: "#555", marginBottom: 8 }}>
              Anything to remember about how this went?
            </div>
            <textarea
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="Optional — a short note for next time"
              style={{
                width: "100%", minHeight: 48, maxHeight: 120,
                fontFamily: sans, fontSize: 12.5, lineHeight: 1.5,
                border: `1px solid ${token.rule}`, borderRadius: 4,
                padding: "8px 10px", resize: "vertical",
                color: token.ink, background: token.white,
                boxSizing: "border-box",
              }}
            />

            <button
              onClick={() => setSubmitted(true)}
              style={{
                all: "unset", cursor: "pointer",
                fontFamily: sans, fontSize: 12, fontWeight: 600,
                color: token.white, background: token.ink,
                padding: "9px 18px", borderRadius: 4,
                marginTop: 12, display: "block", textAlign: "center",
                width: "100%", boxSizing: "border-box",
              }}
            >
              Save
            </button>
          </div>
        ) : (
          <>
            {/* Confirmation */}
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14, marginTop: 4 }}>
              <div style={{ background: "#e8f5ff", border: "1px solid #c8e4fa", borderRadius: "14px 14px 2px 14px", padding: "9px 15px", maxWidth: "80%" }}>
                <p style={{ fontFamily: sans, fontSize: 13, lineHeight: 1.55, color: "#222", margin: 0 }}>
                  {carryForward.some(Boolean) && "Carry forward checked items. "}
                  {noteText ? `Note: "${noteText}"` : "No additional notes."}
                </p>
              </div>
            </div>
            <SlackBotRow time="3:43 PM">
              <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: 0 }}>
                {carryForward.some(Boolean)
                  ? "Got it. I'll carry those items to the top of your next 1:1 prep with Doug."
                  : "Got it — nothing to carry forward."}
                {noteText && " Your note will be included in the next prep brief."}
              </p>
            </SlackBotRow>

            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 28 }}>
              <div style={{ flex: 1, borderTop: `1px solid ${token.rule}` }} />
              <span style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.12em", textTransform: "uppercase" }}>loop closed</span>
              <div style={{ flex: 1, borderTop: `1px solid ${token.rule}` }} />
            </div>
          </>
        )}
      </SlackBotRow>
    </SlackFullLayout>
  );
};

// Doug's post-meeting card
const DougPostMeeting = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const [mindText, setMindText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [followUpChoice, setFollowUpChoice] = useState<string | null>(null);

  const options = [
    "I got what I needed from this one",
    "There's more I want to come back to",
    "I'm still thinking about it",
  ];

  return (
    <SlackFullLayout person="doug">
      <SlackBotRow time="4:10 PM">
        <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 14px" }}>
          Hey Doug — your 1:1 with Connie just wrapped up. How are you feeling about it?
        </p>

        {!submitted ? (
          <div style={{
            border: `1px solid ${token.rule}`,
            borderLeft: `3px solid ${token.slackPurple}`,
            background: "#fafaf8",
            borderRadius: 4,
            padding: "16px 18px",
            maxWidth: 400,
          }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
              {options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setSelected(opt)}
                  style={{
                    all: "unset", cursor: "pointer",
                    fontFamily: sans, fontSize: 13,
                    border: `1px solid ${selected === opt ? token.ink : token.rule}`,
                    background: selected === opt ? token.faint : "transparent",
                    padding: "9px 16px", borderRadius: 20,
                    color: selected === opt ? token.ink : "#444",
                    textAlign: "left",
                    fontWeight: selected === opt ? 500 : 400,
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div style={{ borderTop: `1px solid ${token.rule}`, margin: "14px 0" }} />

            <div style={{ fontFamily: sans, fontSize: 12.5, color: "#555", marginBottom: 8 }}>
              Anything still on your mind?
            </div>
            <textarea
              value={mindText}
              onChange={e => setMindText(e.target.value)}
              placeholder="Optional — this will be visible to you in your next 1:1 prep"
              style={{
                width: "100%", minHeight: 48, maxHeight: 120,
                fontFamily: sans, fontSize: 12.5, lineHeight: 1.5,
                border: `1px solid ${token.rule}`, borderRadius: 4,
                padding: "8px 10px", resize: "vertical",
                color: token.ink, background: token.white,
                boxSizing: "border-box",
              }}
            />
            <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.02em", marginTop: 4 }}>
              Only you can see this — it won't be shared with Connie.
            </div>

            <button
              onClick={() => setSubmitted(true)}
              disabled={!selected}
              style={{
                all: "unset",
                cursor: selected ? "pointer" : "default",
                fontFamily: sans, fontSize: 12, fontWeight: 600,
                color: token.white,
                background: selected ? token.ink : token.rule,
                padding: "9px 18px", borderRadius: 4,
                marginTop: 12, display: "block", textAlign: "center",
                width: "100%", boxSizing: "border-box",
              }}
            >
              Save
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14, marginTop: 4 }}>
              <div style={{ background: "#e8f5ff", border: "1px solid #c8e4fa", borderRadius: "14px 14px 2px 14px", padding: "9px 15px", maxWidth: "80%" }}>
                <p style={{ fontFamily: sans, fontSize: 13, lineHeight: 1.55, color: "#222", margin: 0 }}>
                  {selected}{mindText ? ` — "${mindText}"` : ""}
                </p>
              </div>
            </div>
            <SlackBotRow time="4:11 PM">
              {selected === "There's more I want to come back to" ? (
                <>
                  <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 6px" }}>
                    Got it — sounds like there's still ground to cover.{mindText && " Your note will be waiting for you in your next prep."}
                  </p>
                  <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 14px" }}>
                    A couple of things I can do from here:
                  </p>
                  {!followUpChoice ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <button
                        onClick={() => setFollowUpChoice("add-topic")}
                        style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 13, border: `1px solid ${token.rule}`, padding: "9px 16px", borderRadius: 20, color: "#444", textAlign: "left" }}
                      >
                        Add this to my next 1:1 with Connie
                      </button>
                      <button
                        onClick={() => setFollowUpChoice("draft-dm")}
                        style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 13, border: `1px solid ${token.rule}`, padding: "9px 16px", borderRadius: 20, color: "#444", textAlign: "left" }}
                      >
                        Help me draft a message to Connie now
                      </button>
                      <button
                        onClick={() => setFollowUpChoice("just-note")}
                        style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 13, border: `1px solid ${token.rule}`, padding: "9px 16px", borderRadius: 20, color: "#444", textAlign: "left" }}
                      >
                        Just keep it noted for now
                      </button>
                    </div>
                  ) : (
                    <>
                      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
                        <div style={{ background: "#e8f5ff", border: "1px solid #c8e4fa", borderRadius: "14px 14px 2px 14px", padding: "9px 15px", maxWidth: "80%" }}>
                          <p style={{ fontFamily: sans, fontSize: 13, lineHeight: 1.55, color: "#222", margin: 0 }}>
                            {followUpChoice === "add-topic" ? "Add this to my next 1:1 with Connie"
                              : followUpChoice === "draft-dm" ? "Help me draft a message to Connie now"
                              : "Just keep it noted for now"}
                          </p>
                        </div>
                      </div>
                      <SlackBotRow time="4:12 PM">
                        <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: 0 }}>
                          {followUpChoice === "add-topic"
                            ? "Done — I've added it to your next 1:1 prep with Connie. It'll be the first item you see."
                            : followUpChoice === "draft-dm"
                            ? "I've started a draft for you based on what came up today. You can review and send it whenever you're ready — nothing goes out without you."
                            : "Noted. I'll keep this in your file and surface it before your next 1:1 so it doesn't slip."}
                        </p>
                      </SlackBotRow>
                    </>
                  )}
                </>
              ) : (
                <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: 0 }}>
                  {selected === "I got what I needed from this one"
                    ? "Good to hear. I'll have your next prep ready when the time comes."
                    : "That's okay — no rush. I'll keep this open and check back before your next 1:1."}
                  {mindText && " Your note will be waiting for you in your next prep."}
                </p>
              )}
            </SlackBotRow>

            {(selected !== "There's more I want to come back to" || followUpChoice) && (
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 28 }}>
                <div style={{ flex: 1, borderTop: `1px solid ${token.rule}` }} />
                <span style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.12em", textTransform: "uppercase" }}>loop closed</span>
                <div style={{ flex: 1, borderTop: `1px solid ${token.rule}` }} />
              </div>
            )}
          </>
        )}
      </SlackBotRow>
    </SlackFullLayout>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// IC FLOW — DOUG'S PERSPECTIVE
// ─────────────────────────────────────────────────────────────────────────────

// IC STEP 1: Doug's Slack pre-meeting notification
const DStep1Slack = ({ onAdvance }: { onAdvance: () => void }) => (
  <SlackFullLayout person="doug">
    <SlackBotRow time="8:15 AM">
      <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 8px" }}>
        Hey Doug — you have a 1:1 with Connie <strong>tomorrow at 10am</strong>.
      </p>
      <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 16px" }}>
        Anything on your mind you'd want to make sure comes up?
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          "I have something I want to raise",
          "I want to talk about my career path",
          "I'm good — nothing to add",
        ].map((label, i) => (
          <button
            key={i}
            onClick={onAdvance}
            style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 13, border: `1px solid ${token.rule}`, padding: "9px 16px", borderRadius: 20, color: "#444", textAlign: "left" }}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, marginTop: 10, letterSpacing: "0.08em" }}>
        tap any option to continue
      </div>
    </SlackBotRow>
  </SlackFullLayout>
);

// IC STEP 2: Doug surfaces talking points
const TalkingPointSuggestion = ({ text, onAdd, added }: { text: string; onAdd: () => void; added: boolean }) => (
  <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${token.rule}` }}>
    <div style={{ flex: 1, fontFamily: sans, fontSize: 13, color: added ? token.muted : token.ink, lineHeight: 1.4 }}>
      {text}
    </div>
    <button
      onClick={onAdd}
      disabled={added}
      style={{
        all: "unset", cursor: added ? "default" : "pointer",
        fontFamily: mono, fontSize: 8, letterSpacing: "0.12em", textTransform: "uppercase",
        padding: "5px 10px", borderRadius: 3,
        border: `1px solid ${added ? token.rule : token.ink}`,
        color: added ? token.muted : token.ink,
        flexShrink: 0,
      }}
    >
      {added ? "Added" : "+ Add"}
    </button>
  </div>
);

const AgendaContribution = ({ text, shared, onToggleShare }: { text: string; shared: boolean; onToggleShare: () => void }) => (
  <div style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 0", borderBottom: `1px solid ${token.rule}` }}>
    <span style={{ color: token.rule, fontSize: 16, lineHeight: 1, flexShrink: 0, marginTop: 2 }}>·</span>
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: sans, fontSize: 12.5, color: token.ink, lineHeight: 1.4, marginBottom: 5 }}>{text}</div>
      <button
        onClick={onToggleShare}
        style={{ all: "unset", cursor: "pointer", fontFamily: mono, fontSize: 8, letterSpacing: "0.1em", textTransform: "uppercase", color: shared ? token.green : token.muted }}
      >
        {shared ? "✓ Sharing with Connie" : "Keep private — tap to share"}
      </button>
    </div>
  </div>
);

const DStep2Surface = ({ onAdvance }: { onAdvance: () => void }) => {
  const [added, setAdded] = useState([false, false, false]);
  const add = (i: number) => setAdded(a => a.map((v, j) => j === i ? true : v));
  const [shared, setShared] = useState([true, false, false]);
  const toggleShare = (i: number) => setShared(s => s.map((v, j) => j === i ? !v : v));

  const suggestions = [
    "Follow up on the career path conversation from December",
    "I've been feeling like my work hasn't been getting noticed lately",
    "I'd like some clarity on where I stand and what's next for me",
  ];

  const hasItems = suggestions.some((_, i) => added[i]);

  return (
    <WLNextChrome breadcrumb="1:1 Prep · Connie Torres">
      <div style={{ maxWidth: 480 }}>
        <div style={{ border: `1px solid ${token.ink}`, background: token.white, padding: "24px 28px", borderRadius: 4 }}>
          <div style={{ fontFamily: serif, fontSize: 20, fontWeight: 400, marginBottom: 4 }}>
            What do you want to bring to this 1:1?
          </div>
          <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.1em", marginBottom: 20 }}>
            TOMORROW · CONNIE · 10:00AM
          </div>
          <Divider />

          {/* Proactive "Workleap remembers" card */}
          <div style={{ background: token.faint, border: `1px solid ${token.rule}`, borderLeft: `3px solid ${token.ink}`, padding: "12px 14px", marginBottom: 16, borderRadius: 3 }}>
            <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: token.muted, marginBottom: 6 }}>
              Workleap remembers
            </div>
            <p style={{ fontFamily: sans, fontSize: 13, lineHeight: 1.6, color: token.ink, margin: "0 0 10px" }}>
              You raised your career path in your December 3rd 1:1. There's no record of a follow-up. This might still be unresolved for you.
            </p>
            <button
              onClick={() => add(0)}
              disabled={added[0]}
              style={{ all: "unset", cursor: added[0] ? "default" : "pointer", fontFamily: sans, fontSize: 12, fontWeight: 600, color: added[0] ? token.muted : token.ink }}
            >
              {added[0] ? "✓ Added to your list" : "Add this to your agenda →"}
            </button>
          </div>

          <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: token.muted, marginBottom: 2 }}>
            Other things that might be on your mind
          </div>
          <div style={{ marginBottom: 16 }}>
            {suggestions.slice(1).map((s, i) => (
              <TalkingPointSuggestion key={i} text={s} added={added[i + 1]} onAdd={() => add(i + 1)} />
            ))}
          </div>

          {hasItems && (
            <>
              <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: token.muted, marginBottom: 4, marginTop: 4 }}>
                What you're bringing to this 1:1
              </div>
              <div style={{ marginBottom: 12 }}>
                {suggestions.map((s, i) => added[i] ? (
                  <AgendaContribution key={i} text={s} shared={shared[i]} onToggleShare={() => toggleShare(i)} />
                ) : null)}
              </div>
              <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.08em", lineHeight: 1.65, marginBottom: 16 }}>
                Items shared with Connie will appear in her agenda. Private items are just for you.
              </div>
            </>
          )}

          <Divider />
          <button
            onClick={onAdvance}
            style={{
              all: "unset", cursor: "pointer",
              width: "100%", background: token.ink,
              color: token.white, fontFamily: sans, fontSize: 13, fontWeight: 600,
              padding: "13px 20px", textAlign: "center", borderRadius: 4, boxSizing: "border-box",
            }}
          >
            {hasItems ? "I'm ready for this 1:1 →" : "Continue without adding items →"}
          </button>
        </div>
      </div>
    </WLNextChrome>
  );
};

// IC STEP 3: Doug's follow-up
const DStep3FollowUp = () => {
  const [replied, setReply] = useState<string | null>(null);
  const [followUpChoice, setFollowUpChoice] = useState<string | null>(null);

  const replies = [
    { label: "We made real progress", followup: "Really glad to hear it. I'll note that the career conversation was addressed. If anything else comes up before the next 1:1, you can always add it here." },
    { label: "We touched on it — there's more to discuss", followup: null },
    { label: "We didn't get to it", followup: "That's okay. I'll flag it as still open and make sure it's the first item in your next 1:1 prep — for both you and Connie." },
  ];

  const needsFollowUp = replied === "We touched on it — there's more to discuss";

  return (
    <SlackFullLayout person="doug">
      <SlackBotRow time="4:10 PM">
        <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 6px" }}>
          Hey Doug — how did the 1:1 go today?
        </p>
        <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 16px" }}>
          Did the career path conversation get the follow-up it needed?
        </p>

        {!replied && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {replies.map((r, i) => (
              <button
                key={i}
                onClick={() => setReply(r.label)}
                style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 13, border: `1px solid ${token.rule}`, padding: "9px 16px", borderRadius: 20, color: "#444", textAlign: "left" }}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </SlackBotRow>

      {replied && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
            <div style={{ background: "#e8f5ff", border: "1px solid #c8e4fa", borderRadius: "14px 14px 2px 14px", padding: "9px 15px", maxWidth: "80%" }}>
              <p style={{ fontFamily: sans, fontSize: 13, lineHeight: 1.55, color: "#222", margin: 0 }}>{replied}</p>
            </div>
          </div>

          {needsFollowUp ? (
            <SlackBotRow time="4:11 PM">
              <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 6px" }}>
                Got it — sounds like there's still ground to cover.
              </p>
              <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 14px" }}>
                A couple of things I can do from here:
              </p>
              {!followUpChoice ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button
                    onClick={() => setFollowUpChoice("add-topic")}
                    style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 13, border: `1px solid ${token.rule}`, padding: "9px 16px", borderRadius: 20, color: "#444", textAlign: "left" }}
                  >
                    Add this to my next 1:1 with Connie
                  </button>
                  <button
                    onClick={() => setFollowUpChoice("draft-dm")}
                    style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 13, border: `1px solid ${token.rule}`, padding: "9px 16px", borderRadius: 20, color: "#444", textAlign: "left" }}
                  >
                    Help me draft a message to Connie now
                  </button>
                  <button
                    onClick={() => setFollowUpChoice("just-note")}
                    style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 13, border: `1px solid ${token.rule}`, padding: "9px 16px", borderRadius: 20, color: "#444", textAlign: "left" }}
                  >
                    Just keep it noted for now
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
                    <div style={{ background: "#e8f5ff", border: "1px solid #c8e4fa", borderRadius: "14px 14px 2px 14px", padding: "9px 15px", maxWidth: "80%" }}>
                      <p style={{ fontFamily: sans, fontSize: 13, lineHeight: 1.55, color: "#222", margin: 0 }}>
                        {followUpChoice === "add-topic" ? "Add this to my next 1:1 with Connie"
                          : followUpChoice === "draft-dm" ? "Help me draft a message to Connie now"
                          : "Just keep it noted for now"}
                      </p>
                    </div>
                  </div>
                  <SlackBotRow time="4:12 PM">
                    <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: 0 }}>
                      {followUpChoice === "add-topic"
                        ? "Done — I've added it to your next 1:1 prep with Connie. It'll be the first item you see."
                        : followUpChoice === "draft-dm"
                        ? "I've started a draft for you based on what came up today. You can review and send it whenever you're ready — nothing goes out without you."
                        : "Noted. I'll keep this in your file and surface it before your next 1:1 so it doesn't slip."}
                    </p>
                  </SlackBotRow>
                </>
              )}
            </SlackBotRow>
          ) : (
            <SlackBotRow time="4:11 PM">
              <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: 0 }}>
                {replies.find(r => r.label === replied)?.followup}
              </p>
            </SlackBotRow>
          )}
        </div>
      )}

      {replied && (!needsFollowUp || followUpChoice) && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 28 }}>
          <div style={{ flex: 1, borderTop: `1px solid ${token.rule}` }} />
          <span style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.12em", textTransform: "uppercase" }}>loop closed</span>
          <div style={{ flex: 1, borderTop: `1px solid ${token.rule}` }} />
        </div>
      )}
    </SlackFullLayout>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Sticky footer — dark-themed navigation strip
// Replaces the old top header. Persona toggle + step counter + back/next.
// ─────────────────────────────────────────────────────────────────────────────

// Shared scenario toggle — used in both footers
const ScenarioToggle = ({
  scenario, onSwitch,
}: {
  scenario: "meeting" | "hr";
  onSwitch: (s: "meeting" | "hr") => void;
}) => (
  <div style={{ display: "flex", gap: 2, background: "#1a1a1a", padding: "3px 4px", borderRadius: 6 }}>
    {([["meeting", "Meeting"], ["hr", "HR View"]] as const).map(([s, label]) => (
      <button
        key={s}
        onClick={() => onSwitch(s)}
        style={{
          all: "unset", cursor: "pointer",
          fontFamily: sans, fontSize: 11, fontWeight: 500,
          padding: "4px 12px", borderRadius: 5,
          background: scenario === s ? "rgba(255,255,255,0.12)" : "transparent",
          color: scenario === s ? "#fff" : "rgba(255,255,255,0.3)",
          transition: "all 0.15s ease",
        }}
      >
        {label}
      </button>
    ))}
  </div>
);

const StickyFooter = ({
  persona, onPersonaChange,
  step, maxStep,
  onBack, onNext,
  scenario, onScenarioSwitch,
}: {
  persona: "manager" | "ic";
  onPersonaChange: (p: "manager" | "ic") => void;
  step: number; maxStep: number;
  onBack: () => void; onNext: () => void;
  scenario: "meeting" | "hr";
  onScenarioSwitch: (s: "meeting" | "hr") => void;
}) => (
  <div style={{
    position: "fixed",
    bottom: 0, left: 0, right: 0,
    background: "#0d0d0d",
    borderTop: "1px solid #282828",
    padding: "10px 28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 200,
    gap: 16,
  }}>
    {/* Left: persona toggle */}
    <div style={{ display: "flex", gap: 4 }}>
      {(["manager", "ic"] as const).map(p => (
        <button
          key={p}
          onClick={() => onPersonaChange(p)}
          style={{
            all: "unset", cursor: "pointer",
            fontFamily: sans, fontSize: 12, fontWeight: 500,
            padding: "6px 14px",
            borderRadius: 6,
            border: `1px solid ${persona === p ? "rgba(255,255,255,0.8)" : "#333"}`,
            background: persona === p ? "rgba(255,255,255,0.1)" : "transparent",
            color: persona === p ? "#fff" : "rgba(255,255,255,0.35)",
          }}
        >
          {p === "manager" ? "Connie (Manager)" : "Doug (IC)"}
        </button>
      ))}
    </div>

    {/* Center: step label */}
    <div style={{ fontFamily: mono, fontSize: 10, color: "rgba(255,255,255,0.25)", letterSpacing: "0.1em" }}>
      STEP {step} OF {maxStep}
    </div>

    {/* Right: nav arrows + scenario toggle */}
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          onClick={onBack}
          disabled={step <= 1}
          style={{
            all: "unset",
            cursor: step <= 1 ? "default" : "pointer",
            width: 34, height: 34,
            borderRadius: 6,
            border: `1px solid ${step <= 1 ? "#252525" : "#3a3a3a"}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: step <= 1 ? "#333" : "rgba(255,255,255,0.55)",
            fontSize: 16,
          }}
        >
          ←
        </button>
        <button
          onClick={onNext}
          disabled={step >= maxStep}
          style={{
            all: "unset",
            cursor: step >= maxStep ? "default" : "pointer",
            width: 34, height: 34,
            borderRadius: 6,
            border: `1px solid ${step >= maxStep ? "#252525" : "rgba(255,255,255,0.6)"}`,
            background: step >= maxStep ? "transparent" : "rgba(255,255,255,0.07)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: step >= maxStep ? "#333" : "#fff",
            fontSize: 16,
          }}
        >
          →
        </button>
      </div>
      {/* Subtle separator */}
      <div style={{ width: 1, height: 24, background: "#333" }} />
      <ScenarioToggle scenario={scenario} onSwitch={onScenarioSwitch} />
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Root App
// ─────────────────────────────────────────────────────────────────────────────

// URL shown in the browser chrome per step
function getUrl(persona: "manager" | "ic", step: number): string {
  if (persona === "manager") {
    if (step === 1 || step === 4) return "workleap.slack.com · Direct Messages · Workleap";
    if (step === 2) return "next.workleap.com/prep/doug";
    if (step === 3) return "next.workleap.com/agenda/doug";
  } else {
    if (step === 1 || step === 3) return "workleap.slack.com · Direct Messages · Workleap";
    if (step === 2) return "next.workleap.com/prep/me";
  }
  return "workleap.com";
}

export default function App() {
  const params        = new URLSearchParams(window.location.search);
  const initialStep   = Math.min(Math.max(parseInt(params.get("step") ?? "1"), 1), 4);
  const initialPersona = params.get("persona") === "ic" ? "ic" : "manager";

  const [scenario, setScenario] = useState<"meeting" | "hr">("meeting");
  const [persona, setPersona]   = useState<"manager" | "ic">(initialPersona);
  const [step, setStep]         = useState(initialStep);

  // Refresh token colors when theme class changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  token = getToken();

  const maxStep = persona === "manager" ? 4 : 3;

  const switchPersona = (p: "manager" | "ic") => {
    setPersona(p);
    setStep(1);
  };

  const advance = () => setStep(s => Math.min(s + 1, maxStep));
  const back    = () => setStep(s => Math.max(s - 1, 1));

  // ── HR View ──
  if (scenario === "hr") {
    return (
      <div>
        <OrgHealth scenario={scenario} onScenarioSwitch={setScenario} />
      </div>
    );
  }

  // ── Meeting Flow ──
  return (
    <div className="theme-transition" style={{
      background: document.documentElement.classList.contains("dark")
        ? "linear-gradient(145deg, #0f172a 0%, #1a2332 100%)"
        : "linear-gradient(145deg, #e8e3db 0%, #ddd8cf 100%)",
      minHeight: "100vh",
      padding: "32px 24px 80px",
      fontFamily: sans,
    }}>
      <BrowserChrome url={getUrl(persona, step)}>
        {persona === "manager" && step === 1 && <Step1Slack    onAdvance={advance} />}
        {persona === "manager" && step === 2 && <Step2Brief    onAdvance={advance} />}
        {persona === "manager" && step === 3 && <Step3Agenda   onAdvance={advance} />}
        {persona === "manager" && step === 4 && <Step4FollowUp />}

        {persona === "ic" && step === 1 && <DStep1Slack    onAdvance={advance} />}
        {persona === "ic" && step === 2 && <DStep2Surface  onAdvance={advance} />}
        {persona === "ic" && step === 3 && <DStep3FollowUp />}
      </BrowserChrome>

      <StickyFooter
        persona={persona}
        onPersonaChange={switchPersona}
        step={step}
        maxStep={maxStep}
        onBack={back}
        onNext={advance}
        scenario={scenario}
        onScenarioSwitch={setScenario}
      />
    </div>
  );
}
