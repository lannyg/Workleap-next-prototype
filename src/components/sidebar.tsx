"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  Activity,
  BarChart3,
  Home,
  HeartPulse,
  Users,
  TrendingUp,
  ClipboardList,
  DollarSign,
  Leaf,
  Sun,
  Moon,
  Monitor,
  Bell,
  Plug,
  ChevronLeft,
  ChevronRight,
  Check,
  Search,
  X,
  Settings,
  LogOut,
  Sparkles,
} from "lucide-react";
import { HandledForYouModal } from "@/components/handled-for-you-modal";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type NavItem = {
  href?: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  panel?: "people" | "need-to-know";
  badge?: number;
};

type NavSection = {
  label: string;
  items: NavItem[];
};

// ─── Nav data ─────────────────────────────────────────────────────────────────

const navSections: NavSection[] = [
  {
    label: "Insights",
    items: [
      { href: "/insights", label: "Insights", icon: BarChart3 },
      { href: "/org-health", label: "Org Health", icon: Activity },
      { href: "/my-team", label: "Team Health", icon: HeartPulse },
      { label: "People", icon: Users, panel: "people" },
    ],
  },
  {
    label: "Programs",
    items: [
      { href: "/engagement", label: "Custom Survey", icon: ClipboardList },
      { href: "/performance", label: "Performance Reviews", icon: TrendingUp },
      { href: "/performance/compensation", label: "Compensation Review", icon: DollarSign },
    ],
  },
];

// ─── Accent color system ──────────────────────────────────────────────────────

const ACCENT_COLORS = [
  { id: "indigo",  label: "Workleap", light: "#2545FF", dark: "#4D6BFF", isDefault: true },
  { id: "blue",    label: "Blue",     light: "#0055DD", dark: "#3D8BFF" },
  { id: "teal",    label: "Teal",     light: "#0D9488", dark: "#2DD4BF" },
  { id: "emerald", label: "Emerald",  light: "#059669", dark: "#34D399" },
  { id: "orange",  label: "Orange",   light: "#EA580C", dark: "#FB923C" },
  { id: "rose",    label: "Rose",     light: "#E11D48", dark: "#FB7185" },
];

const ACCENT_LS_KEY = "wl-accent-color";

function applyAccent(colorId: string) {
  document.documentElement.setAttribute("data-accent", colorId);
}

// ─── Integrations mock data ───────────────────────────────────────────────────

const pendingIntegrations = [
  { id: "slack", name: "Slack", description: "Connect to sync messages and signals" },
  { id: "gcal", name: "Google Calendar", description: "Connect to sync meetings and 1:1s" },
];

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function Sidebar({ onLogoClick }: { onLogoClick?: () => void } = {}) {
  const pathname = usePathname();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [openPanel, setOpenPanel] = useState<"people" | "need-to-know" | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [integrationsOpen, setIntegrationsOpen] = useState(false);
  const [handledModalOpen, setHandledModalOpen] = useState(false);
  const [peopleSearch, setPeopleSearch] = useState("");
  const [accentColor, setAccentColor] = useState("indigo");

  const userMenuRef = useRef<HTMLDivElement>(null);
  const integrationsRef = useRef<HTMLDivElement>(null);

  const { activeUser, switchUser, allUsers } = useUser();

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem(ACCENT_LS_KEY) ?? "indigo";
    setAccentColor(saved);
  }, []);

  // Apply accent attribute whenever selection changes
  useEffect(() => {
    if (!mounted) return;
    applyAccent(accentColor);
  }, [accentColor, mounted]);

  // Close user menu on outside click
  useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [userMenuOpen]);

  // Close integrations on outside click
  useEffect(() => {
    if (!integrationsOpen) return;
    const handler = (e: MouseEvent) => {
      if (integrationsRef.current && !integrationsRef.current.contains(e.target as Node)) {
        setIntegrationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [integrationsOpen]);

  const handleNavItem = (item: NavItem) => {
    if (item.panel) {
      setOpenPanel(openPanel === item.panel ? null : item.panel);
      setUserMenuOpen(false);
      setIntegrationsOpen(false);
    }
  };

  const handleAccentChange = (colorId: string) => {
    setAccentColor(colorId);
    localStorage.setItem(ACCENT_LS_KEY, colorId);
  };

  const handleSwitchUser = (id: string) => {
    switchUser(id);
    setUserMenuOpen(false);
  };

  const visibleSections = navSections.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.adminOnly || activeUser.isAdmin),
  }));

  const filteredTeam = activeUser.team.filter((m) =>
    m.name.toLowerCase().includes(peopleSearch.toLowerCase()) ||
    m.role.toLowerCase().includes(peopleSearch.toLowerCase())
  );

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <>
      {/* ── Sidebar ── */}
      <aside
        className={cn(
          "flex h-full flex-col rounded-xl bg-sidebar shadow-sm border border-border/50 transition-all duration-[220ms] cubic-bezier(0.4,0,0.2,1) relative",
          collapsed ? "w-[56px]" : "w-[240px]"
        )}
      >
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-sidebar shadow-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="h-3 w-3" />
          ) : (
            <ChevronLeft className="h-3 w-3" />
          )}
        </button>

        {/* Logo + org branding */}
        <div className={cn("flex items-center gap-2 px-3 pt-6 pb-2", collapsed && "px-3 justify-center")}>
          <button
            onClick={onLogoClick}
            className="shrink-0 cursor-pointer rounded-lg hover:opacity-80 transition-opacity"
            aria-label="Open Workleap setup"
          >
            <Image
              src={isDark ? "/workleap-dark.svg" : "/workleap-light.svg"}
              alt="Workleap"
              width={28}
              height={28}
              className="rounded-lg"
            />
          </button>
          <div
            className={cn(
              "flex items-center gap-2 overflow-hidden transition-all duration-[220ms]",
              collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
            )}
          >
            <button className="flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors hover:bg-sidebar-accent/50 cursor-pointer whitespace-nowrap">
              <Leaf className="h-3.5 w-3.5 shrink-0 text-foreground/70" />
              <span className="text-[13px] font-semibold tracking-tight text-foreground">
                Urban Wonders
              </span>
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav className="mt-4 flex flex-1 flex-col px-2 overflow-hidden">
          {/* Home — standalone item above sections */}
          <div className="mb-2">
            <Link href="/my-team" className="block text-sm">
              <span
                className={cn(
                  "flex items-center gap-3 rounded-lg transition-colors relative",
                  collapsed ? "px-3 py-2 justify-center" : "px-3 py-2",
                  pathname === "/my-team"
                    ? "bg-[var(--sidebar-primary)]/10 text-[var(--foreground)] font-medium"
                    : "text-muted-foreground hover:bg-[var(--sidebar-primary)]/6 hover:text-[var(--foreground)]"
                )}
              >
                <span className="relative shrink-0">
                  <Home className="h-4 w-4" />
                </span>
                <span
                  className={cn(
                    "flex flex-1 items-center gap-2 overflow-hidden transition-all duration-[220ms] whitespace-nowrap",
                    collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
                  )}
                >
                  <span className="flex-1">Home</span>
                </span>
              </span>
            </Link>
          </div>

          {visibleSections.map((section, idx) => (
            <div key={section.label} className={idx > 0 ? "mt-4" : ""}>
              {/* Section label */}
              <div
                className={cn(
                  "px-3 pb-1 text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest overflow-hidden transition-all duration-[220ms]",
                  collapsed ? "h-0 opacity-0" : "h-5 opacity-100"
                )}
              >
                {section.label}
              </div>

              <div className="flex flex-col gap-0.5">
                {section.items.map((item) => {
                  const isActive =
                    item.href &&
                    item.href !== "/my-team" &&
                    (pathname === item.href ||
                      (pathname.startsWith(item.href + "/") &&
                        !section.items.some(
                          (other) =>
                            other.href !== item.href &&
                            other.href &&
                            pathname.startsWith(other.href)
                        )));
                  const isPanelOpen = item.panel && openPanel === item.panel;
                  const badgeCount = item.badge ?? 0;

                  const itemContent = (
                    <span
                      className={cn(
                        "flex items-center gap-3 rounded-lg transition-colors relative",
                        collapsed ? "px-3 py-2 justify-center" : "px-3 py-2",
                        isActive || isPanelOpen
                          ? "bg-[var(--sidebar-primary)]/10 text-[var(--foreground)] font-medium"
                          : "text-muted-foreground hover:bg-[var(--sidebar-primary)]/6 hover:text-[var(--foreground)]"
                      )}
                    >
                      <span className="relative shrink-0">
                        <item.icon className="h-4 w-4" />
                        {badgeCount > 0 && collapsed && (
                          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-signal-amber text-[9px] font-bold text-white leading-none">
                            {badgeCount}
                          </span>
                        )}
                      </span>
                      <span
                        className={cn(
                          "flex flex-1 items-center gap-2 overflow-hidden transition-all duration-[220ms] whitespace-nowrap",
                          collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
                        )}
                      >
                        <span className="flex-1">{item.label}</span>
                        {badgeCount > 0 && !collapsed && (
                          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-signal-amber px-1 text-[10px] font-bold text-white leading-none">
                            {badgeCount}
                          </span>
                        )}
                      </span>
                    </span>
                  );

                  if (item.href) {
                    return (
                      <Link key={item.label} href={item.href} className="block text-sm">
                        {itemContent}
                      </Link>
                    );
                  }

                  return (
                    <button
                      key={item.label}
                      onClick={() => handleNavItem(item)}
                      className="block w-full text-left text-sm"
                    >
                      {itemContent}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="mt-auto" />
        </nav>

        {/* Handled for you trigger */}
        <div className="px-2 pb-1">
          <button
            onClick={() => {
              setHandledModalOpen(true);
              setUserMenuOpen(false);
              setIntegrationsOpen(false);
            }}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground",
              collapsed && "justify-center"
            )}
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span
              className={cn(
                "overflow-hidden transition-all duration-[220ms] whitespace-nowrap",
                collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
              )}
            >
              Handled for you
            </span>
          </button>
        </div>

        {/* Connect your tools badge card */}
        <div ref={integrationsRef} className="relative">
          <div
            onClick={() => {
              setIntegrationsOpen(!integrationsOpen);
              setUserMenuOpen(false);
            }}
            className={cn(
              "mx-3 mb-2 rounded-xl border border-[var(--sidebar-primary)]/20 bg-[var(--sidebar-primary)]/8 px-3 py-3 cursor-pointer hover:bg-[var(--sidebar-primary)]/12 transition-colors duration-150",
              collapsed && "px-2 py-2"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plug size={14} className="text-[var(--sidebar-primary)] shrink-0" />
                <span
                  className={cn(
                    "text-sm font-medium text-[var(--foreground)] overflow-hidden transition-all duration-[220ms] whitespace-nowrap",
                    collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
                  )}
                >
                  Connect your tools
                </span>
              </div>
              <span
                className={cn(
                  "rounded-full bg-[var(--sidebar-primary)] text-white text-xs px-1.5 py-0.5 font-medium",
                  collapsed && "absolute -top-1 -right-1 text-[8px] px-1 py-0"
                )}
              >
                2
              </span>
            </div>
            <p
              className={cn(
                "mt-1 text-xs text-[var(--muted-foreground)] leading-snug overflow-hidden transition-all duration-[220ms]",
                collapsed ? "h-0 opacity-0 mt-0" : "h-auto opacity-100"
              )}
            >
              More tools, smarter insights
            </p>
          </div>

          {/* Integrations popup */}
          {integrationsOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-1 rounded-lg border border-border bg-card shadow-lg z-50 animate-in fade-in slide-in-from-bottom-2 duration-150 mx-2">
              <div className="p-3">
                <p className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-wider mb-2">
                  Pending connections
                </p>
                {pendingIntegrations.map((integration) => (
                  <div
                    key={integration.id}
                    className="flex items-start gap-3 rounded-lg p-2 hover:bg-secondary/50 cursor-pointer transition-colors"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--sidebar-primary)]/15 text-[var(--sidebar-primary)]">
                      <Plug className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{integration.name}</p>
                      <p className="text-[11px] text-muted-foreground leading-snug">{integration.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User row */}
        <div className="relative border-t border-border/50 px-2 py-3" ref={userMenuRef}>
          <button
            onClick={() => {
              setUserMenuOpen(!userMenuOpen);
              setIntegrationsOpen(false);
            }}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-sidebar-accent/50",
              collapsed && "justify-center px-2"
            )}
          >
            <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full">
              <Image
                src={activeUser.manager.avatarUrl}
                alt={activeUser.manager.name}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div
              className={cn(
                "min-w-0 flex-1 text-left overflow-hidden transition-all duration-[220ms]",
                collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
              )}
            >
              <p className="truncate text-sm font-medium text-foreground whitespace-nowrap">
                {activeUser.manager.name}
              </p>
              <p className="truncate text-xs text-muted-foreground whitespace-nowrap">
                {activeUser.manager.role}
              </p>
            </div>
          </button>

          {/* User popup */}
          {userMenuOpen && (
            <div className="absolute bottom-full left-2 mb-2 w-[280px] rounded-lg border border-border bg-card shadow-lg z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
              {/* Name + email */}
              <div className="flex items-center gap-3 px-3 py-3 border-b border-border/50">
                <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
                  <Image
                    src={activeUser.manager.avatarUrl}
                    alt={activeUser.manager.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{activeUser.manager.name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {activeUser.manager.name.toLowerCase().replace(" ", ".")}@urbanwonders.com
                  </p>
                </div>
              </div>

              <div className="py-1.5">
                {/* Appearance */}
                <div className="px-3 py-2">
                  <p className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest mb-2">
                    Appearance
                  </p>
                  {mounted && (
                    <div className="flex gap-1">
                      {([
                        { value: "light",  Icon: Sun,     label: "Day" },
                        { value: "system", Icon: Monitor, label: "System" },
                        { value: "dark",   Icon: Moon,    label: "Dark" },
                      ] as const).map(({ value, Icon, label }) => (
                        <button
                          key={value}
                          onClick={() => setTheme(value)}
                          className={cn(
                            "flex flex-1 items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium transition-colors border",
                            theme === value
                              ? "bg-background border-border text-foreground shadow-sm"
                              : "border-transparent text-muted-foreground hover:text-foreground hover:border-border/50"
                          )}
                        >
                          <Icon className="h-3 w-3" />
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Color chips */}
                {mounted && (
                  <div className="px-3 pb-2 pt-1">
                    <p className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest mb-2">
                      Color
                    </p>
                    <div className="flex gap-1.5 flex-wrap">
                      {ACCENT_COLORS.map((c) => {
                        const isSelected = accentColor === c.id;
                        return (
                          <button
                            key={c.id}
                            title={c.label}
                            onClick={() => handleAccentChange(c.id)}
                            className={cn(
                              "relative h-5 w-5 rounded-[4px] overflow-hidden transition-all duration-150 shrink-0",
                              isSelected
                                ? "ring-2 ring-offset-1 ring-offset-card ring-white scale-110"
                                : "opacity-80 hover:opacity-100"
                            )}
                          >
                            <svg viewBox="0 0 20 20" className="absolute inset-0 h-full w-full">
                              <polygon points="0,0 20,0 0,20" fill={c.light} />
                              <polygon points="20,0 20,20 0,20" fill={c.dark} />
                              {c.isDefault && (
                                <text
                                  x="10" y="13"
                                  textAnchor="middle"
                                  fontSize="9"
                                  fontWeight="700"
                                  fontFamily="sans-serif"
                                  fill="rgba(255,255,255,0.9)"
                                >W</text>
                              )}
                            </svg>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mx-3 my-1 border-t border-border/50" />

                {/* Menu items */}
                {[
                  { icon: Settings, label: "Preferences" },
                  { icon: Bell, label: "Notification preferences" },
                  { icon: LogOut, label: "Sign out" },
                ].map(({ icon: Icon, label }) => (
                  <button
                    key={label}
                    className="flex w-full items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    {label}
                  </button>
                ))}

                <div className="mx-3 my-1 border-t border-border/50" />

                {/* Surfaces */}
                <div className="px-3 py-1.5 text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest">
                  Surfaces
                </div>
                <Link
                  href="/slack"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 127 127" className="shrink-0 fill-muted-foreground/60">
                    <path d="M27.2 80c0 7.3-5.9 13.2-13.2 13.2C6.7 93.2.8 87.3.8 80c0-7.3 5.9-13.2 13.2-13.2h13.2V80zm6.6 0c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2v33c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V80z"/>
                    <path d="M47 27c-7.3 0-13.2-5.9-13.2-13.2C33.8 6.5 39.7.6 47 .6c7.3 0 13.2 5.9 13.2 13.2V27H47zm0 6.7c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H13.9C6.6 60.1.7 54.2.7 46.9c0-7.3 5.9-13.2 13.2-13.2H47z"/>
                    <path d="M99.9 46.9c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H99.9V46.9zm-6.6 0c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V13.8C66.9 6.5 72.8.6 80.1.6c7.3 0 13.2 5.9 13.2 13.2v33.1z"/>
                    <path d="M80.1 99.8c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V99.8h13.2zm0-6.6c-7.3 0-13.2-5.9-13.2-13.2 0-7.3 5.9-13.2 13.2-13.2h33.1c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H80.1z"/>
                  </svg>
                  Slack
                </Link>
                <Link
                  href="/claude"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                    <path d="m19.6 66.5 19.7-11 .3-1-.3-.5h-1l-3.3-.2-11.2-.3L14 53l-9.5-.5-2.4-.5L0 49l.2-1.5 2-1.3 2.9.2 6.3.5 9.5.6 6.9.4L38 49.1h1.6l.2-.7-.5-.4-.4-.4L29 41l-10.6-7-5.6-4.1-3-2-1.5-2-.6-4.2 2.7-3 3.7.3.9.2 3.7 2.9 8 6.1L37 36l1.5 1.2.6-.4.1-.3-.7-1.1L33 25l-6-10.4-2.7-4.3-.7-2.6c-.3-1-.4-2-.4-3l3-4.2L28 0l4.2.6L33.8 2l2.6 6 4.1 9.3L47 29.9l2 3.8 1 3.4.3 1h.7v-.5l.5-7.2 1-8.7 1-11.2.3-3.2 1.6-3.8 3-2L61 2.6l2 2.9-.3 1.8-1.1 7.7L59 27.1l-1.5 8.2h.9l1-1.1 4.1-5.4 6.9-8.6 3-3.5L77 13l2.3-1.8h4.3l3.1 4.7-1.4 4.9-4.4 5.6-3.7 4.7-5.3 7.1-3.2 5.7.3.4h.7l12-2.6 6.4-1.1 7.6-1.3 3.5 1.6.4 1.6-1.4 3.4-8.2 2-9.6 2-14.3 3.3-.2.1.2.3 6.4.6 2.8.2h6.8l12.6 1 3.3 2 1.9 2.7-.3 2-5.1 2.6-6.8-1.6-16-3.8-5.4-1.3h-.8v.4l4.6 4.5 8.3 7.5L89 80.1l.5 2.4-1.3 2-1.4-.2-9.2-7-3.6-3-8-6.8h-.5v.7l1.8 2.7 9.8 14.7.5 4.5-.7 1.4-2.6 1-2.7-.6-5.8-8-6-9-4.7-8.2-.5.4-2.9 30.2-1.3 1.5-3 1.2-2.5-2-1.4-3 1.4-6.2 1.6-8 1.3-6.4 1.2-7.9.7-2.6v-.2H49L43 72l-9 12.3-7.2 7.6-1.7.7-3-1.5.3-2.8L24 86l10-12.8 6-7.9 4-4.6-.1-.5h-.3L17.2 77.4l-4.7.6-2-2 .2-3 1-1 8-5.5Z" className="fill-muted-foreground/60"/>
                  </svg>
                  Claude
                </Link>
                <Link
                  href="/outlook"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                    <path d="M22 8.608v8.142a2.4 2.4 0 0 1-2.4 2.4h-8.55v-13.2h8.55A2.4 2.4 0 0 1 22 8.358v.25Z" className="fill-muted-foreground/60"/>
                    <path d="M11.05 5.95v13.2L2.4 17.6A1.2 1.2 0 0 1 1.5 16.45V6.7A1.2 1.2 0 0 1 2.4 5.55l8.65 .4Z" className="fill-muted-foreground/40"/>
                    <ellipse cx="6.5" cy="11.5" rx="2.5" ry="3" className="fill-muted-foreground/60"/>
                  </svg>
                  Outlook
                </Link>

                <div className="mx-3 my-1 border-t border-border/50" />

                {/* Persona switcher */}
                <div className="px-3 py-1.5 text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest">
                  Switch persona
                </div>
                {allUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleSwitchUser(user.id)}
                    className="flex w-full items-center gap-3 px-3 py-2 text-sm hover:bg-secondary/50 transition-colors cursor-pointer"
                  >
                    <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full">
                      <Image
                        src={user.manager.avatarUrl}
                        alt={user.manager.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0 flex-1 text-left">
                      <p className="truncate text-sm text-foreground">{user.manager.name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {user.manager.role}
                      </p>
                    </div>
                    {user.id === activeUser.id && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-signal-green" />
                    )}
                  </button>
                ))}

              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── People flyout panel ── */}
      {openPanel === "people" && (
        <div className="flex h-full w-[320px] shrink-0 flex-col rounded-xl bg-sidebar border border-border/50 shadow-sm ml-2 animate-in fade-in slide-in-from-left-2 duration-200">
          <div className="flex items-center justify-between px-4 pt-5 pb-3">
            <h2 className="text-sm font-semibold text-foreground">People</h2>
            <button
              onClick={() => setOpenPanel(null)}
              className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="px-4 pb-3">
            <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-secondary/30 px-3 py-2">
              <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search team..."
                value={peopleSearch}
                onChange={(e) => setPeopleSearch(e.target.value)}
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-2 pb-4">
            {filteredTeam.length === 0 ? (
              <p className="px-4 py-3 text-sm text-muted-foreground">No results</p>
            ) : (
              <div className="flex flex-col gap-0.5">
                {filteredTeam.map((member) => (
                  <button
                    key={member.id}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-sidebar-accent/50 transition-colors"
                  >
                    <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
                      <Image
                        src={member.avatarUrl}
                        alt={member.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{member.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{member.role}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Handled for you modal */}
      {handledModalOpen && (
        <HandledForYouModal onClose={() => setHandledModalOpen(false)} />
      )}
    </>
  );
}
