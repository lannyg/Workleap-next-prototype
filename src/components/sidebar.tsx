"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  Users,
  BarChart3,
  Target,
  DollarSign,
  Settings,
  Clock,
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

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-[240px] flex-col border-r border-border bg-sidebar">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 pt-6 pb-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-signal-purple">
          <span className="text-xs font-bold text-white">W</span>
        </div>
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
