"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  Activity,
  Heart,
  Users,
  ClipboardList,
  Star,
  DollarSign,
  Sun,
  Moon,
  Monitor,
  ArrowLeftRight,
  Check,
} from "lucide-react";
import { useUser } from "@/components/user-context";
import { cn } from "@/lib/utils";

const insightsItems = [
  { href: "/org-health", label: "Org Health", icon: Activity, adminOnly: true },
  { href: "/my-team", label: "Team Health", icon: Heart },
  { href: "/people", label: "People", icon: Users },
];

const programsItems = [
  { href: "/engagement", label: "Custom Survey", icon: ClipboardList },
  { href: "/performance", label: "Performance Reviews", icon: Star },
  { href: "/compensation", label: "Compensation Review", icon: DollarSign },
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

  return (
    <aside className="flex h-screen w-[240px] flex-col border-r border-border bg-sidebar">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 pt-6 pb-2">
        <Image
          src={mounted && resolvedTheme === "dark" ? "/workleap-dark.svg" : "/workleap-light.svg"}
          alt="Workleap"
          width={28}
          height={28}
          className="rounded-lg"
        />
        <span className="text-[15px] font-semibold tracking-tight text-foreground">
          Workleap
        </span>
      </div>

      {/* Nav */}
      <nav className="mt-6 flex flex-1 flex-col px-3">
        {[
          { label: "Insights", items: insightsItems },
          { label: "Programs", items: programsItems },
        ].map((section, sIdx) => {
          const visibleItems = section.items.filter(
            (item) => !("adminOnly" in item && item.adminOnly) || activeUser.isAdmin
          );
          return (
            <div key={section.label} className={cn(sIdx > 0 && "mt-5")}>
              <div className="mb-1 px-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                {section.label}
              </div>
              <div className="flex flex-col gap-0.5">
                {visibleItems.map((item) => {
                  const isActive = pathname.startsWith(item.href);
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
          );
        })}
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
