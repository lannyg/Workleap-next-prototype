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
  ClipboardList,
  DollarSign,
  Leaf,
  Sun,
  Moon,
  Monitor,
  ArrowLeftRight,
  Check,
} from "lucide-react";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
};

type NavSection = {
  label: string;
  items: NavItem[];
};

const navSections: NavSection[] = [
  {
    label: "Insights",
    items: [
      { href: "/org-health", label: "Org Health", icon: Activity, adminOnly: true },
      { href: "/my-team", label: "Team Health", icon: HeartPulse },
      { href: "/people", label: "People", icon: Users },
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
  const menuRef = useRef<HTMLDivElement>(null);
  const { activeUser, switchUser, allUsers } = useUser();

  useEffect(() => {
    setMounted(true);
  }, []);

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

  const visibleSections = navSections.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.adminOnly || activeUser.isAdmin),
  }));

  return (
    <aside className="flex h-full w-[240px] flex-col rounded-xl bg-sidebar shadow-sm border border-border/50">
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
      <nav className="mt-4 flex flex-1 flex-col px-3">
        {visibleSections.map((section, idx) => (
          <div key={section.label} className={idx > 0 ? "mt-5" : ""}>
            <div className="px-3 pb-1 text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest">
              {section.label}
            </div>
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (pathname.startsWith(item.href + "/") && !section.items.some(other => other.href !== item.href && pathname.startsWith(other.href)));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                      isActive
                        ? "bg-sidebar-accent text-foreground font-medium"
                        : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        <div className="mt-auto" />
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
      <div className="relative border-t border-border/50 px-4 py-4" ref={menuRef}>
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
                Surfaces
              </div>
              <Link
                href="/slack"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-3 px-3 py-2 text-sm hover:bg-secondary/50 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 127 127" className="shrink-0 fill-muted-foreground/60">
                  <path d="M27.2 80c0 7.3-5.9 13.2-13.2 13.2C6.7 93.2.8 87.3.8 80c0-7.3 5.9-13.2 13.2-13.2h13.2V80zm6.6 0c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2v33c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V80z"/>
                  <path d="M47 27c-7.3 0-13.2-5.9-13.2-13.2C33.8 6.5 39.7.6 47 .6c7.3 0 13.2 5.9 13.2 13.2V27H47zm0 6.7c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H13.9C6.6 60.1.7 54.2.7 46.9c0-7.3 5.9-13.2 13.2-13.2H47z"/>
                  <path d="M99.9 46.9c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H99.9V46.9zm-6.6 0c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V13.8C66.9 6.5 72.8.6 80.1.6c7.3 0 13.2 5.9 13.2 13.2v33.1z"/>
                  <path d="M80.1 99.8c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V99.8h13.2zm0-6.6c-7.3 0-13.2-5.9-13.2-13.2 0-7.3 5.9-13.2 13.2-13.2h33.1c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H80.1z"/>
                </svg>
                <span className="text-foreground">Slack</span>
              </Link>
              <Link
                href="/claude"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-3 px-3 py-2 text-sm hover:bg-secondary/50 transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                  <path d="m19.6 66.5 19.7-11 .3-1-.3-.5h-1l-3.3-.2-11.2-.3L14 53l-9.5-.5-2.4-.5L0 49l.2-1.5 2-1.3 2.9.2 6.3.5 9.5.6 6.9.4L38 49.1h1.6l.2-.7-.5-.4-.4-.4L29 41l-10.6-7-5.6-4.1-3-2-1.5-2-.6-4.2 2.7-3 3.7.3.9.2 3.7 2.9 8 6.1L37 36l1.5 1.2.6-.4.1-.3-.7-1.1L33 25l-6-10.4-2.7-4.3-.7-2.6c-.3-1-.4-2-.4-3l3-4.2L28 0l4.2.6L33.8 2l2.6 6 4.1 9.3L47 29.9l2 3.8 1 3.4.3 1h.7v-.5l.5-7.2 1-8.7 1-11.2.3-3.2 1.6-3.8 3-2L61 2.6l2 2.9-.3 1.8-1.1 7.7L59 27.1l-1.5 8.2h.9l1-1.1 4.1-5.4 6.9-8.6 3-3.5L77 13l2.3-1.8h4.3l3.1 4.7-1.4 4.9-4.4 5.6-3.7 4.7-5.3 7.1-3.2 5.7.3.4h.7l12-2.6 6.4-1.1 7.6-1.3 3.5 1.6.4 1.6-1.4 3.4-8.2 2-9.6 2-14.3 3.3-.2.1.2.3 6.4.6 2.8.2h6.8l12.6 1 3.3 2 1.9 2.7-.3 2-5.1 2.6-6.8-1.6-16-3.8-5.4-1.3h-.8v.4l4.6 4.5 8.3 7.5L89 80.1l.5 2.4-1.3 2-1.4-.2-9.2-7-3.6-3-8-6.8h-.5v.7l1.8 2.7 9.8 14.7.5 4.5-.7 1.4-2.6 1-2.7-.6-5.8-8-6-9-4.7-8.2-.5.4-2.9 30.2-1.3 1.5-3 1.2-2.5-2-1.4-3 1.4-6.2 1.6-8 1.3-6.4 1.2-7.9.7-2.6v-.2H49L43 72l-9 12.3-7.2 7.6-1.7.7-3-1.5.3-2.8L24 86l10-12.8 6-7.9 4-4.6-.1-.5h-.3L17.2 77.4l-4.7.6-2-2 .2-3 1-1 8-5.5Z" className="fill-muted-foreground/60"/>
                </svg>
                <span className="text-foreground">Claude</span>
              </Link>
              <div className="mx-3 my-1.5 border-t border-border/50" />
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
