"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Users, ChevronDown, Clock } from "lucide-react";
import { useUser } from "@/components/user-context";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TeamMember } from "@/data/team";
import { userProfiles } from "@/data/users";

type FilterMode = "direct" | "all";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function getSubReports(member: TeamMember): TeamMember[] {
  // Check if this team member is also a user profile (i.e. a manager with their own reports)
  const asManager = userProfiles.find((p) => p.id === member.id);
  return asManager?.team ?? [];
}

function PersonCard({
  member,
  index,
  isSubReport,
  managerName,
}: {
  member: TeamMember;
  index: number;
  isSubReport?: boolean;
  managerName?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
      transition={{
        duration: 0.5,
        delay: index * 0.05,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group relative"
    >
      <Link href={`/people/${member.id}`} className="block">
        <div
          className={cn(
            "relative flex flex-col items-center rounded-2xl border bg-card p-6 pt-8 text-center shadow-sm transition-all duration-300",
            "hover:shadow-lg hover:shadow-black/5 hover:-translate-y-0.5 hover:border-border/80",
            "dark:hover:shadow-black/20",
            "cursor-pointer"
          )}
        >
          {/* Avatar */}
          <div className="relative mb-4">
            <Avatar className="!h-[72px] !w-[72px]" size="lg">
              <AvatarImage src={member.avatarUrl} alt={member.name} />
              <AvatarFallback className="text-xl">
                {getInitials(member.name)}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Name & Role */}
          <h3 className="text-base font-semibold text-foreground leading-tight">
            {member.name}
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{member.role}</p>

          {/* Tenure */}
          <div className="mt-3 flex items-center justify-center text-xs text-muted-foreground/70">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {member.tenure}
            </span>
          </div>

          {/* Reports-to line for skip-level view */}
          {isSubReport && managerName && (
            <div className="mt-3 pt-3 border-t border-border/50 w-full">
              <p className="text-[11px] text-muted-foreground/60">
                Reports to <span className="font-medium text-muted-foreground/80">{managerName}</span>
              </p>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}

export default function PeoplePage() {
  const { activeUser } = useUser();
  const [filterMode, setFilterMode] = useState<FilterMode>("direct");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const directReports = activeUser.team;

  // Build all reports (direct + skip-level)
  const allReports = useMemo(() => {
    const reports: { member: TeamMember; isSubReport: boolean; managerName?: string }[] = [];

    for (const member of directReports) {
      reports.push({ member, isSubReport: false });

      // Check if this direct report is also a manager
      const subReports = getSubReports(member);
      for (const sub of subReports) {
        reports.push({ member: sub, isSubReport: true, managerName: member.name });
      }
    }

    return reports;
  }, [directReports]);

  const displayedReports = filterMode === "direct"
    ? directReports.map((m) => ({ member: m, isSubReport: false, managerName: undefined as string | undefined }))
    : allReports;

  const totalDirects = directReports.length;
  const totalAll = allReports.length;
  const hasSkipLevel = totalAll > totalDirects;

  const filterOptions: { value: FilterMode; label: string; count: number }[] = [
    { value: "direct", label: "Direct reports", count: totalDirects },
    ...(hasSkipLevel
      ? [{ value: "all" as FilterMode, label: "All reporting lines", count: totalAll }]
      : []),
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl px-8 pt-20 pb-32">
        {/* Page header */}
        <header className="mb-8 animate-entrance">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                People
              </h1>
              <p className="mt-2 text-lg text-muted-foreground/70">
                {activeUser.manager.firstName}&apos;s team at a glance
              </p>
            </div>
          </div>
        </header>

        {/* Filter bar */}
        <div className="relative z-30 mb-6 flex items-center gap-3 animate-entrance" style={{ animationDelay: "0.05s" }}>
          <div className="relative">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg border bg-card px-3.5 py-2 text-sm font-medium shadow-sm transition-all",
                "hover:bg-accent/50 cursor-pointer",
                isFilterOpen && "ring-2 ring-ring/20"
              )}
            >
              <Users className="h-4 w-4 text-muted-foreground" />
              {filterOptions.find((o) => o.value === filterMode)?.label}
              <Badge variant="secondary" className="ml-0.5 text-[11px] px-1.5 py-0">
                {filterOptions.find((o) => o.value === filterMode)?.count}
              </Badge>
              {hasSkipLevel && (
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-muted-foreground transition-transform",
                    isFilterOpen && "rotate-180"
                  )}
                />
              )}
            </button>

            {/* Dropdown */}
            <AnimatePresence>
              {isFilterOpen && hasSkipLevel && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 z-50 mt-1 w-56 rounded-lg border bg-card p-1 shadow-lg"
                >
                  {filterOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setFilterMode(option.value);
                        setIsFilterOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition-colors cursor-pointer",
                        filterMode === option.value
                          ? "bg-accent text-accent-foreground font-medium"
                          : "text-foreground hover:bg-accent/50"
                      )}
                    >
                      {option.label}
                      <span className="text-xs text-muted-foreground">{option.count}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Click outside to close */}
            {isFilterOpen && (
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsFilterOpen(false)}
              />
            )}
          </div>
        </div>

        {/* People grid */}
        <motion.div
          layout
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {displayedReports.map(({ member, isSubReport, managerName }, i) => (
              <PersonCard
                key={member.id}
                member={member}
                index={i}
                isSubReport={isSubReport}
                managerName={managerName}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty state */}
        {displayedReports.length === 0 && (
          <div className="mt-20 text-center text-muted-foreground">
            <Users className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <p className="mt-4 text-lg font-medium">No reports found</p>
            <p className="mt-1 text-sm text-muted-foreground/70">
              This user doesn&apos;t have any direct reports.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
