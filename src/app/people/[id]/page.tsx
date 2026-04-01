"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  Briefcase,
  GraduationCap,
  Users,
  Award,
  Star,
  Heart,
  Calendar,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { profileDirectory, type ProfileData } from "@/data/profiles";

type TabId = "overview" | "one-on-ones" | "recognition";

const tabs: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "one-on-ones", label: "1:1s" },
  { id: "recognition", label: "Recognition" },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

// ─── Profile Header ─────────────────────────────────────────────────────────────

function ProfileHeader({ profile }: { profile: ProfileData }) {
  return (
    <div className="rounded-2xl border bg-card p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row gap-6">
        {/* Avatar */}
        <div className="shrink-0">
          <Avatar className="!h-24 !w-24 ring-4 ring-background shadow-lg" size="lg">
            <AvatarImage src={profile.avatarUrl} alt={profile.name} />
            <AvatarFallback className="text-2xl">{profile.initials}</AvatarFallback>
          </Avatar>
        </div>

        {/* Name & metadata */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1
                className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground"
                style={{ fontFamily: "var(--font-editorial-wide)" }}
              >
                {profile.name}
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground/70">{profile.pronouns}</p>
            </div>
          </div>

          <p className="mt-1 text-base text-muted-foreground">
            {profile.role} &middot; {profile.department}
          </p>

          {/* Metadata strip */}
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground/80">
            {profile.reportsTo && (
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                Reports to {profile.reportsTo}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {profile.location}
            </span>
            {profile.startDate && (
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Joined {profile.startDate}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {profile.localTime} ({profile.timezone.split("/").pop()?.replace("_", " ")})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Tab Navigation ─────────────────────────────────────────────────────────────

function TabNav({
  activeTab,
  onTabChange,
}: {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-lg bg-muted p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "rounded-md px-4 py-2 text-sm font-medium transition-all cursor-pointer",
            activeTab === tab.id
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

// ─── Overview Tab ───────────────────────────────────────────────────────────────

function ContactCard({ profile }: { profile: ProfileData }) {
  return (
    <div className="rounded-2xl border bg-card p-6">
      <h3 className="text-sm font-semibold text-foreground mb-4">Contact</h3>
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <Mail className="h-4 w-4 text-muted-foreground/60 shrink-0" />
          <span className="text-foreground truncate">{profile.email}</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <MessageSquare className="h-4 w-4 text-muted-foreground/60 shrink-0" />
          <span className="text-foreground">{profile.slackHandle}</span>
        </div>
        {profile.officeNumber && (
          <div className="flex items-center gap-3 text-sm">
            <Phone className="h-4 w-4 text-muted-foreground/60 shrink-0" />
            <span className="text-foreground">{profile.officeNumber}</span>
          </div>
        )}
        <div className="mt-4 pt-4 border-t border-border/50 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground/70">Work hours</span>
            <span className="text-foreground">{profile.workHours}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground/70">Preferred</span>
            <span className="text-foreground">{profile.preferredContact}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground/70">Employment</span>
            <span className="text-foreground">{profile.employmentType}</span>
          </div>
        </div>
        {(profile.linkedin || profile.github) && (
          <div className="mt-4 pt-4 border-t border-border/50 flex gap-3">
            {profile.linkedin && (
              <a
                href={`https://${profile.linkedin}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-3 w-3" />
                LinkedIn
              </a>
            )}
            {profile.github && (
              <a
                href={`https://${profile.github}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-3 w-3" />
                GitHub
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function AboutCard({ profile }: { profile: ProfileData }) {
  return (
    <div className="rounded-2xl border bg-card p-6">
      <h3 className="text-sm font-semibold text-foreground mb-3">About</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{profile.bio}</p>
      {profile.interests.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium text-muted-foreground/60 uppercase tracking-wider mb-2">
            Interests
          </p>
          <div className="flex flex-wrap gap-1.5">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function WorkingWithMeCard({ profile }: { profile: ProfileData }) {
  if (!profile.workingWithMe) return null;
  return (
    <div className="rounded-2xl border bg-card p-6">
      <h3 className="text-sm font-semibold text-foreground mb-3">Working with me</h3>
      <p className="text-sm text-muted-foreground leading-relaxed italic">
        &ldquo;{profile.workingWithMe}&rdquo;
      </p>
    </div>
  );
}

function ExperienceCard({ profile }: { profile: ProfileData }) {
  return (
    <div className="rounded-2xl border bg-card p-6">
      <h3 className="text-sm font-semibold text-foreground mb-4">Experience</h3>
      <div className="space-y-4">
        {profile.workHistory.map((entry, i) => (
          <div key={i} className="relative flex gap-3">
            {/* Timeline connector */}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "h-2.5 w-2.5 rounded-full mt-1.5 shrink-0",
                  entry.current ? "bg-emerald-500" : "bg-muted-foreground/30"
                )}
              />
              {i < profile.workHistory.length - 1 && (
                <div className="w-px flex-1 bg-border/60 mt-1" />
              )}
            </div>
            <div className="pb-4">
              <p className="text-sm font-medium text-foreground leading-tight">{entry.role}</p>
              <p className="text-sm text-muted-foreground/70">{entry.company}</p>
              <p className="text-xs text-muted-foreground/50 mt-0.5">{entry.period}</p>
            </div>
          </div>
        ))}
      </div>
      {profile.education && (
        <div className="mt-4 pt-4 border-t border-border/50">
          <div className="flex items-center gap-2 text-sm">
            <GraduationCap className="h-4 w-4 text-muted-foreground/60" />
            <span className="text-muted-foreground">{profile.education}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function SkillsAndTeamCard({ profile }: { profile: ProfileData }) {
  const teamList = profile.directReports ?? profile.teammates ?? [];

  return (
    <div className="rounded-2xl border bg-card p-6">
      {/* Skills */}
      <h3 className="text-sm font-semibold text-foreground mb-3">Skills</h3>
      <div className="flex flex-wrap gap-1.5">
        {profile.skills.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center rounded-full border border-border/60 bg-muted/50 px-2.5 py-0.5 text-xs text-foreground/80"
          >
            {skill}
          </span>
        ))}
      </div>

      {/* Team */}
      {teamList.length > 0 && (
        <div className="mt-6 pt-5 border-t border-border/50">
          <h3 className="text-sm font-semibold text-foreground mb-3">
            {profile.directReports ? "Direct reports" : "Teammates"}
          </h3>
          <div className="space-y-2.5">
            {teamList.map((person) => (
              <div key={person.name} className="flex items-center gap-3">
                <Avatar className="!h-7 !w-7" size="sm">
                  <AvatarImage src={person.avatarUrl} alt={person.name} />
                  <AvatarFallback className="text-[10px]">{person.initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground leading-tight truncate">
                    {person.name}
                  </p>
                  <p className="text-xs text-muted-foreground/60 truncate">{person.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ConnectionsCard({ profile }: { profile: ProfileData }) {
  if (profile.connections.length === 0) return null;
  return (
    <div className="rounded-2xl border bg-card p-6">
      <h3 className="text-sm font-semibold text-foreground mb-3">In common</h3>
      <div className="flex flex-wrap gap-2">
        {profile.connections.map((name) => (
          <span
            key={name}
            className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground"
          >
            <Users className="h-3 w-3" />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

function OverviewTab({ profile }: { profile: ProfileData }) {
  return (
    <div className="space-y-4">
      {/* Row 1: Contact + About */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ContactCard profile={profile} />
        <AboutCard profile={profile} />
      </div>

      {/* Row 2: Working with me */}
      <WorkingWithMeCard profile={profile} />

      {/* Row 3: Experience + Skills & Team */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ExperienceCard profile={profile} />
        <SkillsAndTeamCard profile={profile} />
      </div>

      {/* Row 4: Connections */}
      <ConnectionsCard profile={profile} />
    </div>
  );
}

// ─── 1:1s Tab ───────────────────────────────────────────────────────────────────

function OneOnOnesTab({ profile }: { profile: ProfileData }) {
  return (
    <div className="rounded-2xl border bg-card p-8 text-center">
      <div className="mx-auto max-w-md">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Calendar className="h-6 w-6 text-muted-foreground/60" />
        </div>
        <h3 className="text-base font-semibold text-foreground">1:1s with {profile.name.split(" ")[0]}</h3>
        <p className="mt-2 text-sm text-muted-foreground/70">
          1:1 history and scheduling is coming soon. You&apos;ll be able to see past meeting notes, upcoming cadences, and suggested talking points here.
        </p>
        {profile.reportsTo && (
          <div className="mt-6 rounded-xl bg-muted/50 p-4 text-left">
            <p className="text-xs font-medium text-muted-foreground/60 uppercase tracking-wider mb-2">
              Current cadence
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-foreground">
                <Clock className="h-4 w-4 text-muted-foreground/60" />
                Weekly 1:1 with {profile.reportsTo}
              </div>
              <Badge variant="secondary" className="text-[11px]">
                Active
              </Badge>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Recognition Tab ────────────────────────────────────────────────────────────

function RecognitionTab({ profile }: { profile: ProfileData }) {
  const badgeStyles: Record<string, string> = {
    tenure: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    award: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    culture: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
  };

  const badgeIcons: Record<string, React.ReactNode> = {
    tenure: <Clock className="h-4 w-4" />,
    award: <Award className="h-4 w-4" />,
    culture: <Heart className="h-4 w-4" />,
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Kudos feed — takes 2 columns */}
      <div className="md:col-span-2 rounded-2xl border bg-card p-6">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Star className="h-4 w-4 text-amber-500" />
          Kudos & Recognition
        </h3>
        {profile.accolades.length > 0 ? (
          <div className="space-y-4">
            {profile.accolades.map((accolade, i) => (
              <div
                key={i}
                className="rounded-xl bg-muted/40 p-4 border border-border/30"
              >
                <p className="text-sm text-foreground leading-relaxed italic">
                  &ldquo;{accolade.text}&rdquo;
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground/70">
                    &mdash; {accolade.from}
                  </p>
                  <p className="text-xs text-muted-foreground/50">{accolade.date}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground/60">No recognition yet.</p>
        )}
      </div>

      {/* Badges — right column */}
      <div className="rounded-2xl border bg-card p-6">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Award className="h-4 w-4 text-blue-500" />
          Badges
        </h3>
        {profile.badges && profile.badges.length > 0 ? (
          <div className="space-y-3">
            {profile.badges.map((badge, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3",
                  badgeStyles[badge.type]
                )}
              >
                <div className="shrink-0">{badgeIcons[badge.type]}</div>
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight">{badge.label}</p>
                  {badge.sublabel && (
                    <p className="text-xs opacity-70 mt-0.5">{badge.sublabel}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground/60">No badges earned yet.</p>
        )}
      </div>
    </div>
  );
}

// ─── Not Found ──────────────────────────────────────────────────────────────────

function ProfileNotFound({ id }: { id: string }) {
  const router = useRouter();
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl px-8 pt-20 pb-32">
        <button
          onClick={() => router.push("/people")}
          className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to People
        </button>
        <div className="text-center mt-20">
          <Users className="mx-auto h-12 w-12 text-muted-foreground/30" />
          <h2 className="mt-4 text-lg font-semibold text-foreground">Profile not found</h2>
          <p className="mt-1 text-sm text-muted-foreground/70">
            No profile found for &ldquo;{id}&rdquo;.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────────

export default function PersonProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const profile = profileDirectory[id];

  if (!profile) {
    return <ProfileNotFound id={id} />;
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl px-8 pt-20 pb-32">
        {/* Back link */}
        <button
          onClick={() => router.push("/people")}
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer animate-entrance"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to People
        </button>

        {/* Profile header */}
        <div className="animate-entrance">
          <ProfileHeader profile={profile} />
        </div>

        {/* Tabs */}
        <div className="mt-6 animate-entrance" style={{ animationDelay: "0.05s" }}>
          <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* Tab content */}
        <div className="mt-6 animate-entrance" style={{ animationDelay: "0.1s" }}>
          {activeTab === "overview" && <OverviewTab profile={profile} />}
          {activeTab === "one-on-ones" && <OneOnOnesTab profile={profile} />}
          {activeTab === "recognition" && <RecognitionTab profile={profile} />}
        </div>
      </div>
    </div>
  );
}
