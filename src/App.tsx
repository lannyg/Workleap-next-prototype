import { useState, useEffect } from "react";
import { Leaf, Sparkles } from "lucide-react";
import OrgHealth from "@/components/OrgHealth";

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
const serif = "Georgia, 'Times New Roman', serif";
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

// ─── Persona type ────────────────────────────────────────────────────────────
type Persona = "nadia" | "connie" | "doug";

const personaUsers: Record<Persona, { initials: string; name: string; role: string; avatarBg: string; avatarColor: string }> = {
 nadia: { initials: "NR", name: "Nadia Rousseau", role: "HR Admin", avatarBg: "#B4ABFF30", avatarColor: "#6C5CE7" },
 connie: { initials: "CT", name: "Connie Torres", role: "Engineering Manager", avatarBg: "#B4ABFF30", avatarColor: "#6C5CE7" },
 doug: { initials: "DL", name: "Doug Lim", role: "Software Engineer", avatarBg: "#B4ABFF30", avatarColor: "#6C5CE7" },
};

// Per-persona nav items
type NavItem = { key: string; label: string };
const personaNav: Record<Persona, NavItem[]> = {
 nadia: [
  { key: "home", label: "Home" },
  { key: "people", label: "People" },
  { key: "planning", label: "Org & Planning" },
 ],
 connie: [
  { key: "home", label: "Home" },
  { key: "my-teams", label: "My Teams" },
  { key: "people", label: "People" },
 ],
 doug: [
  { key: "home", label: "Home" },
  { key: "my-profile", label: "My Profile" },
  { key: "people", label: "People" },
 ],
};

// Settings icon SVG path (shared)
const settingsIconPath = "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z";

const MenuIcon = () => (
 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
  <line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" />
 </svg>
);

const MeetingSidebar = ({ persona, activeNav = "home", onNavigate }: { persona: Persona; activeNav?: string; onNavigate?: (target: string) => void }) => {
 const user = personaUsers[persona];
 const navItems = personaNav[persona];
 const showSettings = persona === "nadia";

 // Theme state: "light" | "system" | "dark"
 const getInitialTheme = (): "light" | "system" | "dark" => {
  const saved = localStorage.getItem("theme-preference");
  if (saved === "light" || saved === "system" || saved === "dark") return saved;
  return "system";
 };
 const [themeMode, setThemeMode] = useState<"light" | "system" | "dark">(getInitialTheme);
 const [mobileOpen, setMobileOpen] = useState(false);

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
   {/* Logo */}
   <div className="px-5 pt-7 pb-6">
    <svg width="90" height="17" viewBox="0 0 1016 196" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-sidebar-foreground">
     <path d="M274.719 34.4487C237.552 34.4487 211.338 59.1129 211.338 97.2201C211.338 134.665 235.757 161.561 274.719 161.561C312.093 161.561 338.09 136.235 338.09 97.2201C338.09 60.9091 313.483 34.4487 274.719 34.4487ZM274.719 132.642C257.246 132.642 246.048 118.736 246.048 97.2201C246.048 76.6019 257.246 63.367 274.719 63.367C292.192 63.367 303.4 76.6019 303.4 97.2201C303.428 118.736 292.23 132.642 274.747 132.642H274.719ZM560.986 34.4487H518.631L472.733 83.0398V0H438.231V158.64H472.761V122.716L490.385 105.303L523.829 158.602H563.518L514.587 81.5272L560.986 34.4487ZM574.008 158.64H608.519V0H574.017L574.008 158.64ZM844.616 56.3147C837.415 43.1553 822.21 34.4487 803.887 34.4487C772.513 34.4487 750.098 60.2379 750.098 97.4564C750.098 135.337 772.513 161.561 804.34 161.561C820.245 161.561 833.465 155.066 841.082 144.299V158.64H875.593V37.3698H847.479L844.616 56.3147ZM813.063 133.087C796.478 133.087 785.053 118.283 785.015 97.0972C785.015 76.375 796.45 61.7883 813.053 61.7883C829.657 61.7883 841.082 76.1482 841.082 96.6434C841.082 118.046 829.628 133.077 813.063 133.087ZM962.22 34.477C943.888 34.477 928.692 43.1459 921.501 56.3241L918.666 37.4171H890.552V195.981H925.054V144.327C932.671 155.085 945.957 161.589 961.805 161.589C993.632 161.589 1016.03 135.356 1016.03 97.4753C1016 60.2662 993.604 34.477 962.22 34.477ZM953.007 133.096C936.413 133.096 924.978 118.292 924.978 97.1728C924.978 77.0084 936.403 62.8754 953.007 62.8754C969.61 62.8754 981.045 77.2259 981.045 97.6266C981.045 118.519 969.61 133.096 953.007 133.096ZM681.312 34.4487C645.26 34.4487 619.944 60.6727 619.944 98.5341C619.944 135.724 646.158 161.485 683.523 161.561C709.709 161.561 729.261 149.044 737.7 126.847L706.581 119.663C703.226 128.171 693.634 133.087 682.673 133.087C666.542 133.087 656.392 122.092 653.954 105.955H739.779L740.053 102.731C740.516 97.8424 740.516 92.9204 740.053 88.0312C736.651 54.405 712.723 34.4487 681.312 34.4487ZM655.277 85.3086C658.689 70.7786 669.14 61.7883 681.633 61.7883C694.806 61.7883 704.152 69.6441 705.957 85.3086H655.277ZM379.717 61.136L376.117 37.332H348.003V158.64H382.514V100.132C382.514 79.7216 396.859 67.6211 421.051 67.6211H426.211V34.4487H422.752C401.093 34.4487 387.939 43.0135 379.717 61.136ZM180.418 37.332L152.068 123.567L125.344 37.3698H91.6738L64.8643 144.043L36.2783 37.3698H0L43.6492 196.009H81.1371L108.542 88.8159L134.435 161.608H174.484L216.715 37.4171L180.418 37.332Z" fill="currentColor"/>
    </svg>
    <div className="text-[9px] font-semibold tracking-[0.2em] uppercase text-muted-foreground mt-1.5">NEXT</div>
   </div>

   {/* Nav items - bespoke per persona */}
   <div className="px-3 py-1">
    {navItems.map(item => (
     <div
      key={item.key}
      onClick={() => handleNav(item.key)}
      className={`text-[13px] px-2.5 py-2 rounded-lg mb-0.5 cursor-pointer transition-colors ${activeNav === item.key ? "bg-primary/[0.06] text-sidebar-foreground font-medium" : "text-muted-foreground hover:bg-foreground/[0.03]"}`}
     >
      {item.label}
     </div>
    ))}
   </div>

   {/* Bottom: settings (nadia only), dark mode, user */}
   <div className="mt-auto pb-14">
    {showSettings && (
     <div className="px-5 py-3">
      <div
       onClick={() => handleNav("settings")}
       className="text-[13px] text-muted-foreground cursor-pointer hover:text-sidebar-foreground transition-colors flex items-center gap-2"
      >
       <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={settingsIconPath}/><circle cx="12" cy="12" r="3"/></svg>
       Settings
      </div>
     </div>
    )}
    {/* Light / System / Dark theme toggle — 3-way pill switcher */}
    <div className="mx-3 mb-3 flex items-center rounded-lg bg-secondary/50 p-1">
     {([
      { value: "light" as const, label: "☀️" },
      { value: "system" as const, label: "🖥" },
      { value: "dark" as const, label: "🌙" },
     ]).map((opt) => (
      <button
       key={opt.value}
       onClick={() => setThemeMode(opt.value)}
       className={`flex flex-1 items-center justify-center rounded-md py-1.5 text-xs transition-colors ${
        themeMode === opt.value
         ? "bg-background text-foreground shadow-sm"
         : "text-muted-foreground hover:text-foreground"
       }`}
      >
       {opt.label}
      </button>
     ))}
    </div>
    {/* User */}
    <div className="px-5 py-4 flex items-center gap-3 border-t border-sidebar-border">
     <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0" style={{ background: user.avatarBg, color: user.avatarColor }}>{user.initials}</div>
     <div>
      <div className="text-[13px] font-medium text-sidebar-foreground leading-tight">{user.name}</div>
      <div className="text-[11px] text-muted-foreground">{user.role}</div>
     </div>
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

   {/* Desktop sidebar - hidden below md */}
   <div className="hidden md:flex w-[220px] bg-sidebar border-r border-sidebar-border flex-col shrink-0 h-screen overflow-y-auto">
    {sidebarContent}
   </div>

   {/* Mobile overlay sidebar */}
   {mobileOpen && (
    <>
     <div className="md:hidden fixed inset-0 bg-black/30 z-50" onClick={() => setMobileOpen(false)} role="presentation" />
     <div className="md:hidden fixed inset-y-0 left-0 z-50 w-[220px] bg-sidebar border-r border-sidebar-border flex flex-col overflow-y-auto shadow-xl animate-in slide-in-from-left duration-200">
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
    <div
     className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
     style={{ background: member.avatarBg, color: member.avatarColor }}
    >
     {member.initials}
    </div>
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
      className="text-muted-foreground/40 transition-transform duration-200"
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
         <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-muted-foreground/50 mb-1" style={{ fontFamily: mono }}>Recommended next step</p>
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
        <div className="mt-0.5 text-muted-foreground/50 shrink-0">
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

const AgendaModal = ({ onClose, onConfirm, scheduledSlot }: { onClose: () => void; onConfirm: () => void; scheduledSlot?: string | null }) => {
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
  <div className="h-full bg-background" style={{ backdropFilter: "blur(8px)" }}>
   <div className="h-full overflow-y-auto">
    <div className="max-w-[680px] mx-auto px-6 py-12 pb-32">
     {/* Header */}
     <div className="flex items-start justify-between mb-8">
      <div>
       <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground/50 mb-2" style={monoFont}>
        Workleap suggested agenda
       </p>
       <h1 className="text-[28px] font-semibold tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>
        1:1 with Doug Lim
       </h1>
       <p className="text-[13px] text-muted-foreground mt-1">{scheduledSlot || "Tomorrow · 10:00 AM"} · 30 min</p>
      </div>
      <button
       onClick={onClose}
       className="p-2.5 rounded-xl border border-border hover:bg-secondary transition-colors mt-1"
      >
       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
     </div>

     {/* Sync indicator */}
     <div className="flex items-center gap-2 mb-6 px-1">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/40">
       <path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
      </svg>
      <span className="text-[11px] text-muted-foreground/50">Synced from <span className="font-medium text-muted-foreground/70">Notion · 1:1 with Doug</span></span>
      <span className="text-[9px] text-muted-foreground/30 ml-auto" style={monoFont}>Export to Notion / Google Docs</span>
     </div>

     {/* The Situation — combined context + timeline */}
     <div className="mb-8 border border-border rounded-xl bg-card overflow-hidden">
      <div className="p-5">
       <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-muted-foreground/50" style={monoFont}>THE SITUATION</span>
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
         className="shrink-0 text-muted-foreground/40 transition-transform duration-200"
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
           className="shrink-0 text-muted-foreground/40 mt-1 transition-transform duration-200"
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
            <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-muted-foreground/50" style={monoFont}>How might I open this?</p>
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
              <span key={s} className="text-[9px] text-muted-foreground/50 bg-secondary px-2 py-0.5 rounded-full">{s}</span>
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

const TeamHealthDashboard = ({ onMemberClick, drawerOpen = false, autoExpandDoug = false, postMeetingMode = false, feedbackPhase = "none" as "none" | "connie-feedback" | "both-feedback", onReady }: { onMemberClick?: (name: string) => void; drawerOpen?: boolean; autoExpandDoug?: boolean; postMeetingMode?: boolean; feedbackPhase?: "none" | "connie-feedback" | "both-feedback"; onReady?: () => void }) => {
 const [activeTeamKey, setActiveTeamKey] = useState(managerTeams[0].key);
 const [severityFilter, setSeverityFilter] = useState<"all" | "attention" | "watch" | "healthy">("all");
 const [expandedMember, setExpandedMember] = useState<string | null>(autoExpandDoug ? "Doug Lim" : null);
 const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
 const [agendaOpen, setAgendaOpen] = useState(false);
 const [agendaEntering, setAgendaEntering] = useState(false);
 const [scheduledSlot, setScheduledSlot] = useState<string | null>(null);

 // React to autoExpandDoug prop changes (e.g., from toast CTA)
 useEffect(() => {
  if (autoExpandDoug) setExpandedMember("Doug Lim");
 }, [autoExpandDoug]);
 const activeTeam = managerTeams.find(t => t.key === activeTeamKey) || managerTeams[0];
 const members = activeTeam.members;

 const needsAttention = members.filter(m => getMemberSeverity(m) === "attention");
 const watchList = members.filter(m => getMemberSeverity(m) === "watch");
 const healthy = members.filter(m => getMemberSeverity(m) === "healthy");

 const toggleFilter = (filter: "attention" | "watch" | "healthy") => {
  setSeverityFilter(prev => prev === filter ? "all" : filter);
 };

 const handleToggleMember = (name: string) => {
  if (expandedMember === name) {
   setExpandedMember(null);
  } else {
   setExpandedMember(name);
   onMemberClick?.(name);
  }
 };

 // Reset expansion when switching teams
 const handleTeamSwitch = (key: string) => {
  setActiveTeamKey(key);
  setExpandedMember(null);
  setSeverityFilter("all");
 };

 return (
  <div style={{ maxWidth: drawerOpen ? "100%" : undefined, transition: "max-width 0.35s cubic-bezier(0.4, 0, 0.2, 1)" }} className={drawerOpen ? "mx-auto" : "max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto"}>
   {/* Header - shared PageHeader component */}
   <PageHeader title="My Teams" />

   {/* Team segmented control */}
   <div className="mb-6 -mt-8">
    <div className="flex items-center gap-6 mb-5">
     <div className="flex items-center rounded-lg border border-border overflow-hidden" role="tablist" aria-label="Switch team">
      {managerTeams.map((team) => (
       <button
        key={team.key}
        role="tab"
        aria-selected={activeTeamKey === team.key}
        onClick={() => handleTeamSwitch(team.key)}
        className={`px-4 py-2 text-[13px] font-medium transition-all duration-150 ${
         activeTeamKey === team.key
          ? "bg-primary/10 text-primary"
          : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"
        }`}
        style={{ fontFamily: "var(--font-sans)" }}
       >
        {team.label}
        <span className={`ml-2 text-[11px] ${activeTeamKey === team.key ? "text-primary/60" : "text-muted-foreground/50"}`}>
         {team.headcount}
        </span>
       </button>
      ))}
     </div>
    </div>
   </div>

   {/* Filter chips */}
   <div className="flex items-center gap-2 mb-5 flex-wrap" role="toolbar" aria-label="Filter by severity">
    {needsAttention.length > 0 && (
     <button
      onClick={() => toggleFilter("attention")}
      className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full transition-all duration-200"
      style={{
       background: severityFilter === "attention" ? "#e67e2230" : "#e67e2212",
       color: "#e67e22",
       boxShadow: severityFilter === "attention" ? "0 0 0 1px #e67e2250" : "none",
      }}
      aria-pressed={severityFilter === "attention"}
     >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#e67e22" }} />
      {needsAttention.length} needs attention
     </button>
    )}
    {watchList.length > 0 && (
     <button
      onClick={() => toggleFilter("watch")}
      className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full transition-all duration-200"
      style={{
       background: severityFilter === "watch" ? "#f1c40f30" : "#f1c40f12",
       color: "#c5a000",
       boxShadow: severityFilter === "watch" ? "0 0 0 1px #f1c40f50" : "none",
      }}
      aria-pressed={severityFilter === "watch"}
     >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#f1c40f" }} />
      {watchList.length} watch
     </button>
    )}
    {healthy.length > 0 && (
     <button
      onClick={() => toggleFilter("healthy")}
      className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full transition-all duration-200"
      style={{
       background: severityFilter === "healthy" ? "#27ae6030" : "#27ae6012",
       color: "#27ae60",
       boxShadow: severityFilter === "healthy" ? "0 0 0 1px #27ae6050" : "none",
      }}
      aria-pressed={severityFilter === "healthy"}
     >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#27ae60" }} />
      {healthy.length} healthy
     </button>
    )}
   </div>

   {/* Cards grid */}
   <div className="grid grid-cols-2 gap-3">
    {members.map((m, index) => {
     const severity = getMemberSeverity(m);
     const isFaded = severityFilter !== "all" && severityFilter !== severity;
     // When any card is expanded, fade all other cards
     const someoneExpanded = expandedMember !== null;
     const fadedByExpansion = someoneExpanded && expandedMember !== m.name;
     return (
      <TeamMemberCard
       key={m.initials}
       member={m}
       isExpanded={expandedMember === m.name}
       isFaded={isFaded || fadedByExpansion}
       onToggle={() => handleToggleMember(m.name)}
       onSchedule={() => setScheduleModalOpen(true)}
       isRightColumn={index % 2 === 1}
       postMeetingMode={postMeetingMode}
       feedbackPhase={feedbackPhase}
      />
     );
    })}
   </div>

   {/* ─── Schedule time modal (step 1 of scheduling flow) ─── */}
   {scheduleModalOpen && !agendaOpen && (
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
        <button onClick={() => setScheduleModalOpen(false)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
       </div>
       <p className="text-[12px] text-muted-foreground">Based on both your calendars, these times work.</p>
      </div>
      <div className="px-6 py-4 space-y-2">
       <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground/50 mb-3" style={{ fontFamily: mono }}>Suggested times</p>
       {[
        { day: "Tomorrow", time: "10:00 - 10:30 AM", note: "Both calendars open" },
        { day: "Thursday", time: "2:00 - 2:30 PM", note: "After standup" },
        { day: "Friday", time: "11:00 - 11:30 AM", note: "Quiet morning slot" },
       ].map((slot, i) => (
        <button
         key={i}
         onClick={() => {
          setScheduledSlot(`${slot.day} · ${slot.time}`);
          setScheduleModalOpen(false);
          // Brief pause then transition to full-screen agenda
          setTimeout(() => {
           setAgendaOpen(true);
           requestAnimationFrame(() => requestAnimationFrame(() => setAgendaEntering(true)));
          }, 250);
         }}
         className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-border hover:border-foreground/12 hover:bg-foreground/[0.02] transition-all text-left group"
        >
         <div>
          <span className="text-[13px] font-medium text-card-foreground">{slot.day}</span>
          <span className="text-[13px] text-muted-foreground ml-2">{slot.time}</span>
         </div>
         <span className="text-[11px] text-muted-foreground/50 group-hover:text-muted-foreground transition-colors">{slot.note}</span>
        </button>
       ))}
      </div>
      <div className="px-6 pb-5 pt-2 flex justify-end">
       <button onClick={() => setScheduleModalOpen(false)} className="text-[12px] text-muted-foreground/60 hover:text-muted-foreground transition-colors px-3 py-1.5">Cancel</button>
      </div>
     </div>
    </div>
   )}

   {/* ─── Full-screen 1:1 agenda (step 2 - animates in from schedule modal) ─── */}
   {agendaOpen && (
    <div
     className="fixed inset-0 z-50 bg-background"
     style={{
      opacity: agendaEntering ? 1 : 0,
      transition: "opacity 0.35s ease",
     }}
    >
     <div
      style={{
       transform: agendaEntering ? "scale(1)" : "scale(0.96)",
       opacity: agendaEntering ? 1 : 0,
       transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.35s ease",
       height: "100%",
      }}
     >
      <AgendaModal
       scheduledSlot={scheduledSlot}
       onClose={() => {
        setAgendaEntering(false);
        setTimeout(() => { setAgendaOpen(false); }, 350);
       }}
       onConfirm={() => {
        setAgendaEntering(false);
        setTimeout(() => {
         setAgendaOpen(false);
         setExpandedMember(null);
         if (onReady) onReady();
        }, 350);
       }}
      />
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

// @ts-ignore - kept for reference, replaced by AgendaModal
const _PrepBriefDrawer = ({ open, onClose, onAdvance }: { open: boolean; onClose: () => void; onAdvance: () => void }) => {
 const [refineOpen, setRefineOpen] = useState(false);
 const [refineText, setRefineText] = useState("");
 const [refineReply, setRefineReply] = useState<string | null>(null);

 const defaultOpener = "\u201cI wanted to check in  -  it\u2019s been a few weeks since we\u2019ve had a real conversation, and I\u2019d like to hear how things are going for you.\u201d";

 const handleRefine = () => {
  if (!refineText.trim()) return;
  setRefineReply("\u201cDoug, I want to be straightforward  -  we haven\u2019t connected properly in a few weeks, and I\u2019d like to change that starting today.\u201d");
  setRefineText("");
 };

 if (!open) return null;

 return (
  <div className="w-[420px] h-screen border-l border-border bg-card overflow-y-auto shrink-0 flex flex-col">
   {/* Drawer header */}
   <div className="px-6 pt-6 pb-4 border-b border-border flex items-center justify-between shrink-0">
    <div>
     <div className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground/60 mb-1" style={{ fontFamily: mono }}>
      1:1 Prep Brief
     </div>
     <div className="text-[18px] font-semibold tracking-tight text-card-foreground">
      Doug Lim
     </div>
    </div>
    <button
     onClick={onClose}
     className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
    >
     ✕
    </button>
   </div>

   {/* Drawer body */}
   <div className="flex-1 overflow-y-auto px-6 py-5">
    <div className="flex items-center gap-3 text-[11px] text-muted-foreground mb-5" style={{ fontFamily: mono }}>
     <span>Generated 6:05am</span>
     <span>·</span>
     <span>Tue · 10:00 AM</span>
     <span>·</span>
     <span>90-day window</span>
    </div>

    {/* Signal Cards- restyled */}
    <SignalCard
     headline="Participation has been lower for 3 weeks"
     tag="DECLINING 3 WKS"
     tagColor={token.amber}
     sources={[
      { icon: <SlackMiniIcon size={11} />, label: "Slack activity" },
      { icon: <CalendarIcon size={11} />, label: "Calendar" },
     ]}
     rationale="Slack message frequency dropped ~40% starting Jan 14. Two 1:1s were missed- Jan 17 and Feb 3- with no rebooking. These data points come from separate systems and align on timing."
     approaches={[
      { label: "Name the pattern", text: "I noticed we\u2019ve missed a couple of check-ins and I wanted to understand what\u2019s going on." },
      { label: "Open with curiosity", text: "How have the last few weeks been for you? I\u2019d like to hear what\u2019s on your mind." },
     ]}
     history={[
      { date: "Jan 14", text: "Last meaningful Slack exchange with team channel", sourceIcon: <SlackMiniIcon size={10} />, status: "active" },
      { date: "Jan 17", text: "1:1 on calendar, marked as no-show; no rebook from either side", sourceIcon: <CalendarIcon size={10} />, status: "active" },
      { date: "Jan 22", text: "Slack message volume dropped below Doug\u2019s 90-day average", sourceIcon: <SlackMiniIcon size={10} /> },
      { date: "Feb 3", text: "Second 1:1 missed; calendar shows declined, no reschedule", sourceIcon: <CalendarIcon size={10} />, status: "active" },
      { date: "Feb 10", text: "Pattern holds  -  3 consecutive weeks below baseline", sourceIcon: <SlackMiniIcon size={10} /> },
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
      { label: "Lead with specific recognition", text: "I want to call out [specific work]  -  it made a real difference." },
      { label: "Invite Doug\u2019s self-reflection", text: "What\u2019s a recent piece of work you feel good about? I want to make sure I\u2019m seeing what matters to you." },
     ]}
     history={[
      { date: "Dec 28", text: "Last recognition sent to Doug", sourceIcon: <OfficevibeIcon size={10} />, status: "resolved" },
      { date: "Jan", text: "Officevibe pulse  -  no new recognition logged", sourceIcon: <OfficevibeIcon size={10} /> },
      { date: "Feb 10", text: "Still no new recognition  -  6-week gap", sourceIcon: <OfficevibeIcon size={10} />, status: "active" },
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
      { date: "Dec 28", text: "Last quarter end  -  no follow-up logged", sourceIcon: <JiraIcon size={10} /> },
      { date: "Feb 10", text: "No documented follow-up from Jira or calendar", sourceIcon: <JiraIcon size={10} />, status: "open" },
     ]}
     last
    />

    {/* Divider */}
    <div className="border-t border-border my-4" />

    {/* Suggested Opening */}
    <div className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground/60 mb-2" style={{ fontFamily: mono }}>
     Suggested Opening
    </div>
    <div className="bg-muted/30 border-l-[3px] border-foreground/20 px-3.5 py-3 text-[13px] italic leading-relaxed text-foreground/70">
     {refineReply ?? defaultOpener}
    </div>
    <div className="flex gap-2 mt-2.5 flex-wrap">
     <button className="text-[9px] tracking-wider text-muted-foreground border border-border px-2.5 py-1.5 rounded cursor-pointer hover:border-foreground/30 transition-colors" style={{ fontFamily: mono }}>EDIT</button>
     <button className="text-[9px] tracking-wider text-muted-foreground border border-border px-2.5 py-1.5 rounded cursor-pointer hover:border-foreground/30 transition-colors" style={{ fontFamily: mono }}>REGENERATE</button>
     <button
      onClick={() => setRefineOpen(o => !o)}
      className={`text-[9px] tracking-wider border px-2.5 py-1.5 rounded cursor-pointer transition-colors ${refineOpen ? "text-foreground border-foreground/30" : "text-muted-foreground border-border hover:border-foreground/30"}`}
      style={{ fontFamily: mono }}
     >
      Refine with Workleap AI →
     </button>
    </div>
    {refineOpen && (
     <div className="mt-2.5 p-3 bg-muted/20 rounded-lg border-l-2 border-primary/30">
      <div className="text-[12px] text-muted-foreground mb-2">How would you like to adjust this opener?</div>
      <div className="flex gap-2">
       <input
        type="text"
        value={refineText}
        onChange={(e) => setRefineText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleRefine()}
        placeholder="e.g., Make this more direct / Lead with recognition gap"
        className="flex-1 text-[12px] px-3 py-2 rounded-lg border border-border bg-background text-foreground outline-none placeholder:text-muted-foreground/50"
       />
       <button
        onClick={handleRefine}
        className="text-[9px] tracking-wider text-muted-foreground border border-border px-3 py-2 rounded-lg cursor-pointer hover:bg-muted/30 transition-colors"
        style={{ fontFamily: mono }}
       >
        SEND
       </button>
      </div>
     </div>
    )}

    <div className="border-t border-border my-4" />

    {/* Quick stats */}
    <div className="space-y-2.5 mb-4">
     {[
      { label: "1:1s held", value: "5 of 8 scheduled" },
      { label: "Feedback given", value: "2 instances · last on Jan 8" },
      { label: "Recognition sent", value: "1 this quarter · team avg: 2.4" },
      { label: "Last deep check-in", value: "Dec 3 (career path)" },
     ].map((stat, i) => (
      <div key={i} className="flex items-center justify-between text-[12px]">
       <span className="text-muted-foreground">{stat.label}</span>
       <span className="text-card-foreground font-medium">{stat.value}</span>
      </div>
     ))}
    </div>
   </div>

   {/* Drawer footer CTA */}
   <div className="px-6 py-4 border-t border-border shrink-0">
    <button
     onClick={onAdvance}
     className="w-full py-3 rounded-xl text-[13px] font-semibold text-center transition-opacity hover:opacity-90"
     style={{ background: "#111827", color: "#fff" }}
    >
     Build agenda for this 1:1 →
    </button>
   </div>
  </div>
 );
};

// ─────────────────────────────────────────────────────────────────────────────
// Slack Toast- notification overlay that appears over the My Teams dashboard
// Mimics a macOS Slack notification toast
// ─────────────────────────────────────────────────────────────────────────────

const SlackToast = ({ onOpen, onDismiss, variant = "connie" }: { onOpen: () => void; onDismiss: () => void; variant?: "connie" | "doug" }) => {
 const isDougVariant = variant === "doug";
 return (
 <div
  style={{
   position: "fixed",
   top: 24,
   right: 24,
   zIndex: 500,
   width: 380,
   background: "#fff",
   borderRadius: 14,
   boxShadow: "0 8px 40px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08)",
   overflow: "hidden",
   fontFamily: sans,
   animation: "slideIn 0.35s ease-out",
  }}
 >
  {/* Toast header */}
  <div style={{
   display: "flex", alignItems: "center", justifyContent: "space-between",
   padding: "10px 14px 0",
  }}>
   <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
    <div style={{
     width: 20, height: 20, borderRadius: 5,
     background: "#4a154b",
     display: "flex", alignItems: "center", justifyContent: "center",
    }}>
     <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>S</span>
    </div>
    <span style={{ fontSize: 12, fontWeight: 600, color: "#1d1c1d" }}>Slack</span>
    <span style={{ fontSize: 11, color: "#999" }}>· just now</span>
   </div>
   <button
    onClick={onDismiss}
    style={{
     all: "unset", cursor: "pointer",
     fontSize: 14, color: "#999", lineHeight: 1,
     width: 20, height: 20,
     display: "flex", alignItems: "center", justifyContent: "center",
     borderRadius: 4,
    }}
   >
    ✕
   </button>
  </div>

  {/* Toast body */}
  <div style={{ padding: "10px 14px 12px" }}>
   <div style={{ fontSize: 12, fontWeight: 600, color: "#4a154b", marginBottom: 4 }}>
    Workleap
   </div>
   <div style={{ fontSize: 13, color: "#1d1c1d", lineHeight: 1.5, marginBottom: 10 }}>
    {isDougVariant
     ? <>You have a 1:1 with <strong>Connie</strong> tomorrow. Anything on your mind?</>
     : <>Things to know before your next 1:1 with <strong>Doug</strong>.</>
    }
   </div>

   {/* Mini card preview */}
   <div
    onClick={onOpen}
    role="button"
    style={{
     border: "1px solid #e0e0e0",
     borderLeft: `3px solid ${isDougVariant ? "#6366F1" : "#e67e22"}`,
     borderRadius: 6,
     padding: "10px 12px",
     cursor: "pointer",
     background: "#fafafa",
    }}
   >
    {isDougVariant ? (
     <>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#1d1c1d", marginBottom: 4 }}>
       1:1 with Connie Torres
      </div>
      <div style={{ fontSize: 11.5, color: "#666", lineHeight: 1.45 }}>
       Tomorrow at 10:00 AM - tap to prepare
      </div>
      <div style={{ fontSize: 12, color: "#6366F1", fontWeight: 600, marginTop: 8 }}>
       Prepare for this 1:1 →
      </div>
     </>
    ) : (
     <>
    <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#999", marginBottom: 3, fontFamily: mono }}>
     3 converging signals
    </div>
    <div style={{ fontSize: 13, fontWeight: 600, color: "#1d1c1d", marginBottom: 4 }}>
     Doug may be disengaging
    </div>
    <div style={{ fontSize: 11.5, color: "#666", lineHeight: 1.45 }}>
     Slack activity down 40% · 2 missed 1:1s · Career conversation still open
    </div>
    <div style={{ fontSize: 12, color: "#e67e22", fontWeight: 600, marginTop: 8 }}>
     Look into this →
    </div>
     </>
    )}
   </div>
  </div>
 </div>
 );
};

// ─────────────────────────────────────────────────────────────────────────────
// Post-meeting Slack feedback toast - appears on the dashboard after the 1:1
// Connie leaves her carry-forward items and notes, then Doug's feedback arrives
// ─────────────────────────────────────────────────────────────────────────────
const SlackFeedbackToast = ({ onComplete }: { onComplete: () => void }) => {
 const [phase, setPhase] = useState<"connie" | "submitted" | "doug-arrives">("connie");
 const [carryForward, setCarryForward] = useState(true);
 const [noteText, setNoteText] = useState("Good energy once we got into it. He's not checked out - he's waiting for direction.");

 const handleSubmit = () => {
  setPhase("submitted");
  // After Connie submits, Doug's feedback arrives
  setTimeout(() => setPhase("doug-arrives"), 2000);
 };

 return (
  <div
   style={{
    position: "fixed", top: 24, right: 24, zIndex: 500, width: 400,
    background: "#fff", borderRadius: 14,
    boxShadow: "0 8px 40px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08)",
    overflow: "hidden", fontFamily: sans,
    animation: "slideIn 0.35s ease-out",
   }}
  >
   {/* Toast header */}
   <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px 0" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
     <div style={{ width: 20, height: 20, borderRadius: 5, background: "#4a154b", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>S</span>
     </div>
     <span style={{ fontSize: 12, fontWeight: 600, color: "#1d1c1d" }}>Slack</span>
     <span style={{ fontSize: 11, color: "#999" }}>· just now</span>
    </div>
   </div>

   <div style={{ padding: "10px 14px 14px" }}>
    <div style={{ fontSize: 12, fontWeight: 600, color: "#4a154b", marginBottom: 4 }}>Workleap</div>

    {phase === "connie" && (
     <>
      <p style={{ fontSize: 13, color: "#1d1c1d", lineHeight: 1.5, marginBottom: 10 }}>
       Your 1:1 with Doug just wrapped up. Quick check-in:
      </p>
      <div style={{ border: "1px solid #e0e0e0", borderLeft: "3px solid #4a154b", borderRadius: 6, padding: "12px 14px", background: "#fafafa" }}>
       <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#999", marginBottom: 8, fontFamily: mono }}>Carry to next agenda?</div>
       <div
        onClick={() => setCarryForward(!carryForward)}
        style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 10, cursor: "pointer" }}
       >
        <div style={{
         width: 16, height: 16, border: `1.5px solid ${carryForward ? "#1d1c1d" : "#ccc"}`, borderRadius: 3, flexShrink: 0, marginTop: 1,
         display: "flex", alignItems: "center", justifyContent: "center", background: carryForward ? "#1d1c1d" : "transparent",
        }}>
         {carryForward && <span style={{ color: "#fff", fontSize: 10 }}>✓</span>}
        </div>
        <span style={{ fontSize: 12.5, color: "#1d1c1d", lineHeight: 1.4 }}>Follow up on career path next steps</span>
       </div>

       <div style={{ borderTop: "1px solid #e5e5e5", margin: "10px 0" }} />
       <div style={{ fontSize: 12, color: "#555", marginBottom: 6 }}>Anything to remember?</div>
       <textarea
        value={noteText}
        onChange={e => setNoteText(e.target.value)}
        style={{
         width: "100%", minHeight: 40, fontFamily: sans, fontSize: 12, lineHeight: 1.5,
         border: "1px solid #e0e0e0", borderRadius: 4, padding: "6px 8px", resize: "vertical",
         color: "#1d1c1d", background: "#fff", boxSizing: "border-box",
        }}
       />
       <button
        onClick={handleSubmit}
        style={{
         all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 12, fontWeight: 600,
         color: "#fff", background: "#1d1c1d", padding: "8px 16px", borderRadius: 4,
         marginTop: 8, display: "block", textAlign: "center", width: "100%", boxSizing: "border-box",
        }}
       >
        Save
       </button>
      </div>
     </>
    )}

    {phase === "submitted" && (
     <div style={{ animation: "fadeIn 0.3s ease-out" }}>
      <p style={{ fontSize: 13, color: "#1d1c1d", lineHeight: 1.5, marginBottom: 6 }}>
       Got it. Career path follow-up will be at the top of your next 1:1 prep with Doug.
      </p>
      <p style={{ fontSize: 12, color: "#999", lineHeight: 1.5 }}>
       Waiting for Doug's reflection...
      </p>
     </div>
    )}

    {phase === "doug-arrives" && (
     <div style={{ animation: "fadeIn 0.3s ease-out" }}>
      <p style={{ fontSize: 13, color: "#1d1c1d", lineHeight: 1.5, marginBottom: 8 }}>
       Doug shared his reflection:
      </p>
      <div style={{ border: "1px solid #e0e0e0", borderLeft: "3px solid #f1c40f", borderRadius: 6, padding: "10px 12px", background: "#fffdf0", marginBottom: 10 }}>
       <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#c5a000", marginBottom: 4, fontFamily: mono }}>Doug's take</div>
       <p style={{ fontSize: 12.5, color: "#1d1c1d", lineHeight: 1.5, margin: 0 }}>
        "There's more I want to come back to" - the career path conversation was raised but he doesn't feel it's resolved yet.
       </p>
      </div>
      <button
       onClick={onComplete}
       style={{
        all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 12, fontWeight: 600,
        color: "#fff", background: "#1d1c1d", padding: "8px 16px", borderRadius: 4,
        display: "block", textAlign: "center", width: "100%", boxSizing: "border-box",
       }}
      >
       Update Doug's card
      </button>
     </div>
    )}
   </div>
  </div>
 );
};

const WLNextLayout = ({ persona, activeNav = "home", children, drawer, drawerOpen = false, onNavigate }: { persona: Persona; activeNav?: string; children: React.ReactNode; drawer?: React.ReactNode; drawerOpen?: boolean; onNavigate?: (target: string) => void }) => (
 <div className="flex h-screen bg-background theme-transition">
  <MeetingSidebar persona={persona} activeNav={activeNav} onNavigate={onNavigate} />
  {/* Main content - responsive padding, shrinks when drawer opens */}
  <div
   className="relative flex-1 overflow-auto pt-16 md:pt-8 pb-28 pl-4 md:pl-8 pr-4 md:pr-12 bg-atmosphere"
   style={{
    paddingRight: drawerOpen ? 16 : undefined,
    transition: "padding-right 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
   }}
  >
   {children}
  </div>
  {/* Animated drawer container */}
  <div
   className="shrink-0 h-screen overflow-hidden"
   style={{
    width: drawerOpen ? 420 : 0,
    transition: "width 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
   }}
  >
   {drawer}
  </div>
 </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Shared components
// ─────────────────────────────────────────────────────────────────────────────

const Divider = () => (
 <div style={{ borderTop: `1px solid ${token.rule}`, margin: "16px 0" }} />
);


// ─────────────────────────────────────────────────────────────────────────────
// Signal Card types- 3-layer progressive disclosure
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
// SignalCard- 3-layer progressive disclosure card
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
   {/* ── Calibration sparkle- top-right, hover-only, clear of chevron ── */}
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
     {/* Chevron- left side, inline with headline */}
     <span style={{ fontFamily: mono, fontSize: 8, color: token.muted, flexShrink: 0, letterSpacing: "0.05em", marginTop: 4 }}>
      {layer2Open ? "▼" : "▶"}
     </span>
     <div style={{ flex: 1 }}>
      <div style={{ fontFamily: serif, fontSize: 15, fontWeight: 600, color: token.ink, lineHeight: 1.4, marginBottom: 6 }}>
       {headline}
      </div>
      {/* Sources- icons animate to reveal labels when layer2 opens */}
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
        What’s your read? <span style={{ fontSize: 10, color: token.muted }}>(optional- helps Workleap AI calibrate)</span>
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
     {calibrationChoice === "keep" && "Noted- Workleap AI will keep tracking this signal."}
     {calibrationChoice === "dismiss" && "Got it- this signal won’t appear in future briefs for this 1:1."}
     {calibrationChoice === "context" && "Thanks- your context helps Workleap AI read this more accurately next time."}
    </div>
   )}

   {/* ── Layer 2: Rationale + Coaching + Actions ── */}
   {layer2Open && !dismissed && (
    <div style={{ marginTop: 14, paddingTop: 12, paddingLeft: 18, borderTop: `1px solid ${token.rule}` }}>
     {/* Rationale */}
     <div style={{ fontFamily: sans, fontSize: 12.5, color: "#555", lineHeight: 1.65, marginBottom: 14 }}>
      {rationale}
     </div>

     {/* Coaching- unfoldable with 2 approach options */}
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

         {/* Tone adjustment- only shows after selecting this approach */}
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
               else if (tone === "Warmer") setToneAdjusted(a.text.replace(/^/, "I’ve been thinking about this- "));
               else setToneAdjusted(a.text.replace(/^/, "I’m curious- "));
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
// STEP 1: Slack- The Card notification (Manager / Connie)
// ─────────────────────────────────────────────────────────────────────────────

// @ts-ignore - kept for reference, replaced by SlackToast overlay on My Teams
const _Step1Slack = ({ onAdvance }: { onAdvance: () => void }) => (
 <SlackFullLayout person="connie">
  <SlackBotRow time="8:07 AM">
   <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: 0 }}>
    Hey Connie- your 1:1 with Doug is <strong>tomorrow at 10am</strong>.
   </p>
   <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "8px 0 14px" }}>
    Based on recent calendar and activity data, here are a few things worth having in mind.
   </p>

   {/* The Card- the clickable attachment */}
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
// STEP 3: WL Next- Generated 1:1 Agenda
// ─────────────────────────────────────────────────────────────────────────────

// @ts-ignore - kept for reference, replaced by AgendaModal in TeamHealthDashboard
const _Step3Agenda = ({ onAdvance }: { onAdvance: () => void }) => {
 const [checked, setChecked] = useState([false, false, false, false]);
 const toggle = (i: number) => setChecked(c => c.map((v, j) => j === i ? !v : v));
 const [workleapAiQuestion, setWlaiQuestion] = useState("");
 const [workleapAiAnswer, setWlaiAnswer] = useState<string | null>(null);

 const handleAskWorkleapAi = () => {
  if (!workleapAiQuestion.trim()) return;
  setWlaiAnswer("Based on the signals in this brief, leading with the career conversation follow-up is likely to have the most impact  -  it shows Doug you were listening.");
  setWlaiQuestion("");
 };

 const items: { title: string; note: string; tag?: string; tagColor?: string; context?: string; openers?: string[] }[] = [
  {
   title: "Follow up on the December career conversation",
   note: "Doug raised his career path on Dec 3. No follow-up was documented. Leading with this signals you were listening.",
   tag: "overdue", tagColor: "#a33d18",
   openers: [
    "Last time we spoke, you brought up your career direction  -  I wanted to come back to that today.",
    "I know we talked about your career path in December. I want to make sure that conversation didn\u2019t end there.",
   ],
  },
  {
   title: "Check in  -  how are things going?",
   note: "Participation patterns have shifted over the past few weeks. Open with curiosity, not concern. Avoid framing it as a performance issue.",
   openers: [
    "How have the last few weeks been for you? I\u2019d like to hear what\u2019s on your mind.",
    "We haven\u2019t caught up properly in a bit  -  what\u2019s been taking up most of your energy lately?",
   ],
  },
  {
   title: "Give specific recognition for recent work",
   note: "No recognition has been sent in 6 weeks. A specific, genuine acknowledgment now carries more weight than a general compliment.",
   tag: "concrete action", tagColor: token.green,
   context: "Recognition has been lighter across the team this month  -  a good moment to be specific with Doug.",
   openers: [
    "Before we get into anything else  -  I wanted to call out something specific I appreciated in your recent work.",
    "I realized I haven\u2019t said this directly, but your work on [specific area] made a real difference.",
   ],
  },
  {
   title: "Leave space for what he wants to raise",
   note: "Don\u2019t fill the full 30 minutes with your agenda. What\u2019s on his mind matters as much as what\u2019s on yours.",
   openers: [
    "I\u2019ve covered what was on my mind  -  what about you? Anything you want to talk through?",
    "I want to make sure we leave room for whatever\u2019s on your side. What would be most useful to spend time on?",
   ],
  },
 ];

 return (
   <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto">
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
 );
};

// ─────────────────────────────────────────────────────────────────────────────
// STEP 4: Slack- Follow-up after the meeting (Manager / Connie)
// ─────────────────────────────────────────────────────────────────────────────

// @ts-ignore - kept for reference, replaced by SlackFeedbackToast
const _Step4FollowUp = () => {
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
  "Follow up on career path next steps- raised but not resolved",
  "Recognition- identify a specific recent contribution to acknowledge",
 ];

 return (
  <SlackFullLayout person="connie">
   <SlackBotRow time="3:42 PM">
    <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 14px" }}>
     Hey Connie- your 1:1 with Doug just ended.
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
       placeholder="Optional- a short note for next time"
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
         : "Got it- nothing to carry forward."}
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
     Hey Doug- your 1:1 with Connie just wrapped up. How are you feeling about it?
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
       placeholder="Optional- this will be visible to you in your next 1:1 prep"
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
       Only you can see this- it won't be shared with Connie.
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
         {selected}{mindText ? `- "${mindText}"` : ""}
        </p>
       </div>
      </div>
      <SlackBotRow time="4:11 PM">
       {selected === "There's more I want to come back to" ? (
        <>
         <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: "0 0 6px" }}>
          Got it- sounds like there's still ground to cover.{mindText && " Your note will be waiting for you in your next prep."}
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
        </>
       ) : (
        <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.65, color: "#1d1c1d", margin: 0 }}>
         {selected === "I got what I needed from this one"
          ? "Good to hear. I'll have your next prep ready when the time comes."
          : "That's okay- no rush. I'll keep this open and check back before your next 1:1."}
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
// IC FLOW- DOUG'S PERSPECTIVE
// ─────────────────────────────────────────────────────────────────────────────

// IC STEP: Doug surfaces talking points (styled to match Connie's AgendaModal)
const DStep2Surface = ({ onAdvance }: { onAdvance: () => void }) => {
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
  <div className="h-full bg-background">
   <div className="h-full overflow-y-auto">
    <div className="max-w-[680px] mx-auto px-6 py-12 pb-32">
     {/* Header */}
     <div className="flex items-start justify-between mb-8">
      <div>
       <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground/50 mb-2" style={monoFont}>
        Your 1:1 prep
       </p>
       <h1 className="text-[28px] font-semibold tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>
        1:1 with Connie Torres
       </h1>
       <p className="text-[13px] text-muted-foreground mt-1">Tomorrow · 10:00 AM · 30 min</p>
      </div>
     </div>

     {/* Sync indicator */}
     <div className="flex items-center gap-2 mb-6 px-1">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/40">
       <path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
      </svg>
      <span className="text-[11px] text-muted-foreground/50">Synced from <span className="font-medium text-muted-foreground/70">Notion · 1:1 with Connie</span></span>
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
     <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-muted-foreground/50 mb-3" style={monoFont}>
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
      <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-muted-foreground/50 mb-3" style={monoFont}>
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
           className={`mt-2 text-[9px] font-medium tracking-[0.1em] uppercase transition-colors ${shared[i] ? "text-[#27ae60]" : "text-muted-foreground/50 hover:text-muted-foreground"}`}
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
            className={`text-[9px] font-medium tracking-[0.1em] uppercase transition-colors ${t.shared ? "text-[#27ae60]" : "text-muted-foreground/50 hover:text-muted-foreground"}`}
            style={monoFont}
           >
            {t.shared ? "Sharing with Connie" : "Private - tap to share"}
           </button>
           <button
            onClick={() => removeCustom(i)}
            className="text-[9px] font-medium tracking-[0.1em] uppercase text-muted-foreground/30 hover:text-risk transition-colors"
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
          className="flex-1 text-[13px] bg-transparent text-card-foreground placeholder:text-muted-foreground/40 outline-none"
         />
         <button
          onClick={addCustom}
          disabled={!draftTopic.trim()}
          className={`text-[9px] font-medium tracking-[0.1em] uppercase px-3 py-1.5 rounded-lg border transition-all ${
           draftTopic.trim() ? "border-foreground/20 text-foreground hover:bg-secondary cursor-pointer" : "border-transparent text-muted-foreground/30"
          }`}
          style={monoFont}
         >
          + Add
         </button>
        </div>
       </div>
      </div>

      {hasItems && (
       <p className="text-[10px] text-muted-foreground/40 mt-3 leading-relaxed" style={monoFont}>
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
// Shared 1:1 Agenda - collaborative view reached from both Connie + Doug
// Shows the merged agenda with lightweight attribution (who added what)
// ─────────────────────────────────────────────────────────────────────────────

const SharedAgenda = ({ viewer, onWrapUp }: { viewer: "connie" | "doug"; onWrapUp: () => void }) => {
 const monoFont: React.CSSProperties = { fontFamily: "'SF Mono', 'Fira Code', Menlo, Consolas, monospace" };
 const [showHistory, setShowHistory] = useState(false);
 const [noteText, setNoteText] = useState("");
 const [liveNotes, setLiveNotes] = useState<string[]>([]);

 const addNote = () => { if (noteText.trim()) { setLiveNotes(n => [...n, noteText.trim()]); setNoteText(""); } };

 type AgendaEntry = {
  text: string;
  author: "connie" | "doug" | "ai";
  authorLabel: string;
  tag?: string;
  notes?: string;
 };

 const items: AgendaEntry[] = [
  { text: "Check in - how have the last few weeks been?", author: "connie", authorLabel: "CT", tag: "edited" },
  { text: "Follow up on the December career conversation", author: "ai", authorLabel: "AI", tag: "suggested" },
  { text: "I've been feeling like my work hasn't been getting noticed", author: "doug", authorLabel: "DL" },
  { text: "Give specific recognition for recent work", author: "connie", authorLabel: "CT" },
  { text: "Where I stand and what's next", author: "doug", authorLabel: "DL" },
  { text: "Open floor - anything else on your mind?", author: "connie", authorLabel: "CT" },
 ];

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

 return (
  <div className="h-full bg-background">
   <div className="h-full overflow-y-auto">
    <div className="max-w-[680px] mx-auto px-6 py-12 pb-32">
     {/* Header */}
     <div className="flex items-start justify-between mb-2">
      <div>
       <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground/50 mb-2" style={monoFont}>
        Shared agenda
       </p>
       <h1 className="text-[28px] font-semibold tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>
        1:1 · Connie + Doug
       </h1>
       <p className="text-[13px] text-muted-foreground mt-1">Tomorrow · 10:00 AM · 30 min</p>
      </div>
     </div>

     {/* Presence + sync bar */}
     <div className="flex items-center justify-between mb-8 mt-4">
      <div className="flex items-center gap-2">
       {/* Connie avatar */}
       <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-semibold" style={{ background: "#6C5CE720", color: "#6C5CE7" }}>CT</div>
       {/* Doug avatar */}
       <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-semibold" style={{ background: "#e67e2220", color: "#e67e22" }}>DL</div>
       {/* AI avatar */}
       <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: "hsl(var(--primary) / 0.1)" }}>
        <Sparkles className="w-3 h-3 text-primary" />
       </div>
       <span className="text-[11px] text-muted-foreground/50 ml-1">3 contributors · Viewing as {viewer === "connie" ? "Connie" : "Doug"}</span>
      </div>
      <div className="flex items-center gap-3">
       <button
        onClick={() => setShowHistory(!showHistory)}
        className={`text-[10px] font-medium transition-colors ${showHistory ? "text-foreground" : "text-muted-foreground/50 hover:text-muted-foreground"}`}
        style={monoFont}
       >
        {showHistory ? "Hide history" : "View history"}
       </button>
       <div className="flex items-center gap-1.5 text-muted-foreground/40">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
         <path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
        </svg>
        <span className="text-[10px]" style={monoFont}>Notion</span>
       </div>
      </div>
     </div>

     {/* History panel - slides in */}
     {showHistory && (
      <div className="mb-6 border border-border rounded-xl bg-card p-5" style={{ animation: "fadeIn 0.2s ease-out" }}>
       <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-muted-foreground/50 mb-3" style={monoFont}>History</p>
       <div className="space-y-2.5">
        {historyLog.map((h, i) => (
         <div key={i} className="flex items-start gap-3">
          <span className="text-[10px] text-muted-foreground/40 shrink-0 w-14 pt-px" style={monoFont}>{h.time}</span>
          <span className="text-[11px] text-muted-foreground/70"><span className="font-medium text-card-foreground">{h.person}</span> {h.action}</span>
         </div>
        ))}
       </div>
      </div>
     )}

     {/* Agenda items with attribution */}
     <div className="space-y-2">
      {items.map((item, i) => (
       <div key={i} className="border border-border rounded-xl bg-card p-4 flex items-start gap-3 group">
        {/* Author indicator */}
        <div
         className="w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-semibold shrink-0 mt-0.5"
         style={{ background: authorBg(item.author), color: authorColor(item.author) }}
        >
         {item.author === "ai" ? <Sparkles className="w-3 h-3" /> : item.authorLabel}
        </div>
        <div className="flex-1 min-w-0">
         <div className="flex items-center gap-2">
          <p className="text-[14px] text-card-foreground">{item.text}</p>
          {item.tag && (
           <span className="text-[8px] font-medium tracking-wider uppercase px-1.5 py-0.5 rounded-full shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ background: authorBg(item.author), color: authorColor(item.author), ...monoFont }}
           >{item.tag}</span>
          )}
         </div>
         {item.notes && (
          <p className="text-[11px] text-muted-foreground/60 mt-1">{item.notes}</p>
         )}
        </div>
       </div>
      ))}
     </div>

     {/* Live notes section */}
     <div className="mt-8">
      <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-muted-foreground/50 mb-3" style={monoFont}>
       Notes
      </p>
      <div className="space-y-2 mb-3">
       {liveNotes.map((n, i) => (
        <div key={i} className="flex items-start gap-2 px-1">
         <span className="text-[11px] text-muted-foreground/40 mt-px">•</span>
         <p className="text-[13px] text-card-foreground leading-relaxed">{n}</p>
        </div>
       ))}
      </div>
      <div className="border border-dashed border-border rounded-xl bg-card/50 p-4">
       <div className="flex gap-3">
        <input
         value={noteText}
         onChange={e => setNoteText(e.target.value)}
         onKeyDown={e => e.key === "Enter" && addNote()}
         placeholder="Add a note during the meeting..."
         className="flex-1 text-[13px] bg-transparent text-card-foreground placeholder:text-muted-foreground/40 outline-none"
        />
       </div>
      </div>
     </div>

     {/* Footer CTA */}
     <div className="mt-10 pt-6 border-t border-border flex items-center justify-between">
      <p className="text-[11px] text-muted-foreground/50">Both Connie and Doug will be asked for a quick check-in after the meeting.</p>
      <button
       onClick={onWrapUp}
       className="px-6 py-3 rounded-xl text-[13px] font-semibold text-center transition-opacity hover:opacity-90 shrink-0 ml-4"
       style={{ background: "#111827", color: "#fff" }}
      >
       Wrap up this 1:1 →
      </button>
     </div>
    </div>
   </div>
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

const PageHeader = ({ title, onToggleLog }: { title: string; onToggleLog?: () => void }) => (
 <div className="mb-14">
  {/* Top row: logo + date … log button */}
  <div className="flex items-center justify-between mb-3">
   <div className="flex items-center gap-4">
    <div className="flex items-center gap-2">
     <Leaf className="w-5 h-5 text-foreground opacity-70" />
     <span className="text-[15px] font-semibold tracking-tight text-foreground">Urban Wonders</span>
    </div>
    <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground/50" style={{ fontFamily: mono }}>MAR 16, 2026</span>
   </div>
   <button
    onClick={onToggleLog}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border/60 hover:border-border hover:bg-foreground/[0.03] transition-all text-muted-foreground/50 hover:text-muted-foreground/80"
   >
    <Sparkles className="w-3.5 h-3.5" />
    <span className="text-[12px] font-medium">Log</span>
   </button>
  </div>
  {/* Title row */}
  <h1 className="text-[42px] leading-none tracking-tight text-foreground" style={{ fontFamily: "var(--font-editorial-wide)" }}>{title}</h1>
 </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Skeleton page- used for nav destinations that aren't built out yet
// ─────────────────────────────────────────────────────────────────────────────

const SkeletonPage = ({ title, subtitle }: { title: string; subtitle?: string }) => (
 <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto">
  <PageHeader title={title} />
  {subtitle && <div style={{ fontFamily: mono, fontSize: 9, color: token.muted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 24, marginTop: -40 }}>{subtitle}</div>}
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
 const [surveyDismissed, setSurveyDismissed] = useState(false);
 const [careerTrackerExpanded, setCareerTrackerExpanded] = useState(false);

 return (
  <div className="max-w-full lg:max-w-[85%] xl:max-w-[70%] mx-auto" style={{ paddingBottom: 64 }}>
   <PageHeader title="Home" />

   {/* ─── TLDR: Dark tile - single most important action ─── */}
   <div
    className="w-full bg-ai-tile rounded-2xl cursor-pointer group hover:shadow-lg transition-all duration-300 mb-4"
    onClick={onStartFlow}
   >
    <div className="p-8">
     <div className="flex items-start justify-between mb-5">
      <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-ai-tile-muted" style={{ fontFamily: mono }}>YOUR TL;DR</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ai-tile-muted"><polyline points="9 18 15 12 9 6" /></svg>
     </div>
     <p className="text-[22px] font-semibold leading-snug text-ai-tile-foreground mb-4" style={{ fontFamily: "var(--font-editorial-wide)" }}>
      You have a 1:1 with Connie tomorrow. There's an open career conversation with no follow-up - this is your chance to move it forward.
     </p>
     <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0" style={{ background: "rgba(180,171,255,0.2)", color: "#B4ABFF" }}>CT</div>
      <div>
       <div className="text-[13px] font-medium text-ai-tile-foreground/90">1:1 with Connie Torres</div>
       <div className="text-[11px] text-ai-tile-muted">Tomorrow at 10:00 AM</div>
      </div>
      <div className="ml-auto text-[12px] font-medium text-ai-tile-foreground/70 group-hover:text-ai-tile-foreground transition-colors">
       Prepare →
      </div>
     </div>
    </div>
   </div>

   {/* ─── Action tiles: smaller, bordered ─── */}
   <div className="flex gap-3 mb-6">
    {/* Pulse survey */}
    {!surveyDismissed && (
     <div className="flex-1 rounded-xl border border-border p-5">
      <div className="flex items-start justify-between mb-2">
       <span className="text-[9px] font-medium tracking-[0.15em] uppercase text-muted-foreground/50" style={{ fontFamily: mono }}>Action needed</span>
       <OfficevibeIcon size={14} />
      </div>
      <div className="text-[13px] font-semibold text-foreground mb-1" style={{ fontFamily: sans }}>Quarterly pulse survey</div>
      <div className="text-[11px] text-muted-foreground mb-3" style={{ fontFamily: sans }}>5 min - due Friday</div>
      <div className="flex items-center gap-3">
       <button
        onClick={(e) => { e.stopPropagation(); setSurveyDismissed(true); }}
        className="text-[11px] font-semibold text-primary hover:underline"
        style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 11, fontWeight: 600, color: "#6366F1" }}
       >Take survey →</button>
       <button
        onClick={(e) => { e.stopPropagation(); setSurveyDismissed(true); }}
        style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 11, color: token.muted }}
       >Later</button>
      </div>
     </div>
    )}
    {/* Recognition gap */}
    <div className="flex-1 rounded-xl border border-border p-5">
     <span className="text-[9px] font-medium tracking-[0.15em] uppercase text-muted-foreground/50 block mb-2" style={{ fontFamily: mono }}>Nudge</span>
     <div className="text-[13px] font-semibold text-foreground mb-1" style={{ fontFamily: sans }}>No recognition sent in 6 weeks</div>
     <div className="text-[11px] text-muted-foreground mb-3" style={{ fontFamily: sans }}>A quick shoutout goes a long way</div>
     <button style={{ all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 11, fontWeight: 600, color: "#6366F1" }}>Send recognition →</button>
    </div>
   </div>

   {/* ─── FYI tiles: invisible (no border, subtle or no bg) ─── */}

   {/* Career discussion tracker */}
   <div className="rounded-xl px-1 mb-3">
    <div
     className="flex items-center justify-between cursor-pointer py-3"
     onClick={() => setCareerTrackerExpanded(e => !e)}
    >
     <div>
      <span className="text-[9px] font-medium tracking-[0.15em] uppercase text-muted-foreground/40 block mb-1" style={{ fontFamily: mono }}>Commitments from your manager</span>
      <span className="text-[13px] font-medium text-foreground" style={{ fontFamily: sans }}>Career path discussion</span>
      <span className="text-[11px] text-muted-foreground/60 ml-2" style={{ fontFamily: sans }}>Dec 12 - no follow-up</span>
     </div>
     <svg
      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="text-muted-foreground/30"
      style={{ transform: careerTrackerExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease" }}
     >
      <polyline points="6 9 12 15 18 9" />
     </svg>
    </div>

    {careerTrackerExpanded && (
     <div className="pb-4 space-y-3">
      <div className="flex gap-3 items-start">
       <div className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1.5" />
       <div>
        <div className="text-[12px] text-foreground" style={{ fontFamily: sans }}>Dec 12 - You raised interest in a senior role</div>
        <div className="text-[11px] text-muted-foreground/60" style={{ fontFamily: sans }}>Discussed in 1:1 with Connie</div>
       </div>
      </div>
      <div className="flex gap-3 items-start">
       <div className="w-2 h-2 rounded-full bg-border shrink-0 mt-1.5" />
       <div>
        <div className="text-[12px] text-muted-foreground" style={{ fontFamily: sans }}>No follow-up recorded</div>
        <div className="text-[11px] text-amber-600" style={{ fontFamily: sans }}>Unresolved - on your next 1:1 agenda</div>
       </div>
      </div>

      {/* Private context */}
      <div className="p-3 rounded-lg" style={{ background: "#f5f3ff", border: "1px solid #ede9fe" }}>
       <div className="flex items-center gap-1.5 mb-1.5">
        <svg width="9" height="9" viewBox="0 0 16 16" fill="none">
         <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="#5b21b6" strokeWidth="1.3" fill="none"/>
         <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="#5b21b6" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
        <span className="text-[8px] font-medium tracking-[0.12em] uppercase" style={{ color: "#5b21b6", fontFamily: mono }}>Only you</span>
       </div>
       <p className="text-[11px] leading-relaxed italic m-0" style={{ color: "#5b21b6", fontFamily: sans }}>
        Try: "What would help me take the next step?" - gives Connie something concrete to respond to.
       </p>
      </div>
     </div>
    )}
   </div>

   {/* Recent feedback - invisible tile */}
   <div className="rounded-xl px-1 py-3">
    <span className="text-[9px] font-medium tracking-[0.15em] uppercase text-muted-foreground/40 block mb-2" style={{ fontFamily: mono }}>Recent feedback</span>
    <div className="text-[12px] text-muted-foreground/60 leading-relaxed" style={{ fontFamily: sans }}>
     No feedback received in the last 2 weeks. Pulse results arrive Friday.
    </div>
   </div>
  </div>
 );
};

// Shared scenario toggle- used in both footers
// ─── Shared prototype control bar styles ─────────────────────────────────
// Unified dark bar: neutral dark bg, consistent text contrast, shared pill toggles
const barBg = "#111113";
const barBorder = "rgba(255,255,255,0.08)";
const barTextActive = "rgba(255,255,255,0.95)";
const barTextInactive = "rgba(255,255,255,0.5)";
const barTextMuted = "rgba(255,255,255,0.35)";
const barPillBg = "rgba(255,255,255,0.06)";
const barPillActiveBg = "rgba(255,255,255,0.14)";
const barBtnRadius = 7;

const BarPillGroup = ({ items, activeKey, onSelect }: { items: { key: string; label: string }[]; activeKey: string; onSelect: (key: string) => void }) => (
 <div style={{ display: "flex", gap: 2, background: barPillBg, padding: "3px 3px", borderRadius: barBtnRadius }} role="tablist">
  {items.map(({ key, label }) => (
   <button
    key={key}
    role="tab"
    aria-selected={activeKey === key}
    onClick={() => onSelect(key)}
    style={{
     all: "unset", cursor: "pointer", fontFamily: sans, fontSize: 11, fontWeight: 500,
     padding: "4px 12px", borderRadius: barBtnRadius - 2,
     background: activeKey === key ? barPillActiveBg : "transparent",
     color: activeKey === key ? barTextActive : barTextInactive,
     transition: "all 0.15s ease",
    }}
   >
    {label}
   </button>
  ))}
 </div>
);

// @ts-ignore - kept for potential future use
const _BarSeparator = () => <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.1)", margin: "0 4px" }} />;

const StickyFooter = ({
 persona, onPersonaChange,
 step, maxStep,
 onBack, onNext,
}: {
 persona: Persona;
 onPersonaChange: (p: Persona) => void;
 step: number; maxStep: number;
 onBack: () => void; onNext: () => void;
}) => (
 <div style={{
  position: "fixed", bottom: 0, left: 0, right: 0,
  background: barBg, borderTop: `1px solid ${barBorder}`,
  padding: "8px 24px",
  display: "flex", alignItems: "center", justifyContent: "space-between",
  zIndex: 200, gap: 12,
 }}>
  {/* Left: persona label + switcher */}
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
   <span style={{ fontFamily: mono, fontSize: 9, fontWeight: 500, color: barTextMuted, letterSpacing: "0.12em", textTransform: "uppercase" }}>Persona</span>
   <BarPillGroup
    items={[
     { key: "nadia", label: "HR Admin (Nadia)" },
     { key: "connie", label: "Manager (Connie)" },
     { key: "doug", label: "Employee (Doug)" },
    ]}
    activeKey={persona}
    onSelect={(k) => onPersonaChange(k as Persona)}
   />
  </div>

  {/* Center: step label */}
  <div style={{ fontFamily: mono, fontSize: 10, fontWeight: 500, color: barTextMuted, letterSpacing: "0.12em" }}>
   STEP {step} OF {maxStep}
  </div>

  {/* Right: nav arrows */}
  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
   <button
    onClick={onBack}
    disabled={step <= 1}
    aria-label="Previous step"
    style={{
     all: "unset", cursor: step <= 1 ? "default" : "pointer",
     width: 32, height: 32, borderRadius: barBtnRadius,
     border: `1px solid ${step <= 1 ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.15)"}`,
     display: "flex", alignItems: "center", justifyContent: "center",
     color: step <= 1 ? "rgba(255,255,255,0.15)" : barTextInactive,
     fontSize: 15, transition: "all 0.15s ease",
    }}
   >
    ←
   </button>
   <button
    onClick={onNext}
    disabled={step >= maxStep}
    aria-label="Next step"
    style={{
     all: "unset", cursor: step >= maxStep ? "default" : "pointer",
     width: 32, height: 32, borderRadius: barBtnRadius,
     border: `1px solid ${step >= maxStep ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.2)"}`,
     background: step >= maxStep ? "transparent" : barPillActiveBg,
     display: "flex", alignItems: "center", justifyContent: "center",
     color: step >= maxStep ? "rgba(255,255,255,0.15)" : barTextActive,
     fontSize: 15, transition: "all 0.15s ease",
    }}
   >
    →
   </button>
  </div>
 </div>
);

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

// Max steps per persona
const personaMaxSteps: Record<Persona, number> = {
 nadia: 1,   // Nadia: just her homepage (OrgHealth), navigation only
 connie: 3,  // Connie: My Teams + prep → Shared agenda → post-meeting feedback
 doug: 5,    // Doug: Home → Prep → Shared agenda → Follow-up → Home with tracker
};

export default function App() {
 const params = new URLSearchParams(window.location.search);
 const initialStep = Math.min(Math.max(parseInt(params.get("step") ?? "1"), 1), 5);
 const initialPersona: Persona = params.get("persona") === "doug" ? "doug" : params.get("persona") === "connie" ? "connie" : "nadia";

 const [persona, setPersona] = useState<Persona>(initialPersona);
 const [step, setStep] = useState(initialStep);

 // Active nav item tracking - Connie defaults to "my-teams", others to "home"
 const getDefaultNav = (p: Persona) => p === "connie" ? "my-teams" : "home";
 const [activeNav, setActiveNav] = useState<string>(getDefaultNav(initialPersona));

 // Refresh token colors when theme class changes
 // eslint-disable-next-line react-hooks/exhaustive-deps
 token = getToken();

 const maxStep = personaMaxSteps[persona];

 const switchPersona = (p: Persona) => {
  setPersona(p);
  setStep(1);
  setActiveNav(getDefaultNav(p));
  setToastDismissed(false);
  setAutoExpandDoug(false);
  setFeedbackPhase("none");
 };

 const advance = () => setStep(s => Math.min(s + 1, maxStep));
 const back = () => setStep(s => Math.max(s - 1, 1));

 // Connie flow state
 const [toastDismissed, setToastDismissed] = useState(false);
 const [autoExpandDoug, setAutoExpandDoug] = useState(false);
 const [feedbackPhase, setFeedbackPhase] = useState<"none" | "connie-feedback" | "both-feedback">("none");

 // Handle sidebar navigation
 const handleNavigate = (target: string) => {
  setActiveNav(target);
  // For Connie, clicking "My Teams" goes to step 1 of her flow
  if (persona === "connie" && target === "my-teams") {
   setStep(1);
   setToastDismissed(false);
   setAutoExpandDoug(false);
   setFeedbackPhase("none");
  }
  // For Connie, clicking "Home" shows skeleton
  if (persona === "connie" && target === "home") {
   setStep(1); // We'll detect activeNav === "home" to show skeleton
  }
 };

 // Shared footer props
 const footerProps = {
  persona,
  onPersonaChange: switchPersona,
  step,
  maxStep,
  onBack: back,
  onNext: advance,
 };

 // ── NADIA (HR Admin) ─────────────────────────────────────────────────────
 if (persona === "nadia") {
  // Nadia's homepage IS the OrgHealth view. Other nav items go to skeleton.
  if (activeNav === "home") {
   return (
    <div>
     <OrgHealth onNavigate={(target: string) => setActiveNav(target)} />
     <StickyFooter {...footerProps} />
    </div>
   );
  }

  // Any other nav destination for Nadia
  return (
   <div style={{ fontFamily: sans }}>
    <WLNextLayout persona={persona} activeNav={activeNav} onNavigate={handleNavigate}>
     <SkeletonPage
      title={activeNav === "people" ? "People" : activeNav === "planning" ? "Org & Planning" : "Settings"}
      subtitle={activeNav === "people" ? "Directory, profiles, and Pingboard content" : activeNav === "planning" ? "Org charts, headcount planning, and role mapping" : undefined}
     />
    </WLNextLayout>
    <StickyFooter {...footerProps} />
   </div>
  );
 }

 // ── CONNIE (Manager) ─────────────────────────────────────────────────────
 if (persona === "connie") {
  // If Connie clicks "Home" in nav, show skeleton homepage
  if (activeNav === "home") {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout persona={persona} activeNav="home" onNavigate={handleNavigate}>
      <ConnieHome />
     </WLNextLayout>
     <StickyFooter {...footerProps} />
    </div>
   );
  }

  // If Connie clicks "People" in nav, show skeleton
  if (activeNav === "people") {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout persona={persona} activeNav="people" onNavigate={handleNavigate}>
      <SkeletonPage title="People" subtitle="Directory, profiles, and org chart" />
     </WLNextLayout>
     <StickyFooter {...footerProps} />
    </div>
   );
  }

  // My Teams flow - the main interactive flow for Connie
  // Step 1: My Teams dashboard with Slack toast overlay → AgendaModal → Step 2
  if (step === 1) {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout
      persona={persona}
      activeNav="my-teams"
      onNavigate={handleNavigate}
     >
      <TeamHealthDashboard drawerOpen={false} onMemberClick={() => {}} autoExpandDoug={autoExpandDoug} onReady={() => setStep(2)} />
     </WLNextLayout>

     {!toastDismissed && (
      <SlackToast
       onOpen={() => {
        setToastDismissed(true);
        setTimeout(() => setAutoExpandDoug(true), 400);
       }}
       onDismiss={() => setToastDismissed(true)}
      />
     )}

     <StickyFooter {...footerProps} />
    </div>
   );
  }

  // Step 2: Shared collaborative agenda
  if (step === 2) {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout persona={persona} activeNav="my-teams" onNavigate={handleNavigate}>
      <SharedAgenda viewer="connie" onWrapUp={() => setStep(3)} />
     </WLNextLayout>
     <StickyFooter {...footerProps} />
    </div>
   );
  }

  // Step 3: Post-meeting dashboard with feedback toast
  if (step === 3) {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout persona={persona} activeNav="my-teams" onNavigate={handleNavigate}>
      <TeamHealthDashboard
       drawerOpen={false}
       onMemberClick={() => {}}
       autoExpandDoug={true}
       postMeetingMode={true}
       feedbackPhase={feedbackPhase}
      />
     </WLNextLayout>

     {feedbackPhase !== "both-feedback" && (
      <SlackFeedbackToast
       onComplete={() => setFeedbackPhase("both-feedback")}
      />
     )}

     <StickyFooter {...footerProps} />
    </div>
   );
  }
 }

 // ── DOUG (Employee) ──────────────────────────────────────────────────────
 if (persona === "doug") {
  // If Doug clicks non-flow nav items
  if (activeNav === "my-profile") {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout persona={persona} activeNav="my-profile" onNavigate={handleNavigate}>
      <SkeletonPage title="My Profile" subtitle="Your info, skills, and career goals" />
     </WLNextLayout>
     <StickyFooter {...footerProps} />
    </div>
   );
  }
  if (activeNav === "people") {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout persona={persona} activeNav="people" onNavigate={handleNavigate}>
      <SkeletonPage title="People" subtitle="Directory, profiles, and org chart" />
     </WLNextLayout>
     <StickyFooter {...footerProps} />
    </div>
   );
  }

  // Step 1: Doug's homepage
  if (step === 1) {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout persona={persona} activeNav="home" onNavigate={handleNavigate}>
      <DougHome onStartFlow={() => setStep(2)} />
     </WLNextLayout>
     <StickyFooter {...footerProps} />
    </div>
   );
  }

  // Step 2: Doug's prep surface
  if (step === 2) {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout persona={persona} activeNav="home" onNavigate={handleNavigate}>
      <DStep2Surface onAdvance={() => setStep(3)} />
     </WLNextLayout>
     <StickyFooter {...footerProps} />
    </div>
   );
  }

  // Step 3: Shared collaborative agenda
  if (step === 3) {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout persona={persona} activeNav="home" onNavigate={handleNavigate}>
      <SharedAgenda viewer="doug" onWrapUp={() => setStep(4)} />
     </WLNextLayout>
     <StickyFooter {...footerProps} />
    </div>
   );
  }

  // Step 4: Follow-up after 1:1
  if (step === 4) {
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
      <DStep3FollowUp />
     </BrowserChrome>
     <StickyFooter {...footerProps} />
    </div>
   );
  }

  // Step 5: Back to Doug's homepage with tracker updated
  if (step === 5) {
   return (
    <div style={{ fontFamily: sans }}>
     <WLNextLayout persona={persona} activeNav="home" onNavigate={handleNavigate}>
      <DougHome onStartFlow={() => {}} />
     </WLNextLayout>
     <StickyFooter {...footerProps} />
    </div>
   );
  }
 }

 // Fallback
 return (
  <div style={{ fontFamily: sans, padding: 40, textAlign: "center" }}>
   <p>Select a persona to begin.</p>
   <StickyFooter {...footerProps} />
  </div>
 );
}
