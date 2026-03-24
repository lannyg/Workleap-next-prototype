"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  Activity,
  HeartPulse,
  Users,
  TrendingUp,
  Settings,
  Leaf,
  Sun,
  Moon,
  Monitor,
  ArrowLeftRight,
  Check,
  ChevronRight,
  Sparkles,
  MessageSquare,
} from "lucide-react";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";

type SubNavItem = { href: string; label: string };
type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  children?: SubNavItem[];
};

const navItems: NavItem[] = [
  { href: "/org-health", label: "Org Health", icon: Activity, adminOnly: true },
  { href: "/my-team", label: "Team Health", icon: HeartPulse },
  {
    href: "/performance",
    label: "Performance",
    icon: TrendingUp,
    children: [
      { href: "/performance/reviews", label: "Reviews" },
      { href: "/performance/goals", label: "Goals" },
      { href: "/performance/compensation", label: "Compensation" },
      { href: "/performance/development", label: "Development" },
    ],
  },
  {
    href: "/people",
    label: "People",
    icon: Users,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    adminOnly: true,
    children: [
      { href: "/settings/integrations", label: "Integrations" },
      { href: "/settings/permissions", label: "Permissions" },
      { href: "/settings/agent", label: "Agent" },
      { href: "/settings/data-privacy", label: "Data & Privacy" },
      { href: "/settings/organization", label: "Organization" },
    ],
  },
];

const themeOptions = [
  { value: "light", icon: Sun },
  { value: "system", icon: Monitor },
  { value: "dark", icon: Moon },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const menuRef = useRef<HTMLDivElement>(null);
  const { activeUser, switchUser, allUsers } = useUser();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-expand the section that contains the current page
  useEffect(() => {
    for (const item of navItems) {
      if (item.children?.some((child) => pathname.startsWith(child.href))) {
        setExpandedSections((prev) => ({ ...prev, [item.href]: true }));
        break;
      }
    }
  }, [pathname]);

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const handleSwitchUser = (id: string) => {
    switchUser(id);
    setMenuOpen(false);
  };

  const toggleSection = (href: string) => {
    setExpandedSections((prev) => {
      const isCurrentlyExpanded = prev[href];
      // Collapse all, then toggle this one
      const next: Record<string, boolean> = {};
      if (!isCurrentlyExpanded) {
        next[href] = true;
      }
      return next;
    });
  };

  const visibleItems = navItems.filter(
    (item) => !item.adminOnly || activeUser.isAdmin
  );

  return (
    <aside className="flex h-screen w-[240px] flex-col border-r border-border bg-sidebar">
      {/* Logo + org branding */}
      <div className="flex items-center gap-2 px-5 pt-6 pb-2">
        <Image
          src={mounted && resolvedTheme === "dark" ? "/workleap-dark.svg" : "/workleap-light.svg"}
          alt="Workleap"
          width={28}
          height={28}
          className="shrink-0 rounded-lg"
        />
        <button className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-sidebar-accent/50 cursor-pointer">
          <Leaf className="h-4 w-4 text-foreground/70" />
          <span className="text-[13px] font-semibold tracking-tight text-foreground">
            Urban Wonders
          </span>
        </button>
      </div>

      {/* Nav */}
      <nav className="mt-6 flex flex-1 flex-col gap-0.5 px-3">
        {visibleItems.map((item) => {
          const hasChildren = item.children && item.children.length > 0;
          const isExpanded = !!expandedSections[item.href];
          const isActive =
            pathname === item.href ||
            (hasChildren && item.children!.some((c) => pathname.startsWith(c.href)));
          const isExactActive = pathname === item.href && !hasChildren;

          return (
            <div key={item.href}>
              {/* Parent nav item */}
              {hasChildren ? (
                <button
                  onClick={() => toggleSection(item.href)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer",
                    isActive
                      ? "bg-sidebar-accent text-foreground font-medium"
                      : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronRight
                    className={cn(
                      "h-3 w-3 text-muted-foreground transition-transform duration-200",
                      isExpanded && "rotate-90"
                    )}
                  />
                </button>
              ) : (
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    isExactActive || pathname.startsWith(item.href)
                      ? "bg-sidebar-accent text-foreground font-medium"
                      : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )}

              {/* Sub-nav items */}
              {hasChildren && isExpanded && (
                <div className="ml-4 mt-0.5 flex flex-col gap-0.5 border-l border-border pl-3">
                  {item.children!.map((child) => {
                    const isChildActive = pathname.startsWith(child.href);
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "rounded-md px-2 py-1.5 text-[13px] transition-colors",
                          isChildActive
                            ? "text-foreground font-medium bg-sidebar-accent/60"
                            : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/30"
                        )}
                      >
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        {/* Surfaces */}
        <div className="mt-auto pt-4 pb-2">
          <div className="px-3 pb-1 text-[11px] font-medium text-muted-foreground/50 uppercase tracking-wider">
            Surfaces
          </div>
          <Link
            href="/slack"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              pathname === "/slack"
                ? "bg-sidebar-accent text-foreground font-medium"
                : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
            )}
          >
            <MessageSquare className="h-4 w-4" />
            Slack
          </Link>
          <Link
            href="/claude"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              pathname === "/claude"
                ? "bg-sidebar-accent text-foreground font-medium"
                : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
            )}
          >
            <Sparkles className="h-4 w-4" />
            Claude
          </Link>
        </div>
      </nav>

      {/* Theme toggle */}
      <div className="mx-3 mb-3 flex items-center rounded-lg bg-secondary/50 p-1">
        {themeOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setTheme(opt.value)}
            className={cn(
              "flex flex-1 items-center justify-center rounded-md py-1.5 transition-colors",
              mounted && theme === opt.value
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <opt.icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>

      {/* Manager profile */}
      <div className="relative border-t border-border px-4 py-4" ref={menuRef}>
        <div className="flex items-center gap-3">
          <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
            <Image
              src={activeUser.manager.avatarUrl}
              alt={activeUser.manager.name}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {activeUser.manager.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {activeUser.manager.role}
            </p>
          </div>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer",
              menuOpen
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
            )}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Account switcher dropdown */}
        {menuOpen && (
          <div className="absolute bottom-full left-3 right-3 mb-2 rounded-lg border border-border bg-card shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-150 z-50">
            <div className="py-1.5">
              <div className="px-3 py-1.5 text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">
                Switch account
              </div>
              {allUsers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => handleSwitchUser(user.id)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-sm hover:bg-secondary/50 transition-colors cursor-pointer"
                >
                  <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full">
                    <Image
                      src={user.manager.avatarUrl}
                      alt={user.manager.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm text-foreground">
                      {user.manager.name}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {user.manager.role} · {user.manager.teamSize} report{user.manager.teamSize !== 1 ? "s" : ""}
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
  );
}
