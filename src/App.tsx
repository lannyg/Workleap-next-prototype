import { useState, useEffect, useRef } from "react";
import { Leaf, Sparkles, Home, Users, ArrowUp, ChevronDown, ChevronRight, HeartPulse, Activity, TrendingUp, Settings, Sun, Monitor, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar } from "recharts";
import OrgHealth, { OrgHealthHeader } from "@/components/OrgHealth";
import EngagementDetail from "@/components/EngagementDetail";

// ─────────────────────────────────────────────────────────────────────────────
// WL NEXT FLOW PROTOTYPE- high-fidelity revision
//
// Visual upgrades in this version:
// · Mac browser chrome wraps every screen ("live app" feel)
// · Ghost Slack UI (sidebar + skeleton message history) on all notification screens
// · Sticky dark footer replaces top flow header- just persona toggle + step nav
// · Slack SVG logo used for Workleap bot avatar
// · ShadCN-inspired spacing, shadows, and border treatments
// ─────────────────────────────────────────────────────────────────────────────

const mono = "'SF Mono', 'Fira Code', Menlo, monospace";
const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

// Reactive tokens- read from CSS custom properties so they respond to .dark class
const getToken = () => {
 const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
 return isDark ? {
  ink:     "#e5e7eb",
  rule:    "#2d3748",
  bg:     "#0f172a",
  white:    "#1a2332",
  muted:    "#6b7280",
  faint:    "#1e293b",
  slackPurple: "#7c3aed",
  slackDark:  "#1e1b2e",
  green:    "#22c55e",
  greenBg:   "#0f2918",
  amber:    "#f59e0b",
  amberBg:   "#292211",
 } : {
  ink:     "#111827",
  rule:    "#e2dbd3",
  bg:     "#f4f0ea",
  white:    "#ffffff",
  muted:    "#9ca3af",
  faint:    "#ede8e0",
  slackPurple: "#4a154b",
  slackDark:  "#3f0e40",
  green:    "#166534",
  greenBg:   "#f0fdf4",
  amber:    "#92400e",
  amberBg:   "#fffbeb",
 };
};

// Default for module-level usage
let token = getToken();

// ─────────────────────────────────────────────────────────────────────────────
// Icons
// ─────────────────────────────────────────────────────────────────────────────

// Source-attribution micro-icons (Jira, Calendar, Slack, Officevibe)

const OfficevibeIcon = ({ size = 12 }: { size?: number }) => (
 <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
  <circle cx="8" cy="8" r="7" fill="#6366F1"/>
  <path d="M5 8.5l2 2 4-4.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
 </svg>
);

// Source attribution line- small logo + label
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
// BrowserChrome- Mac-style window frame that wraps every screen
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
// Ghost Slack UI- used for all Slack notification / follow-up screens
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

// Slack sidebar- purple, with ghosted channel list and highlighted active DM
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
    {["🏠 Home", "💬 DMs", "🔔 Activity"].map(item => (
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

// Full ghost Slack layout- wraps the actual message content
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
    {/* Ghost history- just visual decoration */}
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
// WL Next app chrome- wraps the Brief, Agenda, and IC prep screens
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Meeting Sidebar + Layout- shared chrome for "next.workleap.com" screens
// Mirrors the OrgHealth sidebar visual language (same 220px width, same
// typography tokens, same dark/light theming via Tailwind CSS classes)
// ─────────────────────────────────────────────────────────────────────────────

// ─── Central avatar image map ─────────────────────────────────────────────────
// Every person in the prototype gets a consistent stock headshot.
// Keyed by initials so any component can look up the image URL.
const AVATARS: Record<string, string> = {
 NR: "https://i.pravatar.cc/80?img=32",  // Nadia Rousseau
 CT: "https://i.pravatar.cc/80?img=47",  // Connie Torres
 DL: "https://i.pravatar.cc/80?img=33",  // Doug Lim
 MK: "https://i.pravatar.cc/80?img=26",  // Maya Kim
 JR: "https://i.pravatar.cc/80?img=59",  // James Reyes
 SP: "https://i.pravatar.cc/80?img=25",  // Sara Patel
 TN: "https://i.pravatar.cc/80?img=12",  // Tyler Nguyen
 AW: "https://i.pravatar.cc/80?img=60",  // Alex Wong
 RL: "https://i.pravatar.cc/80?img=5",   // Rachel Liu
 KD: "https://i.pravatar.cc/80?img=51",  // Kai Desai
 AK: "https://i.pravatar.cc/80?img=57",  // Alex Kim
 SO: "https://i.pravatar.cc/80?img=68",  // Sam Okafor
 MP: "https://i.pravatar.cc/80?img=9",   // Maya Patel
 JL: "https://i.pravatar.cc/80?img=36",  // Jordan Lee
 CW: "https://i.pravatar.cc/80?img=38",  // Chris Wu
 AR: "https://i.pravatar.cc/80?img=44",  // Ana Reyes
 MO: "https://i.pravatar.cc/80?img=53",  // Marcus Obi
 PS: "https://i.pravatar.cc/80?img=28",  // Priya Sharma
 JK: "https://i.pravatar.cc/80?img=21",  // Jordan Kim
 SC: "https://i.pravatar.cc/80?img=16",  // Sarah Chen
};

// Reusable photo avatar — looks up the central map by initials
const PhotoAvatar = ({ initials, name, size = "w-8 h-8", rounded = "rounded-full" }: {
 initials: string; name?: string; size?: string; rounded?: string;
}) => (
 <img
  src={AVATARS[initials] || `https://i.pravatar.cc/80?u=${initials}`}
  alt={name || initials}
  className={`${size} ${rounded} object-cover shrink-0`}
 />
);

// ─── Persona type ────────────────────────────────────────────────────────────
type Persona = "nadia" | "connie" | "doug";

const personaUsers: Record<Persona, { initials: string; name: string; role: string; avatarBg: string; avatarColor: string }> = {
 nadia: { initials: "NR", name: "Nadia Rousseau", role: "HR Admin", avatarBg: "#B4ABFF30", avatarColor: "#6C5CE7" },
 connie: { initials: "CT", name: "Connie Torres", role: "Engineering Manager", avatarBg: "#B4ABFF30", avatarColor: "#6C5CE7" },
 doug: { initials: "DL", name: "Doug Lim", role: "Software Engineer", avatarBg: "#B4ABFF30", avatarColor: "#6C5CE7" },
};

// Per-persona nav items — supports optional sub-navigation
// Sub-items appear indented under their parent when the parent is active/expanded
type SubNavItem = { key: string; label: string };
type NavItem = { key: string; label: string; icon: React.ComponentType<{ className?: string }>; children?: SubNavItem[] };

const personaNav: Record<Persona, NavItem[]> = {
 // HR Admin: Org Health, Team Health, Performance, People, Settings (5 items)
 // Org Health IS Nadia's landing page — no separate Home
 // Team Health is her direct-report / individual-focused view
 nadia: [
  { key: "org-health", label: "Org Health", icon: Activity },
  { key: "nadia-team-health", label: "Team Health", icon: HeartPulse },
  { key: "performance", label: "Performance", icon: TrendingUp, children: [
   { key: "performance/reviews", label: "Reviews" },
   { key: "performance/goals", label: "Goals" },
   { key: "performance/compensation", label: "Compensation" },
   { key: "performance/development", label: "Development" },
  ]},
  { key: "people", label: "People", icon: Users, children: [
   { key: "people/directory", label: "Directory" },
   { key: "people/org-chart", label: "Org Chart" },
   { key: "people/teams", label: "Teams" },
  ]},
  { key: "settings", label: "Settings", icon: Settings, children: [
   { key: "settings/integrations", label: "Integrations" },
   { key: "settings/permissions", label: "Permissions" },
   { key: "settings/agent", label: "Agent" },
   { key: "settings/data-privacy", label: "Data & Privacy" },
   { key: "settings/organization", label: "Organization" },
  ]},
 ],
 // Manager: Team Health, Performance, People (3 items)
 // Team Health IS Connie's landing page — no separate Home
 connie: [
  { key: "team-health", label: "Team Health", icon: HeartPulse },
  { key: "performance", label: "Performance", icon: TrendingUp, children: [
   { key: "performance/reviews", label: "Reviews" },
   { key: "performance/team-goals", label: "Team Goals" },
   { key: "performance/my-goals", label: "My Goals" },
  ]},
  { key: "people", label: "People", icon: Users, children: [
   { key: "people/my-team", label: "My Team" },
   { key: "people/directory", label: "Directory" },
   { key: "people/org-chart", label: "Org Chart" },
  ]},
 ],
 // Employee: Home, Performance, Good Vibes, People (4 items)
 doug: [
  { key: "home", label: "Home", icon: Home },
  { key: "performance", label: "Performance", icon: TrendingUp, children: [
   { key: "performance/my-reviews", label: "My Reviews" },
   { key: "performance/my-goals", label: "My Goals" },
   { key: "performance/development", label: "My Development" },
  ]},
  { key: "good-vibes", label: "Good Vibes", icon: HeartPulse },
  { key: "people", label: "People", icon: Users, children: [
   { key: "people/directory", label: "Directory" },
   { key: "people/org-chart", label: "Org Chart" },
  ]},
 ],
};


const MenuIcon = () => (
 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
  <line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" />
 </svg>
);

const MeetingSidebar = ({ persona, activeNav = "home", onNavigate, onPersonaChange, expandedSections, setExpandedSections }: { persona: Persona; activeNav?: string; onNavigate?: (target: string) => void; onPersonaChange?: (p: Persona) => void; expandedSections: Record<string, boolean>; setExpandedSections: React.Dispatch<React.SetStateAction<Record<string, boolean>>> }) => {
 const user = personaUsers[persona];
 const navItems = personaNav[persona];

 // Theme state: "light" | "system" | "dark"
 const getInitialTheme = (): "light" | "system" | "dark" => {
  const saved = localStorage.getItem("theme-preference");
  if (saved === "light" || saved === "system" || saved === "dark") return saved;
  return "system";
 };
 const [themeMode, setThemeMode] = useState<"light" | "system" | "dark">(getInitialTheme);
 const [mobileOpen, setMobileOpen] = useState(false);
 const [personaMenuOpen, setPersonaMenuOpen] = useState(false);
 const personaMenuRef = useRef<HTMLDivElement>(null);

 // Close persona menu on outside click
 useEffect(() => {
  if (!personaMenuOpen) return;
  const handler = (e: MouseEvent) => {
   if (personaMenuRef.current && !personaMenuRef.current.contains(e.target as Node)) {
    setPersonaMenuOpen(false);
   }
  };
  document.addEventListener("mousedown", handler);
  return () => document.removeEventListener("mousedown", handler);
 }, [personaMenuOpen]);

 // Apply theme to <html> based on themeMode
 useEffect(() => {
  localStorage.setItem("theme-preference", themeMode);
  if (themeMode === "dark") {
   document.documentElement.classList.add("dark");
  } else if (themeMode === "light") {
   document.documentElement.classList.remove("dark");
  } else {
   // System: follow OS preference
   const mq = window.matchMedia("(prefers-color-scheme: dark)");
   const apply = () => {
    if (mq.matches) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
   };
   apply();
   mq.addEventListener("change", apply);
   return () => mq.removeEventListener("change", apply);
  }
  token = getToken();
 }, [themeMode]);

 const handleNav = (key: string) => {
  onNavigate?.(key);
  setMobileOpen(false);
 };

 const sidebarContent = (
  <>
   {/* Logo + org branding */}
   <div className="flex items-center gap-2 px-5 pt-6 pb-2">
    {/* Workleap logo mark — theme-aware (light bg on light, blue bg on dark) */}
    <svg width="28" height="28" viewBox="0 0 316 316" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 rounded-lg">
     <rect width="316" height="316" rx="67.68" className="fill-[#F0E9E1] dark:fill-[#2545FF]" />
     <path fillRule="evenodd" clipRule="evenodd" d="M154.658 170.601L134.237 239.846C134.052 240.472 133.662 241.005 133.149 241.395C132.626 241.785 132.001 241.99 131.354 242H90.6851C89.9158 242 89.1671 241.744 88.5619 241.282C87.9465 240.82 87.5054 240.164 87.3003 239.425L43 82H88.9004L112.656 168.836L137.601 84.554C137.827 83.8155 138.278 83.1693 138.893 82.7077C139.498 82.2564 140.247 82 141.017 82H179.44C180.086 82 180.722 82.2051 181.245 82.5847C181.768 82.9642 182.158 83.5078 182.342 84.1232L204.374 154.056L228.037 82H273.466L231.002 208.418C230.725 209.249 230.191 209.977 229.473 210.48C228.766 210.993 227.904 211.27 227.032 211.27H185.45C184.691 211.27 183.942 211.034 183.327 210.583C182.712 210.131 182.25 209.495 182.024 208.767L143.294 88.2055C143.212 87.9388 143.047 87.7132 142.822 87.5491C142.596 87.385 142.329 87.3029 142.053 87.3029C141.776 87.3029 141.509 87.3952 141.293 87.5593C141.078 87.7234 140.914 87.9594 140.832 88.226L110.163 192.725C126.216 189.012 141.15 181.935 154.658 170.601ZM187.307 206.47L202.836 156.784C198.672 144.394 191.184 143.553 180.691 149.245C176.434 151.943 174.485 153.194 169.613 156.856L184.804 206.48C184.886 206.746 185.06 206.982 185.286 207.146C185.512 207.311 185.789 207.403 186.066 207.403C186.343 207.403 186.619 207.311 186.845 207.146C187.071 206.982 187.235 206.746 187.327 206.48H187.307V206.47ZM105.65 193.638L92.9519 235.364C92.8801 235.62 92.716 235.846 92.5006 236C92.3365 236.123 92.1519 236.194 91.957 236.225C91.7621 236.256 91.557 236.225 91.3621 236.174C91.1672 236.123 91.0031 236 90.8595 235.856C90.7159 235.712 90.6236 235.528 90.562 235.343L80.069 195.074C88.4388 195.71 96.9727 195.146 105.64 193.638H105.65Z" className="fill-[#2545FF] dark:fill-[#F0E9E1]" />
    </svg>
    {/* Org name button — navigates to the persona's home/landing page */}
    <button
     onClick={() => {
      const home = persona === "nadia" ? "org-health" : persona === "connie" ? "team-health" : "home";
      handleNav(home);
     }}
     className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-sidebar-accent/50 cursor-pointer"
    >
     <Leaf className="h-4 w-4 text-foreground/70" />
     <span className="text-[13px] font-semibold tracking-tight text-foreground">Urban Wonders</span>
    </button>
   </div>

   {/* Nav items — supports expandable sub-navigation */}
   <nav className="mt-6 flex flex-1 flex-col gap-0.5 px-3">
    {navItems.map(item => {
     // A parent is "active" if the current activeNav matches it or any of its children
     const isParentActive = activeNav === item.key || (item.children?.some(c => activeNav === c.key) ?? false);
     const isExpanded = !!expandedSections[item.key];
     const hasChildren = item.children && item.children.length > 0;

     return (
      <div key={item.key}>
       {/* Parent nav item */}
       <div
        onClick={() => {
         if (hasChildren) {
          // If already expanded, collapse it. Otherwise open it (and collapse others).
          if (isExpanded) {
           setExpandedSections(prev => ({ ...prev, [item.key]: false }));
          } else {
           // Expand this section, collapse all others
           setExpandedSections({ [item.key]: true });
          }
         }
         handleNav(item.key);
        }}
        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${
         isParentActive
          ? "bg-sidebar-accent text-sidebar-foreground font-medium"
          : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        }`}
       >
        <item.icon className="h-4 w-4" />
        <span className="flex-1">{item.label}</span>
        {/* Chevron indicator for sections with sub-items */}
        {hasChildren && (
         <ChevronRight className={`h-3 w-3 text-muted-foreground transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`} />
        )}
       </div>

       {/* Sub-nav items — shown when parent is expanded */}
       {hasChildren && isExpanded && (
        <div className="ml-4 mt-0.5 flex flex-col gap-0.5 border-l border-sidebar-border pl-3">
         {item.children!.map(child => {
          const isChildActive = activeNav === child.key;
          return (
           <div
            key={child.key}
            onClick={() => handleNav(child.key)}
            className={`rounded-md px-2 py-1.5 text-[13px] cursor-pointer transition-colors ${
             isChildActive
              ? "text-sidebar-foreground font-medium bg-sidebar-accent/60"
              : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/30"
            }`}
           >
            {child.label}
           </div>
          );
         })}
        </div>
       )}
      </div>
     );
    })}
   </nav>

   {/* Bottom: dark mode toggle + persona switcher */}
   <div className="mt-auto">
    {/* Light / System / Dark theme toggle — 3-way pill switcher with lucide icons */}
    <div className="mx-3 mb-3 flex items-center rounded-lg bg-secondary/50 p-1">
     {([
      { value: "light" as const, Icon: Sun },
      { value: "system" as const, Icon: Monitor },
      { value: "dark" as const, Icon: Moon },
     ]).map((opt) => (
      <button
       key={opt.value}
       onClick={() => setThemeMode(opt.value)}
       className={`flex flex-1 items-center justify-center rounded-md py-1.5 transition-colors ${
        themeMode === opt.value
         ? "bg-background text-foreground shadow-sm"
         : "text-muted-foreground hover:text-foreground"
       }`}
      >
       <opt.Icon className="h-3.5 w-3.5" />
      </button>
     ))}
    </div>
    {/* Activity log button */}
    <button
     onClick={() => drawerBus.toggle()}
     className="mx-3 mb-3 flex items-center gap-2.5 px-3 min-h-[44px] rounded-lg text-[13px] font-medium text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/40 transition-colors w-[calc(100%-24px)]"
    >
     <Activity className="h-4 w-4 shrink-0" />
     <span>AI activity</span>
    </button>

    {/* Persona switcher */}
    <div className="relative border-t border-sidebar-border" ref={personaMenuRef}>
     <div
      onClick={() => setPersonaMenuOpen(!personaMenuOpen)}
      className="px-5 py-4 flex items-center gap-3 cursor-pointer hover:bg-sidebar-accent/30 transition-colors"
     >
      <PhotoAvatar initials={user.initials} name={user.name} size="w-8 h-8" />
      <div className="flex-1 min-w-0">
       <div className="text-[13px] font-medium text-sidebar-foreground leading-tight">{user.name}</div>
       <div className="text-[12px] text-muted-foreground">{user.role}</div>
      </div>
      <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${personaMenuOpen ? "rotate-180" : ""}`} />
     </div>
     {personaMenuOpen && (
      <div className="absolute bottom-full left-3 right-3 mb-2 rounded-lg border border-border bg-card shadow-lg z-50" style={{ animation: "fadeIn 0.15s ease" }}>
       <div className="py-1.5">
        <div className="px-3 py-1.5 text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Switch persona</div>
        {(["nadia", "connie", "doug"] as Persona[]).map(p => {
         const u = personaUsers[p];
         return (
          <button
           key={p}
           onClick={() => { onPersonaChange?.(p); setPersonaMenuOpen(false); }}
           className="flex w-full items-center gap-3 px-3 py-2 text-sm hover:bg-secondary/50 transition-colors cursor-pointer"
          >
           <PhotoAvatar initials={u.initials} name={u.name} size="w-7 h-7" />
           <div className="flex-1 min-w-0 text-left">
            <div className="text-sm text-foreground">{u.name}</div>
            <div className="text-[11px] text-muted-foreground">({u.role})</div>
           </div>
           {p === persona && <span className="text-primary text-sm">✓</span>}
          </button>
         );
        })}
       </div>
      </div>
     )}
    </div>
   </div>
  </>
 );

 return (
  <>
   {/* Mobile menu button - visible below md */}
   <button
    onClick={() => setMobileOpen(true)}
    className="md:hidden fixed top-4 left-4 z-50 flex items-center gap-2 px-3 py-2 rounded-lg bg-sidebar border border-sidebar-border text-sidebar-foreground shadow-sm hover:shadow transition-shadow"
   >
    <MenuIcon />
    <span className="text-[13px] font-medium">Menu</span>
   </button>

   {/* Desktop sidebar — floating card style */}
   <div className="hidden md:flex w-[240px] bg-sidebar rounded-xl border border-border/50 shadow-sm flex-col shrink-0 h-full overflow-y-auto">
    {sidebarContent}
   </div>

   {/* Mobile overlay sidebar */}
   {mobileOpen && (
    <>
     <div className="md:hidden fixed inset-0 bg-black/30 z-50" onClick={() => setMobileOpen(false)} role="presentation" />
     <div className="md:hidden fixed inset-y-0 left-0 z-50 w-[240px] bg-sidebar border-r border-sidebar-border flex flex-col overflow-y-auto shadow-xl animate-in slide-in-from-left duration-200">
      {/* Close button */}
      <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="absolute top-4 right-4 p-2.5 rounded-md text-muted-foreground hover:text-sidebar-foreground transition-colors">
       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      {sidebarContent}
     </div>
    </>
   )}
  </>
 );
};

// ─────────────────────────────────────────────────────────────────────────────
// Team Health Dashboard- Connie's direct reports
// Shows health signals for each team member in a card grid
// ─────────────────────────────────────────────────────────────────────────────

type DetailBlock = {
 label: string;
 content: string;
 icon?: "calendar" | "slack" | "chart" | "flag" | "star" | "clock" | "note";
};

type TeamMember = {
 initials: string;
 name: string;
 role: string;
 avatarBg: string;
 avatarColor: string;
 signals: { label: string; value: string; color: string }[];
 insight: string;
 upcoming1on1?: string;
 details?: DetailBlock[];
};

const teamMembers: TeamMember[] = [
 {
  initials: "DL", name: "Doug Lim", role: "Software Engineer",
  avatarBg: "#B4ABFF30", avatarColor: "#6C5CE7",
  signals: [
   { label: "Participation", value: "↓ 40%", color: "#e67e22" },
   { label: "Recognition", value: "None · 6 wks", color: "#e67e22" },
   { label: "1:1 adherence", value: "5 of 8", color: "#f1c40f" },
  ],
  insight: "Quieter over the last 3 weeks. Career conversation from December still open.",
  upcoming1on1: "Tomorrow · 10:00 AM",
  details: [
   { label: "What changed", content: "Slack messages dropped ~40% starting Jan 14. Two 1:1s missed without rebooking. These signals come from separate systems and converge on the same timeframe.", icon: "chart" },
   { label: "Open thread", content: "In your Dec 12 1:1, Doug raised interest in moving toward a senior role. No follow-up has been logged since.", icon: "flag" },
   { label: "Suggested opener", content: "\"I noticed we've missed a couple of check-ins and I wanted to understand what's going on for you.\"", icon: "note" },
   { label: "Next 1:1", content: "Tomorrow at 10:00 AM - first meeting in 3 weeks", icon: "calendar" },
  ],
 },
 {
  initials: "MK", name: "Maya Kim", role: "Senior Engineer",
  avatarBg: "#A8E6CF30", avatarColor: "#00B894",
  signals: [
   { label: "Participation", value: "Steady", color: "#27ae60" },
   { label: "Recognition", value: "2 this month", color: "#27ae60" },
   { label: "1:1 adherence", value: "8 of 8", color: "#27ae60" },
  ],
  insight: "Consistent contributor. Recently mentoring two junior engineers.",
  upcoming1on1: "Thursday · 2:00 PM",
  details: [
   { label: "Mentoring load", content: "Maya has been pairing with Sara Patel and a new hire on the Platform team. Her code review volume is up 35% this quarter.", icon: "star" },
   { label: "Growth signal", content: "She's been leading sprint retros for 4 consecutive sprints. This wasn't assigned - she volunteered.", icon: "flag" },
   { label: "Worth discussing", content: "Her workload is sustainable now, but if the mentoring continues at this pace, it could crowd out her own project work by Q3.", icon: "note" },
  ],
 },
 {
  initials: "JR", name: "James Reyes", role: "Software Engineer",
  avatarBg: "#FFD3B630", avatarColor: "#E17055",
  signals: [
   { label: "Participation", value: "Stable", color: "#27ae60" },
   { label: "Recognition", value: "1 this month", color: "#f1c40f" },
   { label: "1:1 adherence", value: "7 of 8", color: "#27ae60" },
  ],
  insight: "Solid quarter. Mentioned interest in tech lead track during last 1:1.",
  upcoming1on1: "Friday · 11:00 AM",
  details: [
   { label: "Career conversation", content: "James brought up the tech lead path in your Feb 7 1:1. He asked about what the expectations look like and whether there's a timeline.", icon: "flag" },
   { label: "Recognition gap", content: "Only 1 recognition this month despite shipping the auth refactor. His peers have noticed - Maya mentioned it in a Slack thread.", icon: "star" },
   { label: "Suggested action", content: "Acknowledge the auth refactor work directly, and follow up on the tech lead conversation with concrete next steps.", icon: "note" },
  ],
 },
 {
  initials: "SP", name: "Sara Patel", role: "Junior Engineer",
  avatarBg: "#FFEAA730", avatarColor: "#FDCB6E",
  signals: [
   { label: "Participation", value: "↑ 15%", color: "#27ae60" },
   { label: "Recognition", value: "3 this month", color: "#27ae60" },
   { label: "1:1 adherence", value: "8 of 8", color: "#27ae60" },
  ],
  insight: "Ramping up fast. High engagement in code reviews and team channels.",
  upcoming1on1: "Next Monday · 9:30 AM",
  details: [
   { label: "Ramp progress", content: "Sara closed 12 PRs this month, up from 4 in her first month. Review turnaround is under 4 hours on average.", icon: "chart" },
   { label: "Pairing relationship", content: "Maya Kim has been her primary mentor. They've had 6 pairing sessions in the last 3 weeks, mostly on the search service.", icon: "star" },
   { label: "Check in on", content: "She hasn't brought up any concerns yet, which is typical for new hires. It might be worth proactively asking about workload and team dynamics.", icon: "note" },
  ],
 },
 {
  initials: "TN", name: "Tyler Nguyen", role: "Software Engineer",
  avatarBg: "#DFE6E930", avatarColor: "#636E72",
  signals: [
   { label: "Participation", value: "↓ 10%", color: "#f1c40f" },
   { label: "Recognition", value: "None · 3 wks", color: "#f1c40f" },
   { label: "1:1 adherence", value: "6 of 8", color: "#f1c40f" },
  ],
  insight: "Slightly quieter recently - could be sprint-load related. Worth checking in.",
  upcoming1on1: "Wednesday · 3:00 PM",
  details: [
   { label: "Context", content: "Tyler picked up 2 extra tickets mid-sprint when the payments integration was escalated. His quiet period overlaps with that workload spike.", icon: "clock" },
   { label: "1:1 pattern", content: "The 2 missed 1:1s were both on weeks with production incidents. He rescheduled one but the second was dropped.", icon: "calendar" },
   { label: "Suggested approach", content: "This looks more like a capacity issue than disengagement. Start by acknowledging the extra load before digging into the quieter signals.", icon: "note" },
  ],
 },
];

// Multi-team data for managers who lead more than one team
const managerTeams = [
 {
  key: "product-eng",
  label: "Product Engineering",
  members: teamMembers, // current team
  headcount: 5,
  signalSources: "Slack, Calendar, Officevibe, and 1:1 notes",
 },
 {
  key: "platform",
  label: "Platform",
  members: [
   {
    initials: "AW", name: "Alex Wong", role: "Platform Engineer",
    avatarBg: "#B4D4FF30", avatarColor: "#2D7DD2",
    signals: [
     { label: "Participation", value: "Steady", color: "#27ae60" },
     { label: "Recognition", value: "1 this month", color: "#27ae60" },
     { label: "1:1 adherence", value: "7 of 8", color: "#27ae60" },
    ],
    insight: "Solid contributor across infra projects. Recently took on CI/CD ownership.",
    upcoming1on1: "Thursday · 11:00 AM",
    details: [
     { label: "New ownership", content: "Alex volunteered to own CI/CD pipeline reliability 3 weeks ago. Deploy times are down 22% since.", icon: "chart" },
     { label: "Worth exploring", content: "He hasn't talked about career goals in the last 2 months. Might be a good time to check in on where he sees himself heading.", icon: "note" },
    ],
   },
   {
    initials: "RL", name: "Rachel Liu", role: "Senior Platform Engineer",
    avatarBg: "#E8D5FF30", avatarColor: "#9B59B6",
    signals: [
     { label: "Participation", value: "↑ 20%", color: "#27ae60" },
     { label: "Recognition", value: "2 this month", color: "#27ae60" },
     { label: "1:1 adherence", value: "8 of 8", color: "#27ae60" },
    ],
    insight: "Strong quarter. Leading the observability initiative with high engagement.",
    upcoming1on1: "Friday · 1:00 PM",
    details: [
     { label: "Initiative impact", content: "The observability rollout Rachel is leading has reduced mean time to detection by 40%. Three other teams have started adopting it.", icon: "star" },
     { label: "Visibility opportunity", content: "This work hasn't been surfaced to leadership yet. A brief write-up or demo slot could be valuable for her and the team.", icon: "flag" },
     { label: "Pace check", content: "She's been consistently working past 6pm based on Slack activity. Engagement is high but so is the hours signal.", icon: "clock" },
    ],
   },
   {
    initials: "KD", name: "Kai Desai", role: "Platform Engineer",
    avatarBg: "#FFE0CC30", avatarColor: "#E67E22",
    signals: [
     { label: "Participation", value: "↓ 15%", color: "#f1c40f" },
     { label: "Recognition", value: "None · 4 wks", color: "#f1c40f" },
     { label: "1:1 adherence", value: "6 of 8", color: "#f1c40f" },
    ],
    insight: "Recently shifted to on-call rotation. Participation dip may be workload-related.",
    upcoming1on1: "Monday · 10:00 AM",
    details: [
     { label: "On-call context", content: "Kai started the on-call rotation Feb 10. He's had 3 pages in 2 weeks, including one overnight incident that took 4 hours to resolve.", icon: "clock" },
     { label: "Pattern", content: "His Slack messages shifted from project channels to incident channels. Activity didn't drop overall - it redirected.", icon: "chart" },
     { label: "Suggested approach", content: "The signals look like workload displacement, not disengagement. Ask how on-call is going and whether the rotation needs adjustment.", icon: "note" },
    ],
   },
  ] as TeamMember[],
  headcount: 3,
  signalSources: "Slack, Calendar, Officevibe, and 1:1 notes",
 },
];

const detailIconMap: Record<string, React.ReactNode> = {
 calendar: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
 slack: <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z"/></svg>,
 chart: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
 flag: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>,
 star: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
 clock: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
 note: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>,
};

const getMemberSeverity = (member: TeamMember): "attention" | "watch" | "healthy" => {
 if (member.signals.some(s => s.color === "#e67e22")) return "attention";
 if (member.signals.some(s => s.color === "#f1c40f")) return "watch";
 return "healthy";
};

const severityDotColor: Record<string, string> = {
 attention: "#e67e22",
 watch: "#f1c40f",
 healthy: "#27ae60",
};

const TeamMemberCard = ({ member, isExpanded, isFaded, onToggle, onSchedule, isRightColumn, postMeetingMode, feedbackPhase }: {
 member: TeamMember;
 isExpanded: boolean;
 isFaded: boolean;
 onToggle: () => void;
 onSchedule?: () => void;
 isRightColumn?: boolean;
 postMeetingMode?: boolean;
 feedbackPhase?: "none" | "connie-feedback" | "both-feedback";
}) => {
 const isDoug = member.name === "Doug Lim";
 const dougPostMeeting = isDoug && postMeetingMode;
 // In post-meeting mode Doug shifts from attention to watch
 const severity = dougPostMeeting ? "watch" as const : getMemberSeverity(member);
 const dotColor = severityDotColor[severity];
 const needsBorderTint = severity === "attention" || (dougPostMeeting && severity === "watch");
 const severityBorderColor = severity === "attention" ? "#e67e22" : severity === "watch" ? "#f1c40f" : "#27ae60";

 const cardContent = (
  <>
   {/* Compact header - always visible */}
   <div className="flex items-center gap-3 p-4" onClick={onToggle}>
    <PhotoAvatar initials={member.initials} name={member.name} size="w-9 h-9" />
    <div className="min-w-0 flex-1">
     <div className="flex items-center gap-2">
      <span className="text-[13px] font-medium text-card-foreground leading-tight truncate">{member.name}</span>
      <span className="text-[11px] text-muted-foreground">{member.role}</span>
     </div>
     <div className="text-[12px] text-muted-foreground/70 leading-relaxed mt-0.5 line-clamp-1">
      {dougPostMeeting ? "1:1 completed - follow-up on career path still open" : member.insight}
     </div>
    </div>
    <div className="flex items-center gap-2 shrink-0 ml-2">
     <div
      className="w-2 h-2 rounded-full"
      style={{ background: dotColor }}
      title={severity}
     />
     <svg
      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="text-muted-foreground/65 transition-transform duration-200"
      style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}
     >
      <polyline points="6 9 12 15 18 9" />
     </svg>
    </div>
   </div>

   {/* Expanded details */}
   {isExpanded && member.details && (
    <div className="px-4 pb-4 pt-0">
     <div className="border-t border-border/50 pt-4 space-y-3">
      {/* Signal pills row */}
      <div className="flex items-center gap-2 flex-wrap mb-1">
       {member.signals.map((s, i) => (
        <div key={i} className="flex items-center gap-1.5 text-[10px] font-medium px-2.5 py-1 rounded-full"
         style={{ background: s.color + "15", color: s.color }}>
         <span className="w-1 h-1 rounded-full" style={{ background: s.color }} />
         {s.label}: {s.value}
        </div>
       ))}
      </div>

      {/* Doug-specific content - changes based on pre/post meeting state */}
      {isDoug && !dougPostMeeting && (
       <>
        <div className="text-[12px] leading-relaxed text-muted-foreground">
         Slack messages dropped ~40% starting Jan 14. Two 1:1s missed without rebooking. A career conversation from December has no documented follow-up. These signals converge - but the pattern suggests disengagement, not a performance gap. This looks more like a <em>will</em> issue (motivation, connection) than a <em>skill</em> issue.
        </div>
        <div className="p-4 rounded-xl bg-[#e67e2210] border-l-[3px] border-[#e67e22]">
         <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-muted-foreground/70 mb-1" style={{ fontFamily: mono }}>Recommended next step</p>
         <p className="text-[12px] leading-relaxed text-foreground/80 mb-3">Reconnect before it becomes a performance conversation. Lead with curiosity, not concern.</p>
         <button
          onClick={(e) => { e.stopPropagation(); onSchedule?.(); }}
          className="inline-flex items-center gap-2 text-[12px] font-medium px-4 py-2 rounded-lg bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.12] transition-all duration-200"
         >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          Schedule 1:1 with Doug
         </button>
        </div>
       </>
      )}

      {/* Doug post-meeting: evolved state */}
      {dougPostMeeting && (
       <>
        <div className="text-[12px] leading-relaxed text-muted-foreground">
         You reconnected with Doug on the career conversation and checked in on how he's doing. Recognition was shared. Doug appreciated the conversation but flagged that the career path question still feels unresolved.
        </div>

        {/* Connie's feedback strip */}
        <div className="p-4 rounded-xl bg-healthy-bg border-l-[3px] border-healthy" style={{ transition: "all 0.4s ease" }}>
         <div className="flex items-center gap-2 mb-1">
          <div className="w-4 h-4 rounded-full bg-healthy/20 flex items-center justify-center shrink-0">
           <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--healthy))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-healthy" style={{ fontFamily: mono }}>1:1 completed</p>
         </div>
         <p className="text-[12px] leading-relaxed text-foreground/80 mb-1">Carry forward: follow up on career path next steps</p>
         <p className="text-[11px] text-muted-foreground">Your note: "Good energy once we got into it. He's not checked out - he's waiting for direction."</p>
        </div>

        {/* Doug's feedback strip - only shows in both-feedback phase */}
        {feedbackPhase === "both-feedback" && (
         <div className="p-4 rounded-xl bg-watch-bg border-l-[3px] border-watch" style={{ animation: "modalUp 0.35s ease-out" }}>
          <div className="flex items-center gap-2 mb-1">
           <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--watch))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
           <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-watch" style={{ fontFamily: mono }}>Doug's reflection</p>
          </div>
          <p className="text-[12px] leading-relaxed text-foreground/80 mb-1">"There's more I want to come back to"</p>
          <p className="text-[11px] text-muted-foreground">The career path conversation was raised but not fully resolved. Doug wants to continue this thread.</p>
         </div>
        )}
       </>
      )}

      {/* Contextual detail blocks */}
      {(isDoug ? member.details.filter(d => d.label !== "Suggested opener") : member.details).map((d, i) => (
       <div key={i} className="flex gap-3">
        <div className="mt-0.5 text-muted-foreground/70 shrink-0">
         {d.icon && detailIconMap[d.icon] ? detailIconMap[d.icon] : detailIconMap.note}
        </div>
        <div className="min-w-0">
         <div className="text-[11px] font-medium text-foreground/70 mb-0.5">{d.label}</div>
         <div className="text-[12px] text-muted-foreground leading-relaxed">{d.content}</div>
        </div>
       </div>
      ))}

      {/* Upcoming 1:1 - only if not already in details */}
      {member.upcoming1on1 && !member.details.some(d => d.icon === "calendar") && (
       <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground pt-1">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary/40" />
        Next 1:1: {member.upcoming1on1}
       </div>
      )}
     </div>
    </div>
   )}
  </>
 );

 // Expanded: overlay positioning for ALL cards
 if (isExpanded) {
  return (
   <div className="relative" style={{ zIndex: 20 }}>
    <div
     className="absolute top-0 rounded-xl border bg-card shadow-xl cursor-pointer"
     style={{
      width: "calc(200% + 12px)",
      ...(isRightColumn ? { right: 0 } : { left: 0 }),
      borderColor: `${severityBorderColor}50`,
     }}
    >
     {cardContent}
    </div>
    {/* Spacer to keep grid stable */}
    <div className="invisible p-4">
     <div className="h-9" />
    </div>
   </div>
  );
 }

 return (
  <div
   onClick={onToggle}
   className="rounded-xl border cursor-pointer transition-all duration-300 bg-card hover:shadow-sm"
   style={{
    opacity: isFaded ? 0.35 : 1,
    borderColor: needsBorderTint ? `${dotColor}50` : undefined,
    transition: "opacity 0.25s ease, box-shadow 0.2s ease, border-color 0.2s ease",
   }}
  >
   {cardContent}
  </div>
 );
};

// ─────────────────────────────────────────────────────────────────────────────
// Full-screen 1:1 Agenda Modal - Workleap-generated agenda with rationale
// ─────────────────────────────────────────────────────────────────────────────

const AgendaModal = ({ onClose, onConfirm, scheduledSlot, onGoToProfile }: { onClose: () => void; onConfirm: () => void; scheduledSlot?: string | null; onGoToProfile?: () => void }) => {
 const monoFont: React.CSSProperties = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };
 const [timelineOpen, setTimelineOpen] = useState(false);

 const timelineEvents = [
  { date: "Dec 12", label: "Career conversation", detail: "Doug raised interest in moving toward a senior role. No follow-up was documented after this." },
  { date: "Jan 6", label: "1:1 cancelled", detail: "Connie cancelled due to scheduling conflict. Not rebooked." },
  { date: "Jan 14", label: "Slack activity starts dropping", detail: "Daily messages went from ~15/day to ~6/day over the next two weeks." },
  { date: "Jan 20", label: "1:1 missed again", detail: "Second consecutive 1:1 missed. No rebooking by either side." },
  { date: "Feb 3", label: "Recognition gap hits 6 weeks", detail: "No peer or manager recognition sent to Doug since mid-December." },
  { date: "Today", label: "Three signals converging", detail: "Participation, recognition, and follow-through have all declined in the same window." },
 ];

 const agendaItems: { title: string; rationale: string; openers: string[]; sources: string[]; tag: string | null; privateNote: string }[] = [
  {
   title: "Check in - how are things going?",
   rationale: "Participation dropped 40% over 3 weeks. Two 1:1s missed without rebooking. Lead with curiosity, not concern.",
   privateNote: "Doug's Slack activity is down 40%. He may not realize it's visible. Open gently.",
   openers: [
    "How have the last few weeks been for you? I'd like to hear what's on your mind.",
    "We haven't caught up properly in a bit - what's been taking up most of your energy lately?",
   ],
   sources: ["Slack activity", "Calendar"],
   tag: null,
  },
  {
   title: "Follow up on the December career conversation",
   rationale: "Doug raised interest in a senior role on Dec 12. No follow-up was documented. Returning to this signals you were listening.",
   privateNote: "Doug mentioned in a pulse survey he feels stuck. This is likely the root.",
   openers: [
    "You brought up your career direction in December - I wanted to come back to that today.",
    "I know we talked about your career path in December. I want to make sure that conversation didn't end there.",
   ],
   sources: ["1:1 notes", "Jira"],
   tag: "unresolved",
  },
  {
   title: "Give specific recognition",
   rationale: "No recognition sent in 6 weeks. Recognition has been lighter across the team this month. A specific acknowledgment now carries more weight than a general compliment.",
   privateNote: "Doug's last peer shout-out was 8 weeks ago. He may feel invisible.",
   openers: [
    "Before we get into anything else - I wanted to call out something specific I appreciated in your recent work.",
    "I realized I haven't said this directly, but your work on [specific area] made a real difference.",
   ],
   sources: ["Officevibe"],
   tag: "concrete action",
  },
  {
   title: "Leave space for what he wants to raise",
   rationale: "Don't fill the full 30 minutes with your agenda. What's on his mind matters as much as what's on yours.",
   privateNote: "Doug has flagged in past surveys that he doesn't always feel heard in 1:1s.",
   openers: [
    "I've covered what was on my mind - what about you? Anything you want to talk through?",
    "I want to make sure we leave room for whatever's on your side. What would be most useful to spend time on?",
   ],
   sources: [],
   tag: null,
  },
 ];

 const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({});
 const [copiedOpener, setCopiedOpener] = useState<string | null>(null);

 const toggleItem = (i: number) => {
  setExpandedItems(prev => ({ ...prev, [i]: !prev[i] }));
 };

 return (
  <div>
   <div>
    <div className="max-w-[680px] mx-auto pb-32">
     {/* Breadcrumb */}
     <div className="flex items-center gap-2 mb-6 text-[13px]">
      {onGoToProfile && (
       <>
        <button onClick={onGoToProfile} className="text-muted-foreground hover:text-foreground transition-colors">My 1:1s</button>
        <span className="text-muted-foreground/50">›</span>
       </>
      )}
      <span className="text-foreground font-medium">Agenda</span>
      <div className="ml-auto">
       <button
        onClick={onClose}
        className="p-2 rounded-xl border border-border hover:bg-secondary transition-colors"
        aria-label="Back to dashboard"
       >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
       </button>
      </div>
     </div>

     {/* Header */}
     <div className="mb-8">
      <p className="text-[12px] font-medium tracking-[0.2em] uppercase text-muted-foreground/70 mb-2" style={monoFont}>
       Workleap suggested agenda
      </p>
      <h1 className="text-[28px] font-semibold tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>
       1:1 with Doug Lim
      </h1>
      <p className="text-[13px] text-muted-foreground mt-1">{scheduledSlot || "Tomorrow · 10:00 AM"} · 30 min</p>
     </div>

     {/* Sync indicator */}
     <div className="flex items-center gap-2 mb-6 px-1">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/65">
       <path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
      </svg>
      <span className="text-[11px] text-muted-foreground/70">Synced from <span className="font-medium text-muted-foreground/70">Notion · 1:1 with Doug</span></span>
      <span className="text-[9px] text-muted-foreground/60 ml-auto" style={monoFont}>Export to Notion / Google Docs</span>
     </div>

     {/* The Situation — combined context + timeline */}
     <div className="mb-8 border border-border rounded-xl bg-card overflow-hidden">
      <div className="p-5">
       <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-muted-foreground/70" style={monoFont}>THE SITUATION</span>
       <p className="text-[13px] leading-relaxed text-foreground/80 mt-2">
        This looks more like a <em>will</em> issue than a <em>skill</em> issue. The signals suggest disengagement, not a performance gap. The agenda below is sequenced to reconnect first, then address open threads.
       </p>
      </div>
      <div className="border-t border-border">
       <button
        onClick={() => setTimelineOpen(!timelineOpen)}
        className="w-full text-left px-5 py-3.5 flex items-center gap-3 hover:bg-secondary/30 transition-colors"
       >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e67e22" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <span className="text-[12px] font-medium text-muted-foreground/70 flex-1">How we got here</span>
        <svg
         width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
         className="shrink-0 text-muted-foreground/65 transition-transform duration-200"
         style={{ transform: timelineOpen ? "rotate(180deg)" : "rotate(0deg)" }}
        >
         <polyline points="6 9 12 15 18 9" />
        </svg>
       </button>
       {timelineOpen && (
        <div className="px-5 pb-5 pl-12" style={{ animation: "fadeIn 0.2s ease-out" }}>
         <div className="relative">
          <div className="absolute left-[5px] top-2 bottom-2 w-px bg-border" />
          <div className="space-y-4">
           {timelineEvents.map((evt, i) => (
            <div key={i} className="flex items-start gap-3 relative">
             <div className={`w-[11px] h-[11px] rounded-full border-2 shrink-0 mt-0.5 relative z-10 ${
              i === timelineEvents.length - 1 ? "bg-[#e67e22] border-[#e67e22]" : "bg-card border-border"
             }`} />
             <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2">
               <span className="text-[10px] font-semibold text-muted-foreground/60 shrink-0" style={monoFont}>{evt.date}</span>
               <span className="text-[12px] font-medium text-card-foreground">{evt.label}</span>
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground/60 mt-0.5">{evt.detail}</p>
             </div>
            </div>
           ))}
          </div>
         </div>
        </div>
       )}
      </div>
     </div>

     {/* Private context disclosure */}
     <div className="flex items-center gap-2 mb-3">
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="shrink-0">
       <path d="M8 1.5a3 3 0 0 0-3 3V6h6V4.5a3 3 0 0 0-3-3Z" stroke="#5b21b6" strokeWidth="1.2" fill="none"/>
       <rect x="3" y="6" width="10" height="8" rx="1.5" fill="#5b21b6" opacity="0.15" stroke="#5b21b6" strokeWidth="1.2"/>
      </svg>
      <p className="text-[10px] text-[#5b21b6]" style={monoFont}>Workleap context - visible only to you</p>
     </div>

     {/* Agenda items - progressive disclosure */}
     <div className="space-y-3">
      {agendaItems.map((item, i) => {
       const isOpen = !!expandedItems[i];
       return (
        <div key={i} className="border border-border rounded-xl bg-card overflow-hidden transition-all duration-200">
         {/* Collapsed header - always visible, clickable */}
         <button
          onClick={() => toggleItem(i)}
          className="w-full text-left p-5 flex items-start gap-4 hover:bg-secondary/30 transition-colors"
         >
          <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-[12px] font-semibold text-muted-foreground shrink-0 mt-0.5">
           {i + 1}
          </div>
          <div className="flex-1 min-w-0">
           <div className="flex items-center gap-2">
            <h3 className="text-[14px] font-medium text-card-foreground">{item.title}</h3>
            {item.tag && (
             <span className={`text-[9px] font-medium tracking-wider uppercase px-2 py-0.5 rounded-full shrink-0 ${
              item.tag === "unresolved" ? "bg-[#e67e2215] text-[#e67e22]" : "bg-[#27ae6015] text-[#27ae60]"
             }`}>{item.tag}</span>
            )}
           </div>
           {/* Workleap context - only visible to this user */}
           <div className="flex items-start gap-1.5 mt-2">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-px">
             <path d="M8 1.5a3 3 0 0 0-3 3V6h6V4.5a3 3 0 0 0-3-3Z" stroke="#5b21b6" strokeWidth="1.2" fill="none"/>
             <rect x="3" y="6" width="10" height="8" rx="1.5" fill="#5b21b6" opacity="0.15" stroke="#5b21b6" strokeWidth="1.2"/>
            </svg>
            <p className="text-[11px] leading-snug text-[#5b21b6] italic">{item.privateNote}</p>
           </div>
          </div>
          <svg
           width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
           className="shrink-0 text-muted-foreground/65 mt-1 transition-transform duration-200"
           style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
          >
           <polyline points="6 9 12 15 18 9" />
          </svg>
         </button>

         {/* Expanded content */}
         {isOpen && (
          <div className="px-5 pb-5 pl-16" style={{ animation: "fadeIn 0.2s ease-out" }}>
           <p className="text-[12px] leading-relaxed text-muted-foreground mb-4">{item.rationale}</p>

           {/* Openers - progressive disclosure */}
           <div className="space-y-2">
            <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-muted-foreground/70" style={monoFont}>How might I open this?</p>
            {item.openers.map((opener, idx) => (
             <div key={idx} className="bg-secondary/40 border-l-2 border-foreground/15 px-3 py-2.5 rounded-r-lg flex items-start gap-2">
              <p className="text-[12px] italic text-foreground/60 leading-relaxed flex-1">"{opener}"</p>
              <button
               onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(opener); setCopiedOpener(`${i}-${idx}`); setTimeout(() => setCopiedOpener(null), 1500); }}
               className="shrink-0 mt-0.5 transition-colors"
               style={{ all: "unset", cursor: "pointer", ...monoFont, fontSize: 8, letterSpacing: "0.1em", color: copiedOpener === `${i}-${idx}` ? "#27ae60" : "var(--muted-foreground)", padding: "2px 4px" }}
              >
               {copiedOpener === `${i}-${idx}` ? "COPIED" : "COPY"}
              </button>
             </div>
            ))}
           </div>

           {item.sources.length > 0 && (
            <div className="flex items-center gap-2 mt-3">
             {item.sources.map(s => (
              <span key={s} className="text-[9px] text-muted-foreground/70 bg-secondary px-2 py-0.5 rounded-full">{s}</span>
             ))}
            </div>
           )}
          </div>
         )}
        </div>
       );
      })}
     </div>

     {/* Footer CTA */}
     <div className="mt-8 flex items-center justify-between">
      <button
       onClick={onClose}
       className="text-[12px] text-muted-foreground/60 hover:text-muted-foreground transition-colors"
      >
       Back to team
      </button>
      <button
       onClick={onConfirm}
       className="px-6 py-3 rounded-xl text-[13px] font-semibold text-center transition-opacity hover:opacity-90"
       style={{ background: "#111827", color: "#fff" }}
      >
       I'm ready for this 1:1 →
      </button>
     </div>
    </div>
   </div>
  </div>
 );
};

const TeamHealthDashboard = ({ onMemberClick, drawerOpen = false, autoExpandDoug = false, postMeetingMode = false, feedbackPhase = "none" as "none" | "connie-feedback" | "both-feedback", onReady, onOpenAgenda }: { onMemberClick?: (name: string) => void; drawerOpen?: boolean; autoExpandDoug?: boolean; postMeetingMode?: boolean; feedbackPhase?: "none" | "connie-feedback" | "both-feedback"; onReady?: () => void; onOpenAgenda?: () => void }) => {
 const monoFont: React.CSSProperties = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };
 const [activeTeamKey, setActiveTeamKey] = useState(managerTeams[0].key);
 const [expandedMember, setExpandedMember] = useState<string | null>(autoExpandDoug ? "Doug Lim" : null);
 const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
 const [scheduledSlot, setScheduledSlot] = useState<string | null>(null);

 useEffect(() => {
  if (autoExpandDoug) setExpandedMember("Doug Lim");
 }, [autoExpandDoug]);

 const activeTeam = managerTeams.find(t => t.key === activeTeamKey) || managerTeams[0];
 const members = activeTeam.members;

 // Separate Doug (hero) from other members, sort rest by severity (attention → watch → healthy)
 const doug = members.find(m => m.name === "Doug Lim");
 const severityOrder: Record<string, number> = { attention: 0, watch: 1, healthy: 2 };
 const otherMembers = members
  .filter(m => m.name !== "Doug Lim")
  .sort((a, b) => severityOrder[getMemberSeverity(a)] - severityOrder[getMemberSeverity(b)]);

 const handleToggleMember = (name: string) => {
  if (expandedMember === name) { setExpandedMember(null); }
  else { setExpandedMember(name); onMemberClick?.(name); }
 };

 const handleTeamSwitch = (key: string) => {
  setActiveTeamKey(key);
  setExpandedMember(null);
 };

 /* ── Recharts data for widgets ── */
 // eNPS scale 1-10 (weekly team pulse average)
 const engagementData = [
  { week: "W1", score: 8.6 }, { week: "W2", score: 8.7 }, { week: "W3", score: 8.4 },
  { week: "W4", score: 8.2 }, { week: "W5", score: 8.0 }, { week: "W6", score: 7.7 },
  { week: "W7", score: 7.5 }, { week: "W8", score: 8.1 },
 ];

 // Emerging themes — words are the focus, each has a frequency label
 const feedbackThemes = [
  { theme: "Career growth", frequency: "Trending up", emoji: "📈", color: "#6366F1" },
  { theme: "Workload balance", frequency: "Recurring", emoji: "⚖️", color: "#F59E0B" },
  { theme: "Manager support", frequency: "New this month", emoji: "🆕", color: "#10B981" },
  { theme: "Recognition gaps", frequency: "Recurring", emoji: "🔄", color: "#EC4899" },
  { theme: "Team dynamics", frequency: "Fading", emoji: "📉", color: "#8B5CF6" },
 ];

 const recognitionData = [
  { month: "Oct", sent: 14, received: 18 },
  { month: "Nov", sent: 16, received: 15 },
  { month: "Dec", sent: 12, received: 11 },
  { month: "Jan", sent: 8, received: 7 },
  { month: "Feb", sent: 6, received: 5 },
  { month: "Mar", sent: 9, received: 8 },
 ];

 /* ── Render a single team member tile (Nadia's "things to keep in mind" style) ── */
 const renderMemberTile = (m: TeamMember) => {
  const severity = (postMeetingMode && m.name === "Doug Lim") ? "watch" as const : getMemberSeverity(m);
  const isExpanded = expandedMember === m.name;
  const dotColor = severityDotColor[severity];

  return (
   <div key={m.initials} className={`bg-card rounded-xl overflow-hidden transition-all duration-200 ${isExpanded ? "" : "hover:shadow-md"}`}>
    {/* Collapsed row — always visible */}
    <button
     onClick={() => handleToggleMember(m.name)}
     className="w-full text-left flex items-center gap-3 py-4 px-5 cursor-pointer group"
    >
     <PhotoAvatar initials={m.initials} name={m.name} size="w-9 h-9" />
     <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2">
       <span className="text-[14px] font-medium text-foreground leading-tight">{m.name}</span>
       <span className="text-[12px] text-muted-foreground">{m.role}</span>
      </div>
      <div className="text-[13px] text-muted-foreground leading-relaxed mt-0.5 line-clamp-1">{m.insight}</div>
     </div>
     <div className="flex items-center gap-2 shrink-0 ml-2">
      <div className="w-2 h-2 rounded-full" style={{ background: dotColor }} title={severity} />
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
       className="text-muted-foreground/65 transition-transform duration-300 shrink-0"
       style={{ transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)" }}
      ><polyline points="9 18 15 12 9 6" /></svg>
     </div>
    </button>

    {/* Expanded detail — pushes content down */}
    {isExpanded && m.details && (
     <div className="pb-5 px-5 pt-1" style={{ animation: "fadeIn 0.25s ease-out" }}>
      <div className="space-y-3">
       {/* Signal pills — theme-safe with AA+ contrast in both modes */}
       <div className="flex items-center gap-2 flex-wrap">
        {m.signals.map((s, i) => {
         // Map signal colors to accessible Tailwind chip classes
         const chipClass = s.color === "#e67e22"
          ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200"
          : s.color === "#f1c40f"
          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-200"
          : s.color === "#27ae60"
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200"
          : s.color === "#3498db"
          ? "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-200"
          : s.color === "#6C5CE7" || s.color === "#8B5CF6"
          ? "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200"
          : "bg-secondary text-foreground";
         return (
          <div key={i} className={`flex items-center gap-1.5 text-[12px] font-medium px-2.5 py-1 rounded-full ${chipClass}`}>
           <span className="w-1 h-1 rounded-full" style={{ background: s.color }} />
           {s.label}: {s.value}
          </div>
         );
        })}
       </div>

       {/* Detail blocks */}
       {m.details.map((d, i) => (
        <div key={i} className="flex gap-3">
         <div className="mt-0.5 text-muted-foreground/70 shrink-0">
          {d.icon && detailIconMap[d.icon] ? detailIconMap[d.icon] : detailIconMap.note}
         </div>
         <div className="min-w-0">
          <div className="text-[12px] font-medium text-muted-foreground mb-0.5">{d.label}</div>
          <div className="text-[13px] text-foreground/90 leading-relaxed">{d.content}</div>
         </div>
        </div>
       ))}

       {/* Upcoming 1:1 */}
       {m.upcoming1on1 && (
        <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground pt-1">
         <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary/40" />
         Next 1:1: {m.upcoming1on1}
        </div>
       )}
      </div>
     </div>
    )}
   </div>
  );
 };

 return (
  <div
   style={{ maxWidth: drawerOpen ? "100%" : undefined, transition: "max-width 0.35s cubic-bezier(0.4, 0, 0.2, 1)" }}
   className={drawerOpen ? "mx-auto" : "max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto"}
  >

   {/* ── Header — shared OrgHealthHeader ── */}
   <OrgHealthHeader title="Team Health" subtitle="Hi Connie, here's what needs attention:" onToggleLog={() => drawerBus.toggle()} />

   {/* ── Team segmented control ── */}
   <div className="mb-6">
    <div className="flex items-center rounded-lg border border-border overflow-hidden w-fit" role="tablist">
     {managerTeams.map((team) => (
      <button key={team.key} role="tab" aria-selected={activeTeamKey === team.key}
       onClick={() => handleTeamSwitch(team.key)}
       className={`px-4 py-2 text-[13px] font-medium transition-all duration-150 ${
        activeTeamKey === team.key ? "bg-primary/10 text-primary" : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"
       }`}
      >
       {team.label}
       <span className={`ml-2 text-[12px] ${activeTeamKey === team.key ? "text-primary/60" : "text-muted-foreground/70"}`}>{team.headcount}</span>
      </button>
     ))}
    </div>
   </div>

   {/* ── Hero tile: Doug (attention signal) ── */}
   {doug && (
    <div
     className="w-full bg-ai-tile rounded-2xl mb-6 overflow-hidden cursor-pointer group"
     onClick={() => handleToggleMember("Doug Lim")}
    >
     <div className="p-8">
      <div className="flex items-start gap-3 mb-5">
       <p className="text-[26px] font-semibold leading-snug text-ai-tile-foreground flex-1" style={{ fontFamily: "var(--font-editorial-wide)" }}>
        Quieter over the last 3 weeks. Career conversation from December still open.
       </p>
       <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        className="text-ai-tile-muted group-hover:text-ai-tile-foreground shrink-0 mt-2 transition-transform duration-300"
        style={{ transform: expandedMember === "Doug Lim" ? "rotate(90deg)" : "rotate(0deg)" }}
       ><polyline points="9 18 15 12 9 6" /></svg>
      </div>

      {/* Expanded detail inside hero */}
      {expandedMember === "Doug Lim" && (
       <div className="mb-5" style={{ animation: "fadeIn 0.25s ease-out" }}>
        <div className="text-[14px] leading-relaxed text-ai-tile-muted mb-4">
         Slack messages dropped ~40% starting Jan 14. Two 1:1s missed without rebooking. A career conversation from December has no documented follow-up. These signals converge — but the pattern suggests disengagement, not a performance gap.
        </div>
        <div className="p-4 rounded-xl border-l-[3px]" style={{ background: "rgba(230,126,34,0.08)", borderColor: "#e67e22" }}>
         <p className="text-[12px] font-medium tracking-[0.15em] uppercase text-ai-tile-muted mb-1" style={monoFont}>Recommended next step</p>
         <p className="text-[14px] leading-relaxed text-ai-tile-foreground/90 mb-3">Reconnect before it becomes a performance conversation. Lead with curiosity, not concern.</p>
         <button
          onClick={(e) => { e.stopPropagation(); setScheduleModalOpen(true); }}
          className="inline-flex items-center gap-2 text-[13px] font-medium px-4 py-2 rounded-lg transition-all duration-200"
          style={{ background: "rgba(255,255,255,0.1)", color: "hsl(var(--ai-tile-foreground))" }}
         >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          Schedule 1:1 with Doug
         </button>
        </div>
       </div>
      )}

      {/* Bottom row: avatar + info */}
      <div className="flex items-center gap-3">
       <PhotoAvatar initials="DL" name="Doug Lim" size="w-9 h-9" />
       <div>
        <div className="text-[15px] font-medium text-ai-tile-foreground">Doug Lim</div>
        <div className="text-[13px] text-ai-tile-muted">Software Engineer · 1:1 tomorrow at 10:00 AM</div>
       </div>
       <div className="ml-auto flex items-center gap-1.5">
        <div className="w-2 h-2 rounded-full" style={{ background: "#e67e22" }} />
        <span className="text-[12px] font-medium text-ai-tile-muted">Needs attention</span>
       </div>
      </div>
     </div>
    </div>
   )}

   {/* ── Team members: white card style like Nadia's "things to keep in mind" ── */}
   <div className="mb-3">
    <span className="text-[12px] font-medium uppercase tracking-wider text-muted-foreground block mb-2" style={monoFont}>YOUR TEAM</span>
   </div>
   <div className="space-y-3">
    {otherMembers.map(m => renderMemberTile(m))}
   </div>

   {/* ══════════════════════════════════════════════════════════
       WIDGETS — Apple-style data viz cards
       ══════════════════════════════════════════════════════════ */}
   <div className="mt-24">
    <span className="text-[12px] font-medium uppercase tracking-wider text-muted-foreground block mb-6" style={monoFont}>TEAM SIGNALS</span>

    <div className="grid grid-cols-2 gap-4 mb-4">
     {/* ── Engagement eNPS widget ── */}
     <div className="bg-card rounded-2xl p-6">
      <span className="text-[48px] font-bold text-foreground leading-none tracking-tight" style={{ fontFamily: "var(--font-editorial-wide)" }}>8.1</span>
      <div className="flex items-center gap-2 mt-2 mb-4">
       <span className="text-[14px] text-muted-foreground">Team eNPS</span>
       <span className="text-[12px] font-medium text-amber-500 dark:text-amber-400">↓ 0.5 over 8 wks</span>
      </div>
      <div className="h-[90px]">
       <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={engagementData} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
         <defs>
          <linearGradient id="engGrad" x1="0" y1="0" x2="0" y2="1">
           <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
           <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
          </linearGradient>
         </defs>
         <Area type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={2} fill="url(#engGrad)" dot={false} />
        </AreaChart>
       </ResponsiveContainer>
      </div>
     </div>

     {/* ── Recognition trends widget ── */}
     <div className="bg-card rounded-2xl p-6">
      <span className="text-[48px] font-bold text-foreground leading-none tracking-tight" style={{ fontFamily: "var(--font-editorial-wide)" }}>9</span>
      <div className="flex items-center gap-2 mt-2 mb-4">
       <span className="text-[14px] text-muted-foreground">Good Vibes this month</span>
       <span className="text-[12px] font-medium text-amber-500 dark:text-amber-400">↓ from 16</span>
      </div>
      <div className="h-[90px]">
       <ResponsiveContainer width="100%" height="100%">
        <BarChart data={recognitionData} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
         <Bar dataKey="sent" radius={[4, 4, 0, 0]} fill="#8B5CF6" opacity={0.85} />
         <Bar dataKey="received" radius={[4, 4, 0, 0]} fill="#8B5CF620" stroke="#8B5CF6" strokeWidth={1} />
        </BarChart>
       </ResponsiveContainer>
      </div>
      <div className="flex items-center gap-4 mt-3">
       <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ background: "#8B5CF6" }} /><span className="text-[12px] text-muted-foreground">Sent</span></div>
       <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-[#8B5CF6]" style={{ background: "#8B5CF620" }} /><span className="text-[12px] text-muted-foreground">Received</span></div>
      </div>
     </div>
    </div>

    {/* ── Emerging Themes widget (full width, word-focused) ── */}
    <div className="bg-card rounded-2xl p-6">
     <span className="text-[48px] font-bold text-foreground leading-none tracking-tight" style={{ fontFamily: "var(--font-editorial-wide)" }}>5</span>
     <div className="flex items-center gap-2 mt-2 mb-1">
      <span className="text-[14px] text-muted-foreground">Emerging themes this quarter</span>
     </div>
     <p className="text-[13px] text-muted-foreground mb-6">From pulse surveys, 1:1 notes, and Good Vibes</p>
     <div className="flex flex-wrap gap-3">
      {feedbackThemes.map((t, i) => (
       <div key={i} className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-border/60 bg-secondary/30 hover:bg-secondary/50 transition-colors">
        <span className="text-[18px]">{t.emoji}</span>
        <div>
         <span className="text-[14px] font-semibold text-foreground block leading-tight">{t.theme}</span>
         <span className="text-[12px] text-muted-foreground">{t.frequency}</span>
        </div>
       </div>
      ))}
     </div>
    </div>
   </div>

   {/* ─── Schedule time modal ─── */}
   {scheduleModalOpen && (
    <div
     className="fixed inset-0 z-50 flex items-center justify-center"
     style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", animation: "fadeIn 0.2s ease-out" }}
     onClick={() => setScheduleModalOpen(false)}
    >
     <div
      className="bg-card rounded-2xl shadow-2xl border border-border w-[420px] overflow-hidden"
      style={{ animation: "modalUp 0.25s ease-out" }}
      onClick={e => e.stopPropagation()}
     >
      <div className="px-6 pt-6 pb-4 border-b border-border">
       <div className="flex items-center justify-between mb-1">
        <h3 className="text-[15px] font-semibold text-card-foreground">Schedule 1:1 with Doug Lim</h3>
        <button onClick={() => setScheduleModalOpen(false)} className="p-2.5 rounded-lg hover:bg-secondary transition-colors">
         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/70"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
       </div>
       <p className="text-[12px] text-muted-foreground">Based on both your calendars, these times work.</p>
      </div>
      <div className="px-6 py-4 space-y-2">
       <p className="text-[12px] font-medium tracking-[0.2em] uppercase text-muted-foreground mb-3" style={monoFont}>Suggested times</p>
       {[
        { day: "Tomorrow", time: "10:00 - 10:30 AM", note: "Both calendars open" },
        { day: "Thursday", time: "2:00 - 2:30 PM", note: "After standup" },
        { day: "Friday", time: "11:00 - 11:30 AM", note: "Quiet morning slot" },
       ].map((slot, i) => (
        <button key={i}
         onClick={() => {
          setScheduledSlot(`${slot.day} · ${slot.time}`);
          setScheduleModalOpen(false);
          if (onOpenAgenda) onOpenAgenda();
         }}
         className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-border hover:border-foreground/12 hover:bg-foreground/[0.02] transition-all text-left group"
        >
         <div>
          <span className="text-[13px] font-medium text-card-foreground">{slot.day}</span>
          <span className="text-[13px] text-muted-foreground ml-2">{slot.time}</span>
         </div>
         <span className="text-[12px] text-muted-foreground group-hover:text-muted-foreground transition-colors">{slot.note}</span>
        </button>
       ))}
      </div>
      <div className="px-6 pb-5 pt-2 flex justify-end">
       <button onClick={() => setScheduleModalOpen(false)} className="text-[12px] text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5">Cancel</button>
      </div>
     </div>
    </div>
   )}

  </div>
 );
};

// ─────────────────────────────────────────────────────────────────────────────
// Prep Brief Drawer- slides in from the right showing the 1:1 prep brief
// Restyled to use Tailwind/design system tokens
// ─────────────────────────────────────────────────────────────────────────────


// ─────────────────────────────────────────────────────────────────────────────
// Slack Toast- notification overlay that appears over the My Teams dashboard
// Mimics a macOS Slack notification toast
// ─────────────────────────────────────────────────────────────────────────────

/**
 * SlackToast — realistic macOS Slack notification
 * Real Slack desktop notifications show: app icon, workspace/channel name,
 * sender name, message text, and an optional unfurled link preview (title + description).
 * No interactive elements — just a clickable surface that opens Slack.
 */
const SlackToast = ({ onOpen, onDismiss, variant = "connie" }: { onOpen: () => void; onDismiss: () => void; variant?: "connie" | "doug" }) => {
 const isDougVariant = variant === "doug";
 return (
 <div
  onClick={onOpen}
  role="button"
  style={{
   position: "fixed",
   top: 62, // offset below bell (bell sits at top: 16, height ~32px, gap ~14px)
   right: 24,
   zIndex: 500,
   width: 365,
   borderRadius: 14,
   overflow: "hidden",
   fontFamily: sans,
   cursor: "pointer",
   animation: "slideIn 0.35s ease-out",
   /* macOS notification style — frosted glass with subtle shadow */
   background: "rgba(255,255,255,0.92)",
   backdropFilter: "blur(20px)",
   WebkitBackdropFilter: "blur(20px)",
   boxShadow: "0 4px 24px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06)",
  }}
 >
  <div style={{ padding: "12px 14px" }}>
   {/* Header row: Slack icon, app name, timestamp, close */}
   <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
    <div style={{
     width: 20, height: 20, borderRadius: 5,
     background: "#4a154b",
     display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    }}>
     <span style={{ color: "#fff", fontSize: 12, fontWeight: 700 }}>S</span>
    </div>
    <span style={{ fontSize: 13, fontWeight: 600, color: "#1d1c1d", flex: 1 }}>Slack</span>
    <span style={{ fontSize: 12, color: "#999" }}>now</span>
    <button
     onClick={(e) => { e.stopPropagation(); onDismiss(); }}
     style={{
      all: "unset", cursor: "pointer",
      fontSize: 14, color: "#bbb", lineHeight: 1,
      width: 18, height: 18,
      display: "flex", alignItems: "center", justifyContent: "center",
      borderRadius: 4,
     }}
    >✕</button>
   </div>

   {/* Sender + channel */}
   <div style={{ fontSize: 13, fontWeight: 600, color: "#1d1c1d", marginBottom: 2 }}>
    {isDougVariant ? "#workleap-nudges" : "Workleap"}
   </div>

   {/* Message body — plain text only, no unfurl card */}
   <div style={{ fontSize: 13, color: "#444", lineHeight: 1.5 }}>
    {isDougVariant
     /* Factual, no question mark — action implied by tap (Apple HIG) */
     ? "1:1 with Connie · Tomorrow 10 AM · Talking points ready to add"
     /* State the situation, not an instruction (Slack notification best practice) */
     : "Doug may be disengaging — 3 signals converging this week"
    }
   </div>
  </div>
 </div>
 );
};

/**
 * SlackFeedbackToast — realistic macOS Slack notification sequence
 * Phase 1: Post-meeting nudge from Workleap bot ("Your 1:1 just wrapped up")
 * Phase 2: Confirmation that notes were saved (simulates Slack bot reply)
 * Phase 3: Doug's reflection arrives as a new notification
 *
 * Real Slack notifications are read-only. Interactive elements (checkboxes,
 * textareas, buttons) only exist inside the Slack app itself, not in macOS toasts.
 */
const SlackFeedbackToast = ({ onComplete }: { onComplete: () => void }) => {
 const [phase, setPhase] = useState<"connie" | "submitted" | "doug-arrives">("connie");

 const handleClick = () => {
  if (phase === "connie") {
   setPhase("submitted");
   // Simulate Doug's reflection arriving after a short delay
   setTimeout(() => setPhase("doug-arrives"), 2500);
  } else if (phase === "doug-arrives") {
   onComplete();
  }
 };

 return (
  <div
   onClick={handleClick}
   role="button"
   style={{
    position: "fixed", top: 24, right: 24, zIndex: 500, width: 365,
    borderRadius: 14, overflow: "hidden", fontFamily: sans, cursor: "pointer",
    animation: "slideIn 0.35s ease-out",
    background: "rgba(255,255,255,0.92)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    boxShadow: "0 4px 24px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06)",
   }}
  >
   <div style={{ padding: "12px 14px" }}>
    {/* Header row */}
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
     <div style={{ width: 20, height: 20, borderRadius: 5, background: "#4a154b", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <span style={{ color: "#fff", fontSize: 12, fontWeight: 700 }}>S</span>
     </div>
     <span style={{ fontSize: 13, fontWeight: 600, color: "#1d1c1d", flex: 1 }}>Slack</span>
     <span style={{ fontSize: 12, color: "#999" }}>now</span>
    </div>

    {/* Sender */}
    <div style={{ fontSize: 13, fontWeight: 600, color: "#1d1c1d", marginBottom: 2 }}>Workleap</div>

    {phase === "connie" && (
     <>
      <div style={{ fontSize: 13, color: "#444", lineHeight: 1.5, marginBottom: 8 }}>
       Your 1:1 with Doug just wrapped up. I've saved "Follow up on career path next steps" to your next agenda.
      </div>
      <div style={{ borderLeft: "3px solid #4a154b", paddingLeft: 10, marginLeft: 2 }}>
       <div style={{ fontSize: 13, fontWeight: 600, color: "#4a154b" }}>Post-meeting summary ready</div>
       <div style={{ fontSize: 12, color: "#888", lineHeight: 1.45, marginTop: 2 }}>
        Tap to add notes in Slack →
       </div>
      </div>
     </>
    )}

    {phase === "submitted" && (
     <div style={{ animation: "fadeIn 0.3s ease-out" }}>
      <div style={{ fontSize: 13, color: "#444", lineHeight: 1.5 }}>
       ✓ Notes saved. Career path follow-up is at the top of your next 1:1 prep with Doug.
      </div>
      <div style={{ fontSize: 12, color: "#999", marginTop: 6, lineHeight: 1.5 }}>
       Waiting for Doug's reflection…
      </div>
     </div>
    )}

    {phase === "doug-arrives" && (
     <div style={{ animation: "fadeIn 0.3s ease-out" }}>
      <div style={{ fontSize: 13, color: "#444", lineHeight: 1.5, marginBottom: 8 }}>
       Doug shared his meeting reflection.
      </div>
      <div style={{ borderLeft: "3px solid #f1c40f", paddingLeft: 10, marginLeft: 2 }}>
       <div style={{ fontSize: 13, fontWeight: 600, color: "#b8960c" }}>Doug's take</div>
       <div style={{ fontSize: 12, color: "#888", lineHeight: 1.45, marginTop: 2 }}>
        "There's more I want to come back to" — career path raised but not resolved.
       </div>
      </div>
     </div>
    )}
   </div>
  </div>
 );
};

// ─────────────────────────────────────────────────────────────────────────────
// Notification system — bell affordance + persona-specific toasts + email modal
// ─────────────────────────────────────────────────────────────────────────────

/** Outlook-style macOS notification toast — agent-generated org risk finding (WP-9182) */
const OutlookToast = ({ onClick, onDismiss }: { onClick: () => void; onDismiss: () => void }) => (
 <div
  onClick={onClick}
  role="button"
  style={{
   width: 365, borderRadius: 14, overflow: "hidden", fontFamily: sans, cursor: "pointer",
   background: "rgba(255,255,255,0.93)",
   backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
   boxShadow: "0 4px 24px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06)",
   animation: "slideIn 0.35s ease-out",
  }}
 >
  <div style={{ padding: "12px 14px" }}>
   <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
    {/* Outlook app icon */}
    <div style={{ width: 20, height: 20, borderRadius: 4, background: "#0078D4", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
     <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
      <rect x="0.5" y="0.5" width="11" height="9" rx="1" stroke="white" strokeWidth="1"/>
      <path d="M0.5 3l5.5 3.5 5.5-3.5" stroke="white" strokeWidth="1" strokeLinecap="round"/>
     </svg>
    </div>
    <span style={{ fontSize: 13, fontWeight: 600, color: "#1d1c1d", flex: 1 }}>Outlook</span>
    <span style={{ fontSize: 12, color: "#999" }}>now</span>
    <button
     onClick={(e) => { e.stopPropagation(); onDismiss(); }}
     style={{ all: "unset", cursor: "pointer", fontSize: 14, color: "#bbb", lineHeight: 1, width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 4 }}
    >✕</button>
   </div>
   {/* Sender: Workleap agent */}
   <div style={{ fontSize: 13, fontWeight: 600, color: "#1d1c1d", marginBottom: 2 }}>Workleap</div>
   {/* Subject preview — specific named finding, ≤75 chars, no imperative */}
   <div style={{ fontSize: 13, color: "#444", lineHeight: 1.5 }}>Retention risk · Engineering · 2 reporting lines</div>
  </div>
 </div>
);

/** Workleap HRIS notification toast — new role added */
const WorkleapHRISToast = ({ onClick, onDismiss }: { onClick: () => void; onDismiss: () => void }) => (
 <div
  onClick={onClick}
  role="button"
  style={{
   width: 365, borderRadius: 14, overflow: "hidden", fontFamily: sans, cursor: "pointer",
   background: "rgba(255,255,255,0.93)",
   backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
   boxShadow: "0 4px 24px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06)",
   animation: "slideIn 0.48s ease-out", // staggered slightly after Outlook
  }}
 >
  <div style={{ padding: "12px 14px" }}>
   <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
    {/* Workleap "W" mark */}
    <div style={{ width: 20, height: 20, borderRadius: 4, background: "#2545FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
     <span style={{ color: "#fff", fontSize: 10, fontWeight: 800, letterSpacing: "-0.5px" }}>W</span>
    </div>
    <span style={{ fontSize: 13, fontWeight: 600, color: "#1d1c1d", flex: 1 }}>Workleap</span>
    <span style={{ fontSize: 12, color: "#999" }}>now</span>
    <button
     onClick={(e) => { e.stopPropagation(); onDismiss(); }}
     style={{ all: "unset", cursor: "pointer", fontSize: 14, color: "#bbb", lineHeight: 1, width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 4 }}
    >✕</button>
   </div>
   <div style={{ fontSize: 13, fontWeight: 600, color: "#1d1c1d", marginBottom: 2 }}>New hire added via HRIS</div>
   {/* State the fact + readiness — no imperative "Review" */}
   <div style={{ fontSize: 13, color: "#444", lineHeight: 1.5 }}>
    Jordan Martinez · Team Lead · Engineering
    <span style={{ display: "block", color: "#2545FF", fontWeight: 500, marginTop: 1 }}>Onboarding plan ready</span>
   </div>
  </div>
 </div>
);

/**
 * OutlookEmailModal — full Outlook Web App-style email modal
 * Opens when the Outlook toast is clicked.
 * Content: Elena Park (VP Eng) asking Nadia to review Jordan's onboarding plan.
 */
const OutlookEmailModal = ({ onClose, onNavigate, onDownloadBriefing }: { onClose: () => void; onNavigate?: () => void; onDownloadBriefing?: () => void }) => (
 <div
  onClick={onClose}
  style={{
   position: "fixed", inset: 0, zIndex: 600,
   background: "rgba(0,0,0,0.45)",
   display: "flex", alignItems: "center", justifyContent: "center",
   animation: "fadeIn 0.2s ease-out",
  }}
 >
  <div
   onClick={(e) => e.stopPropagation()}
   style={{
    width: 560, maxHeight: "82vh",
    background: "#fff", borderRadius: 8,
    overflow: "hidden",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
    display: "flex", flexDirection: "column",
    animation: "modalUp 0.25s ease-out",
   }}
  >
   {/* ── Outlook chrome: top nav bar ── */}
   <div style={{ background: "#0078D4", height: 46, display: "flex", alignItems: "center", gap: 12, padding: "0 16px", flexShrink: 0 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
     <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
      <rect x="0.5" y="0.5" width="17" height="13" rx="1.5" stroke="rgba(255,255,255,0.8)" strokeWidth="1"/>
      <path d="M0.5 4.5l8.5 5 8.5-5" stroke="rgba(255,255,255,0.8)" strokeWidth="1.2" strokeLinecap="round"/>
     </svg>
     <span style={{ fontFamily: sans, fontSize: 14, fontWeight: 600, color: "#fff", letterSpacing: "-0.01em" }}>Outlook</span>
    </div>
    {/* Ghost search bar */}
    <div style={{ flex: 1, margin: "0 16px", height: 28, background: "rgba(255,255,255,0.15)", borderRadius: 4, display: "flex", alignItems: "center", padding: "0 12px" }}>
     <span style={{ fontFamily: sans, fontSize: 12, color: "rgba(255,255,255,0.55)" }}>Search mail and people</span>
    </div>
    <button
     onClick={onClose}
     style={{ all: "unset", cursor: "pointer", color: "rgba(255,255,255,0.75)", fontSize: 18, lineHeight: 1, padding: "4px 8px", borderRadius: 4, marginLeft: 4 }}
    >✕</button>
   </div>

   {/* ── Email reading pane — no sidebar ── */}
   <div style={{ flex: 1, overflow: "auto", background: "#fff" }}>

    {/* Email header */}
    <div style={{ padding: "20px 28px 16px", borderBottom: "1px solid #f0f0f0" }}>
     {/* Subject — front-loaded, ≤40 chars */}
     <h2 style={{ fontFamily: sans, fontSize: 17, fontWeight: 600, color: "#1d1c1d", margin: "0 0 16px", lineHeight: 1.35 }}>
      Flight risk: 3 roles in Engineering
     </h2>
     {/* Sender row */}
     <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
      <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#2545FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
       <span style={{ color: "#fff", fontSize: 16, fontWeight: 800, letterSpacing: "-0.5px" }}>W</span>
      </div>
      <div style={{ flex: 1 }}>
       <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontFamily: sans, fontSize: 14, fontWeight: 600, color: "#1d1c1d" }}>Workleap</span>
        <span style={{ fontFamily: mono, fontSize: 10, color: "#999", letterSpacing: "0.03em", background: "#f0f0f0", padding: "2px 6px", borderRadius: 3 }}>AGENT</span>
       </div>
       <div style={{ fontSize: 12, color: "#999", marginTop: 2 }}>
        To: <span style={{ color: "#0078D4" }}>Nadia Rousseau</span> · Mon, Mar 30, 2026 · 9:47 AM
       </div>
      </div>
      {/* Reply / Forward — decorative */}
      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
       {["Reply", "Forward"].map(label => (
        <button key={label} style={{
         all: "unset", cursor: "pointer",
         padding: "5px 12px", borderRadius: 3,
         border: "1px solid #d0d0d0",
         fontFamily: sans, fontSize: 12, color: "#444",
         background: "#fafafa",
        }}>{label}</button>
       ))}
      </div>
     </div>
    </div>

    {/* Email body — BLUF, ~60 words, no callout block or stat grid */}
    <div style={{ padding: "22px 28px 32px", fontFamily: sans, fontSize: 14, color: "#333", lineHeight: 1.75 }}>
     <p style={{ margin: "0 0 14px" }}>Hi Nadia,</p>
     <p style={{ margin: "0 0 14px" }}>
      Three people in critical Engineering roles are showing simultaneous flight risk signals across two reporting lines — Infra and Platform. Individually, each team looks stable. Together, the pattern is different.
     </p>
     <p style={{ margin: "0 0 28px" }}>
      I've prepared the full finding and a shareable leadership briefing. It's ready to review now.
     </p>
     {/* CTA row — secondary "Download briefing" left, primary "Open in Workleap" right */}
     <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
      {onDownloadBriefing && (
       <button
        onClick={onDownloadBriefing}
        style={{
         all: "unset", cursor: "pointer",
         display: "inline-block",
         padding: "10px 20px", borderRadius: 4,
         background: "transparent", color: "#444",
         border: "1px solid #d0d0d0",
         fontFamily: sans, fontSize: 13, fontWeight: 500,
        }}
       >
        ↓ Download briefing
       </button>
      )}
      {onNavigate && (
       <button
        onClick={onNavigate}
        style={{
         all: "unset", cursor: "pointer",
         display: "inline-block",
         padding: "10px 28px", borderRadius: 4,
         background: "#2545FF", color: "#fff",
         fontFamily: sans, fontSize: 13, fontWeight: 600,
        }}
       >
        Open in Workleap →
       </button>
      )}
     </div>
    </div>

   </div>
  </div>
 </div>
);

const FloatingCommandBar = () => {
 const [isOpen, setIsOpen] = useState(false);
 const [input, setInput] = useState("");
 const [messages, setMessages] = useState<{ id: string; role: "user" | "assistant"; content: string }[]>([]);
 const [isTyping, setIsTyping] = useState(false);
 const inputRef = useRef<HTMLInputElement>(null);
 const barRef = useRef<HTMLDivElement>(null);
 const messagesEndRef = useRef<HTMLDivElement>(null);
 const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

 useEffect(() => {
  if (isOpen) {
   const timer = setTimeout(() => inputRef.current?.focus(), 350);
   return () => clearTimeout(timer);
  }
 }, [isOpen]);

 useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
 }, [messages, isTyping]);

 useEffect(() => {
  const handler = (e: KeyboardEvent) => {
   if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setIsOpen(prev => !prev); }
   if (e.key === "Escape" && isOpen) { e.preventDefault(); setIsOpen(false); }
  };
  window.addEventListener("keydown", handler);
  return () => window.removeEventListener("keydown", handler);
 }, [isOpen]);

 useEffect(() => {
  if (!isOpen) return;
  const handler = (e: MouseEvent) => {
   if (barRef.current && !barRef.current.contains(e.target as Node)) setIsOpen(false);
  };
  document.addEventListener("mousedown", handler);
  return () => document.removeEventListener("mousedown", handler);
 }, [isOpen]);

 const handleSubmit = (text: string) => {
  if (!text.trim() || isTyping) return;
  setMessages(prev => [...prev, { id: `user-${Date.now()}`, role: "user", content: text.trim() }]);
  setInput("");
  setIsTyping(true);
  setTimeout(() => {
   setMessages(prev => [...prev, { id: `ai-${Date.now()}`, role: "assistant", content: `I found some insights about "${text.trim()}". This is a prototype response.` }]);
   setIsTyping(false);
  }, 800 + Math.random() * 400);
 };

 return (
  <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-8">
   <div ref={barRef} className={`pointer-events-auto flex flex-col items-stretch w-full max-w-3xl ${isOpen ? "gap-2" : ""}`}>
    {isOpen && messages.length > 0 && (
     <div className="overflow-hidden rounded-2xl border border-foreground/[0.06] bg-card/80 dark:bg-card/60 backdrop-blur-2xl shadow-2xl">
      <div className="max-h-[420px] overflow-y-auto px-5 py-5">
       <div className="space-y-5">
        {messages.map(msg => (
         <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
          {msg.role === "assistant" && (
           <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4D6BFF]/10">
            <Sparkles className="h-4 w-4 text-[#4D6BFF]" />
           </div>
          )}
          <div className={`max-w-[80%] text-[15px] leading-[1.65] rounded-2xl px-4 py-3 ${
           msg.role === "assistant" ? "rounded-tl-md bg-secondary/70 dark:bg-white/[0.06] text-foreground/85" : "rounded-tr-md bg-[#4D6BFF] text-white"
          }`}>{msg.content}</div>
         </div>
        ))}
        {isTyping && (
         <div className="flex items-start gap-3">
          <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4D6BFF]/10">
           <Sparkles className="h-4 w-4 animate-pulse text-[#4D6BFF]" />
          </div>
          <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-secondary/70 dark:bg-white/[0.06] px-4 py-4">
           <span className="h-2 w-2 animate-bounce rounded-full bg-foreground/25" style={{ animationDelay: "0ms" }} />
           <span className="h-2 w-2 animate-bounce rounded-full bg-foreground/25" style={{ animationDelay: "150ms" }} />
           <span className="h-2 w-2 animate-bounce rounded-full bg-foreground/25" style={{ animationDelay: "300ms" }} />
          </div>
         </div>
        )}
        <div ref={messagesEndRef} />
       </div>
      </div>
     </div>
    )}
    <div style={{ transition: `max-width 300ms ${ease}` }} className={`mx-auto w-full ${isOpen ? "max-w-full" : "max-w-[340px]"}`}>
     <form
      onSubmit={e => { e.preventDefault(); handleSubmit(input); }}
      onClick={() => { if (!isOpen) setIsOpen(true); }}
      style={{ borderRadius: isOpen ? "1rem" : "9999px", transition: `border-radius 300ms ${ease}, padding 300ms ${ease}, background-color 150ms ${ease}, border-color 150ms ${ease}, box-shadow 150ms ${ease}, transform 75ms ${ease}` }}
      className={`relative flex items-center w-full h-14 border border-foreground/[0.12] bg-background/95 dark:bg-[#1a1f2e]/95 backdrop-blur-xl shadow-xl shadow-black/[0.08] dark:shadow-black/30 gap-3 ${
       isOpen ? "px-3" : "px-5 cursor-pointer hover:shadow-2xl hover:bg-background dark:hover:bg-[#1a1f2e] hover:border-[#4D6BFF]/30 hover:scale-[1.02]"
      }`}
     >
      <div className="flex flex-1 items-center gap-3 min-w-0 px-1">
       <Sparkles style={{ transition: `color 300ms ${ease}` }} className={`h-5 w-5 shrink-0 ${isOpen ? "text-[#4D6BFF]/50" : "text-[#4D6BFF]"}`} />
       <input ref={inputRef} type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Ask Workleap anything..." disabled={isTyping || !isOpen}
        style={{ transition: `color 300ms ${ease}` }}
        className={`flex-1 min-w-0 bg-transparent text-base focus:outline-none disabled:opacity-100 ${
         isOpen ? "text-foreground placeholder:text-foreground/30 cursor-text" : "text-foreground/70 placeholder:text-foreground/70 cursor-pointer pointer-events-none"
        }`}
       />
      </div>
      <div style={{ transition: `max-width 250ms ${ease}, opacity 200ms ${ease}` }} className={`flex items-center overflow-clip shrink-0 ${isOpen ? "max-w-0 opacity-0" : "max-w-[60px] opacity-100"}`}>
       <kbd className="whitespace-nowrap rounded-md border border-foreground/[0.1] bg-foreground/[0.04] dark:bg-black/[0.2] px-2 py-1 text-[11px] font-medium text-muted-foreground">⌘K</kbd>
      </div>
      <div style={{ transition: `max-width 250ms ${ease}, opacity 200ms ${ease}` }} className={`overflow-hidden shrink-0 ${isOpen ? "max-w-[40px] opacity-100" : "max-w-0 opacity-0"}`}>
       <button type="submit" disabled={!input.trim() || isTyping} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4D6BFF] text-white transition-colors hover:bg-[#4D6BFF]/90 disabled:opacity-30 disabled:hover:bg-[#4D6BFF]">
        <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
       </button>
      </div>
     </form>
    </div>
   </div>
  </div>
 );
};

const WLNextLayout = ({
 persona, activeNav = "home", children, onNavigate, onPersonaChange, expandedSections, setExpandedSections,
 // Notification system props — passed from App so state resets on persona switch
 notifOpen = false, onNotifToggle, onNotifAction,
 nadiaEmailOpen = false, onNadiaEmailOpen, onNadiaEmailClose,
 onNadiaDownloadBriefing,
}: {
 persona: Persona; activeNav?: string; children: React.ReactNode;
 onNavigate?: (target: string) => void; onPersonaChange?: (p: Persona) => void;
 expandedSections: Record<string, boolean>; setExpandedSections: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
 notifOpen?: boolean; onNotifToggle?: () => void; onNotifAction?: (action: string) => void;
 nadiaEmailOpen?: boolean; onNadiaEmailOpen?: () => void; onNadiaEmailClose?: () => void;
 onNadiaDownloadBriefing?: () => void;
}) => (
 <div className="flex h-screen bg-atmosphere theme-transition">
  {/* Floating sidebar — padded so it appears as a card on the atmosphere background */}
  <div className="p-2 z-10 shrink-0">
   <MeetingSidebar persona={persona} activeNav={activeNav} onNavigate={onNavigate} onPersonaChange={onPersonaChange} expandedSections={expandedSections} setExpandedSections={setExpandedSections} />
  </div>
  <div className="relative flex-1 overflow-auto pt-16 md:pt-8 pb-28 pl-4 md:pl-8 pr-4 md:pr-8">
   {children}
  </div>

  {/* ── Notification bell — fixed upper-right, co-located with toasts ── */}
  {/* Toasts appear directly below at top: 62, so bell and toasts read as one unit */}
  <div style={{ position: "fixed", top: 16, right: 20, zIndex: 450 }}>
   <button
    onClick={onNotifToggle}
    title="Notifications"
    style={{
     all: "unset", cursor: "pointer",
     position: "relative",
     width: 32, height: 32, borderRadius: 8,
     background: notifOpen ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.80)",
     backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
     border: "1px solid rgba(0,0,0,0.09)",
     boxShadow: notifOpen
      ? "0 2px 12px rgba(0,0,0,0.14), 0 0 0 2px rgba(37,69,255,0.15)"
      : "0 1px 6px rgba(0,0,0,0.09)",
     display: "flex", alignItems: "center", justifyContent: "center",
     color: notifOpen ? "#2545FF" : "#555",
     transition: "all 0.15s ease",
    }}
   >
    {/* Bell SVG icon */}
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
     <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
     <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
    {/* Red notification dot — always shown (unread state) */}
    {!notifOpen && (
     <div style={{
      position: "absolute", top: -3, right: -3,
      width: 9, height: 9, borderRadius: "50%",
      background: "#ef4444",
      border: "1.5px solid #fff",
     }} />
    )}
   </button>
  </div>

  {/* ── Persona-specific notification toasts — upper-right column ── */}
  {notifOpen && persona === "nadia" && (
   <div style={{
    position: "fixed", top: 62, right: 24, zIndex: 500,
    display: "flex", flexDirection: "column", gap: 10,
   }}>
    <OutlookToast
     onClick={() => { onNadiaEmailOpen?.(); }}
     onDismiss={() => onNotifToggle?.()}
    />
    <WorkleapHRISToast
     onClick={() => { onNotifAction?.("nadia-directory"); onNotifToggle?.(); }}
     onDismiss={() => onNotifToggle?.()}
    />
   </div>
  )}
  {notifOpen && persona === "connie" && (
   <SlackToast
    onOpen={() => { onNotifAction?.("connie-slack"); onNotifToggle?.(); }}
    onDismiss={() => onNotifToggle?.()}
    variant="connie"
   />
  )}
  {notifOpen && persona === "doug" && (
   <SlackToast
    onOpen={() => { onNotifAction?.("doug-slack"); onNotifToggle?.(); }}
    onDismiss={() => onNotifToggle?.()}
    variant="doug"
   />
  )}

  {/* ── Nadia's Outlook email modal ── */}
  {nadiaEmailOpen && (
   <OutlookEmailModal
    onClose={() => onNadiaEmailClose?.()}
    onNavigate={() => { onNadiaEmailClose?.(); onNotifAction?.("nadia-directory"); }}
    onDownloadBriefing={onNadiaDownloadBriefing}
   />
  )}
 </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Shared components
// ─────────────────────────────────────────────────────────────────────────────
// SignalPoint- expandable signal with optional response buttons (available for future use)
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

// Workleap bot message row- uses Slack-style avatar and APP badge
const SlackBotRow = ({ time, children }: { time: string; children: React.ReactNode }) => (
 <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
  {/* Workleap avatar- purple with W */}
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


// Dead step components removed (_Step1Slack, _Step3Agenda, _Step4FollowUp)
// These were replaced by SlackToast overlay, SharedAgenda, and SlackFeedbackToast

// ─────────────────────────────────────────────────────────────────────────────
// IC FLOW- DOUG'S PERSPECTIVE
// ─────────────────────────────────────────────────────────────────────────────

// IC STEP: Doug surfaces talking points (styled to match Connie's AgendaModal)
const DStep2Surface = ({ onAdvance, onBack, onGoToProfile }: { onAdvance: () => void; onBack?: () => void; onGoToProfile?: () => void }) => {
 const monoFont: React.CSSProperties = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };
 const [added, setAdded] = useState([false, false, false]);
 const add = (i: number) => setAdded(a => a.map((v, j) => j === i ? true : v));
 const [shared, setShared] = useState([true, false, false]);
 const toggleShare = (i: number) => setShared(s => s.map((v, j) => j === i ? !v : v));
 const [customTopics, setCustomTopics] = useState<{ text: string; shared: boolean }[]>([]);
 const [draftTopic, setDraftTopic] = useState("");

 const addCustom = () => {
  if (draftTopic.trim()) {
   setCustomTopics(prev => [...prev, { text: draftTopic.trim(), shared: true }]);
   setDraftTopic("");
  }
 };
 const toggleCustomShare = (i: number) => setCustomTopics(prev => prev.map((t, j) => j === i ? { ...t, shared: !t.shared } : t));
 const removeCustom = (i: number) => setCustomTopics(prev => prev.filter((_, j) => j !== i));

 const suggestions = [
  { text: "Follow up on the career path conversation from December", context: "You raised your career path in your Dec 3 1:1. No follow-up was documented. This might still be unresolved for you." },
  { text: "I've been feeling like my work hasn't been getting noticed lately", context: "No recognition sent or received in 6 weeks. You're not alone - recognition is lighter across the team right now." },
  { text: "I'd like some clarity on where I stand and what's next for me", context: "Your last career check-in was in December. Getting alignment now can help shape your next quarter." },
 ];

 const hasItems = suggestions.some((_, i) => added[i]) || customTopics.length > 0;

 return (
  <div>
   <div>
    <div className="max-w-[680px] mx-auto pb-32">
     {/* Breadcrumb */}
     <div className="flex items-center gap-2 mb-6 text-[13px]">
      {onGoToProfile && (
       <>
        <button onClick={onGoToProfile} className="text-muted-foreground hover:text-foreground transition-colors">My 1:1s</button>
        <span className="text-muted-foreground/50">›</span>
       </>
      )}
      <span className="text-foreground font-medium">Prep</span>
      {onBack && (
       <div className="ml-auto">
        <button
         onClick={onBack}
         className="p-2 rounded-xl border border-border hover:bg-secondary transition-colors"
         aria-label="Back to dashboard"
        >
         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
       </div>
      )}
     </div>

     {/* Header */}
     <div className="mb-8">
      <p className="text-[12px] font-medium tracking-[0.2em] uppercase text-muted-foreground/70 mb-2" style={monoFont}>
       Your 1:1 prep
      </p>
      <h1 className="text-[28px] font-semibold tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>
       1:1 with Connie Torres
      </h1>
      <p className="text-[13px] text-muted-foreground mt-1">Tomorrow · 10:00 AM · 30 min</p>
     </div>

     {/* Sync indicator */}
     <div className="flex items-center gap-2 mb-6 px-1">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/65">
       <path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
      </svg>
      <span className="text-[11px] text-muted-foreground/70">Synced from <span className="font-medium text-muted-foreground/70">Notion · 1:1 with Connie</span></span>
     </div>

     {/* Context strip - Workleap remembers */}
     <div className="p-4 rounded-xl bg-[hsl(var(--primary)/0.06)] border-l-[3px] border-primary mb-8">
      <p className="text-[9px] font-semibold tracking-[0.18em] uppercase text-primary mb-1.5" style={monoFont}>Workleap remembers</p>
      <p className="text-[12px] leading-relaxed text-foreground/80">
       You raised your career path in your Dec 3 1:1. No follow-up was documented. This might still be unresolved for you.
      </p>
      <button
       onClick={() => add(0)}
       disabled={added[0]}
       className={`mt-2 text-[12px] font-semibold transition-colors ${added[0] ? "text-[#27ae60]" : "text-foreground hover:text-foreground/70"}`}
      >
       {added[0] ? "Added to your list" : "Add this to your agenda →"}
      </button>
     </div>

     {/* Suggestion cards */}
     <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-muted-foreground/70 mb-3" style={monoFont}>
      Things that might be on your mind
     </p>
     <div className="space-y-3 mb-8">
      {suggestions.slice(1).map((s, i) => {
       const idx = i + 1;
       const isAdded = added[idx];
       return (
        <div key={i} className="border border-border rounded-xl bg-card overflow-hidden transition-all duration-200">
         <div className="p-5 flex items-start gap-4">
          <div className="flex-1 min-w-0">
           <p className={`text-[14px] font-medium transition-colors ${isAdded ? "text-muted-foreground" : "text-card-foreground"}`}>{s.text}</p>
           <p className="text-[11px] leading-snug text-muted-foreground/60 mt-1.5">{s.context}</p>
          </div>
          <button
           onClick={() => add(idx)}
           disabled={isAdded}
           className={`shrink-0 text-[9px] font-medium tracking-[0.1em] uppercase px-3 py-1.5 rounded-lg border transition-all ${
            isAdded
             ? "border-[#27ae60]/30 text-[#27ae60] bg-[#27ae6010]"
             : "border-border text-foreground hover:bg-secondary cursor-pointer"
           }`}
           style={monoFont}
          >
           {isAdded ? "Added" : "+ Add"}
          </button>
         </div>
        </div>
       );
      })}
     </div>

     {/* Your agenda - assembled items */}
     <div className="mb-8">
      <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-muted-foreground/70 mb-3" style={monoFont}>
       Your agenda
      </p>

      <div className="space-y-3">
       {/* Suggested items that were added */}
       {suggestions.map((s, i) => added[i] ? (
        <div key={`s-${i}`} className="border border-border rounded-xl bg-card p-5 flex items-start gap-4">
         <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
           <p className="text-[14px] font-medium text-card-foreground">{s.text}</p>
           <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-primary shrink-0" style={monoFont}>
            <Sparkles className="w-2.5 h-2.5 inline mr-0.5" style={{ verticalAlign: "-1px" }} />Suggested
           </span>
          </div>
          <button
           onClick={() => toggleShare(i)}
           className={`mt-2 text-[9px] font-medium tracking-[0.1em] uppercase transition-colors ${shared[i] ? "text-[#27ae60]" : "text-muted-foreground/70 hover:text-muted-foreground"}`}
           style={monoFont}
          >
           {shared[i] ? "Sharing with Connie" : "Private - tap to share"}
          </button>
         </div>
        </div>
       ) : null)}

       {/* Custom topics written by Doug */}
       {customTopics.map((t, i) => (
        <div key={`c-${i}`} className="border border-border rounded-xl bg-card p-5 flex items-start gap-4">
         <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
           <p className="text-[14px] font-medium text-card-foreground">{t.text}</p>
           <span className="text-[9px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground shrink-0" style={monoFont}>
            You
           </span>
          </div>
          <div className="flex items-center gap-3 mt-2">
           <button
            onClick={() => toggleCustomShare(i)}
            className={`text-[9px] font-medium tracking-[0.1em] uppercase transition-colors ${t.shared ? "text-[#27ae60]" : "text-muted-foreground/70 hover:text-muted-foreground"}`}
            style={monoFont}
           >
            {t.shared ? "Sharing with Connie" : "Private - tap to share"}
           </button>
           <button
            onClick={() => removeCustom(i)}
            className="text-[9px] font-medium tracking-[0.1em] uppercase text-muted-foreground/60 hover:text-risk transition-colors"
            style={monoFont}
           >
            Remove
           </button>
          </div>
         </div>
        </div>
       ))}

       {/* Free-text input to add your own */}
       <div className="border border-dashed border-border rounded-xl bg-card/50 p-4">
        <div className="flex gap-3">
         <input
          value={draftTopic}
          onChange={e => setDraftTopic(e.target.value)}
          onKeyDown={e => e.key === "Enter" && addCustom()}
          placeholder="Add your own topic..."
          className="flex-1 text-[13px] bg-transparent text-card-foreground placeholder:text-muted-foreground/65 outline-none"
         />
         <button
          onClick={addCustom}
          disabled={!draftTopic.trim()}
          className={`text-[9px] font-medium tracking-[0.1em] uppercase px-3 py-1.5 rounded-lg border transition-all ${
           draftTopic.trim() ? "border-foreground/20 text-foreground hover:bg-secondary cursor-pointer" : "border-transparent text-muted-foreground/60"
          }`}
          style={monoFont}
         >
          + Add
         </button>
        </div>
       </div>
      </div>

      {hasItems && (
       <p className="text-[10px] text-muted-foreground/65 mt-3 leading-relaxed" style={monoFont}>
        Shared items appear in Connie's agenda. Private items are just for you.
       </p>
      )}
     </div>

     {/* Footer CTA */}
     <div className="mt-8 flex items-center justify-between">
      <div />
      <button
       onClick={onAdvance}
       className="px-6 py-3 rounded-xl text-[13px] font-semibold text-center transition-opacity hover:opacity-90"
       style={{ background: "#111827", color: "#fff" }}
      >
       {hasItems ? "I'm ready for this 1:1 →" : "Continue without adding items →"}
      </button>
     </div>
    </div>
   </div>
  </div>
 );
};

// ─────────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────────
// PersonProfile — clean, minimal employee profile with tabs
// Inspired by Pingboard / GoProfiles: header with identity → tabbed content
// Tabs: Overview (placeholder) | 1:1s (agenda) | Activity (placeholder)
// ─────────────────────────────────────────────────────────────────────────────

type WorkHistoryEntry = { role: string; company: string; period: string; current?: boolean };

type ProfileData = {
 name: string;
 initials: string;
 pronouns: string;
 role: string;
 department: string;
 location: string;
 timezone: string;
 localTime: string;
 avatarBg: string;
 avatarColor: string;
 reportsTo?: string;
 startDate?: string;
 employmentType: string; // "Full-time", "Part-time", "Contractor"
 // Contact & availability
 email: string;
 slackHandle: string;
 officeNumber?: string;
 workHours: string;
 preferredContact: string;
 // Skills & work
 skills: string[];
 // Work history — enriched from LinkedIn during onboarding
 workHistory: WorkHistoryEntry[];
 education?: string;
 // Team — direct reports (managers) or teammates (ICs)
 directReports?: { name: string; initials: string; role: string; avatarBg: string; avatarColor: string }[];
 teammates?: { name: string; initials: string; role: string; avatarBg: string; avatarColor: string }[];
 // Previous role at this company (career growth)
 previousRole?: { title: string; period: string };
 // Working with me — user-written communication guide
 workingWithMe?: string;
 // Social
 bio: string;
 interests: string[];
 linkedin?: string;
 github?: string;
 // Private notes the viewer keeps about this person
 privateMemos: string[];
 // AI-surfaced signals
 aiSignals: string[];
 // Recognition / accolades
 accolades: { text: string; from: string; date: string }[];
 // Connections / things in common
 connections: string[];
};

const profileDirectory: Record<string, ProfileData> = {
 "connie": {
  name: "Connie Torres", initials: "CT", pronouns: "she/her", role: "Engineering Manager", department: "Engineering",
  location: "Toronto, ON", timezone: "EST", localTime: "4:45 PM",
  avatarBg: "#B4ABFF20", avatarColor: "#6C5CE7", reportsTo: "Sarah Chen", startDate: "Mar 2021",
  employmentType: "Full-time",
  email: "connie.torres@urbanwonders.co", slackHandle: "@connie.torres", officeNumber: "T-412",
  workHours: "9 AM – 5:30 PM EST", preferredContact: "Slack",
  skills: ["People Management", "Sprint Planning", "React", "System Design", "Mentorship"],
  workHistory: [
   { role: "Engineering Manager", company: "Urban Wonders", period: "Mar 2021 – Present", current: true },
   { role: "Senior Software Engineer", company: "Shopify", period: "Jun 2018 – Feb 2021" },
   { role: "Software Engineer", company: "Shopify", period: "Jan 2016 – May 2018" },
  ],
  education: "B.Sc. Computer Science, University of Toronto",
  previousRole: { title: "Senior Software Engineer", period: "Mar 2021 – Nov 2022" },
  directReports: [
   { name: "Doug Lim", initials: "DL", role: "Software Engineer", avatarBg: "#e67e2218", avatarColor: "#e67e22" },
   { name: "Alex Kim", initials: "AK", role: "Software Engineer", avatarBg: "#27ae6018", avatarColor: "#27ae60" },
   { name: "Sam Okafor", initials: "SO", role: "Software Engineer", avatarBg: "#3498db18", avatarColor: "#3498db" },
   { name: "Maya Patel", initials: "MP", role: "QA Engineer", avatarBg: "#e74c3c18", avatarColor: "#e74c3c" },
   { name: "Jordan Lee", initials: "JL", role: "Jr. Developer", avatarBg: "#f39c1218", avatarColor: "#f39c12" },
   { name: "Chris Wu", initials: "CW", role: "DevOps", avatarBg: "#9b59b618", avatarColor: "#9b59b6" },
  ],
  workingWithMe: "I'm a morning person — my best thinking happens before noon. I prefer Slack for quick things and docs for anything that needs a paper trail. If I'm slow to respond, it's not personal — I batch my messages. I value directness and appreciate when people flag blockers early rather than waiting for standup.",
  bio: "Engineering manager who believes the best code comes from teams that actually talk to each other. Previously at Shopify. Trail runner, amateur ceramicist, and the person who always brings banana bread to offsites.",
  interests: ["Trail running", "Ceramics", "Board games", "Sci-fi novels"],
  linkedin: "https://linkedin.com/in/connietorres", github: "https://github.com/connietorres",
  privateMemos: [
   "Connie prefers async check-ins over video calls on Mondays",
   "She's been exploring a senior director path — raised it in our last skip-level",
   "Her daughter started kindergarten in September, mornings can be hectic"
  ],
  aiSignals: [
   "Manager effectiveness score trending up (+4pts in 6 months)",
   "Team engagement under Connie is 2nd highest in the org",
   "Has had consistent 1:1 cadence with all 6 direct reports"
  ],
  accolades: [
   { text: "Exceptional mentorship during the Q3 onboarding sprint", from: "Sarah Chen", date: "Feb 2026" },
   { text: "Good Vibe: Always makes time for skip-levels even when swamped", from: "Doug Lim", date: "Jan 2026" },
   { text: "Team MVP for shipping the Platform migration on schedule", from: "Engineering", date: "Dec 2025" },
  ],
  connections: ["Both joined in 2021", "Both on the Engineering org", "Both based in Eastern timezone"],
 },
 "doug": {
  name: "Doug Lim", initials: "DL", pronouns: "he/him", role: "Software Engineer", department: "Engineering",
  location: "Montreal, QC", timezone: "EST", localTime: "4:45 PM",
  avatarBg: "#e67e2218", avatarColor: "#e67e22", reportsTo: "Connie Torres", startDate: "Sep 2022",
  employmentType: "Full-time",
  email: "doug.lim@urbanwonders.co", slackHandle: "@doug.lim", officeNumber: "M-208",
  workHours: "10 AM – 6 PM EST", preferredContact: "Slack DM",
  skills: ["TypeScript", "React", "Node.js", "GraphQL", "Testing"],
  workHistory: [
   { role: "Software Engineer", company: "Urban Wonders", period: "Sep 2022 – Present", current: true },
   { role: "Junior Developer", company: "Lightspeed Commerce", period: "May 2020 – Aug 2022" },
  ],
  education: "B.Eng. Software Engineering, McGill University",
  teammates: [
   { name: "Alex Kim", initials: "AK", role: "Software Engineer", avatarBg: "#27ae6018", avatarColor: "#27ae60" },
   { name: "Sam Okafor", initials: "SO", role: "Software Engineer", avatarBg: "#3498db18", avatarColor: "#3498db" },
   { name: "Maya Patel", initials: "MP", role: "QA Engineer", avatarBg: "#e74c3c18", avatarColor: "#e74c3c" },
   { name: "Jordan Lee", initials: "JL", role: "Jr. Developer", avatarBg: "#f39c1218", avatarColor: "#f39c12" },
   { name: "Chris Wu", initials: "CW", role: "DevOps", avatarBg: "#9b59b618", avatarColor: "#9b59b6" },
  ],
  workingWithMe: "I work best with headphones on — if I'm in flow, a Slack DM is better than a tap on the shoulder. I like written feedback because I process things better on my own time. I'm always happy to pair-program though, just give me a heads-up so I can context-switch.",
  bio: "Full-stack engineer who gets excited about performance optimization and clean APIs. I play bass in a terrible cover band and my dog Pippin is the real star of my Slack profile.",
  interests: ["Bass guitar", "Rock climbing", "Dog parks", "Mechanical keyboards"],
  linkedin: "https://linkedin.com/in/douglim",
  privateMemos: [
   "Doug has a new dog named Pippin — he's very excited about it",
   "He raised interest in a senior role during the Dec 12 conversation — no follow-up documented yet",
   "Prefers written feedback over verbal; takes time to process before responding",
   "His anniversary is coming up in September — 3 years"
  ],
  aiSignals: [
   "2 consecutive 1:1s missed — neither rebooked by either side",
   "Slack DMs to Connie dropped significantly over the last 4 weeks",
   "No recognition sent or received in 43 days",
   "Dec 12 career conversation still open — senior role interest unaddressed"
  ],
  accolades: [
   { text: "Good Vibe: Stayed late to help QA with the release blocker", from: "Priya Patel", date: "Jan 2026" },
   { text: "Solid code review on the authentication refactor", from: "Connie Torres", date: "Dec 2025" },
  ],
  connections: ["Both on the Engineering org", "Both based in Eastern timezone", "Both enjoy board games"],
 },
};

// ── Kebab menu with overflow actions ──
const KebabMenu = ({ personKey }: { personKey: string }) => {
 const [open, setOpen] = useState(false);
 const [memoOpen, setMemoOpen] = useState(false);
 const [memoText, setMemoText] = useState("");
 const ref = useRef<HTMLDivElement>(null);

 useEffect(() => {
  if (!open) return;
  const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
  document.addEventListener("mousedown", handler);
  return () => document.removeEventListener("mousedown", handler);
 }, [open]);

 return (
  <div className="relative" ref={ref}>
   <button
    onClick={() => setOpen(!open)}
    className="flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg border border-border hover:bg-secondary transition-colors"
    aria-label="More actions"
   >
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>
   </button>
   {open && (
    <div className="absolute right-0 top-full mt-1 w-56 bg-card border border-border rounded-xl shadow-lg z-30 overflow-hidden">
     <button
      onClick={() => { setOpen(false); /* Good Vibe action placeholder */ }}
      className="w-full flex items-center gap-3 px-4 py-3 text-[13px] text-foreground hover:bg-secondary transition-colors text-left min-h-[44px]"
     >
      <span className="text-[16px]">✨</span> Send Good Vibe
     </button>
     <button
      onClick={() => { setOpen(false); setMemoOpen(true); }}
      className="w-full flex items-center gap-3 px-4 py-3 text-[13px] text-foreground hover:bg-secondary transition-colors text-left min-h-[44px] border-t border-border/50"
     >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
      <div>
       <span>Add private note</span>
       <p className="text-[10px] text-muted-foreground mt-0.5">Only visible to you</p>
      </div>
     </button>
    </div>
   )}
   {/* Private note modal */}
   {memoOpen && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={() => setMemoOpen(false)}>
     <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()} data-modal>
      <div className="flex items-center gap-2 mb-1">
       <h3 className="text-[15px] font-semibold text-foreground">Private note</h3>
       <span className="text-[10px] font-medium text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">Only you</span>
      </div>
      <p className="text-[12px] text-muted-foreground mb-4">This note is private to you and won't be shared with {profileDirectory[personKey]?.name?.split(" ")[0] || "them"}.</p>
      <textarea
       value={memoText}
       onChange={e => setMemoText(e.target.value)}
       placeholder="e.g., Doug mentioned wanting to learn GraphQL..."
       className="w-full text-[13px] bg-secondary/50 border border-border rounded-xl px-4 py-3 min-h-[80px] outline-none focus:ring-1 focus:ring-ring text-foreground placeholder:text-muted-foreground resize-none"
      />
      <div className="flex justify-end gap-2 mt-4">
       <button onClick={() => setMemoOpen(false)} className="text-[13px] text-muted-foreground hover:text-foreground transition-colors px-4 py-2 min-h-[36px]">Cancel</button>
       <button onClick={() => { setMemoOpen(false); setMemoText(""); }} className="text-[13px] font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg min-h-[36px] hover:opacity-90 transition-opacity">Save memo</button>
      </div>
     </div>
    </div>
   )}
  </div>
 );
};

// ── Social link icon ──
const SocialIcon = ({ type, url }: { type: "linkedin" | "github"; url: string }) => (
 <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-8 h-8 rounded-lg border border-border hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
  {type === "linkedin" ? (
   <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
  ) : (
   <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
  )}
 </a>
);

const PersonProfile = ({ personKey, viewer, onBack, breadcrumbLabel, sectionLabel, onSectionClick, children }: {
 personKey: string;
 viewer: "connie" | "doug";
 onBack?: () => void;
 breadcrumbLabel?: string;
 sectionLabel?: string;
 onSectionClick?: () => void;
 children?: React.ReactNode;
}) => {
 const person = profileDirectory[personKey];
 // Self-view: the logged-in user is looking at their own profile
 const isSelfView = personKey === viewer;
 // Other-view defaults to 1:1s (the primary workflow). Self-view defaults to Overview.
 const [activeTab, setActiveTab] = useState<"overview" | "one-on-ones" | "recognition">(
  isSelfView ? "overview" : "one-on-ones"
 );

 if (!person) return <div className="p-8 text-muted-foreground">Profile not found</div>;

 // Three tabs: Overview (all profile info), 1:1s (agenda/self-list), Recognition
 const tabs = [
  { key: "overview" as const,    label: "Overview" },
  { key: "one-on-ones" as const, label: isSelfView ? "My 1:1s" : "1:1s" },
  { key: "recognition" as const, label: "Recognition" },
 ];

 const monoFont: React.CSSProperties = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };

 return (
  <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto pb-24">

   {/* ── Page header — matches OrgHealthHeader structure and spacing ── */}
   <div className="mb-8 pt-4 md:pt-14">

    {/* Breadcrumb row — "← people / directory" format */}
    <div className="mb-4 min-h-[28px] flex items-center gap-1.5">
     {/* Back chevron — always shown when there's somewhere to go back to */}
     {onBack && (
      <button
       onClick={onBack}
       className="flex items-center justify-center w-6 h-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
       aria-label={`Back to ${breadcrumbLabel || "previous page"}`}
      >
       <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
      </button>
     )}
     {/* Section label (e.g. "People") — clickable */}
     {sectionLabel && (
      <button
       onClick={onSectionClick}
       className="text-[13px] text-muted-foreground hover:text-foreground transition-colors"
      >{sectionLabel}</button>
     )}
     {/* Separator — only shown when both section and page labels exist */}
     {sectionLabel && breadcrumbLabel && (
      <span className="text-[13px] text-muted-foreground/40 select-none">/</span>
     )}
     {/* Page label (e.g. "Directory") — clickable back target */}
     {breadcrumbLabel && onBack && (
      <button
       onClick={onBack}
       className="text-[13px] text-muted-foreground hover:text-foreground transition-colors"
      >{breadcrumbLabel}</button>
     )}
    </div>

    {/* Profile card — white, no border stroke */}
    <div className="bg-card rounded-2xl p-6">
     {/* Title row: avatar + name left — local time + kebab right */}
     <div className="flex items-center justify-between gap-6">
      <div className="flex items-center gap-5">
       <PhotoAvatar initials={person.initials} name={person.name} size="w-20 h-20" rounded="rounded-2xl" />
       <div>
        <div className="flex items-baseline gap-2">
         <h1 className="text-[32px] leading-none tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>{person.name}</h1>
         <span className="text-[13px] text-muted-foreground">{person.pronouns}</span>
        </div>
        <p className="text-[14px] text-muted-foreground mt-1.5">{person.role} · {person.department}</p>
       </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
       <span className="text-[12px] font-medium tracking-[0.2em] uppercase text-muted-foreground" style={monoFont}>{person.localTime} local</span>
       <KebabMenu personKey={personKey} />
      </div>
     </div>
     {/* Metadata strip — reports to, location, start date — indented to align with name (avatar 80px + gap 20px) */}
     <div className="flex items-center gap-4 mt-4 flex-wrap pl-[100px]">
      {person.reportsTo && (
       <span className="text-[12px] text-muted-foreground">Reports to <span className="text-foreground/80 font-medium">{person.reportsTo}</span></span>
      )}
      <span className="text-[12px] text-muted-foreground flex items-center gap-1.5">
       <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
       {person.location}
      </span>
      {person.startDate && (
       <span className="text-[12px] text-muted-foreground flex items-center gap-1.5">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        Joined {person.startDate}
       </span>
      )}
     </div>
    </div>

   </div>

   {/* ── Tabs — ShadCN pill style ── */}
   <div className="mb-6">
    <div className="inline-flex h-10 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground">
     {tabs.map(tab => (
      <button
       key={tab.key}
       onClick={() => setActiveTab(tab.key)}
       className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-1.5 text-[13px] font-medium transition-all min-h-[32px]",
        activeTab === tab.key
         ? "bg-background text-foreground shadow-sm"
         : "hover:text-foreground"
       )}
      >
       {tab.label}
      </button>
     ))}
    </div>
   </div>

   {/* ══ OVERVIEW TAB — merged Details + About ══ */}
   {activeTab === "overview" && (
    <div className="space-y-6">

     {/* Row 1: Bio/About (left) + Contact (right) */}
     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

      {/* Bio + Interests + Socials */}
      <div className="border border-border rounded-xl bg-card p-6">
       <h3 className="text-[14px] font-semibold text-foreground mb-3">About</h3>
       <p className="text-[13px] leading-relaxed text-muted-foreground">{person.bio}</p>
       <div className="mt-4">
        <p className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider mb-2" style={monoFont}>Interests</p>
        <div className="flex flex-wrap gap-1.5">
         {person.interests.map(int => <span key={int} className="text-[12px] font-medium text-foreground/80 bg-secondary px-2.5 py-1 rounded-full">{int}</span>)}
        </div>
       </div>
       <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/50">
        {person.linkedin && <SocialIcon type="linkedin" url={person.linkedin} />}
        {person.github && <SocialIcon type="github" url={person.github} />}
       </div>
      </div>

      {/* Contact & Availability */}
      <div className="border border-border rounded-xl bg-card p-6">
       <div className="flex items-center justify-between mb-4">
        <h3 className="text-[14px] font-semibold text-foreground">Contact</h3>
        <span className="text-[11px] font-medium text-primary bg-primary/8 px-2 py-0.5 rounded-full">{person.preferredContact} preferred</span>
       </div>
       <div className="space-y-3">
        <div className="flex items-center gap-3">
         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground shrink-0"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
         <span className="text-[13px] text-foreground">{person.email}</span>
        </div>
        <div className="flex items-center gap-3">
         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground shrink-0"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
         <span className="text-[13px] text-foreground">{person.slackHandle}</span>
        </div>
        {person.officeNumber && (
         <div className="flex items-center gap-3">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground shrink-0"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          <span className="text-[13px] text-foreground">Office {person.officeNumber}</span>
         </div>
        )}
        <div className="flex items-center gap-3">
         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground shrink-0"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
         <span className="text-[13px] text-foreground">{person.workHours}</span>
        </div>
        <div className="flex items-center gap-3">
         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground shrink-0"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
         <span className="text-[13px] text-muted-foreground">{person.employmentType} · Joined {person.startDate}</span>
        </div>
       </div>
      </div>
     </div>

     {/* Row 2: Working with me (full width) */}
     {person.workingWithMe && (
      <div className="border border-border rounded-xl bg-card p-6">
       <div className="flex items-center gap-2 mb-3">
        <h3 className="text-[14px] font-semibold text-foreground">Working with me</h3>
        <span className="text-[12px] text-muted-foreground">Written by {person.name.split(" ")[0]}</span>
       </div>
       <p className="text-[13px] leading-relaxed text-muted-foreground">{person.workingWithMe}</p>
      </div>
     )}

     {/* Row 3: Work History (left) + Skills & Team (right) */}
     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

      {/* Work History — LinkedIn-synced timeline */}
      <div className="border border-border rounded-xl bg-card p-6">
       <div className="flex items-center justify-between mb-4">
        <h3 className="text-[14px] font-semibold text-foreground">Work History</h3>
        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
         <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="text-[#0A66C2]"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
         LinkedIn
        </span>
       </div>
       <div className="space-y-0">
        {person.workHistory.map((w, i) => (
         <div key={i} className="flex gap-3 pb-4 last:pb-0">
          <div className="flex flex-col items-center pt-1.5">
           <div className={`w-2 h-2 rounded-full shrink-0 ${w.current ? "bg-primary" : "bg-border"}`} />
           {i < person.workHistory.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
          </div>
          <div className="flex-1 min-w-0 pb-1">
           <p className="text-[13px] font-medium text-foreground">{w.role}</p>
           <p className="text-[12px] text-muted-foreground">{w.company} · {w.period}</p>
          </div>
         </div>
        ))}
       </div>
      </div>

      {/* Right column: Skills + Team stacked */}
      <div className="space-y-6">
       {/* Skills */}
       <div className="border border-border rounded-xl bg-card p-6">
        <h3 className="text-[14px] font-semibold text-foreground mb-3">Skills</h3>
        <div className="flex flex-wrap gap-1.5 mb-4">
         {person.skills.map(s => <span key={s} className="text-[12px] font-medium text-foreground/80 bg-secondary px-2.5 py-1 rounded-full">{s}</span>)}
        </div>
        {person.education && (
         <div className="pt-3 border-t border-border/50">
          <p className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider mb-1" style={monoFont}>Education</p>
          <p className="text-[13px] text-foreground">{person.education}</p>
         </div>
        )}
        {person.previousRole && (
         <div className="pt-3 mt-3 border-t border-border/50">
          <p className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider mb-1" style={monoFont}>Previous role here</p>
          <p className="text-[13px] text-foreground">{person.previousRole.title}</p>
          <p className="text-[12px] text-muted-foreground">{person.previousRole.period}</p>
         </div>
        )}
       </div>
       {/* Team / Direct Reports */}
       <div className="border border-border rounded-xl bg-card p-6">
        <h3 className="text-[14px] font-semibold text-foreground mb-4">
         {person.directReports ? "Direct Reports" : "Team"}
        </h3>
        <div className="space-y-2.5">
         {(person.directReports || person.teammates || []).map((t, i) => (
          <div key={i} className="flex items-center gap-3">
           <PhotoAvatar initials={t.initials} name={t.name} size="w-7 h-7" />
           <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-foreground leading-tight">{t.name}</p>
            <p className="text-[12px] text-muted-foreground">{t.role}</p>
           </div>
          </div>
         ))}
        </div>
       </div>
      </div>
     </div>

     {/* Row 4: What you have in common — only shown on other-view (not self) */}
     {!isSelfView && person.connections.length > 0 && (
      <div className="border border-border rounded-xl bg-card p-6">
       <h3 className="text-[14px] font-semibold text-foreground mb-3">What you have in common</h3>
       <div className="flex flex-wrap gap-3">
        {person.connections.map((c, i) => (
         <div key={i} className="flex items-center gap-2 text-[13px] text-foreground bg-secondary/60 rounded-lg px-3 py-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0" />
          {c}
         </div>
        ))}
       </div>
      </div>
     )}
    </div>
   )}

   {/* ══ 1:1s TAB ══ */}
   {activeTab === "one-on-ones" && (
    <>
     {isSelfView ? (
      /* ─── SELF-VIEW: "My 1:1s" — index of all active cadences ─── */
      <div className="max-w-2xl space-y-4">
       <p className="text-[13px] text-muted-foreground">Your active 1:1 cadences. Tap any to open the agenda.</p>
       {/* 1:1 cadence list — derived from direct reports (manager) or manager (IC) */}
       <div className="border border-border rounded-xl bg-card overflow-hidden divide-y divide-border/60">
        {viewer === "connie" ? (
         /* Connie is a manager — list her direct reports */
         <>
          {[
           { key: "doug", name: "Doug Lim", role: "Senior Software Engineer", cadence: "Every Tuesday · 10:00 AM", last: "Mar 24", next: "Mar 31" },
           { key: "alex", name: "Alex Kim",  role: "Software Engineer",        cadence: "Every other Thursday · 2:00 PM", last: "Mar 20", next: "Apr 3" },
           { key: "priya", name: "Priya Nair", role: "Software Engineer II",   cadence: "Every other Thursday · 11:00 AM", last: "Mar 13", next: "Mar 27" },
          ].map(entry => (
           <div key={entry.key} className="flex items-center gap-4 px-5 py-4 hover:bg-secondary/30 transition-colors cursor-pointer group">
            <PhotoAvatar initials={entry.name.split(" ").map(n => n[0]).join("")} name={entry.name} size="w-10 h-10" />
            <div className="flex-1 min-w-0">
             <p className="text-[14px] font-medium text-foreground leading-tight">{entry.name}</p>
             <p className="text-[12px] text-muted-foreground mt-0.5">{entry.role}</p>
            </div>
            <div className="text-right shrink-0">
             <p className="text-[12px] font-medium text-foreground">{entry.cadence}</p>
             <p className="text-[11px] text-muted-foreground mt-0.5">Next: {entry.next}</p>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/40 group-hover:text-muted-foreground shrink-0 transition-colors"><polyline points="9 18 15 12 9 6"/></svg>
           </div>
          ))}
         </>
        ) : (
         /* Doug is an IC — list his manager + any peer 1:1s */
         <>
          {[
           { key: "connie", name: "Connie Torres", role: "Engineering Manager", cadence: "Every Tuesday · 10:00 AM", last: "Mar 24", next: "Mar 31", tag: "Manager" },
           { key: "alex",   name: "Alex Kim",      role: "Software Engineer",   cadence: "Bi-weekly · Thursday 3:00 PM", last: "Mar 20", next: "Apr 3", tag: "Peer" },
          ].map(entry => (
           <div key={entry.key} className="flex items-center gap-4 px-5 py-4 hover:bg-secondary/30 transition-colors cursor-pointer group">
            <PhotoAvatar initials={entry.name.split(" ").map(n => n[0]).join("")} name={entry.name} size="w-10 h-10" />
            <div className="flex-1 min-w-0">
             <div className="flex items-center gap-2">
              <p className="text-[14px] font-medium text-foreground leading-tight">{entry.name}</p>
              <span className="text-[11px] font-medium text-muted-foreground bg-secondary px-1.5 py-0.5 rounded-full">{entry.tag}</span>
             </div>
             <p className="text-[12px] text-muted-foreground mt-0.5">{entry.role}</p>
            </div>
            <div className="text-right shrink-0">
             <p className="text-[12px] font-medium text-foreground">{entry.cadence}</p>
             <p className="text-[11px] text-muted-foreground mt-0.5">Next: {entry.next}</p>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/40 group-hover:text-muted-foreground shrink-0 transition-colors"><polyline points="9 18 15 12 9 6"/></svg>
           </div>
          ))}
         </>
        )}
       </div>
      </div>
     ) : (
      /* ─── OTHER-VIEW: agenda prep + private notes sidebar ─── */
      <div className="flex gap-6 items-start">
       <div className="flex-1 min-w-0">{children}</div>
       {/* Private notes sidebar — only meaningful when viewing someone else */}
       <div className="w-[280px] shrink-0 space-y-4 hidden lg:block">
        <div className="rounded-xl bg-card p-5">
         <div className="flex items-center justify-between mb-3">
          <h3 className="text-[13px] font-semibold text-foreground">Private notes</h3>
          <span className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
           <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
           Only visible to you
          </span>
         </div>
         <div className="space-y-2.5">
          {person.privateMemos.map((memo, i) => (
           <div key={i} className="text-[12px] leading-relaxed text-muted-foreground pl-3 border-l-2 border-border">
            {memo}
           </div>
          ))}
         </div>
         <button className="mt-3 text-[12px] font-medium text-primary hover:text-primary/80 transition-colors min-h-[44px]">+ Add note</button>
        </div>
       </div>
      </div>
     )}
    </>
   )}

   {/* ══ RECOGNITION TAB ══ */}
   {activeTab === "recognition" && (
    <div className="max-w-2xl">
     <div className="border border-border rounded-xl bg-card overflow-hidden">
      {person.accolades.map((a, i) => (
       <div key={i} className={`p-5 flex items-start gap-4 ${i > 0 ? "border-t border-border/50" : ""}`}>
        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-0.5">
         <span className="text-[14px]">✨</span>
        </div>
        <div className="flex-1 min-w-0">
         <p className="text-[13px] text-foreground leading-relaxed">{a.text}</p>
         <p className="text-[11px] text-muted-foreground mt-1">From <span className="font-medium text-foreground/80">{a.from}</span> · {a.date}</p>
        </div>
       </div>
      ))}
     </div>
    </div>
   )}
  </div>
 );
};

// ─────────────────────────────────────────────────────────────────────────────
// Shared 1:1 Agenda - collaborative view reached from both Connie + Doug
// Shows the merged agenda with lightweight attribution (who added what)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * SharedAgenda — Two-phase 1:1 agenda that lives inside the profile's 1:1 tab
 *
 * Phase 1 ("prep"): Sparse view with AI suggestions the viewer can add.
 *   Header: "1:1 with [other person]" · CTA: "Save agenda"
 *   Clicking "Save agenda" transitions to phase 2.
 *
 * Phase 2 ("agenda"): Full shared view with items from Connie, Doug, and the agent.
 *   Header: "1:1 with [other person]" · CTA: "Mark this 1:1 done"
 */
const SharedAgenda = ({ viewer, onWrapUp }: { viewer: "connie" | "doug"; onWrapUp: () => void }) => {
 const monoFont: React.CSSProperties = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };
 const [phase, setPhase] = useState<"prep" | "agenda">("prep");
 const [showHistory, setShowHistory] = useState(false);
 const [noteText, setNoteText] = useState("");
 const [liveNotes, setLiveNotes] = useState<string[]>([]);
 const [draftTopic, setDraftTopic] = useState("");

 // Drag state for reordering
 const [dragIndex, setDragIndex] = useState<number | null>(null);
 // Inline editing state
 const [editingIdx, setEditingIdx] = useState<number | null>(null);
 const [editText, setEditText] = useState("");

 const otherName = viewer === "connie" ? "Doug Lim" : "Connie Torres";
 const addNote = () => { if (noteText.trim()) { setLiveNotes(n => [...n, noteText.trim()]); setNoteText(""); } };

 // ── Suggestions shown as ghost items in Phase 1 ──
 const connieSuggestions = [
  { text: "Check in — how have the last few weeks been?", context: "Participation dropped 40% over 3 weeks. Two 1:1s missed. Lead with curiosity, not concern." },
  { text: "Follow up on the December career conversation", context: "Doug raised interest in a senior role on Dec 12. No follow-up was documented." },
  { text: "Give specific recognition for recent work", context: "No recognition sent in 6 weeks. Specific acknowledgment carries more weight now." },
  { text: "Leave space for what he wants to raise", context: "Don't fill the 30 minutes. What's on his mind matters as much as yours." },
 ];
 const dougSuggestions = [
  { text: "Follow up on the career path conversation from December", context: "You raised your career path in your Dec 3 1:1. This might still be unresolved." },
  { text: "My work hasn't been getting noticed lately", context: "No recognition sent or received in 6 weeks. Getting this on the table can help." },
  { text: "Clarity on where I stand and what's next", context: "Your last career check-in was in December. Alignment now can shape your next quarter." },
 ];
 const suggestions = viewer === "connie" ? connieSuggestions : dougSuggestions;

 // ── Phase 2 agenda items — dynamic, drag-reorderable, inline-editable ──
 type AgendaItem = { text: string; author: "connie" | "doug" | "ai"; authorLabel: string; tag?: string };
 const defaultItems: AgendaItem[] = [
  { text: "Check in — how have the last few weeks been?", author: "connie", authorLabel: "CT", tag: "edited" },
  { text: "Follow up on the December career conversation", author: "ai", authorLabel: "AI", tag: "suggested" },
  { text: "I've been feeling like my work hasn't been getting noticed", author: "doug", authorLabel: "DL" },
  { text: "Give specific recognition for recent work", author: "connie", authorLabel: "CT" },
  { text: "Where I stand and what's next", author: "doug", authorLabel: "DL" },
  { text: "Open floor — anything else on your mind?", author: "connie", authorLabel: "CT" },
 ];
 const [agendaItems, setAgendaItems] = useState<AgendaItem[]>(defaultItems);

 const historyLog = [
  { time: "8:41 AM", person: "Workleap", action: "Generated suggested agenda based on recent signals" },
  { time: "9:12 AM", person: "Connie", action: "Reviewed and confirmed 4 talking points" },
  { time: "9:15 AM", person: "Connie", action: "Edited \"Check in\" item to soften opening" },
  { time: "9:30 AM", person: "Doug", action: "Added \"work hasn't been getting noticed\"" },
  { time: "9:32 AM", person: "Doug", action: "Added \"where I stand and what's next\"" },
  { time: "9:33 AM", person: "Doug", action: "Shared 2 items with Connie" },
 ];

 const authorColor = (a: "connie" | "doug" | "ai") =>
  a === "connie" ? "#6C5CE7" : a === "doug" ? "#e67e22" : "var(--primary)";
 const authorBg = (a: "connie" | "doug" | "ai") =>
  a === "connie" ? "#6C5CE710" : a === "doug" ? "#e67e2210" : "hsl(var(--primary) / 0.08)";

 // ── Drag handlers (Phase 2) ──
 const handleDragStart = (i: number) => setDragIndex(i);
 const handleDragOver = (e: React.DragEvent, i: number) => {
  e.preventDefault();
  if (dragIndex === null || dragIndex === i) return;
  const next = [...agendaItems];
  const [moved] = next.splice(dragIndex, 1);
  next.splice(i, 0, moved);
  setAgendaItems(next);
  setDragIndex(i);
 };
 const handleDragEnd = () => setDragIndex(null);

 // ── Inline edit handlers ──
 const startEdit = (i: number, text: string) => { setEditingIdx(i); setEditText(text); };
 const saveEdit = (i: number) => {
  if (editText.trim()) setAgendaItems(prev => prev.map((item, j) => j === i ? { ...item, text: editText.trim() } : item));
  setEditingIdx(null); setEditText("");
 };

 // ── Add new item during meeting (Phase 2 bottom input) ──
 const addAgendaItem = () => {
  if (!draftTopic.trim()) return;
  const label = viewer === "connie" ? "CT" : "DL";
  const author = viewer === "connie" ? "connie" as const : "doug" as const;
  setAgendaItems(prev => [...prev, { text: draftTopic.trim(), author, authorLabel: label }]);
  setDraftTopic("");
 };

 // ── "Prepare agenda" — commits all suggestions, transitions to Phase 2 ──
 const prepareAgenda = () => setPhase("agenda");

 return (
  <div className="max-w-[680px] mx-auto">

   {/* ── Cadence header row ── */}
   <div className="flex items-center justify-between mb-5">
    <div className="flex items-center gap-2">
     <span className="text-[15px] font-semibold text-foreground">Every Tuesday at 10 AM</span>
     <button className="text-[12px] text-muted-foreground hover:text-foreground transition-colors px-3 min-h-[44px] rounded-md hover:bg-secondary/50">Edit</button>
    </div>
    <div className="flex items-center gap-2">
     <button
      onClick={() => setShowHistory(!showHistory)}
      className={cn(
       "text-[13px] font-medium min-h-[44px] px-4 rounded-lg border border-border transition-all",
       showHistory ? "bg-secondary text-foreground" : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50"
      )}
     >
      History
     </button>
     {phase === "prep" ? (
      <button
       onClick={prepareAgenda}
       className="inline-flex items-center gap-1.5 text-[13px] font-medium min-h-[44px] px-4 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
      >
       <Sparkles className="w-3.5 h-3.5" />
       Prepare agenda
      </button>
     ) : (
      <button
       onClick={onWrapUp}
       className="text-[13px] font-medium min-h-[44px] px-4 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
      >
       Mark this 1:1 done
      </button>
     )}
    </div>
   </div>

   {/* History panel — shared */}
   {showHistory && (
    <div className="mb-5 rounded-xl bg-card p-5" style={{ animation: "fadeIn 0.2s ease-out" }}>
     <p className="text-[12px] font-medium tracking-[0.12em] uppercase text-muted-foreground mb-3" style={monoFont}>History</p>
     <div className="space-y-2.5">
      {historyLog.map((h, i) => (
       <div key={i} className="flex items-start gap-3">
        <span className="text-[12px] text-muted-foreground shrink-0 w-14 pt-px" style={monoFont}>{h.time}</span>
        <span className="text-[12px] text-muted-foreground"><span className="font-medium text-foreground">{h.person}</span> {h.action}</span>
       </div>
      ))}
     </div>
    </div>
   )}

   {/* ════════════════════════════════════════════════════════════
       PHASE 1: PREP — white card with signal, input, ghost suggestions
       ════════════════════════════════════════════════════════════ */}
   {phase === "prep" && (
    <div style={{ animation: "fadeIn 0.25s ease-out" }}>
     {/* Borderless white agenda card */}
     <div className="bg-card rounded-2xl p-5">

      {/* Meeting date */}
      <p className="text-[14px] font-semibold text-foreground mb-4">Tuesday, Mar 31 · 10:00 AM</p>

      {/* Unresolved discussion reminder — pale blue, italic, shown to both Connie and Doug */}
      <div className="rounded-xl bg-[hsl(var(--primary)/0.06)] px-4 py-3 mb-5">
       <p className="text-[13px] leading-relaxed text-foreground/80 italic">
        {viewer === "connie"
         ? "3 signals are converging for Doug — Slack activity down 40%, 2 missed 1:1s, and a career conversation still open from December."
         : "You raised your career path in your Dec 3 1:1. No follow-up was documented. This might still be unresolved."
        }
       </p>
      </div>

      {/* Topic input — normal style, not dashed */}
      <div className="flex gap-3 items-center border border-border/60 rounded-xl px-4 py-2.5 mb-3 bg-background/40">
       <input
        value={draftTopic}
        onChange={e => setDraftTopic(e.target.value)}
        onKeyDown={e => e.key === "Enter" && (() => { if (draftTopic.trim()) { setAgendaItems(prev => [...prev, { text: draftTopic.trim(), author: viewer === "connie" ? "connie" as const : "doug" as const, authorLabel: viewer === "connie" ? "CT" : "DL" }]); setDraftTopic(""); } })()}
        placeholder="Add a topic…"
        className="flex-1 text-[13px] bg-transparent text-foreground placeholder:text-muted-foreground/60 outline-none"
       />
       {draftTopic.trim() && (
        <button
         onClick={() => { setAgendaItems(prev => [...prev, { text: draftTopic.trim(), author: viewer === "connie" ? "connie" as const : "doug" as const, authorLabel: viewer === "connie" ? "CT" : "DL" }]); setDraftTopic(""); }}
         className="text-[13px] font-semibold text-primary shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-end"
        >+ Add</button>
       )}
      </div>

      {/* Ghost suggested topics at bottom — dashed border, weak text */}
      <div className="mt-5 pt-4 border-t border-border/30">
       <p className="text-[12px] font-medium tracking-[0.12em] uppercase text-muted-foreground/60 mb-3" style={monoFont}>Suggested</p>
       <div className="space-y-2">
        {suggestions.map((s, i) => (
         <div
          key={i}
          className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-border"
         >
          <div className="flex-1 min-w-0">
           <p className="text-[13px] text-muted-foreground leading-relaxed">{s.text}</p>
          </div>
          <button
           onClick={() => { setAgendaItems(prev => [...prev, { text: s.text, author: viewer === "connie" ? "connie" as const : "doug" as const, authorLabel: viewer === "connie" ? "CT" : "DL" }]); }}
           className="text-[12px] font-semibold shrink-0 text-primary/70 hover:text-primary transition-colors min-h-[44px] min-w-[44px] flex items-center justify-end"
          >+ Add</button>
         </div>
        ))}
       </div>
      </div>

     </div>
    </div>
   )}

   {/* ════════════════════════════════════════════════════════════
       PHASE 2: AGENDA — shared view, drag-reorder, inline edit
       ════════════════════════════════════════════════════════════ */}
   {phase === "agenda" && (
    <div style={{ animation: "fadeIn 0.3s ease-out" }}>

     {/* Presence bar */}
     <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-2">
       <PhotoAvatar initials="CT" name="Connie Torres" size="w-6 h-6" />
       <PhotoAvatar initials="DL" name="Doug Lim" size="w-6 h-6" />
       <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: "hsl(var(--primary) / 0.1)" }}>
        <Sparkles className="w-3 h-3 text-primary" />
       </div>
       <span className="text-[12px] text-muted-foreground/80 ml-1">3 contributors · Viewing as {viewer === "connie" ? "Connie" : "Doug"}</span>
      </div>
      <div className="flex items-center gap-1.5 text-muted-foreground/70">
       <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
       </svg>
       <span className="text-[12px]" style={monoFont}>Notion</span>
      </div>
     </div>

     {/* Agenda card — borderless white, meeting date + items */}
     <div className="bg-card rounded-2xl overflow-hidden mb-6">

      {/* Meeting date header inside card */}
      <div className="px-5 pt-5 pb-4 border-b border-border/30">
       <p className="text-[14px] font-semibold text-foreground">Tuesday, Mar 31 · 10:00 AM</p>
       <p className="text-[12px] text-muted-foreground mt-0.5">30 min · with {otherName}</p>
      </div>

      {/* Drag-reorderable, inline-editable agenda items */}
      {agendaItems.map((item, i) => (
       <div
        key={i}
        draggable
        onDragStart={() => handleDragStart(i)}
        onDragOver={(e) => handleDragOver(e, i)}
        onDragEnd={handleDragEnd}
        className={cn(
         "px-5 py-3.5 flex items-start gap-3 group transition-colors",
         i > 0 ? "border-t border-border/40" : "",
         dragIndex === i ? "opacity-50 bg-secondary/30" : "hover:bg-secondary/20 cursor-grab active:cursor-grabbing"
        )}
       >
        {/* Drag handle */}
        <div className="mt-1 opacity-0 group-hover:opacity-40 transition-opacity shrink-0 cursor-grab">
         <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="text-muted-foreground">
          <circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/>
          <circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>
          <circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/>
         </svg>
        </div>
        {/* Author avatar */}
        {item.author === "ai" ? (
         <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: authorBg("ai"), color: authorColor("ai") }}>
          <Sparkles className="w-3 h-3" />
         </div>
        ) : (
         <PhotoAvatar initials={item.authorLabel} size="w-6 h-6" />
        )}
        {/* Text — click to edit */}
        <div className="flex-1 min-w-0">
         {editingIdx === i ? (
          <input
           autoFocus
           value={editText}
           onChange={e => setEditText(e.target.value)}
           onBlur={() => saveEdit(i)}
           onKeyDown={e => { if (e.key === "Enter") saveEdit(i); if (e.key === "Escape") { setEditingIdx(null); setEditText(""); } }}
           className="w-full text-[14px] bg-transparent text-foreground outline-none border-b border-primary/50 pb-0.5"
          />
         ) : (
          <div className="flex items-center gap-2">
           <p
            className="text-[14px] text-foreground cursor-text"
            onClick={() => startEdit(i, item.text)}
            title="Click to edit"
           >{item.text}</p>
           {item.tag && (
            <span className="text-[11px] font-medium tracking-wider uppercase px-1.5 py-0.5 rounded-full shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
             style={{ background: authorBg(item.author), color: authorColor(item.author), ...monoFont }}
            >{item.tag}</span>
           )}
          </div>
         )}
        </div>
       </div>
      ))}

      {/* Bottom input — add more topics during meeting */}
      <div className="px-5 py-3 border-t border-border/30">
       <div className="flex gap-3 items-center">
        <input
         value={draftTopic}
         onChange={e => setDraftTopic(e.target.value)}
         onKeyDown={e => e.key === "Enter" && addAgendaItem()}
         placeholder="Add a topic…"
         className="flex-1 text-[13px] bg-transparent text-foreground placeholder:text-muted-foreground/60 outline-none"
        />
        {draftTopic.trim() && (
         <button onClick={addAgendaItem} className="text-[13px] font-semibold text-primary shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-end">+ Add</button>
        )}
       </div>
      </div>
     </div>

     {/* Live notes */}
     <div className="mb-6">
      <p className="text-[12px] font-medium tracking-[0.12em] uppercase text-muted-foreground mb-3" style={monoFont}>Notes</p>
      <div className="space-y-2 mb-2">
       {liveNotes.map((n, i) => (
        <div key={i} className="flex items-start gap-2 px-1">
         <span className="text-[13px] text-muted-foreground mt-px">•</span>
         <p className="text-[13px] text-foreground leading-relaxed">{n}</p>
        </div>
       ))}
      </div>
      <div className="rounded-xl bg-card px-4 py-3">
       <input
        value={noteText}
        onChange={e => setNoteText(e.target.value)}
        onKeyDown={e => e.key === "Enter" && addNote()}
        placeholder="Add a note during the meeting…"
        className="w-full text-[13px] bg-transparent text-foreground placeholder:text-muted-foreground/60 outline-none"
       />
      </div>
     </div>

     <div className="pt-4 border-t border-border/40">
      <p className="text-[12px] text-muted-foreground">Both participants will be asked for a quick check-in after the meeting.</p>
     </div>
    </div>
   )}

  </div>
 );
};

// IC STEP 3: Doug's follow-up
const DStep3FollowUp = () => {
 const [replied, setReply] = useState<string | null>(null);
 const [followUpChoice, setFollowUpChoice] = useState<string | null>(null);

 const replies = [
  { label: "We made real progress", followup: "Really glad to hear it. I'll note that the career conversation was addressed. If anything else comes up before the next 1:1, you can always add it here." },
  { label: "We touched on it- there's more to discuss", followup: null },
  { label: "We didn't get to it", followup: "That's okay. I'll flag it as still open and make sure it's the first item in your next 1:1 prep- for both you and Connie." },
 ];

 const needsFollowUp = replied === "We touched on it- there's more to discuss";

 return (
  <SlackFullLayout person="doug">
   <SlackBotRow time="4:10 PM">
    <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 6px" }}>
     Hey Doug- how did the 1:1 go today?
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
        Got it- sounds like there's still ground to cover.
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
            ? "Done- I've added it to your next 1:1 prep with Connie. It'll be the first item you see."
            : followUpChoice === "draft-dm"
            ? "I've started a draft for you based on what came up today. You can review and send it whenever you're ready- nothing goes out without you."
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
// Sticky footer- dark-themed navigation strip
// Replaces the old top header. Persona toggle + step counter + back/next.
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Shared Page Header - consistent across all pages
// Logo | Page name | Date | Log button (right)
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Agent Activity Log — persona-specific automated actions
// ─────────────────────────────────────────────────────────────────────────────

const activityLogsByPersona: Record<Persona, { action: string; dept: string; time: string }[]> = {
 nadia: [
  { action: "Sent 1:1 cadence reminder to Tom Williams via Slack", dept: "Finance", time: "2h ago" },
  { action: "Pulled latest pulse engagement data for all departments", dept: "Org-wide", time: "6h ago" },
  { action: "Generated skip-level meeting agenda from open feedback themes", dept: "Engineering", time: "1d ago" },
  { action: "Sent comp cycle preparation reminder to Marcus Johnson", dept: "Sales", time: "1d ago" },
  { action: "Dispatched 3-week post-offsite pulse survey to team", dept: "Marketing", time: "2d ago" },
  { action: "Auto-archived 4 completed Q3 action items", dept: "People Ops", time: "3d ago" },
  { action: "Refreshed engagement trend dashboard with latest data", dept: "Customer Success", time: "3d ago" },
  { action: "Flagged 3 missed tenure milestones for recognition follow-up", dept: "Engineering", time: "4d ago" },
 ],
 connie: [
  { action: "Prepared 1:1 agenda for Doug based on recent signals", dept: "Your team", time: "1h ago" },
  { action: "Flagged Doug's declining Slack activity (3 weeks)", dept: "Your team", time: "4h ago" },
  { action: "Sent sprint retro reminder to the team", dept: "Your team", time: "1d ago" },
  { action: "Updated team health dashboard with latest pulse data", dept: "Your team", time: "1d ago" },
  { action: "Detected no follow-up on Doug's career conversation from Dec 12", dept: "Your team", time: "2d ago" },
  { action: "Auto-completed 2 resolved action items from last cycle", dept: "Your team", time: "3d ago" },
 ],
 doug: [
  { action: "Added career conversation to your 1:1 agenda with Connie", dept: "You", time: "2h ago" },
  { action: "Reminded you about quarterly pulse survey (due Friday)", dept: "You", time: "6h ago" },
  { action: "Updated your skills profile from recent project contributions", dept: "You", time: "1d ago" },
  { action: "Noted your 3-year anniversary is coming up in September", dept: "You", time: "2d ago" },
  { action: "Flagged that you haven't received recognition in 6 weeks", dept: "You", time: "3d ago" },
 ],
};

/**
 * ROI estimates per action type — loosely inspired by Loom's
 * "saved you ~n minutes" pattern. Each logged action maps to a
 * rough time-saved estimate based on the manual equivalent.
 */
const ACTION_TIME_SAVED: Record<string, number> = {
 "Sent": 18,          // drafting + sending a Slack message manually
 "Pulled": 40,        // navigating dashboards, exporting data
 "Generated": 60,     // writing an agenda from scratch
 "Dispatched": 30,    // configuring + sending a survey
 "Auto-archived": 15, // housekeeping completed items
 "Refreshed": 25,     // manually refreshing dashboards
 "Flagged": 35,       // reviewing data to spot issues
 "Prepared": 55,      // building a 1:1 agenda from signals
 "Detected": 40,      // reviewing activity logs manually
 "Updated": 25,       // manual data entry / profile updates
 "Reminded": 15,      // setting up and sending reminders
 "Noted": 10,         // checking calendars / dates
 "Added": 18,         // manually editing agendas
};

/** Estimate total minutes saved from a list of actions */
function estimateTimeSaved(actions: { action: string }[]): number {
 return actions.reduce((total, a) => {
  const firstWord = a.action.split(" ")[0];
  return total + (ACTION_TIME_SAVED[firstWord] || 5);
 }, 0);
}

const ActivityLogModal = ({ persona, onClose }: { persona: Persona; onClose: () => void }) => {
 const actions = activityLogsByPersona[persona] || [];
 const minutesSaved = estimateTimeSaved(actions);
 // Project weekly savings → monthly (~4.3 weeks/month)
 const hoursSaved = (minutesSaved * 4.3 / 60).toFixed(1);

 return (
  /* Backdrop */
  <div
   className="fixed inset-0 z-50 flex items-center justify-center"
   onClick={onClose}
   style={{ background: "rgba(0,0,0,0.4)", animation: "fadeIn 0.15s ease" }}
  >
   {/* Modal */}
   <div
    className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden"
    onClick={e => e.stopPropagation()}
    style={{ animation: "modalUp 0.2s ease" }}
   >
    {/* Header */}
    <div className="flex items-center justify-between px-6 py-5 border-b border-border">
     <div className="flex items-center gap-2.5">
      <h2 className="text-[17px] font-semibold tracking-tight text-card-foreground">See what Workleap has done for you</h2>
     </div>
     <button onClick={onClose} aria-label="Close activity log" className="p-2.5 rounded-xl hover:bg-secondary transition-colors min-h-[36px] min-w-[36px]">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
     </button>
    </div>

    {/* ROI banner */}
    <div className="px-6 py-4 bg-[#6366F1]/[0.04] border-b border-border/40">
     <div className="flex items-center justify-center gap-6">
      <div className="flex flex-col items-center text-center">
       <span className="text-[24px] font-semibold tracking-tight text-foreground" style={{ fontFamily: "Lora, Georgia, serif" }}>
        ~{minutesSaved} min
       </span>
       <span className="text-[12px] text-muted-foreground">saved this week</span>
      </div>
      <span className="text-muted-foreground/30 text-[20px] font-light select-none">|</span>
      <div className="flex flex-col items-center text-center">
       <span className="text-[24px] font-semibold tracking-tight text-foreground" style={{ fontFamily: "Lora, Georgia, serif" }}>
        {actions.length}
       </span>
       <span className="text-[12px] text-muted-foreground">actions taken</span>
      </div>
      <span className="text-muted-foreground/30 text-[20px] font-light select-none">|</span>
      <div className="flex flex-col items-center text-center">
       <span className="text-[24px] font-semibold tracking-tight text-foreground" style={{ fontFamily: "Lora, Georgia, serif" }}>
        ~{hoursSaved} hrs
       </span>
       <span className="text-[12px] text-muted-foreground">per month at this pace</span>
      </div>
     </div>
    </div>

    {/* Action list */}
    <div className="flex-1 overflow-y-auto px-6 py-4">
     <p className="text-[12px] text-muted-foreground/70 mb-3">Automated actions taken on your behalf this week.</p>
     <div className="space-y-0">
      {actions.map((a, i) => {
       const firstWord = a.action.split(" ")[0];
       const saved = ACTION_TIME_SAVED[firstWord] || 5;
       return (
        <div key={i} className={cn("py-3.5 flex items-start gap-3", i > 0 && "border-t border-border/50")}>
         <div className="w-1.5 h-1.5 rounded-full bg-[#6366F1]/40 mt-[7px] shrink-0" />
         <div className="flex-1 min-w-0">
          <p className="text-[13px] leading-relaxed text-card-foreground">{a.action}</p>
          <div className="flex items-center gap-2 mt-1.5">
           <span className="text-[10px] text-muted-foreground/70 bg-secondary px-2 py-0.5 rounded-full">{a.dept}</span>
           <span className="text-[10px] text-muted-foreground/70">{a.time}</span>
           <span className="text-[10px] text-[#6366F1]/70 ml-auto">~{saved} min saved</span>
          </div>
         </div>
        </div>
       );
      })}
     </div>
    </div>
   </div>
  </div>
 );
};

// Simple event bus for the activity log drawer — single source of truth.
// Both App and AppWithCommandBar subscribe to it. No duplicated local state.
const drawerBus = {
 _listeners: new Set<() => void>(),
 persona: "nadia" as Persona,
 open: false,
 toggle() { this.open = !this.open; this._notify(); },
 close() { this.open = false; this._notify(); },
 setPersona(p: Persona) { this.persona = p; if (this.open) { this.open = false; } this._notify(); },
 _notify() { this._listeners.forEach(fn => fn()); },
 subscribe(fn: () => void) { this._listeners.add(fn); return () => { this._listeners.delete(fn); }; },
};

// Hook: re-renders the component whenever the drawer bus changes
const useDrawerBus = () => {
 const [, tick] = useState(0);
 useEffect(() => drawerBus.subscribe(() => tick(n => n + 1)), []);
 return drawerBus;
};

/**
 * PageHeader — thin wrapper around OrgHealthHeader for backward compat.
 * All pages now use the same unified header.
 */
const PageHeader = ({ title, subtitle, onToggleLog, onBack }: { title: string; subtitle?: string; onToggleLog?: () => void; onBack?: () => void }) => (
 <OrgHealthHeader title={title} subtitle={subtitle} onToggleLog={onToggleLog || (() => drawerBus.toggle())} onBack={onBack} />
);

// ─────────────────────────────────────────────────────────────────────────────
// Directory Page — Pingboard-style directory cards for the 3 personas
// ─────────────────────────────────────────────────────────────────────────────

const directoryCards = [
 {
  key: "nadia",
  name: "Nadia Rousseau",
  initials: "NR",
  role: "VP People & Culture",
  department: "People & Culture",
  location: "Montréal, QC",
  hasProfile: false, // Nadia doesn't have a built-out profile
 },
 {
  key: "connie",
  name: "Connie Torres",
  initials: "CT",
  role: "Engineering Manager",
  department: "Engineering",
  location: "Toronto, ON",
  hasProfile: true,
 },
 {
  key: "doug",
  name: "Doug Lim",
  initials: "DL",
  role: "Software Engineer",
  department: "Engineering",
  location: "Toronto, ON",
  hasProfile: true,
 },
];

const DirectoryPage = ({ persona, onNavigate }: { persona: Persona; onNavigate: (target: string, profileKey?: string) => void }) => (
 <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto">
  <PageHeader title="People" subtitle="Directory" onBack={() => onNavigate("people")} />

  {/* Search bar placeholder */}
  <div className="mb-8">
   <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-card">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50">
     <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
    </svg>
    <span className="text-[14px] text-muted-foreground/50">Search people…</span>
   </div>
  </div>

  {/* Pingboard-style directory cards */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
   {directoryCards.map((person) => (
    <button
     key={person.key}
     onClick={() => {
      if (person.hasProfile) {
       onNavigate("people/profile", person.key);
      } else {
       onNavigate("people/profile-skeleton", person.key);
      }
     }}
     className="bg-card rounded-2xl border border-border p-6 text-left hover:border-foreground/15 hover:shadow-md transition-all group cursor-pointer"
    >
     {/* Avatar */}
     <div className="flex flex-col items-center text-center mb-4">
      <PhotoAvatar initials={person.initials} name={person.name} size="w-20 h-20" rounded="rounded-2xl" />
      <h3 className="text-[16px] font-semibold text-foreground mt-4 group-hover:text-primary transition-colors">{person.name}</h3>
      <p className="text-[13px] text-muted-foreground mt-0.5">{person.role}</p>
     </div>

     {/* Details */}
     <div className="space-y-2 pt-3 border-t border-border/50">
      <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
       <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
       </svg>
       {person.department}
      </div>
      <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
       <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
       </svg>
       {person.location}
      </div>
     </div>

     {/* View profile hint */}
     <div className="mt-4 text-[12px] font-medium text-primary/70 group-hover:text-primary transition-colors text-center">
      View profile →
     </div>
    </button>
   ))}
  </div>
 </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Skeleton page- used for nav destinations that aren't built out yet
// ─────────────────────────────────────────────────────────────────────────────

/**
 * SkeletonPage — placeholder for pages not yet built.
 *
 * Uses the unified header. For child pages (e.g. performance/reviews),
 * pass `parentTitle` + `onBack` so the header shows the parent link
 * and the breadcrumb. The large H1 will show the child `title`.
 */
const SkeletonPage = ({ title, subtitle, parentTitle, onBack }: { title: string; subtitle?: string; parentTitle?: string; onBack?: () => void }) => (
 <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto">
  <PageHeader
   title={parentTitle || title}
   subtitle={parentTitle ? title : undefined}
   onBack={onBack}
  />
  {subtitle && <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 24, marginTop: -24 }}>{subtitle}</div>}
  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
   {[1, 2, 3].map(i => (
    <div key={i} style={{ background: token.faint, border: `1px solid ${token.rule}`, borderRadius: 8, padding: 20 }}>
     <div style={{ height: 12, width: `${60 + i * 10}%`, background: token.rule, borderRadius: 4, marginBottom: 10 }} />
     <div style={{ height: 10, width: `${40 + i * 8}%`, background: token.rule, borderRadius: 4, opacity: 0.5 }} />
    </div>
   ))}
  </div>
  <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.1em", textTransform: "uppercase", textAlign: "center", marginTop: 32 }}>
   Coming soon
  </div>
 </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Connie's Home - skeleton placeholder (another designer is working on this)
// ─────────────────────────────────────────────────────────────────────────────

const ConnieHome = () => (
 <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto">
  <PageHeader title="Home" />

  {/* Priority card skeleton */}
  <div style={{ background: token.white, border: `1px solid ${token.rule}`, borderRadius: 8, padding: 20, marginBottom: 16 }}>
   <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: token.muted, marginBottom: 12 }}>Your priorities today</div>
   {[1, 2, 3].map(i => (
    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 3 ? `1px solid ${token.rule}` : "none" }}>
     <div style={{ width: 8, height: 8, borderRadius: "50%", background: i === 1 ? "#e67e22" : i === 2 ? "#f1c40f" : "#22c55e", flexShrink: 0 }} />
     <div style={{ flex: 1 }}>
      <div style={{ height: 11, width: `${55 + i * 12}%`, background: token.rule, borderRadius: 3, marginBottom: 6 }} />
      <div style={{ height: 9, width: `${35 + i * 8}%`, background: token.rule, borderRadius: 3, opacity: 0.5 }} />
     </div>
    </div>
   ))}
  </div>

  {/* Upcoming section skeleton */}
  <div style={{ background: token.white, border: `1px solid ${token.rule}`, borderRadius: 8, padding: 20 }}>
   <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: token.muted, marginBottom: 12 }}>Upcoming 1:1s</div>
   {[1, 2].map(i => (
    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 2 ? `1px solid ${token.rule}` : "none" }}>
     <div style={{ width: 32, height: 32, borderRadius: "50%", background: token.faint, flexShrink: 0 }} />
     <div style={{ flex: 1 }}>
      <div style={{ height: 11, width: `${45 + i * 15}%`, background: token.rule, borderRadius: 3, marginBottom: 6 }} />
      <div style={{ height: 9, width: "30%", background: token.rule, borderRadius: 3, opacity: 0.5 }} />
     </div>
    </div>
   ))}
  </div>

  <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.1em", textTransform: "uppercase", textAlign: "center", marginTop: 32 }}>
   Manager home - designed by another team member
  </div>
 </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Doug's Home - bespoke employee landing
// ─────────────────────────────────────────────────────────────────────────────

const DougHome = ({ onStartFlow }: { onStartFlow: () => void }) => {
 const monoFont = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };
 const [heroExpanded, setHeroExpanded] = useState(false);

 /* Timeline from Doug's perspective — career progression & follow-through */
 const dougTimeline = [
  { date: "Dec 3", label: "Raised career path with Connie", detail: "You brought up interest in moving toward a senior role during your 1:1. Connie seemed receptive." },
  { date: "Dec 12", label: "Followed up in 1:1", detail: "You asked about next steps and timeline for the senior track. No concrete plan was set." },
  { date: "Jan 6", label: "1:1 cancelled by Connie", detail: "Scheduling conflict. Not rebooked. You didn't push for a reschedule." },
  { date: "Jan 20", label: "Another 1:1 missed", detail: "Second consecutive skip. The career conversation has been stalled for over a month." },
  { date: "Feb 3", label: "Pulse survey: \"I feel stuck\"", detail: "You flagged feeling unclear on your growth path. No follow-up from leadership yet." },
  { date: "Tomorrow", label: "1:1 is back on the calendar", detail: "This is your first 1:1 in 10 weeks. The career conversation is still open — bring it back." },
 ];

 return (
  <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto" style={{ paddingBottom: 64 }}>
   <OrgHealthHeader title="Home" subtitle="Hi Doug, here's what needs attention:" onToggleLog={() => drawerBus.toggle()} />

   {/* ─── Priority tile: Dark hero (expands to show timeline) ─── */}
   <div className="w-full bg-ai-tile rounded-2xl transition-all duration-300 mb-6 overflow-hidden">
    <div className="p-8">
     {/* Headline + chevron — click to expand/collapse */}
     <button
      onClick={() => setHeroExpanded(!heroExpanded)}
      className="w-full text-left flex items-start gap-3 mb-5 group cursor-pointer"
     >
      <p className="text-[26px] font-semibold leading-snug text-ai-tile-foreground flex-1" style={{ fontFamily: "var(--font-editorial-wide)" }}>
       You have a 1:1 with Connie tomorrow. There's an open career conversation with no follow-up — this is your chance to move it forward.
      </p>
      <svg
       width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
       className="text-ai-tile-muted group-hover:text-ai-tile-foreground shrink-0 mt-2 transition-transform duration-300"
       style={{ transform: heroExpanded ? "rotate(90deg)" : "rotate(0deg)" }}
      >
       <polyline points="9 18 15 12 9 6" />
      </svg>
     </button>

     {/* ── Expanded: career timeline from Doug's POV ── */}
     {heroExpanded && (
      <div className="mb-6 ml-1" style={{ animation: "fadeIn 0.25s ease-out" }}>
       <div className="flex items-center gap-2 mb-4">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ai-tile-foreground shrink-0"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <span className="text-[13px] font-medium text-ai-tile-muted">How we got here</span>
       </div>
       <div className="relative">
        {/* Vertical line — aligned to center of 11px circles (5.5px) */}
        <div className="absolute left-[5px] top-2 bottom-2 w-px" style={{ background: "rgba(159,166,209,0.5)" }} />
        <div className="space-y-4">
         {dougTimeline.map((evt, i) => (
          <div key={i} className="flex items-start gap-3 relative">
           <div className={`w-[11px] h-[11px] rounded-full border-2 shrink-0 mt-0.5 relative z-10 ${
            i === dougTimeline.length - 1
             ? "bg-[#B4ABFF] border-[#B4ABFF]"
             : "border-ai-tile-muted bg-ai-tile"
           }`} />
           <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
             <span className="text-[12px] font-semibold text-ai-tile-muted shrink-0" style={monoFont}>{evt.date}</span>
             <span className="text-[14px] font-medium text-ai-tile-foreground">{evt.label}</span>
            </div>
            <p className="text-[13px] leading-relaxed text-ai-tile-muted mt-0.5">{evt.detail}</p>
           </div>
          </div>
         ))}
        </div>
       </div>
      </div>
     )}

     {/* Bottom row: avatar + meeting info + Prepare link (this navigates) */}
     <div
      className="flex items-center gap-3 cursor-pointer group/prep"
      onClick={(e) => { e.stopPropagation(); onStartFlow(); }}
     >
      <PhotoAvatar initials="CT" name="Connie Torres" size="w-9 h-9" />
      <div>
       <div className="text-[15px] font-medium text-ai-tile-foreground">1:1 with Connie Torres</div>
       <div className="text-[13px] text-ai-tile-muted">Tomorrow at 10:00 AM</div>
      </div>
      <div className="ml-auto text-[14px] font-medium text-ai-tile-foreground/90 group-hover/prep:text-ai-tile-foreground transition-colors">
       Prepare →
      </div>
     </div>
    </div>
   </div>

   {/* ─── Widget grid: Actions, Calendar, Follow-ups ─── */}
   <div className="grid grid-cols-2 gap-4 mb-6">

    {/* ── Actions Widget ── */}
    <div className="bg-card rounded-2xl p-5">
     <span className="text-[12px] font-medium uppercase tracking-wider text-muted-foreground block mb-4" style={monoFont}>TO DO</span>
     <div className="space-y-3">
      {/* Pulse survey */}
      <div className="flex items-center gap-3">
       <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: "#6366F120" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
       </div>
       <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-foreground">Quarterly pulse survey</div>
        <div className="text-[12px] text-muted-foreground">5 min · due Friday</div>
       </div>
       <span className="text-[12px] font-semibold shrink-0" style={{ color: "#6366F1" }}>Start →</span>
      </div>
      {/* Recognition nudge */}
      <div className="flex items-center gap-3">
       <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: "#EC489920" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
       </div>
       <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-foreground">Send a Good Vibe</div>
        <div className="text-[12px] text-muted-foreground">No recognition sent in 6 weeks</div>
       </div>
       <span className="text-[12px] font-semibold shrink-0" style={{ color: "#EC4899" }}>Send →</span>
      </div>
      {/* Self-review */}
      <div className="flex items-center gap-3">
       <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: "#F59E0B20" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
       </div>
       <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-foreground">Complete self-review</div>
        <div className="text-[12px] text-muted-foreground">Q1 review cycle · due Apr 3</div>
       </div>
       <span className="text-[12px] font-semibold shrink-0" style={{ color: "#F59E0B" }}>Open →</span>
      </div>
     </div>
    </div>

    {/* ── Calendar Widget ── */}
    <div className="bg-card rounded-2xl p-5">
     <span className="text-[12px] font-medium uppercase tracking-wider text-muted-foreground block mb-4" style={monoFont}>UPCOMING</span>
     <div className="space-y-0">
      {/* Tomorrow */}
      <div className="flex items-center gap-3 py-2.5 border-b border-border/50">
       <div className="w-10 text-center shrink-0">
        <div className="text-[12px] uppercase text-muted-foreground leading-none" style={monoFont}>MAR</div>
        <div className="text-[20px] font-semibold text-foreground leading-tight">21</div>
       </div>
       <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-foreground">1:1 with Connie</div>
        <div className="text-[12px] text-muted-foreground">10:00 AM · 30 min</div>
       </div>
       <div className="w-2 h-2 rounded-full shrink-0" style={{ background: "#6366F1" }} />
      </div>
      {/* Next week */}
      <div className="flex items-center gap-3 py-2.5 border-b border-border/50">
       <div className="w-10 text-center shrink-0">
        <div className="text-[12px] uppercase text-muted-foreground leading-none" style={monoFont}>MAR</div>
        <div className="text-[20px] font-semibold text-foreground leading-tight">27</div>
       </div>
       <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-foreground">Team retro</div>
        <div className="text-[12px] text-muted-foreground">2:00 PM · 60 min</div>
       </div>
       <div className="w-2 h-2 rounded-full shrink-0" style={{ background: "#10B981" }} />
      </div>
      {/* Vacation */}
      <div className="flex items-center gap-3 py-2.5 border-b border-border/50">
       <div className="w-10 text-center shrink-0">
        <div className="text-[12px] uppercase text-muted-foreground leading-none" style={monoFont}>APR</div>
        <div className="text-[20px] font-semibold text-foreground leading-tight">7</div>
       </div>
       <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-foreground">Vacation starts</div>
        <div className="text-[12px] text-muted-foreground">Apr 7–11 · 5 days</div>
       </div>
       <div className="w-2 h-2 rounded-full shrink-0" style={{ background: "#F59E0B" }} />
      </div>
      {/* Company event */}
      <div className="flex items-center gap-3 py-2.5">
       <div className="w-10 text-center shrink-0">
        <div className="text-[12px] uppercase text-muted-foreground leading-none" style={monoFont}>APR</div>
        <div className="text-[20px] font-semibold text-foreground leading-tight">24</div>
       </div>
       <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-foreground">Spring team offsite</div>
        <div className="text-[12px] text-muted-foreground">All day · Montreal office</div>
       </div>
       <div className="w-2 h-2 rounded-full shrink-0" style={{ background: "#8B5CF6" }} />
      </div>
     </div>
    </div>

   </div>

   {/* ── Follow-ups Widget ── */}
   <div className="bg-card rounded-2xl p-5">
    <span className="text-[12px] font-medium uppercase tracking-wider text-muted-foreground block mb-4" style={monoFont}>FOLLOW-UPS</span>
    <div className="space-y-3">
     {/* Career path — waiting on manager */}
     <div className="flex items-start gap-3">
      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: "#F59E0B" }} />
      <div className="flex-1 min-w-0">
       <div className="text-[13px] font-medium text-foreground">Career path discussion</div>
       <div className="text-[12px] text-muted-foreground">Raised with Connie on Dec 12 · no follow-up yet</div>
      </div>
      <span className="text-[12px] font-medium px-2.5 py-1 rounded-full shrink-0 bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">Waiting</span>
     </div>
     {/* PR review — Doug owes someone */}
     <div className="flex items-start gap-3">
      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: "#6366F1" }} />
      <div className="flex-1 min-w-0">
       <div className="text-[13px] font-medium text-foreground">Review Sam's API refactor PR</div>
       <div className="text-[12px] text-muted-foreground">Requested 2 days ago · blocking Sam's sprint work</div>
      </div>
      <span className="text-[12px] font-medium px-2.5 py-1 rounded-full shrink-0 bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">You owe</span>
     </div>
     {/* Knowledge sharing — Doug committed to */}
     <div className="flex items-start gap-3">
      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: "#10B981" }} />
      <div className="flex-1 min-w-0">
       <div className="text-[13px] font-medium text-foreground">Share testing patterns doc with team</div>
       <div className="text-[12px] text-muted-foreground">Promised in last retro · due before next retro Apr 10</div>
      </div>
      <span className="text-[12px] font-medium px-2.5 py-1 rounded-full shrink-0 bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">You owe</span>
     </div>
    </div>
   </div>
  </div>
 );
};

// ─────────────────────────────────────────────────────────────────────────────
// Root App
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// URL shown in the browser chrome per persona + step
// ─────────────────────────────────────────────────────────────────────────────
function getUrl(persona: Persona, step: number): string {
 if (persona === "connie") {
  if (step === 1) return "next.workleap.com/my-teams";
  if (step === 2) return "next.workleap.com/1on1/connie-doug";
  if (step === 3) return "next.workleap.com/my-teams";
 }
 if (persona === "doug") {
  if (step === 1) return "next.workleap.com/home";
  if (step === 2) return "next.workleap.com/prep/me";
  if (step === 3) return "next.workleap.com/1on1/connie-doug";
  if (step === 4) return "workleap.slack.com · Direct Messages · Workleap";
  if (step === 5) return "next.workleap.com/home";
 }
 if (persona === "nadia") {
  return "next.workleap.com/home";
 }
 return "next.workleap.com";
}

function AppWithCommandBar() {
 const bus = useDrawerBus();
 return (
  <>
   <FloatingCommandBar />
   <App />
   {/* Activity Log modal — replaces the old slide-in drawer */}
   {bus.open && (
    <ActivityLogModal persona={bus.persona} onClose={() => bus.close()} />
   )}
  </>
 );
}

export default AppWithCommandBar;

function App() {
 const params = new URLSearchParams(window.location.search);
 const initialStep = Math.min(Math.max(parseInt(params.get("step") ?? "1"), 1), 5);
 const initialPersona: Persona = params.get("persona") === "doug" ? "doug" : params.get("persona") === "connie" ? "connie" : "nadia";

 const [persona, setPersona] = useState<Persona>(initialPersona);
 const [step, setStep] = useState(initialStep);

 // Active nav item tracking — each persona lands on their "health" view
 const getDefaultNav = (p: Persona) => {
  if (p === "nadia") return "org-health";
  if (p === "connie") return "team-health";
  return "home"; // Doug keeps Home
 };
 const [activeNav, setActiveNav] = useState<string>(getDefaultNav(initialPersona));

 // Nav expand/collapse state — lifted here so it persists across re-renders
 const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

 // Refresh token colors when theme class changes
 // eslint-disable-next-line react-hooks/exhaustive-deps
 token = getToken();


 const switchPersona = (p: Persona) => {
  setPersona(p);
  setStep(1);
  setActiveNav(getDefaultNav(p));
  setExpandedSections({}); // reset nav to all-collapsed on persona switch
  setToastDismissed(false);
  setAutoExpandDoug(false);
  setFeedbackPhase("none");
  // Reset notification state so each persona starts fresh
  setNotifOpen(false);
  setNadiaEmailOpen(false);
  setNadiaOpenBriefing(false);
  drawerBus.setPersona(p); // close drawer and update persona
 };


 // ── Notification bell state (bell affordance + per-persona toasts + email modal) ──
 const [notifOpen, setNotifOpen] = useState(false);
 const [nadiaEmailOpen, setNadiaEmailOpen] = useState(false);
 // Triggers the leadership briefing modal in OrgHealth when "Download briefing" is clicked from email
 const [nadiaOpenBriefing, setNadiaOpenBriefing] = useState(false);

 const handleNotifAction = (action: string) => {
  if (action === "connie-slack") {
   // Same as clicking the Slack toast: go to Doug's profile / 1:1 prep
   setToastDismissed(true);
   setStep(2);
  } else if (action === "doug-slack") {
   // Go to Connie's profile 1:1 prep flow
   setStep(2);
  } else if (action === "nadia-directory") {
   // Navigate to people directory (placeholder for onboarding plan)
   handleNavigate("people/directory");
  }
  setNotifOpen(false);
 };

 // Connie flow state
 const [toastDismissed, setToastDismissed] = useState(false);
 const [autoExpandDoug, setAutoExpandDoug] = useState(false);
 const [feedbackPhase, setFeedbackPhase] = useState<"none" | "connie-feedback" | "both-feedback">("none");
 const [connieAgendaSlot, setConnieAgendaSlot] = useState<string | null>(null);

 // Profile navigation state — tracks which person to show when navigating to a profile page
 const [profileTarget, setProfileTarget] = useState<string>("doug");

 // Handle sidebar navigation — accepts optional profile key for directory→profile flow
 const handleNavigate = (target: string, profileKey?: string) => {
  if (profileKey) setProfileTarget(profileKey);
  setActiveNav(target);
  // Reset the briefing trigger when navigating away from org-health so it
  // doesn't auto-open the briefing modal if Nadia returns to org-health later.
  if (target !== "org-health") setNadiaOpenBriefing(false);
  // For Connie, clicking "Team Health" resets to step 1 of her flow
  if (persona === "connie" && (target === "team-health" || target.startsWith("team-health/"))) {
   setStep(1);
   setToastDismissed(false);
   setAutoExpandDoug(false);
   setFeedbackPhase("none");
  }
 };

 // Keep bus persona in sync with App's persona
 drawerBus.persona = persona;

 // Helper: wraps children in WLNextLayout — passes notification system state
 const Layout = ({ nav, children }: { nav?: string; children: React.ReactNode }) => (
  <WLNextLayout
   persona={persona}
   activeNav={nav || activeNav}
   onNavigate={handleNavigate}
   onPersonaChange={switchPersona}
   expandedSections={expandedSections}
   setExpandedSections={setExpandedSections}
   notifOpen={notifOpen}
   onNotifToggle={() => setNotifOpen(o => !o)}
   onNotifAction={handleNotifAction}
   nadiaEmailOpen={nadiaEmailOpen}
   onNadiaEmailOpen={() => setNadiaEmailOpen(true)}
   onNadiaEmailClose={() => setNadiaEmailOpen(false)}
   onNadiaDownloadBriefing={() => {
    setNadiaEmailOpen(false);
    setNotifOpen(false);
    handleNavigate("org-health");
    setNadiaOpenBriefing(true);
   }}
  >
   {children}
  </WLNextLayout>
 );

 // ── Helper: map nav keys to readable page titles and subtitles ──────────
 const navPageInfo: Record<string, { title: string; subtitle?: string }> = {
  // Top-level
  "org-health": { title: "Org Health", subtitle: "Engagement, feedback, recognition, and survey signals" },
  "nadia-team-health": { title: "Team Health", subtitle: "Your HR team — individual signals and direct reports" },
  "team-health": { title: "Team Health", subtitle: "How your team is doing across every signal" },
  "performance": { title: "Performance", subtitle: "Reviews, goals, and development" },
  "people": { title: "People", subtitle: "Directory, org chart, and team structures" },
  "settings": { title: "Settings", subtitle: "Integrations, permissions, agent, and data" },
  // Org Health sub-items (Nadia)
  "org-health/engagement": { title: "Engagement", subtitle: "Org-wide engagement score, eNPS, and trends" },
  "org-health/feedback": { title: "Feedback Themes", subtitle: "Anonymous inbox, themes, and sentiment analysis" },
  "org-health/recognition": { title: "Recognition", subtitle: "Good Vibes activity and recognition analytics" },
  "org-health/surveys": { title: "Surveys", subtitle: "Create, manage, and view survey results" },
  // Team Health sub-items (Connie)
  "team-health/engagement": { title: "Engagement", subtitle: "Your team's engagement score and trends" },
  "team-health/feedback": { title: "Feedback Themes", subtitle: "Feedback themes across your direct reports" },
  "team-health/recognition": { title: "Recognition", subtitle: "Recognition patterns and Good Vibes activity" },
  // Performance sub-items
  "performance/reviews": { title: "Reviews", subtitle: "Review cycles, completion tracking, and calibration" },
  "performance/goals": { title: "Goals", subtitle: "Org goals, department goals, and alignment" },
  "performance/team-goals": { title: "Team Goals", subtitle: "Your direct reports' goals and progress" },
  "performance/my-goals": { title: "My Goals", subtitle: "Your personal goals and progress" },
  "performance/my-reviews": { title: "My Reviews", subtitle: "Past reviews and active self/peer reviews" },
  "performance/compensation": { title: "Compensation", subtitle: "Comp review cycles, benchmarking, and pay equity" },
  "performance/development": { title: "Development", subtitle: "Career paths, growth plans, and succession" },
  // People sub-items — no "People >" prefix, just the destination name
  "people/my-team": { title: "My Team", subtitle: "Direct reports, health signals, and team overview" },
  "people/good-vibes": { title: "Good Vibes Wall", subtitle: "Public recognition from across the team" },
  "people/team-score": { title: "Team Score", subtitle: "How your team is doing" },
  "people/directory": { title: "Directory", subtitle: "Searchable, filterable people directory" },
  "people/org-chart": { title: "Org Chart", subtitle: "Visual org structure with intelligence overlays" },
  "people/teams": { title: "Teams", subtitle: "Team structures, reporting lines, and membership" },
  // Good Vibes (Doug)
  "good-vibes": { title: "Good Vibes", subtitle: "Send and receive peer recognition" },
  // Settings sub-items
  "settings/integrations": { title: "Integrations", subtitle: "HRIS, Slack, Teams, Calendar, SSO" },
  "settings/permissions": { title: "Permissions", subtitle: "Roles, access levels, and data visibility" },
  "settings/agent": { title: "Agent", subtitle: "What the agent knows, surfaces, and acts on" },
  "settings/data-privacy": { title: "Data & Privacy", subtitle: "Anonymity thresholds, retention, and export" },
  "settings/organization": { title: "Organization", subtitle: "Company properties, custom fields, and branding" },
 };

 // Resolves the current nav key to a title/subtitle for skeleton pages
 const getPageInfo = (key: string) => navPageInfo[key] || { title: key.replace(/[-/]/g, " ").replace(/\b\w/g, c => c.toUpperCase()) };

 // ── NADIA (HR Admin) ─────────────────────────────────────────────────────
 if (persona === "nadia") {
  // Org Health parent — the main interactive view
  if (activeNav === "org-health") {
   return (
    <Layout nav="org-health">
     <OrgHealth onNavigate={(target: string) => setActiveNav(target)} onToggleLog={() => drawerBus.toggle()} openBriefing={nadiaOpenBriefing} />
    </Layout>
   );
  }

  // Nadia's Team Health — individual-focused view of her HR department
  if (activeNav === "nadia-team-health") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="nadia-team-health">
      <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto">
       <OrgHealthHeader title="Team Health" subtitle="Your People & Culture team" onToggleLog={() => drawerBus.toggle()} />

       {/* Team members — individual signal cards */}
       <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

        {/* Ana Reyes — watch signal */}
        <div style={{ background: token.white, border: `1px solid ${token.rule}`, borderRadius: 12, padding: 20 }}>
         <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <PhotoAvatar initials="AR" name="Ana Reyes" size="w-10 h-10" />
          <div style={{ flex: 1 }}>
           <div style={{ fontSize: 15, fontWeight: 600, color: token.ink }}>Ana Reyes</div>
           <div style={{ fontSize: 12, color: token.muted }}>People Operations Lead · 2.4 yrs</div>
          </div>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#F59E0B" }} />
         </div>
         <div style={{ fontSize: 13, color: token.ink, lineHeight: 1.6, marginBottom: 8 }}>
          Workload has been elevated for 3 weeks — she's carrying the comp review prep solo since Marcus went on leave. Engagement score dipped from 78 to 71. Last 1:1 was 12 days ago.
         </div>
         <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <span style={{ fontFamily: mono, fontSize: 10, color: token.muted, letterSpacing: "0.05em" }}>Engagement 71 ↓7</span>
          <span style={{ fontFamily: mono, fontSize: 10, color: token.muted, letterSpacing: "0.05em" }}>Workload High</span>
          <span style={{ fontFamily: mono, fontSize: 10, color: "#92400E", letterSpacing: "0.05em" }}>1:1 overdue</span>
         </div>
        </div>

        {/* Marcus Obi — on leave */}
        <div style={{ background: token.white, border: `1px solid ${token.rule}`, borderRadius: 12, padding: 20 }}>
         <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <PhotoAvatar initials="MO" name="Marcus Obi" size="w-10 h-10" />
          <div style={{ flex: 1 }}>
           <div style={{ fontSize: 15, fontWeight: 600, color: token.ink }}>Marcus Obi</div>
           <div style={{ fontSize: 12, color: token.muted }}>HR Generalist · 1.1 yrs</div>
          </div>
          <div style={{ fontFamily: mono, fontSize: 10, color: token.muted, background: token.faint, padding: "3px 8px", borderRadius: 4, letterSpacing: "0.05em" }}>ON LEAVE</div>
         </div>
         <div style={{ fontSize: 13, color: token.ink, lineHeight: 1.6, marginBottom: 8 }}>
          Returning March 31. His open tickets have been redistributed to Ana and Priya. Two onboarding checklists he owned are 70% complete — may need coverage if delayed.
         </div>
         <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <span style={{ fontFamily: mono, fontSize: 10, color: token.muted, letterSpacing: "0.05em" }}>Return Mar 31</span>
          <span style={{ fontFamily: mono, fontSize: 10, color: token.muted, letterSpacing: "0.05em" }}>2 handoffs pending</span>
         </div>
        </div>

        {/* Priya Sharma — healthy */}
        <div style={{ background: token.white, border: `1px solid ${token.rule}`, borderRadius: 12, padding: 20 }}>
         <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <PhotoAvatar initials="PS" name="Priya Sharma" size="w-10 h-10" />
          <div style={{ flex: 1 }}>
           <div style={{ fontSize: 15, fontWeight: 600, color: token.ink }}>Priya Sharma</div>
           <div style={{ fontSize: 12, color: token.muted }}>Talent & Development Specialist · 3.2 yrs</div>
          </div>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22C55E" }} />
         </div>
         <div style={{ fontSize: 13, color: token.ink, lineHeight: 1.6, marginBottom: 8 }}>
          Steady. Engagement is at 84, up slightly. She's leading the Q2 review cycle design and hit every milestone so far. Sent 3 Good Vibes this week — most active recognizer on the team.
         </div>
         <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <span style={{ fontFamily: mono, fontSize: 10, color: token.muted, letterSpacing: "0.05em" }}>Engagement 84 ↑2</span>
          <span style={{ fontFamily: mono, fontSize: 10, color: token.muted, letterSpacing: "0.05em" }}>Goals on track</span>
          <span style={{ fontFamily: mono, fontSize: 10, color: token.muted, letterSpacing: "0.05em" }}>3 vibes sent</span>
         </div>
        </div>

        {/* Jordan Kim — new hire, ramping */}
        <div style={{ background: token.white, border: `1px solid ${token.rule}`, borderRadius: 12, padding: 20 }}>
         <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <PhotoAvatar initials="JK" name="Jordan Kim" size="w-10 h-10" />
          <div style={{ flex: 1 }}>
           <div style={{ fontSize: 15, fontWeight: 600, color: token.ink }}>Jordan Kim</div>
           <div style={{ fontSize: 12, color: token.muted }}>HR Coordinator · 2 months</div>
          </div>
          <div style={{ fontFamily: mono, fontSize: 10, color: "#3B82F6", background: "#3B82F610", padding: "3px 8px", borderRadius: 4, letterSpacing: "0.05em" }}>RAMPING</div>
         </div>
         <div style={{ fontSize: 13, color: token.ink, lineHeight: 1.6, marginBottom: 8 }}>
          Onboarding checklist is 85% complete. First pulse survey response was positive. Priya is her onboarding buddy and reports things are going smoothly. 30-day check-in is due this Friday.
         </div>
         <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <span style={{ fontFamily: mono, fontSize: 10, color: token.muted, letterSpacing: "0.05em" }}>Onboarding 85%</span>
          <span style={{ fontFamily: mono, fontSize: 10, color: "#1E40AF", letterSpacing: "0.05em" }}>30-day check-in due Fri</span>
         </div>
        </div>

       </div>
      </div>
     </Layout>
    </div>
   );
  }

  // Engagement detail page — full page with shared header + breadcrumb
  if (activeNav === "org-health/engagement") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav={activeNav}>
      <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto">
       <OrgHealthHeader title="Org Health" subtitle="Engagement" onToggleLog={() => drawerBus.toggle()} onBack={() => setActiveNav("org-health")} />
       <EngagementDetail onBack={() => setActiveNav("org-health")} />
      </div>
     </Layout>
    </div>
   );
  }

  // Other Org Health child pages — skeleton placeholder
  if (activeNav.startsWith("org-health/")) {
   const pageInfo = getPageInfo(activeNav);
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav={activeNav}>
      <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto">
       <OrgHealthHeader title="Org Health" subtitle={pageInfo.title} onToggleLog={() => drawerBus.toggle()} onBack={() => setActiveNav("org-health")} />
       <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {[1, 2, 3].map(i => (
         <div key={i} style={{ background: token.faint, border: `1px solid ${token.rule}`, borderRadius: 8, padding: 20 }}>
          <div style={{ height: 12, width: `${60 + i * 10}%`, background: token.rule, borderRadius: 4, marginBottom: 10 }} />
          <div style={{ height: 10, width: `${40 + i * 8}%`, background: token.rule, borderRadius: 4, opacity: 0.5 }} />
         </div>
        ))}
       </div>
       <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.1em", textTransform: "uppercase", textAlign: "center", marginTop: 32 }}>
        Coming soon
       </div>
      </div>
     </Layout>
    </div>
   );
  }

  // Directory page
  if (activeNav === "people/directory") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people">
      <DirectoryPage persona="nadia" onNavigate={handleNavigate} />
     </Layout>
    </div>
   );
  }

  // Profile page navigated from directory (Nadia persona — HR view, no direct 1:1s so 1:1 tab is intentionally empty)
  if (activeNav === "people/profile") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people">
      <PersonProfile personKey={profileTarget} viewer="connie" onBack={() => handleNavigate("people/directory")} breadcrumbLabel="Directory" sectionLabel="People" onSectionClick={() => handleNavigate("people")} />
     </Layout>
    </div>
   );
  }

  // Skeleton profile (e.g. persona without full profile)
  if (activeNav === "people/profile-skeleton") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people">
      <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto pb-24">
       <button onClick={() => handleNavigate("people/directory")} className="flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors mb-6 min-h-[36px]">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
        Directory
       </button>
       <SkeletonPage title={directoryCards.find(c => c.key === profileTarget)?.name || "Profile"} subtitle="Profile coming soon" />
      </div>
     </Layout>
    </div>
   );
  }

  // Any other nav destination for Nadia → skeleton page with title from IA
  // Detect parent/child: "performance/reviews" → parent "Performance", child "Reviews"
  const pageInfo = getPageInfo(activeNav);
  const parentKey = activeNav.includes("/") ? activeNav.split("/")[0] : null;
  const parentInfo = parentKey ? getPageInfo(parentKey) : null;
  return (
   <div style={{ fontFamily: sans }}>
    <Layout nav={activeNav}>
     <SkeletonPage
      title={pageInfo.title}
      subtitle={pageInfo.subtitle}
      parentTitle={parentInfo?.title}
      onBack={parentKey ? () => setActiveNav(parentKey) : undefined}
     />
    </Layout>
   </div>
  );
 }

 // ── CONNIE (Manager) ─────────────────────────────────────────────────────
 if (persona === "connie") {
  // Team Health IS Connie's landing page — the main interactive flow
  if (activeNav === "team-health" || activeNav.startsWith("team-health/")) {
   // Step 1: Team Health dashboard with Slack toast overlay
   if (step === 1) {
    return (
     <div style={{ fontFamily: sans }}>
      <Layout nav="team-health">
       <TeamHealthDashboard
        drawerOpen={false}
        onMemberClick={() => {}}
        autoExpandDoug={autoExpandDoug}
        onReady={() => setStep(2)}
        onOpenAgenda={() => setStep(2)}
       />
      </Layout>

      {/* Toast removed from auto-render — now summoned via bell affordance (upper right) */}
     </div>
    );
   }

   // Step 2: Doug's profile — 1:1 tab starts in prep phase, then transitions to shared agenda
   if (step === 2) {
    return (
     <div style={{ fontFamily: sans }}>
      <Layout nav="people">
       <PersonProfile personKey="doug" viewer="connie" onBack={() => handleNavigate("people/directory")} breadcrumbLabel="Directory" sectionLabel="People" onSectionClick={() => handleNavigate("people")}>
        <SharedAgenda viewer="connie" onWrapUp={() => setStep(3)} />
       </PersonProfile>
      </Layout>
     </div>
    );
   }

   // Step 3: Post-meeting dashboard with feedback toast
   if (step === 3) {
    return (
     <div style={{ fontFamily: sans }}>
      <Layout nav="team-health">
       <TeamHealthDashboard
        drawerOpen={false}
        onMemberClick={() => {}}
        autoExpandDoug={true}
        postMeetingMode={true}
        feedbackPhase={feedbackPhase}
       />
      </Layout>

      {feedbackPhase !== "both-feedback" && (
       <SlackFeedbackToast
        onComplete={() => setFeedbackPhase("both-feedback")}
       />
      )}
     </div>
    );
   }
  }

  // People > My Team — shows the same TeamHealthDashboard content (non-interactive)
  if (activeNav === "people/my-team") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people/my-team">
      <TeamHealthDashboard drawerOpen={false} onMemberClick={() => {}} autoExpandDoug={false} />
     </Layout>
    </div>
   );
  }

  // Directory page
  if (activeNav === "people/directory") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people">
      <DirectoryPage persona="connie" onNavigate={handleNavigate} />
     </Layout>
    </div>
   );
  }

  // Profile page navigated to from directory
  if (activeNav === "people/profile") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people">
      <PersonProfile personKey={profileTarget} viewer="connie" onBack={() => handleNavigate("people/directory")} breadcrumbLabel="Directory" sectionLabel="People" onSectionClick={() => handleNavigate("people")}>
       {profileTarget === "doug" && <SharedAgenda viewer="connie" onWrapUp={() => {}} />}
      </PersonProfile>
     </Layout>
    </div>
   );
  }

  // Skeleton profile page (e.g. Nadia who doesn't have a built-out profile)
  if (activeNav === "people/profile-skeleton") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people">
      <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto pb-24">
       <button onClick={() => handleNavigate("people/directory")} className="flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors mb-6 min-h-[36px]">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
        Directory
       </button>
       <SkeletonPage title={directoryCards.find(c => c.key === profileTarget)?.name || "Profile"} subtitle="Profile coming soon" />
      </div>
     </Layout>
    </div>
   );
  }

  // Any other Connie nav destination → skeleton page
  const pageInfo = getPageInfo(activeNav);
  const parentKey = activeNav.includes("/") ? activeNav.split("/")[0] : null;
  const parentInfo = parentKey ? getPageInfo(parentKey) : null;
  return (
   <div style={{ fontFamily: sans }}>
    <Layout nav={activeNav}>
     <SkeletonPage
      title={pageInfo.title}
      subtitle={pageInfo.subtitle}
      parentTitle={parentInfo?.title}
      onBack={parentKey ? () => setActiveNav(parentKey) : undefined}
     />
    </Layout>
   </div>
  );
 }

 // ── DOUG (Employee) ──────────────────────────────────────────────────────
 if (persona === "doug") {
  // Directory page — handled before the generic skeleton catch-all
  if (activeNav === "people/directory") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people">
      <DirectoryPage persona="doug" onNavigate={handleNavigate} />
     </Layout>
    </div>
   );
  }

  // Profile page navigated to from directory
  if (activeNav === "people/profile") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people">
      <PersonProfile personKey={profileTarget} viewer="doug" onBack={() => handleNavigate("people/directory")} breadcrumbLabel="Directory" sectionLabel="People" onSectionClick={() => handleNavigate("people")}>
       {profileTarget === "connie" && <SharedAgenda viewer="doug" onWrapUp={() => {}} />}
      </PersonProfile>
     </Layout>
    </div>
   );
  }

  // Skeleton profile page (e.g. Nadia who doesn't have a built-out profile)
  if (activeNav === "people/profile-skeleton") {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people">
      <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto pb-24">
       <button onClick={() => handleNavigate("people/directory")} className="flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors mb-6 min-h-[36px]">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
        Directory
       </button>
       <SkeletonPage title={directoryCards.find(c => c.key === profileTarget)?.name || "Profile"} subtitle="Profile coming soon" />
      </div>
     </Layout>
    </div>
   );
  }

  // Non-home nav items → skeleton pages (except directory/profile handled above)
  if (activeNav !== "home" && !activeNav.startsWith("home")) {
   const pageInfo = getPageInfo(activeNav);
   const parentKey = activeNav.includes("/") ? activeNav.split("/")[0] : null;
   const parentInfo = parentKey ? getPageInfo(parentKey) : null;
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav={activeNav}>
      <SkeletonPage
       title={pageInfo.title}
       subtitle={pageInfo.subtitle}
       parentTitle={parentInfo?.title}
       onBack={parentKey ? () => setActiveNav(parentKey) : undefined}
      />
     </Layout>
    </div>
   );
  }

  // Step 1: Doug's homepage — hero tile "Prepare →" goes to Connie's profile
  if (step === 1) {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="home">
      <DougHome onStartFlow={() => setStep(2)} />
     </Layout>
    </div>
   );
  }

  // Step 2: Connie's profile — 1:1 tab starts in prep phase, then transitions to shared agenda
  if (step === 2) {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="people">
      <PersonProfile personKey="connie" viewer="doug" onBack={() => handleNavigate("people/directory")} breadcrumbLabel="Directory" sectionLabel="People" onSectionClick={() => handleNavigate("people")}>
       <SharedAgenda viewer="doug" onWrapUp={() => setStep(3)} />
      </PersonProfile>
     </Layout>
    </div>
   );
  }

  // Step 3: Follow-up after 1:1 — inside Layout with left nav
  if (step === 3) {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="home">
      <DStep3FollowUp />
     </Layout>
    </div>
   );
  }

  // Step 4: Back to Doug's homepage with tracker updated
  if (step === 4) {
   return (
    <div style={{ fontFamily: sans }}>
     <Layout nav="home">
      <DougHome onStartFlow={() => {}} />
     </Layout>
    </div>
   );
  }
 }

 // Fallback
 return (
  <div style={{ fontFamily: sans, padding: 40, textAlign: "center" }}>
   <p>Select a persona to begin.</p>
  </div>
 );
}
