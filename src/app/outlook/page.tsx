"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  Search,
  ChevronDown,
  ChevronRight,
  MoreHorizontal,
  Reply,
  Forward,
  Trash2,
  Archive,
  MailOpen,
  Pen,
  Calendar,
  Users,
  CheckSquare,
  Send,
  FileText,
  AlertCircle,
  Inbox,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUser } from "@/components/user-context";

// ─── Color Palette (Outlook dark theme) ───────────────────────────────────────

const OC = {
  bg: "#1e1e1e",
  bgSidebar: "#2d2d2d",
  bgContent: "#1e1e1e",
  bgReading: "#252525",
  bgHover: "#383838",
  bgSelectedMuted: "#264f78",
  bgToolbar: "#2d2d2d",
  bgInput: "#3b3b3b",
  border: "#404040",
  borderSubtle: "#333333",
  text: "#d4d4d4",
  textMuted: "#969696",
  textBright: "#ffffff",
  textDim: "#6e6e6e",
  accent: "#0078d4",
  green: "#107c10",
  orange: "#ff8c00",
  purple: "#8764b8",
};

// ─── Toolbar ──────────────────────────────────────────────────────────────────

function Toolbar() {
  return (
    <div
      className="flex items-center gap-1 px-2 h-10 border-b shrink-0"
      style={{ background: OC.bgToolbar, borderColor: OC.border }}
    >
      <button
        className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors"
        style={{ background: OC.accent, color: "#fff" }}
      >
        <Pen className="h-3.5 w-3.5" />
        New Mail
      </button>

      <div className="w-px h-5 mx-1" style={{ background: OC.border }} />

      {[
        { icon: Trash2, label: "Delete" },
        { icon: Archive, label: "Archive" },
        { icon: MoreHorizontal, label: "More" },
      ].map(({ icon: Icon, label }) => (
        <button
          key={label}
          title={label}
          className="flex items-center gap-1 rounded px-2 py-1.5 text-xs transition-colors hover:opacity-80"
          style={{ color: OC.textMuted }}
        >
          <Icon className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">{label}</span>
        </button>
      ))}

      <div className="flex-1" />

      <div
        className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs w-64"
        style={{ background: OC.bgInput, color: OC.textMuted }}
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span>Search</span>
      </div>
    </div>
  );
}

// ─── Folder Sidebar ───────────────────────────────────────────────────────────

const folders = [
  { name: "Favorites", isSection: true },
  { name: "Inbox", icon: Inbox, count: 1, active: true },
  { name: "Sent Items", icon: Send, count: 0 },
  { name: "Drafts", icon: FileText, count: 0 },
  { name: "Junk Email", icon: AlertCircle, count: 0 },
  { name: "Deleted Items", icon: Trash2, count: 0 },
  { name: "Archive", icon: Archive, count: 0 },
];

function FolderSidebar({ userName, userEmail }: { userName: string; userEmail: string }) {
  const { activeUser, switchUser, allUsers } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  return (
    <div
      className="w-48 shrink-0 border-r overflow-y-auto flex flex-col"
      style={{ background: OC.bgSidebar, borderColor: OC.border, color: OC.text }}
    >
      {/* Account */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-full px-3 py-3 border-b cursor-pointer transition-colors"
          style={{
            borderColor: OC.borderSubtle,
            background: menuOpen ? OC.bgHover : "transparent",
          }}
        >
          <div className="flex items-center gap-2">
            <div
              className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
              style={{ background: OC.accent }}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-xs font-medium truncate" style={{ color: OC.textBright }}>
                {userName}
              </p>
              <p className="text-[10px] truncate" style={{ color: OC.textMuted }}>
                {userEmail}
              </p>
            </div>
            <ChevronDown
              className="h-3 w-3 shrink-0 transition-transform"
              style={{
                color: OC.textMuted,
                transform: menuOpen ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          </div>
        </button>

        {/* Dropdown menu */}
        {menuOpen && (
          <div
            className="absolute left-1 right-1 z-50 mt-1 rounded-lg border shadow-xl overflow-hidden"
            style={{ background: OC.bgSidebar, borderColor: OC.border, top: "100%" }}
          >
            {/* Surfaces */}
            <div className="py-1">
              <div
                className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: OC.textDim }}
              >
                Surfaces
              </div>
              {[
                { href: "/slack", label: "Slack" },
                { href: "/claude", label: "Claude" },
                { href: "/my-team", label: "Workleap" },
              ].map((surface) => (
                <Link
                  key={surface.href}
                  href={surface.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2.5 px-3 py-1.5 text-xs transition-colors"
                  style={{ color: OC.text }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = OC.bgHover)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  {surface.label}
                </Link>
              ))}
            </div>

            <div className="mx-2 border-t" style={{ borderColor: OC.borderSubtle }} />

            {/* Switch account */}
            <div className="py-1">
              <div
                className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: OC.textDim }}
              >
                Switch account
              </div>
              {allUsers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => {
                    switchUser(user.id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 px-3 py-1.5 text-xs transition-colors cursor-pointer"
                  style={{ color: OC.text }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = OC.bgHover)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <div className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full">
                    <Image
                      src={user.manager.avatarUrl}
                      alt={user.manager.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate" style={{ color: OC.textBright }}>
                      {user.manager.name}
                    </p>
                  </div>
                  {user.id === activeUser.id && (
                    <div
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ background: OC.accent }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Folders */}
      <div className="py-1.5 flex-1">
        {folders.map((folder) => {
          if (folder.isSection) {
            return (
              <div key={folder.name} className="px-3 pt-3 pb-1">
                <div className="flex items-center gap-1">
                  <ChevronDown className="h-3 w-3" style={{ color: OC.textMuted }} />
                  <span
                    className="text-[11px] font-semibold uppercase tracking-wide"
                    style={{ color: OC.textMuted }}
                  >
                    {folder.name}
                  </span>
                </div>
              </div>
            );
          }
          const Icon = folder.icon!;
          return (
            <button
              key={folder.name}
              className={cn(
                "flex w-full items-center gap-2.5 px-3 py-1.5 text-xs transition-colors",
                folder.active ? "font-medium" : "hover:opacity-80"
              )}
              style={{
                background: folder.active ? OC.bgSelectedMuted : "transparent",
                color: folder.active ? OC.textBright : OC.text,
              }}
            >
              <Icon
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: folder.active ? OC.accent : OC.textMuted }}
              />
              <span className="flex-1 text-left truncate">{folder.name}</span>
              {(folder.count ?? 0) > 0 && (
                <span
                  className="text-[10px] font-bold rounded-full px-1.5 py-0.5 min-w-[18px] text-center"
                  style={{ background: OC.accent, color: "#fff" }}
                >
                  {folder.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom nav icons */}
      <div
        className="flex items-center justify-around py-2 border-t"
        style={{ borderColor: OC.borderSubtle }}
      >
        {[Mail, Calendar, Users, CheckSquare].map((Icon, i) => (
          <button
            key={i}
            className="p-1.5 rounded transition-colors"
            style={{ color: i === 0 ? OC.accent : OC.textMuted }}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Message List ─────────────────────────────────────────────────────────────

interface EmailMessage {
  id: string;
  from: string;
  fromInitials: string;
  fromColor: string;
  subject: string;
  preview: string;
  time: string;
  unread: boolean;
  tag?: string;
  tagColor?: string;
}

function MessageList({
  messages,
  selectedId,
  onSelect,
}: {
  messages: EmailMessage[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div
      className="w-80 shrink-0 border-r overflow-y-auto flex flex-col"
      style={{ background: OC.bgContent, borderColor: OC.border }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b shrink-0"
        style={{ borderColor: OC.borderSubtle }}
      >
        <h2 className="text-sm font-semibold" style={{ color: OC.textBright }}>
          Inbox
        </h2>
        <button
          className="flex items-center gap-1 text-[11px] px-2 py-1 rounded"
          style={{ color: OC.textMuted }}
        >
          <Clock className="h-3 w-3" />
          Newest
          <ChevronDown className="h-3 w-3" />
        </button>
      </div>

      {/* Today section */}
      <div className="px-4 pt-3 pb-1">
        <span className="text-[11px] font-semibold" style={{ color: OC.textMuted }}>
          Today
        </span>
      </div>

      {/* Messages */}
      {messages.map((msg) => (
        <button
          key={msg.id}
          onClick={() => onSelect(msg.id)}
          className={cn(
            "relative w-full text-left px-4 py-3 border-b transition-colors cursor-pointer",
            selectedId === msg.id ? "border-l-2" : "border-l-2 border-l-transparent"
          )}
          style={{
            borderBottomColor: OC.borderSubtle,
            borderLeftColor: selectedId === msg.id ? OC.accent : "transparent",
            background: selectedId === msg.id ? OC.bgHover : "transparent",
          }}
        >
          <div className="flex gap-3">
            <div
              className="h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 mt-0.5"
              style={{ background: msg.fromColor }}
            >
              {msg.fromInitials}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn("text-xs truncate", msg.unread ? "font-bold" : "font-medium")}
                    style={{ color: OC.textBright }}
                  >
                    {msg.from}
                  </span>
                  {msg.tag && (
                    <span
                      className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0"
                      style={{ background: `${msg.tagColor}30`, color: msg.tagColor }}
                    >
                      {msg.tag}
                    </span>
                  )}
                </div>
                <span className="text-[10px] shrink-0" style={{ color: OC.textMuted }}>
                  {msg.time}
                </span>
              </div>

              <p
                className={cn("text-xs truncate mt-0.5", msg.unread ? "font-semibold" : "")}
                style={{ color: msg.unread ? OC.textBright : OC.text }}
              >
                {msg.subject}
              </p>

              <p className="text-[11px] truncate mt-0.5" style={{ color: OC.textMuted }}>
                {msg.preview}
              </p>
            </div>
          </div>
        </button>
      ))}

      <div className="flex-1" />
    </div>
  );
}

// ─── Reading Pane ─────────────────────────────────────────────────────────────

function ReadingPane({
  message,
  userName,
  emailBody,
}: {
  message: EmailMessage | null;
  userName: string;
  emailBody: string;
}) {
  if (!message) {
    return (
      <div
        className="flex-1 flex items-center justify-center"
        style={{ background: OC.bgReading }}
      >
        <div className="text-center">
          <MailOpen className="h-12 w-12 mx-auto mb-3" style={{ color: OC.textDim }} />
          <p className="text-sm" style={{ color: OC.textMuted }}>
            Select a message to read
          </p>
        </div>
      </div>
    );
  }

  const firstName = userName.split(" ")[0];

  return (
    <div
      className="flex-1 flex flex-col overflow-y-auto"
      style={{ background: OC.bgReading }}
    >
      {/* Action bar */}
      <div
        className="flex items-center gap-1 px-4 py-2 border-b shrink-0"
        style={{ borderColor: OC.borderSubtle }}
      >
        {[
          { icon: Reply, label: "Reply" },
          { icon: Forward, label: "Forward" },
        ].map(({ icon: Icon, label }) => (
          <button
            key={label}
            className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs transition-colors hover:opacity-80"
            style={{ color: OC.text, background: OC.bgInput }}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
        <div className="flex-1" />
        <button
          className="p-1.5 rounded transition-colors hover:opacity-80"
          style={{ color: OC.textMuted }}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Email content */}
      <div className="px-8 py-6 max-w-3xl">
        <h1
          className="text-xl font-semibold mb-4"
          style={{ color: OC.textBright }}
        >
          {message.subject}
        </h1>

        <div className="flex items-start gap-3 mb-6">
          <div
            className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
            style={{ background: message.fromColor }}
          >
            {message.fromInitials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold" style={{ color: OC.textBright }}>
                {message.from}
              </span>
              {message.tag && (
                <span
                  className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider"
                  style={{ background: `${message.tagColor}30`, color: message.tagColor }}
                >
                  {message.tag}
                </span>
              )}
            </div>
            <p className="text-xs mt-0.5" style={{ color: OC.textMuted }}>
              To: {userName} &middot; Mon, Mar 30, 2026 &middot; 9:47 AM
            </p>
          </div>
        </div>

        <div
          className="text-sm leading-relaxed space-y-4"
          style={{ color: OC.text }}
        >
          <p>Hi {firstName},</p>

          <p>{emailBody}</p>

          <p>
            I&apos;ve prepared the full finding and a shareable leadership briefing.
            It&apos;s ready to review now.
          </p>

          {/* CTA buttons */}
          <div className="flex items-center gap-3 pt-2">
            <Link
              href="/my-team"
              className="flex items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-medium transition-colors hover:opacity-90"
              style={{
                borderColor: OC.border,
                color: OC.text,
                background: "transparent",
              }}
            >
              <FileText className="h-4 w-4" />
              Download briefing
            </Link>
            <Link
              href="/my-team"
              className="flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-colors hover:opacity-90"
              style={{ background: OC.accent }}
            >
              Open in Workleap
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Calendar Sidebar ─────────────────────────────────────────────────────────

function CalendarSidebar() {
  const today = new Date();
  const month = today.toLocaleString("default", { month: "long" });
  const year = today.getFullYear();
  const daysInMonth = new Date(year, today.getMonth() + 1, 0).getDate();
  const firstDay = new Date(year, today.getMonth(), 1).getDay();

  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const upcomingEvents = [
    { time: "9:30 AM", title: "Daily standup", color: OC.accent },
    { time: "11:00 AM", title: "Upward review: review m...", color: OC.purple },
    { time: "1:00 PM", title: "1:1 with James Whitfield", color: OC.green },
    { time: "3:00 PM", title: "Leadership sync", color: OC.orange },
  ];

  const tomorrowEvents = [
    { time: "9:00 AM", title: "Sprint planning", color: OC.accent },
    { time: "2:00 PM", title: "Eng all-hands", color: OC.purple },
  ];

  return (
    <div
      className="w-56 shrink-0 border-l overflow-y-auto"
      style={{ background: OC.bgSidebar, borderColor: OC.border }}
    >
      <div className="p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold" style={{ color: OC.textBright }}>
            {month}
          </span>
          <span className="text-xs" style={{ color: OC.textMuted }}>
            {year}
          </span>
        </div>
        <div className="grid grid-cols-7 gap-0">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <div
              key={i}
              className="text-center text-[9px] py-1 font-medium"
              style={{ color: OC.textDim }}
            >
              {d}
            </div>
          ))}
          {days.map((day, i) => (
            <div
              key={i}
              className={cn(
                "text-center text-[10px] py-1 rounded-full",
                day === today.getDate() ? "font-bold" : ""
              )}
              style={{
                color: day ? (day === today.getDate() ? "#fff" : OC.text) : "transparent",
                background: day === today.getDate() ? OC.accent : "transparent",
              }}
            >
              {day ?? "."}
            </div>
          ))}
        </div>
      </div>

      <div className="w-full border-t" style={{ borderColor: OC.borderSubtle }} />

      <div className="p-3">
        <p className="text-[11px] font-semibold mb-2" style={{ color: OC.textMuted }}>
          Today &middot;{" "}
          {today.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
        <div className="space-y-1.5">
          {upcomingEvents.map((event, i) => (
            <div
              key={i}
              className="flex gap-2 rounded px-2 py-1.5"
              style={{ background: OC.bgHover }}
            >
              <div
                className="w-0.5 rounded-full shrink-0 mt-0.5"
                style={{ background: event.color, height: "100%", minHeight: 24 }}
              />
              <div className="min-w-0">
                <p className="text-[10px]" style={{ color: OC.textMuted }}>
                  {event.time}
                </p>
                <p
                  className="text-[11px] font-medium truncate"
                  style={{ color: OC.textBright }}
                >
                  {event.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full border-t" style={{ borderColor: OC.borderSubtle }} />

      <div className="p-3">
        <p className="text-[11px] font-semibold mb-2" style={{ color: OC.textMuted }}>
          Tomorrow
        </p>
        <div className="space-y-1.5">
          {tomorrowEvents.map((event, i) => (
            <div
              key={i}
              className="flex gap-2 rounded px-2 py-1.5"
              style={{ background: OC.bgHover }}
            >
              <div
                className="w-0.5 rounded-full shrink-0 mt-0.5"
                style={{ background: event.color, height: "100%", minHeight: 24 }}
              />
              <div className="min-w-0">
                <p className="text-[10px]" style={{ color: OC.textMuted }}>
                  {event.time}
                </p>
                <p
                  className="text-[11px] font-medium truncate"
                  style={{ color: OC.textBright }}
                >
                  {event.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function OutlookPage() {
  const { activeUser } = useUser();
  const topSignal = activeUser.signals[0];

  const userName = activeUser.manager.name;
  const userEmail = `${userName.toLowerCase().replace(" ", ".")}@workleap.com`;

  // Build email from the user's top signal
  const message: EmailMessage = {
    id: topSignal.id,
    from: "Workleap",
    fromInitials: "W",
    fromColor: "#6366f1",
    subject: topSignal.summary,
    preview: `Hi ${activeUser.manager.firstName}, ${topSignal.whyItMatters.slice(0, 80)}...`,
    time: "9:47 AM",
    unread: true,
    tag: "AGENT",
    tagColor: OC.accent,
  };

  const messages = [message];

  const [selectedMessage, setSelectedMessage] = useState<string | null>(
    topSignal.id
  );

  const selectedMsg = messages.find((m) => m.id === selectedMessage) ?? null;

  return (
    <div
      className="flex flex-col overflow-hidden"
      style={{ background: OC.bg, height: "100dvh" }}
    >
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <FolderSidebar userName={userName} userEmail={userEmail} />
        <MessageList
          messages={messages}
          selectedId={selectedMessage}
          onSelect={setSelectedMessage}
        />
        <ReadingPane
          message={selectedMsg}
          userName={userName}
          emailBody={topSignal.whyItMatters}
        />
        <CalendarSidebar />
      </div>
    </div>
  );
}
