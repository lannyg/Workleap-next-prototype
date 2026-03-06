"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  Users,
  BarChart3,
  Target,
  DollarSign,
  Settings,
  Clock,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { manager } from "@/data/team";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/my-team", label: "My Team", icon: Users },
  { href: "/engagement", label: "Engagement", icon: BarChart3 },
  { href: "/performance", label: "Performance", icon: Target },
  { href: "/compensation", label: "Compensation", icon: DollarSign },
  { href: "/settings", label: "Settings", icon: Settings },
];

const themeOptions = [
  { value: "light", icon: Sun },
  { value: "system", icon: Monitor },
  { value: "dark", icon: Moon },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <aside className="flex h-screen w-[240px] flex-col border-r border-border bg-sidebar">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 pt-6 pb-2">
        <Image
          src={mounted && theme === "dark" ? "/workleap-dark.svg" : "/workleap-light.svg"}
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
      <nav className="mt-6 flex flex-1 flex-col gap-0.5 px-3">
        {navItems.map((item) => {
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
      </nav>

      {/* Freshness indicator */}
      <div className="mx-3 mb-3 flex items-center gap-2 rounded-lg bg-secondary/50 px-3 py-2">
        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">
          Updated this morning at 6:00am
        </span>
      </div>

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
      <div className="border-t border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
            <Image
              src={manager.avatarUrl}
              alt={manager.name}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {manager.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {manager.role}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
