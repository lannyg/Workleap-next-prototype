"use client";

import { useState, useEffect, useRef, createContext, useContext, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Hash,
  ChevronDown,
  Plus,
  MessageSquare,
  Search,
  Bookmark,
  MoreHorizontal,
  Send,
  Bold,
  Italic,
  Strikethrough,
  Link,
  List,
  ListOrdered,
  Code,
  AtSign,
  Smile,
  Paperclip,
  Mic,
  Video,
  Phone,
  Headphones,
  ArrowLeftRight,
  Check,
  Sun,
  Moon,
} from "lucide-react";
import { useUser } from "@/components/user-context";
import type { Signal } from "@/data/signals";
import { getSlackChatResponse } from "@/data/signal-chat-data";

// ─── Chat message types ───
interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  time: string;
}

// ─── Slack color palettes ───
type SlackPalette = {
  sidebar: string;
  sidebarActive: string;
  sidebarText: string;
  sidebarBright: string;
  sidebarPresence: string;
  bg: string;
  text: string;
  textSec: string;
  textTer: string;
  border: string;
  hover: string;
  inputBorder: string;
  blue: string;
  green: string;
  red: string;
  amber: string;
  teal: string;
  mentionBg: string;
  mentionBadge: string;
  surface: string;
  buttonBg: string;
  primaryButtonText: string;
  hoverBg: string;
};

const lightTheme: SlackPalette = {
  sidebar: "#3F0E40",
  sidebarActive: "#1164A3",
  sidebarText: "rgba(255,255,255,0.7)",
  sidebarBright: "#FFFFFF",
  sidebarPresence: "#2BAC76",
  bg: "#FFFFFF",
  text: "#1D1C1D",
  textSec: "#616061",
  textTer: "#868686",
  border: "#E8E8E8",
  hover: "#F8F8F8",
  inputBorder: "#DDDDDD",
  blue: "#1264A3",
  green: "#007A5A",
  red: "#E01E5A",
  amber: "#ECB22E",
  teal: "#2EB67D",
  mentionBg: "#E8F5FA",
  mentionBadge: "#E01E5A",
  surface: "#FFFFFF",
  buttonBg: "white",
  primaryButtonText: "white",
  hoverBg: "hover:bg-gray-100",
};

const darkTheme: SlackPalette = {
  sidebar: "#212121",
  sidebarActive: "#3F51B5",
  sidebarText: "rgba(255,255,255,0.7)",
  sidebarBright: "#FFFFFF",
  sidebarPresence: "#3F51B5",
  bg: "#1A1A1A",
  text: "#FFFFFF",
  textSec: "rgba(255,255,255,0.7)",
  textTer: "rgba(255,255,255,0.5)",
  border: "rgba(255,255,255,0.12)",
  hover: "rgba(255,255,255,0.06)",
  inputBorder: "rgba(255,255,255,0.2)",
  blue: "#7986CB",
  green: "#66BB6A",
  red: "#EF5350",
  amber: "#FFB74D",
  teal: "#4DB6AC",
  mentionBg: "rgba(63,81,181,0.2)",
  mentionBadge: "#3F51B5",
  surface: "#2C2C2C",
  buttonBg: "rgba(255,255,255,0.08)",
  primaryButtonText: "#1A1A1A",
  hoverBg: "hover:bg-white/10",
};

type ThemeMode = "light" | "dark";
const ThemeContext = createContext<{ S: SlackPalette; mode: ThemeMode; toggle: () => void }>({
  S: darkTheme,
  mode: "dark",
  toggle: () => {},
});
const useSlackTheme = () => useContext(ThemeContext);

// ─── Main ───
export default function SlackPage() {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const S = mode === "dark" ? darkTheme : lightTheme;
  const toggle = () => setMode((m) => (m === "dark" ? "light" : "dark"));

  return (
    <ThemeContext.Provider value={{ S, mode, toggle }}>
      <SlackPageInner />
    </ThemeContext.Provider>
  );
}

// ─── Suggested questions for quick replies ───
const suggestedQuestions = [
  "What should I focus on first?",
  "Tell me more about Jordan",
  "How is my team doing overall?",
  "What's happening with Marcus and Priya?",
];

function formatTime(): string {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  const h = hours % 12 || 12;
  const m = minutes.toString().padStart(2, "0");
  return `${h}:${m} ${ampm}`;
}

function SlackPageInner() {
  const { S, mode } = useSlackTheme();
  const { activeUser } = useUser();
  const router = useRouter();
  const [activeChannel, setActiveChannel] = useState("workleap-ai");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const allSignals = activeUser.signals;
  const actionsToTake = allSignals.filter((s) => !!s.slackActionLabel);
  const onYourRadar = allSignals.filter((s) => !s.slackActionLabel);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const handleSendMessage = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
      time: formatTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    // Simulate typing delay then respond
    const delay = 800 + Math.random() * 1200;
    setTimeout(() => {
      const response = getSlackChatResponse(trimmed);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: response,
        time: formatTime(),
      };
      setIsTyping(false);
      setMessages((prev) => [...prev, botMsg]);
    }, delay);
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] flex"
      style={{ fontSize: 15, lineHeight: 1.46668, color: S.text }}
    >
      <SlackSidebar
        activeChannel={activeChannel}
        onChannelChange={setActiveChannel}
      />

      <div className="flex flex-1 flex-col" style={{ background: S.bg }}>
        <Header />

        <div className="flex flex-1 overflow-hidden">
          {/* Messages */}
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {/* ═══ PAST WEEKLY REPORTS ═══ */}
              <DateDivider label="Monday, March 9" />
              <BotMessage time="6:00 AM">
                <p>
                  Good morning, {activeUser.manager.firstName}! Here&apos;s
                  what&apos;s worth your attention this week.
                </p>
                <p className="mt-3 mb-1 text-[15px] font-bold">
                  Actions to take
                </p>
                <ul className="m-0 list-none space-y-1 p-0">
                  <li className="text-[15px]">
                    • Nina hasn&apos;t received any peer recognition in 6 weeks — consider giving her a shoutout for the design system work.
                  </li>
                  <li className="text-[15px]">
                    • Marcus and Priya have had no overlap on the API integration project in 8 days — worth checking alignment.
                  </li>
                </ul>
                <p className="mt-3 mb-1 text-[15px] font-bold">
                  On your radar
                </p>
                <ul className="m-0 list-none space-y-1 p-0">
                  <li className="text-[15px]">
                    • Team pulse scores are steady at 7.8 — no significant changes from last week.
                  </li>
                  <li className="text-[15px]">
                    • Alex&apos;s GitHub activity picked up after a quiet week — 4 PRs merged.
                  </li>
                </ul>
              </BotMessage>
              <UserMessage
                text="Tell me more about Marcus and Priya"
                time="8:32 AM"
                userName={activeUser.manager.firstName}
                avatarUrl={activeUser.manager.avatarUrl}
              />
              <BotMessage time="8:32 AM">
                <BotResponseText text={"Marcus and Priya are both contributing to the API integration project, but their work hasn't intersected recently. Marcus has been focused on the backend endpoints while Priya has been working on the client-side contracts. They last commented on the same Linear ticket 8 days ago.\n\nThis might be fine — they could be working on independent tracks. But if the pieces need to come together soon, a quick sync could save rework later."} />
              </BotMessage>

              <DateDivider label="Monday, March 16" />
              <BotMessage time="6:00 AM">
                <p>
                  Good morning, {activeUser.manager.firstName}! Here&apos;s
                  what&apos;s worth your attention this week.
                </p>
                <p className="mt-3 mb-1 text-[15px] font-bold">
                  Actions to take
                </p>
                <ul className="m-0 list-none space-y-1 p-0">
                  <li className="text-[15px]">
                    • Jordan&apos;s 1:1 was cancelled last week — this is the first skip in 8 months. Consider rescheduling.
                  </li>
                  <li className="text-[15px]">
                    • Sprint velocity dropped 20% — two tickets were blocked waiting on design review.
                  </li>
                </ul>
                <p className="mt-3 mb-1 text-[15px] font-bold">
                  On your radar
                </p>
                <ul className="m-0 list-none space-y-1 p-0">
                  <li className="text-[15px]">
                    • Alex committed to a stretch goal in Friday&apos;s standup — first time volunteering for one this quarter.
                  </li>
                  <li className="text-[15px]">
                    • Pulse question &quot;I feel safe giving honest feedback&quot; ticked down from 8.1 to 7.4 across the team.
                  </li>
                </ul>
              </BotMessage>
              <UserMessage
                text="What happened with the blocked tickets?"
                time="9:15 AM"
                userName={activeUser.manager.firstName}
                avatarUrl={activeUser.manager.avatarUrl}
              />
              <BotMessage time="9:15 AM">
                <BotResponseText text={"Two tickets — *PROD-342* (checkout flow update) and *PROD-358* (mobile nav redesign) — were marked blocked last Tuesday, both waiting on design assets from the design-eng channel.\n\nIt looks like the design team was focused on the Q1 brand refresh, which pushed these reviews back. Nina mentioned in Slack that she'd have the assets ready by Wednesday. Might be worth a quick nudge if they're still outstanding."} />
              </BotMessage>

              {/* ═══ CURRENT WEEK ═══ */}
              <NewMessagesDivider />
              <DateDivider label="Monday, March 23" />

              {/* ═══ INITIAL BOT MESSAGE ═══ */}
              <BotMessage time="6:00 AM">
                <p>
                  Good morning, {activeUser.manager.firstName}! Here&apos;s
                  what&apos;s worth your attention this week.
                </p>

                {actionsToTake.length > 0 && (
                  <>
                    <p className="mt-3 mb-1 text-[15px] font-bold">
                      Actions to take
                    </p>
                    <ul className="m-0 list-none space-y-1 p-0">
                      {actionsToTake.map((signal) => (
                        <SignalLine key={signal.id} signal={signal} />
                      ))}
                    </ul>
                  </>
                )}

                {onYourRadar.length > 0 && (
                  <>
                    <p className="mt-3 mb-1 text-[15px] font-bold">
                      On your radar
                    </p>
                    <ul className="m-0 list-none space-y-1 p-0">
                      {onYourRadar.map((signal) => (
                        <SignalLine key={signal.id} signal={signal} />
                      ))}
                    </ul>
                  </>
                )}

                <div className="mt-4">
                  <BKButton variant="primary" onClick={() => router.push("/my-team")}>
                    See more details in Workleap
                  </BKButton>
                </div>
              </BotMessage>

              {/* Suggested questions */}
              {messages.length === 0 && (
                <div className="mt-3 mb-2 flex flex-wrap gap-2 pl-12">
                  {suggestedQuestions.map((q) => (
                    <BKButton key={q} variant="default" onClick={() => handleSendMessage(q)}>
                      {q}
                    </BKButton>
                  ))}
                </div>
              )}

              {/* ═══ CONVERSATION MESSAGES ═══ */}
              {messages.map((msg) =>
                msg.sender === "user" ? (
                  <UserMessage
                    key={msg.id}
                    text={msg.text}
                    time={msg.time}
                    userName={activeUser.manager.firstName}
                    avatarUrl={activeUser.manager.avatarUrl}
                  />
                ) : (
                  <BotMessage key={msg.id} time={msg.time}>
                    <BotResponseText text={msg.text} />
                  </BotMessage>
                )
              )}

              {/* Typing indicator */}
              {isTyping && <TypingIndicator />}

              <div ref={messagesEndRef} />
            </div>

            <Composer onSend={handleSendMessage} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// Block Kit primitives
// ═══════════════════════════════════════════════

function BKButton({
  children,
  onClick,
  variant = "default",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "default" | "primary" | "danger";
}) {
  const { S } = useSlackTheme();
  const styles: Record<string, React.CSSProperties> = {
    default: {
      background: S.buttonBg,
      color: S.text,
      border: `1px solid ${S.inputBorder}`,
    },
    primary: {
      background: S.green,
      color: S.primaryButtonText,
      border: `1px solid ${S.green}`,
    },
    danger: {
      background: S.buttonBg,
      color: S.red,
      border: `1px solid ${S.inputBorder}`,
    },
  };

  return (
    <button
      onClick={onClick}
      className="cursor-pointer rounded-[4px] px-3 py-[5px] text-[13px] font-[700] leading-snug transition-all hover:shadow-sm active:scale-[0.98]"
      style={styles[variant]}
    >
      {children}
    </button>
  );
}

// ═══════════════════════════════════════════════
// Signal line — plain mrkdwn-style bullet
// ═══════════════════════════════════════════════

function toHandle(title: string) {
  if (title.toLowerCase().includes("team") || title.toLowerCase().includes("organization") || title.includes("&") || title.includes("—"))
    return "your team";
  return "@" + title.toLowerCase().replace(/\s+/g, ".");
}

function SlackMention({ handle }: { handle: string }) {
  const { S } = useSlackTheme();
  return (
    <span
      className="cursor-pointer rounded font-bold hover:underline"
      style={{ background: S.mentionBg, color: S.blue, padding: "1px 2px" }}
    >
      {handle}
    </span>
  );
}

function renderSummary(summary: string, title: string) {
  const regex = /\{([^}]+)\}/g;
  if (!regex.test(summary)) return summary;
  regex.lastIndex = 0;

  const parts: (string | React.ReactElement)[] = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(summary)) !== null) {
    if (match.index > lastIndex) {
      parts.push(summary.slice(lastIndex, match.index));
    }
    const token = match[1];
    const handle = token === "handle" ? toHandle(title) : `@${token}`;
    parts.push(<SlackMention key={match.index} handle={handle} />);
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < summary.length) {
    parts.push(summary.slice(lastIndex));
  }

  return <>{parts}</>;
}

function SignalLine({ signal }: { signal: Signal }) {
  const { S } = useSlackTheme();
  const copy = signal.slackBrief ?? signal.summary;

  return (
    <li className="flex items-start gap-1.5 text-[15px] leading-snug">
      <span
        className="mt-[9px] h-1 w-1 shrink-0 rounded-full"
        style={{ background: S.textSec }}
      />
      <div className="min-w-0 flex-1">
        {renderSummary(copy, signal.title)}
        {signal.slackActionLabel && (
          <>
            {" "}
            <button
              className="cursor-pointer font-normal hover:underline"
              style={{
                color: S.blue,
                background: "none",
                border: "none",
                padding: 0,
              }}
            >
              {signal.slackActionLabel}
            </button>
          </>
        )}
      </div>
    </li>
  );
}

// ═══════════════════════════════════════════════
// Bot Message wrapper
// ═══════════════════════════════════════════════

function BotMessage({
  time,
  children,
}: {
  time: string;
  children: React.ReactNode;
}) {
  const { S, mode } = useSlackTheme();
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative -mx-5 px-5 py-2 transition-colors"
      style={{ background: hovered ? S.hover : "transparent" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex gap-3">
        <div className="mt-0.5 h-9 w-9 shrink-0">
          <Image
            src="/workleap-logo.svg"
            alt="Workleap"
            width={36}
            height={36}
            className="rounded-lg"
            unoptimized
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-[900]" style={{ color: S.text }}>
              Workleap
            </span>
            <span
              className="rounded px-1 py-0 text-[10px] font-medium uppercase tracking-wide"
              style={{ background: mode === "dark" ? "rgba(255,255,255,0.1)" : "#ECECEC", color: S.textSec }}
            >
              App
            </span>
            <span className="text-[12px]" style={{ color: S.textTer }}>
              {time}
            </span>
          </div>
          <div className="mt-1">{children}</div>
        </div>
      </div>

      {hovered && (
        <div
          className="absolute -top-3 right-5 flex items-center rounded-lg border shadow-sm"
          style={{ borderColor: S.border, background: S.surface }}
        >
          {["😊", "👀", "✅"].map((e) => (
            <button
              key={e}
              className={`px-2 py-1.5 text-[14px] transition-colors ${mode === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}
            >
              {e}
            </button>
          ))}
          <button className={`px-2 py-1.5 transition-colors ${mode === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}>
            <MessageSquare
              className="h-4 w-4"
              style={{ color: S.textSec }}
            />
          </button>
          <button className={`px-2 py-1.5 transition-colors ${mode === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}>
            <MoreHorizontal
              className="h-4 w-4"
              style={{ color: S.textSec }}
            />
          </button>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════
// Date divider
// ═══════════════════════════════════════════════

function NewMessagesDivider() {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="flex-1 border-t" style={{ borderColor: "#E01E5A" }} />
      <span
        className="shrink-0 text-[12px] font-bold"
        style={{ color: "#E01E5A" }}
      >
        New
      </span>
    </div>
  );
}

function DateDivider({ label }: { label: string }) {
  const { S } = useSlackTheme();
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="flex-1 border-t" style={{ borderColor: S.border }} />
      <span
        className="shrink-0 rounded-full border px-3 py-1 text-[12px] font-bold"
        style={{ borderColor: S.border, color: S.text }}
      >
        {label}
      </span>
      <div className="flex-1 border-t" style={{ borderColor: S.border }} />
    </div>
  );
}

// ═══════════════════════════════════════════════
// Slack chrome (sidebar, header, composer)
// ═══════════════════════════════════════════════

function SlackSidebar({
  activeChannel,
  onChannelChange,
}: {
  activeChannel: string;
  onChannelChange: (ch: string) => void;
}) {
  const { S, mode, toggle } = useSlackTheme();
  const { activeUser, switchUser, allUsers } = useUser();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!switcherOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(e.target as Node)
      ) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [switcherOpen]);

  const channels = [
    { id: "general", name: "general" },
    { id: "product-team", name: "product-team" },
    { id: "design-eng", name: "design-eng" },
    { id: "random", name: "random" },
  ];

  // Build DMs from the active user's team
  const dms = [
    {
      id: "workleap-ai",
      name: "Workleap",
      isBot: true,
      unread: 1,
      online: true,
      avatarUrl: null as string | null,
    },
    ...activeUser.team.slice(0, 6).map((member, i) => ({
      id: member.id,
      name: member.name,
      isBot: false,
      unread: 0,
      online: i % 3 !== 2, // vary online status
      avatarUrl: member.avatarUrl,
    })),
  ];

  return (
    <div
      className="flex w-[260px] shrink-0 flex-col"
      style={{ background: S.sidebar }}
    >
      {/* Workspace header */}
      <div
        className="flex cursor-pointer items-center justify-between px-4 py-3"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
      >
        <div className="flex items-center gap-2">
          <span
            className="text-[17px] font-[900] tracking-[-0.02em]"
            style={{ color: S.sidebarBright }}
          >
            Workleap
          </span>
          <ChevronDown
            className="h-4 w-4"
            style={{ color: S.sidebarText }}
          />
        </div>
        <button
          className="rounded-md p-1.5 transition-colors hover:bg-white/10"
          style={{ color: S.sidebarText }}
        >
          <Search className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2">
        {/* Quick links */}
        <div className="mb-1">
          {[
            { icon: MessageSquare, label: "Threads" },
            { icon: Send, label: "Drafts & sent" },
            { icon: Bookmark, label: "Saved items" },
          ].map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-1 text-[14px] transition-colors hover:bg-white/10"
              style={{ color: S.sidebarText }}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        {/* Channels */}
        <div className="mt-3">
          <button
            className="flex w-full items-center gap-1 rounded-md px-3 py-1 text-[14px] font-medium transition-colors hover:bg-white/10"
            style={{ color: S.sidebarText }}
          >
            <ChevronDown className="h-3 w-3" /> Channels
          </button>
          {channels.map((ch) => (
            <button
              key={ch.id}
              onClick={() => onChannelChange(ch.id)}
              className="flex w-full items-center gap-2 rounded-md px-3 py-1 text-[14px] transition-colors"
              style={{
                color:
                  activeChannel === ch.id ? S.sidebarBright : S.sidebarText,
                background:
                  activeChannel === ch.id ? S.sidebarActive : "transparent",
              }}
              onMouseEnter={(e) => {
                if (activeChannel !== ch.id)
                  e.currentTarget.style.background = "rgba(255,255,255,0.1)";
              }}
              onMouseLeave={(e) => {
                if (activeChannel !== ch.id)
                  e.currentTarget.style.background = "transparent";
              }}
            >
              <Hash className="h-3.5 w-3.5 opacity-70" /> {ch.name}
            </button>
          ))}
          <button
            className="flex w-full items-center gap-2 rounded-md px-3 py-1 text-[14px] transition-colors hover:bg-white/10"
            style={{ color: S.sidebarText }}
          >
            <Plus className="h-3.5 w-3.5 opacity-70" /> Add channels
          </button>
        </div>

        {/* DMs */}
        <div className="mt-3">
          <button
            className="flex w-full items-center gap-1 rounded-md px-3 py-1 text-[14px] font-medium transition-colors hover:bg-white/10"
            style={{ color: S.sidebarText }}
          >
            <ChevronDown className="h-3 w-3" /> Direct messages
          </button>
          {dms.map((dm) => (
            <button
              key={dm.id}
              onClick={() => onChannelChange(dm.id)}
              className="flex w-full items-center gap-2 rounded-md px-3 py-1 text-[14px] transition-colors"
              style={{
                color:
                  activeChannel === dm.id
                    ? S.sidebarBright
                    : dm.unread
                      ? S.sidebarBright
                      : S.sidebarText,
                background:
                  activeChannel === dm.id ? S.sidebarActive : "transparent",
                fontWeight: dm.unread ? 700 : 400,
              }}
              onMouseEnter={(e) => {
                if (activeChannel !== dm.id)
                  e.currentTarget.style.background = "rgba(255,255,255,0.1)";
              }}
              onMouseLeave={(e) => {
                if (activeChannel !== dm.id)
                  e.currentTarget.style.background = "transparent";
              }}
            >
              <div className="relative h-5 w-5 shrink-0">
                {dm.isBot ? (
                  <Image
                    src="/workleap-logo.svg"
                    alt="Workleap"
                    width={20}
                    height={20}
                    className="rounded"
                    unoptimized
                  />
                ) : dm.avatarUrl ? (
                  <Image
                    src={dm.avatarUrl}
                    alt={dm.name}
                    fill
                    className="rounded object-cover"
                    unoptimized
                  />
                ) : null}
                {dm.online && !dm.isBot && (
                  <div
                    className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2"
                    style={{
                      background: S.sidebarPresence,
                      borderColor: S.sidebar,
                    }}
                  />
                )}
              </div>
              <span className="truncate">{dm.name}</span>
              {dm.unread > 0 && (
                <span className="ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none text-white" style={{ background: S.mentionBadge }}>
                  {dm.unread}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* User footer with switcher */}
      <div
        className="relative flex items-center gap-2.5 px-4 py-3"
        style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
        ref={switcherRef}
      >
        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded">
          <Image
            src={activeUser.manager.avatarUrl}
            alt={activeUser.manager.name}
            fill
            className="object-cover"
            unoptimized
          />
          <div
            className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2"
            style={{
              background: S.sidebarPresence,
              borderColor: S.sidebar,
            }}
          />
        </div>
        <p
          className="min-w-0 flex-1 truncate text-[13px] font-medium"
          style={{ color: S.sidebarBright }}
        >
          {activeUser.manager.name}
        </p>
        <button
          onClick={() => setSwitcherOpen(!switcherOpen)}
          className="cursor-pointer rounded-md p-1.5 transition-colors hover:bg-white/10"
          style={{ color: S.sidebarText }}
          title="Switch user persona"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={toggle}
          className="cursor-pointer rounded-md p-1.5 transition-colors hover:bg-white/10"
          style={{ color: S.sidebarText }}
          title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {mode === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
        <Headphones
          className="h-4 w-4 shrink-0"
          style={{ color: S.sidebarText }}
        />

        {/* User switcher dropdown */}
        {switcherOpen && (
          <div
            className="absolute bottom-full left-2 right-2 mb-2 animate-in fade-in slide-in-from-bottom-2 duration-150 rounded-lg border shadow-lg z-50"
            style={{ borderColor: S.border, background: S.surface }}
          >
            <div className="py-1.5">
              <div
                className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider"
                style={{ color: S.textTer }}
              >
                Switch persona
              </div>
              {allUsers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => {
                    switchUser(user.id);
                    setSwitcherOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-sm transition-colors ${mode === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}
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
                    <p
                      className="truncate text-sm"
                      style={{ color: S.text }}
                    >
                      {user.manager.name}
                    </p>
                    <p
                      className="truncate text-[11px]"
                      style={{ color: S.textSec }}
                    >
                      {user.manager.role} · {user.manager.teamSize} report
                      {user.manager.teamSize !== 1 ? "s" : ""}
                    </p>
                  </div>
                  {user.id === activeUser.id && (
                    <Check
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: S.green }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Header() {
  const { S, mode } = useSlackTheme();
  return (
    <div
      className="flex shrink-0 items-center justify-between px-5 py-2.5"
      style={{ borderBottom: `1px solid ${S.border}`, background: S.bg }}
    >
      <div className="flex items-center gap-2">
        <Image
          src="/workleap-logo.svg"
          alt="Workleap"
          width={24}
          height={24}
          className="rounded"
          unoptimized
        />
        <span className="text-[17px] font-[900]" style={{ color: S.text }}>
          Workleap
        </span>
        <span
          className="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide"
          style={{ background: mode === "dark" ? "rgba(255,255,255,0.1)" : "#ECECEC", color: S.textSec }}
        >
          App
        </span>
      </div>
      <div className="flex items-center gap-1">
        {[Phone, Video, Search, MoreHorizontal].map((Icon, i) => (
          <button
            key={i}
            className={`rounded-lg p-2 transition-colors ${mode === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}
            style={{ color: S.textSec }}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── User message bubble ───
function UserMessage({
  text,
  time,
  userName,
  avatarUrl,
}: {
  text: string;
  time: string;
  userName: string;
  avatarUrl: string;
}) {
  const { S, mode } = useSlackTheme();
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative -mx-5 px-5 py-2 transition-colors"
      style={{ background: hovered ? S.hover : "transparent" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex gap-3">
        <div className="relative mt-0.5 h-9 w-9 shrink-0 overflow-hidden rounded-lg">
          <Image src={avatarUrl} alt={userName} fill className="object-cover" unoptimized />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-[900]" style={{ color: S.text }}>
              {userName}
            </span>
            <span className="text-[12px]" style={{ color: S.textTer }}>
              {time}
            </span>
          </div>
          <div className="mt-1 text-[15px]" style={{ color: S.text }}>
            {text}
          </div>
        </div>
      </div>

      {hovered && (
        <div
          className="absolute -top-3 right-5 flex items-center rounded-lg border shadow-sm"
          style={{ borderColor: S.border, background: S.surface }}
        >
          {["😊", "👀", "✅"].map((e) => (
            <button
              key={e}
              className={`px-2 py-1.5 text-[14px] transition-colors ${mode === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}
            >
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Bot response text with markdown-like formatting ───
function BotResponseText({ text }: { text: string }) {
  const { S } = useSlackTheme();
  // Simple markdown: *bold*, \n for line breaks, • for bullets
  const lines = text.split("\n");

  return (
    <div className="text-[15px]" style={{ color: S.text }}>
      {lines.map((line, i) => {
        // Bold text between asterisks
        const parts = line.split(/(\*[^*]+\*)/g);
        const rendered = parts.map((part, j) => {
          if (part.startsWith("*") && part.endsWith("*")) {
            return (
              <strong key={j}>{part.slice(1, -1)}</strong>
            );
          }
          return part;
        });

        return (
          <span key={i}>
            {i > 0 && <br />}
            {rendered}
          </span>
        );
      })}
    </div>
  );
}

// ─── Typing indicator ───
function TypingIndicator() {
  const { S } = useSlackTheme();
  return (
    <div className="-mx-5 px-5 py-2">
      <div className="flex gap-3">
        <div className="mt-0.5 h-9 w-9 shrink-0">
          <Image
            src="/workleap-logo.svg"
            alt="Workleap"
            width={36}
            height={36}
            className="rounded-lg"
            unoptimized
          />
        </div>
        <div className="flex items-center gap-1 pt-2">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="inline-block h-2 w-2 rounded-full"
              style={{
                background: S.textTer,
                animation: `slackTypingBounce 1.4s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
          <style>{`
            @keyframes slackTypingBounce {
              0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
              30% { transform: translateY(-4px); opacity: 1; }
            }
          `}</style>
        </div>
      </div>
    </div>
  );
}

// ─── Composer ───
function Composer({ onSend }: { onSend: (text: string) => void }) {
  const { S, mode } = useSlackTheme();
  const inputRef = useRef<HTMLDivElement>(null);

  const handleSend = useCallback(() => {
    const text = inputRef.current?.textContent ?? "";
    if (!text.trim()) return;
    onSend(text);
    if (inputRef.current) inputRef.current.textContent = "";
  }, [onSend]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  return (
    <div className="shrink-0 px-5 pb-4">
      <div className="rounded-lg border" style={{ borderColor: S.inputBorder }}>
        <div className="px-3 py-2.5">
          <div
            ref={inputRef}
            className="min-h-[20px] text-[14px] outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400"
            contentEditable
            suppressContentEditableWarning
            data-placeholder="Message Workleap"
            style={{ color: S.text }}
            onKeyDown={handleKeyDown}
          />
        </div>
        <div
          className="flex items-center justify-between px-2 py-1.5"
          style={{ borderTop: `1px solid ${S.border}` }}
        >
          <div className="flex items-center gap-0.5">
            {[Bold, Italic, Strikethrough, Link, ListOrdered, List, Code].map(
              (Icon, i) => (
                <button
                  key={i}
                  className={`rounded p-1.5 transition-colors ${mode === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}
                  style={{ color: S.textTer }}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ),
            )}
          </div>
          <div className="flex items-center gap-0.5">
            {[AtSign, Smile, Paperclip, Mic].map((Icon, i) => (
              <button
                key={i}
                className={`rounded p-1.5 transition-colors ${mode === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}
                style={{ color: S.textTer }}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
            <button
              onClick={handleSend}
              className="ml-1 cursor-pointer rounded-lg p-1.5 transition-colors"
              style={{ background: mode === "dark" ? "rgba(255,255,255,0.1)" : "#E8E8E8", color: S.textTer }}
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
