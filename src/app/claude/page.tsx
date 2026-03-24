"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Plus,
  Search,
  Sliders,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  FolderOpen,
  HelpCircle,
  Box,
  Code2,
  ArrowUp,
  ArrowLeftRight,
  Check,
  PenSquare,
  Pencil,
  Wand2,
  Briefcase,
  Shuffle,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,

  CheckCircle2,
  Share,
  Star,
  FileText,
  X,
} from "lucide-react";
import { useUser } from "@/components/user-context";
import { demoPhase1, demoPhase2, demoPhase3 } from "@/data/claude-demo-conversation";

// ─── Colors from real Claude dark UI ───
const BG = "rgb(38, 38, 36)";
const BORDER = "rgba(222, 220, 209, 0.15)";
const C = {
  bg: BG,
  text: "rgb(194, 192, 182)",
  textIcon: "rgb(250, 249, 245)",
  textMuted: "#908B7E",
  textFaint: "#605C52",
  hover: "rgba(255,255,255,0.05)",
  border: BORDER,
  inputBg: "rgb(48, 48, 46)",
  inputBorder: "#41413E",
  inputBorderHover: "#5B5A56",
  accent: "#D97757",
  pillBg: "rgba(255,255,255,0.06)",
  pillBorder: BORDER,
  pillText: "#B0AB9F",
  sendBg: "#CECABE",
  sendFg: BG,
};

// Anthropic fonts loaded via @font-face in globals.css
const FONT_SANS = '"Anthropic Sans", system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const FONT_SERIF = '"Anthropic Serif", Georgia, "Times New Roman", serif';


// ─── Types ───

type ToolCallStatus = "running" | "complete";

export type ToolStepType = "thinking" | "search" | "tool" | "done";

export interface ToolStep {
  type: ToolStepType;
  label: string;
  hasResult?: boolean;
}

export interface ToolCall {
  id: string;
  name: string;
  /** One-line summary shown in the collapsed header */
  description: string;
  status: ToolCallStatus;
  input?: Record<string, unknown>;
  output?: string;
  duration?: string;
  /** Steps shown inside the expanded drawer */
  steps?: ToolStep[];
}

type MessageRole = "user" | "assistant";

export interface ArtifactData {
  title: string;
  content: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  toolCalls?: ToolCall[];
  /** If present, this message opens an artifact panel instead of streaming content inline */
  artifact?: ArtifactData;
}

// ─── Page ───
export default function ClaudePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeConv, setActiveConv] = useState<string | null>(null);
  const [artifactOpen, setArtifactOpen] = useState(false);
  const [artifactData, setArtifactData] = useState<ArtifactData | null>(null);
  const [artifactStreamedChars, setArtifactStreamedChars] = useState(0);
  const [artifactDoneStreaming, setArtifactDoneStreaming] = useState(false);

  return (
    <div
      className="fixed inset-0 z-[100] flex"
      style={{ fontFamily: FONT_SANS, color: C.text, background: C.bg }}
    >
      <Sidebar
        activeConv={activeConv}
        onSelectConv={setActiveConv}
        collapsed={artifactOpen}
      />
      <Main
        messages={messages}
        setMessages={setMessages}
        activeConv={activeConv}
        setActiveConv={setActiveConv}
        onArtifactOpen={(data) => {
          setArtifactData(data);
          setArtifactOpen(true);
          setArtifactStreamedChars(0);
          setArtifactDoneStreaming(false);
        }}
        onToggleArtifact={() => {
          if (artifactData) setArtifactOpen((o) => !o);
        }}
        artifactDoneStreaming={artifactDoneStreaming}
      />
      {artifactOpen && artifactData && (
        <ArtifactPanel
          data={artifactData}
          streamedChars={artifactStreamedChars}
          setStreamedChars={setArtifactStreamedChars}
          onDoneStreaming={() => setArtifactDoneStreaming(true)}
          onClose={() => {
            setArtifactOpen(false);
          }}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════
// Sidebar
// ═══════════════════════════════════════════════

const sections = [
  { id: "chats", label: "Chats", icon: MessageSquare },
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "ask-workleap", label: "Ask Workleap", icon: HelpCircle },
  { id: "artifacts", label: "Artifacts", icon: Box },
  { id: "code", label: "Code", icon: Code2 },
];

const recents = [
  "Manager signals for engagement a...",
  "Analyzing redundancy in cultural...",
  "UI element's shifting alone intens...",
  "More like cultural nuancing best ...",
  "Labeling alternatives for program...",
];

const untitled = [
  "Links and browser navigation UX p...",
  "Static breadcrumbs and informati...",
  "Contemporary radicular diversi...",
  "",
  "Humanist font characteristics",
  "Language preference clarification",
  "Performance rating override and a...",
  "Rating scale edge case handling in...",
  "Trying to fix a word that...",
];

function Sidebar({
  activeConv,
  onSelectConv,
  collapsed,
}: {
  activeConv: string | null;
  onSelectConv: (id: string | null) => void;
  collapsed?: boolean;
}) {
  const { activeUser, switchUser, allUsers } = useUser();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!switcherOpen) return;
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setSwitcherOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [switcherOpen]);

  // Collapsed state — icon-only sidebar
  if (collapsed) {
    return (
      <div
        className="flex w-[52px] shrink-0 flex-col items-center transition-all duration-300"
        style={{ background: C.bg, borderRight: `1px solid ${C.border}` }}
      >
        <div className="pt-3 pb-4">
          <ClaudeLogo size={20} />
        </div>
        <div className="flex flex-col items-center gap-1">
          {[Plus, Search, Sliders].map((Icon, i) => (
            <button
              key={i}
              className="rounded-lg p-2 transition-colors"
              style={{ color: C.textIcon }}
              onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-col items-center gap-1">
          {sections.map((s) => (
            <button
              key={s.id}
              className="rounded-lg p-2 transition-colors"
              style={{ color: C.textIcon }}
              onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <s.icon className="h-4 w-4" />
            </button>
          ))}
        </div>
        <div className="mt-auto pb-3">
          <div className="relative h-7 w-7 overflow-hidden rounded-full">
            <Image
              src={activeUser.manager.avatarUrl}
              alt={activeUser.manager.name}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex w-[300px] shrink-0 flex-col transition-all duration-300"
      style={{ background: C.bg, borderRight: `1px solid ${C.border}` }}
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-2 pt-3 pb-6">
        <div className="flex items-center px-2 py-1">
          <ClaudeWordmark />
        </div>
        <SidebarBtn>
          <PenSquare className="h-4 w-4" />
        </SidebarBtn>
      </div>

      {/* ── Actions ── */}
      <div className="px-1 pb-1">
        {[
          { icon: Plus, label: "New chat" },
          { icon: Search, label: "Search" },
          { icon: Sliders, label: "Customize" },
        ].map((a) => (
          <SidebarRow key={a.label} icon={a.icon} label={a.label} />
        ))}
      </div>

      {/* ── Sections ── */}
      <div className="px-1 pt-4">
        {sections.map((s) => (
          <button
            key={s.id}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-[5px] text-[14px] transition-colors"
            style={{ color: C.text }}
            onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <s.icon className="h-4 w-4" style={{ color: C.textIcon }} />
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      {/* ── Conversations ── */}
      <div className="flex-1 overflow-y-auto px-1 pt-2">
        <SectionLabel>Recents</SectionLabel>
        {recents.map((t, i) => (
          <ConvRow key={`r-${i}`} title={t} id={`r-${i}`} active={activeConv === `r-${i}`} onSelect={onSelectConv} />
        ))}
        <SectionLabel className="mt-2">Untitled</SectionLabel>
        {untitled.map((t, i) => (
          <ConvRow key={`u-${i}`} title={t} id={`u-${i}`} active={activeConv === `u-${i}`} onSelect={onSelectConv} />
        ))}
      </div>

      {/* ── User footer ── */}
      <div
        className="relative flex items-center gap-2.5 px-3 py-3"
        style={{ borderTop: `1px solid ${C.border}` }}
        ref={ref}
      >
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
          <p className="truncate text-[13px] font-medium" style={{ color: C.text }}>
            {activeUser.manager.name}
          </p>
          <p className="truncate text-[11px]" style={{ color: C.textMuted }}>
            Pro plan
          </p>
        </div>
        <button
          onClick={() => setSwitcherOpen(!switcherOpen)}
          className="rounded-md p-1.5 transition-colors"
          style={{ color: C.textMuted }}
          onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
        </button>

        {switcherOpen && (
          <div
            className="absolute bottom-full left-2 right-2 z-50 mb-2 rounded-xl border shadow-lg"
            style={{ borderColor: C.border, background: C.inputBg }}
          >
            <div className="py-1.5">
              <div
                className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider"
                style={{ color: C.textFaint }}
              >
                Switch persona
              </div>
              {allUsers.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    switchUser(u.id);
                    setSwitcherOpen(false);
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2 text-sm transition-colors"
                  onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full">
                    <Image src={u.manager.avatarUrl} alt={u.manager.name} fill className="object-cover" unoptimized />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm" style={{ color: C.text }}>{u.manager.name}</p>
                    <p className="truncate text-[11px]" style={{ color: C.textMuted }}>
                      {u.manager.role} · {u.manager.teamSize} report{u.manager.teamSize !== 1 ? "s" : ""}
                    </p>
                  </div>
                  {u.id === activeUser.id && (
                    <Check className="h-3.5 w-3.5 shrink-0" style={{ color: C.accent }} />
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

// ── Small sidebar helpers ──

function SidebarBtn({ children }: { children: React.ReactNode }) {
  return (
    <button
      className="rounded-lg p-2 transition-colors"
      style={{ color: C.textIcon }}
      onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {children}
    </button>
  );
}

function SidebarRow({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
}) {
  return (
    <button
      className="flex w-full items-center gap-3 rounded-lg px-2 py-[5px] text-[14px] transition-colors"
      style={{ color: C.text }}
      onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      <Icon className="h-4 w-4" style={{ color: C.textIcon }} />
      <span>{label}</span>
    </button>
  );
}

function SectionLabel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`px-3 pb-0.5 pt-1 text-[12px] font-medium ${className}`}
      style={{ color: "rgb(156, 154, 146)" }}
    >
      {children}
    </div>
  );
}

function ConvRow({
  title,
  id,
  active,
  onSelect,
}: {
  title: string;
  id: string;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      onClick={() => onSelect(id)}
      className="flex w-full items-center rounded-lg px-2 py-[5px] text-[13px] transition-colors"
      style={{
        color: active ? C.text : C.textMuted,
        background: active ? C.hover : "transparent",
        minHeight: title ? undefined : "22px",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = "transparent";
      }}
    >
      <span className="truncate">{title || "\u00A0"}</span>
    </button>
  );
}

// ═══════════════════════════════════════════════
// Main content — empty state or chat
// ═══════════════════════════════════════════════

function Main({
  messages,
  setMessages,
  activeConv,
  setActiveConv,
  onArtifactOpen,
  onToggleArtifact,
  artifactDoneStreaming,
}: {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  activeConv: string | null;
  setActiveConv: (id: string | null) => void;
  onArtifactOpen: (data: ArtifactData) => void;
  onToggleArtifact: () => void;
  artifactDoneStreaming: boolean;
}) {
  const { activeUser } = useUser();
  const firstName = activeUser.manager.name.split(" ")[0];
  const [inputValue, setInputValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [inputValue]);

  // ── Streaming state ──
  const [streamQueue, setStreamQueue] = useState<ChatMessage[]>([]);
  const [streamPhase, setStreamPhase] = useState<
    "idle" | "tool-loading" | "streaming" | "waiting-artifact" | "done"
  >("idle");
  const [streamedChars, setStreamedChars] = useState(0);
  const streamTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The message currently being streamed (next assistant msg from queue)
  const currentStreamMsg =
    streamQueue.length > 0 && streamQueue[0].role === "assistant" && !streamQueue[0].artifact
      ? streamQueue[0]
      : null;

  // The message with tool calls currently loading (could be artifact or normal)
  const currentToolLoadingMsg =
    streamQueue.length > 0 && streamQueue[0].role === "assistant"
      ? streamQueue[0]
      : null;

  // Drive the streaming sequence — only triggers when phase returns to idle
  useEffect(() => {
    if (streamPhase !== "idle") return;
    if (streamQueue.length === 0) return;

    const next = streamQueue[0];
    if (next.role === "user") {
      setMessages((prev) => [...prev, next]);
      setStreamQueue((q) => q.slice(1));
      return;
    }

    // Assistant message — start tool-loading phase if it has tool calls
    if (next.toolCalls && next.toolCalls.length > 0) {
      setStreamPhase("tool-loading");
      const delay = next.toolCalls[0].steps
        ? next.toolCalls[0].steps.length * 350
        : 1500;
      if (streamTimerRef.current) clearTimeout(streamTimerRef.current);
      streamTimerRef.current = setTimeout(() => {
        streamTimerRef.current = null;
        if (next.artifact) {
          // This is an artifact message — open the panel, commit msg to chat, wait
          onArtifactOpen(next.artifact);
          setMessages((prev) => [...prev, next]);
          setStreamPhase("waiting-artifact");
        } else if (next.content) {
          setStreamPhase("streaming");
          setStreamedChars(0);
        } else {
          // Tool calls only, no content — commit and move on
          setMessages((prev) => [...prev, next]);
          setStreamQueue((q) => q.slice(1));
          setStreamPhase("idle");
        }
      }, delay);
    } else if (next.artifact) {
      // Artifact without tool calls
      onArtifactOpen(next.artifact);
      setMessages((prev) => [...prev, next]);
      setStreamPhase("waiting-artifact");
    } else if (next.content) {
      setStreamPhase("streaming");
      setStreamedChars(0);
    } else {
      setMessages((prev) => [...prev, next]);
      setStreamQueue((q) => q.slice(1));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streamPhase, streamQueue.length]);

  // Wait for artifact to finish streaming before advancing
  useEffect(() => {
    if (streamPhase !== "waiting-artifact") return;
    if (!artifactDoneStreaming) return;
    setStreamQueue((q) => q.slice(1));
    setStreamPhase("idle");
  }, [streamPhase, artifactDoneStreaming]);

  // Character-by-character streaming
  useEffect(() => {
    if (streamPhase !== "streaming" || !currentStreamMsg) return;
    const fullLen = currentStreamMsg.content.length;
    if (streamedChars >= fullLen) {
      setMessages((prev) => [...prev, currentStreamMsg]);
      setStreamQueue((q) => q.slice(1));
      setStreamPhase("idle");
      setStreamedChars(0);
      return;
    }

    const chunkSize = Math.floor(Math.random() * 9) + 4;
    const timer = setTimeout(
      () => setStreamedChars((c) => Math.min(c + chunkSize, fullLen)),
      12
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streamPhase, streamedChars, currentStreamMsg]);

  // Track which demo phase we're in
  const [demoPhase, setDemoPhase] = useState<"initial" | "awaiting-context" | "awaiting-action" | "done">("initial");

  const handleSend = () => {
    if (!inputValue.trim()) return;
    const text = inputValue.trim();
    setInputValue("");
    if (!activeConv) setActiveConv("active");

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };

    if (demoPhase === "initial") {
      // Phase 1: User asks about the review → resolve user/review → ask for context
      const scripted = demoPhase1.map((msg, i) =>
        i === 0 ? { ...msg, content: text } : msg
      );
      setStreamQueue(scripted);
      setDemoPhase("awaiting-context");
    } else if (demoPhase === "awaiting-context") {
      // Phase 2: User provides context (any input) → gather data → artifact → follow-up
      setStreamQueue([userMsg, ...demoPhase2]);
      setDemoPhase("awaiting-action");
    } else if (demoPhase === "awaiting-action" && text.toLowerCase().includes("push")) {
      // Phase 3: User says "push" → confirm submission with link
      setStreamQueue([userMsg, ...demoPhase3]);
      setDemoPhase("done");
    } else {
      // Generic — just add the user message
      setStreamQueue([userMsg]);
    }
  };

  const isStreaming = streamPhase !== "idle" || streamQueue.length > 0;
  const hasMessages = messages.length > 0 || currentStreamMsg !== null;

  return (
    <div
      className="flex flex-1 flex-col"
      style={{ background: C.bg }}
    >
      {/* Top bar (shown when in chat) */}
      {hasMessages && (
        <div
          className="flex shrink-0 items-center justify-between px-4 py-2"
          style={{ borderBottom: `1px solid ${C.border}` }}
        >
          <button
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors"
            style={{ color: C.text }}
            onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            Claude 4 Sonnet
            <ChevronDown className="h-3 w-3" style={{ color: C.textFaint }} />
          </button>
          <div className="flex items-center gap-1">
            {[Share, Star].map((Icon, i) => (
              <button
                key={i}
                className="rounded-lg p-2 transition-colors"
                style={{ color: C.textMuted }}
                onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      {hasMessages ? (
        <>
          <MessageList
            messages={messages}
            streamingMsg={currentStreamMsg}
            toolLoadingMsg={streamPhase === "tool-loading" ? currentToolLoadingMsg : null}
            streamPhase={streamPhase}
            streamedChars={streamedChars}
            isStreaming={isStreaming}
            onToggleArtifact={onToggleArtifact}
          />
          {/* Composer pinned to bottom in chat mode */}
          <div className="shrink-0 px-4 pb-4">
            <div className="mx-auto max-w-[620px]">
              <ComposerBox
                inputValue={inputValue}
                setInputValue={setInputValue}
                textareaRef={textareaRef}
                handleSend={handleSend}
                placeholder="Reply to Claude..."
              />
            </div>
          </div>
        </>
      ) : (
        /* Empty state — everything shifted up ~140px from true centre */
        <div className="flex flex-1 flex-col items-center justify-center px-6" style={{ paddingBottom: 140 }}>
          <div className="flex w-full max-w-[620px] flex-col items-center gap-8">
            {/* Project badge */}
            <div
              className="flex items-center gap-2 rounded-full px-3 py-1 text-[13px]"
              style={{
                background: C.pillBg,
                border: `1px solid ${C.pillBorder}`,
                color: C.pillText,
              }}
            >
              <Image
                src="/workleap-logo.svg"
                alt="Workleap"
                width={14}
                height={14}
                className="rounded-sm"
                unoptimized
              />
              <span>Workleap</span>
            </div>

            {/* Greeting */}
            <h1
              className="flex items-center gap-3 text-[40px]"
              style={{ color: "rgb(194, 192, 182)", fontFamily: FONT_SERIF, fontWeight: 290 }}
            >
              <ClaudeLogo size={40} />
              {firstName} returns!
            </h1>

            {/* Input */}
            <div className="w-full">
              <ComposerBox
                inputValue={inputValue}
                setInputValue={setInputValue}
                textareaRef={textareaRef}
                handleSend={handleSend}
                placeholder="How can I help you today?"
              />
            </div>

            {/* Quick actions */}
            <div className="flex items-center gap-2">
              {[
                { icon: Pencil, label: "Create" },
                { icon: Wand2, label: "Write" },
                { icon: Briefcase, label: "Career chat" },
                { icon: Shuffle, label: "Claude's choice" },
              ].map((a) => (
                <button
                  key={a.label}
                  className="flex items-center gap-1.5 rounded-[6px] border px-3.5 py-[7px] text-[13px] transition-colors"
                  style={{ borderColor: C.pillBorder, color: C.text }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = C.pillBg;
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.borderColor = C.pillBorder;
                  }}
                >
                  <a.icon className="h-3.5 w-3.5" />
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════
// Composer input box (shared between empty + chat states)
// ═══════════════════════════════════════════════

function ComposerBox({
  inputValue,
  setInputValue,
  textareaRef,
  handleSend,
  placeholder,
}: {
  inputValue: string;
  setInputValue: (v: string) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  handleSend: () => void;
  placeholder: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div
      className="rounded-2xl border transition-colors"
      style={{
        background: C.inputBg,
        borderColor: focused ? C.inputBorderHover : C.inputBorder,
      }}
      onMouseEnter={(e) => {
        if (!focused) e.currentTarget.style.borderColor = C.inputBorderHover;
      }}
      onMouseLeave={(e) => {
        if (!focused) e.currentTarget.style.borderColor = C.inputBorder;
      }}
    >
      <div className="px-4 pt-4 pb-3">
        <textarea
          ref={textareaRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={placeholder}
          rows={2}
          className="w-full resize-none bg-transparent text-[15px] outline-none claude-input"
          style={{ color: C.text, caretColor: C.text }}
        />
      </div>
      <div className="flex items-center justify-between px-3 pb-3">
        <button
          className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
          style={{ color: C.textFaint }}
          onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <Plus className="h-[18px] w-[18px]" />
        </button>
        <div className="flex items-center gap-2">
          <button
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[12px] transition-colors"
            style={{ color: C.textMuted }}
            onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <span className="font-medium">Sonnet 4.6</span>
            <span style={{ color: C.textFaint }}>Extended</span>
            <ChevronDown className="ml-0.5 h-3 w-3" style={{ color: C.textFaint }} />
          </button>
          <button
            onClick={handleSend}
            className="flex h-[30px] w-[30px] items-center justify-center rounded-full transition-opacity"
            style={{
              background: inputValue.trim() ? C.sendBg : C.pillBg,
              color: inputValue.trim() ? C.sendFg : C.textFaint,
            }}
          >
            <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// Message list
// ═══════════════════════════════════════════════

function MessageList({
  messages,
  streamingMsg,
  toolLoadingMsg,
  streamPhase,
  streamedChars,
  isStreaming,
  onToggleArtifact,
}: {
  messages: ChatMessage[];
  streamingMsg: ChatMessage | null;
  toolLoadingMsg: ChatMessage | null;
  streamPhase: string;
  streamedChars: number;
  isStreaming: boolean;
  onToggleArtifact: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Scroll to follow new content without jumping past the start
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      300;
    if (isNearBottom) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, streamedChars, streamPhase]);

  // Currently showing something in-progress?
  const hasInProgress = streamingMsg || toolLoadingMsg;

  // All committed + in-progress messages
  const allMessages = hasInProgress
    ? [...messages, (streamingMsg || toolLoadingMsg)!]
    : messages;

  const lastAssistantIdx = allMessages.reduce(
    (acc, msg, i) => (msg.role === "assistant" ? i : acc),
    -1
  );

  return (
    <div className="flex-1 overflow-y-auto" ref={scrollRef}>
      <div className="mx-auto max-w-[620px] px-4 py-6">
        {/* Committed messages */}
        {messages.map((msg, i) =>
          msg.role === "user" ? (
            <UserMessage key={msg.id} content={msg.content} />
          ) : (
            <AssistantMessage
              key={msg.id}
              content={msg.content}
              toolCalls={msg.toolCalls}
              artifact={msg.artifact}
              toolCallsLoading={false}
              isLast={!hasInProgress && i === lastAssistantIdx && !isStreaming}
              showActions={!hasInProgress && i === lastAssistantIdx && !isStreaming}
              onToggleArtifact={onToggleArtifact}
            />
          )
        )}

        {/* Tool-loading for artifact message (no inline streaming) */}
        {toolLoadingMsg && !streamingMsg && (
          <AssistantMessage
            key={toolLoadingMsg.id + "-loading"}
            content=""
            toolCalls={toolLoadingMsg.toolCalls}
            toolCallsLoading={true}
            isLast={true}
            showActions={false}
          />
        )}

        {/* Currently streaming assistant message (non-artifact) */}
        {streamingMsg && (
          <AssistantMessage
            key={streamingMsg.id + "-streaming"}
            content={streamingMsg.content.slice(0, streamedChars)}
            toolCalls={streamingMsg.toolCalls}
            toolCallsLoading={streamPhase === "tool-loading"}
            isLast={true}
            showActions={false}
          />
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// User message bubble
// ═══════════════════════════════════════════════

function UserMessage({ content }: { content: string }) {
  return (
    <div className="mb-6 flex justify-end">
      <div
        className="max-w-[85%] rounded-[12px] px-5 py-3 text-[15px]"
        style={{
          background: "rgb(20, 20, 19)",
          color: C.text,
        }}
      >
        {content}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// Assistant message
// ═══════════════════════════════════════════════

function AssistantMessage({
  content,
  toolCalls,
  artifact,
  toolCallsLoading,
  isLast,
  showActions,
  onToggleArtifact,
}: {
  content: string;
  toolCalls?: ToolCall[];
  artifact?: ArtifactData;
  toolCallsLoading?: boolean;
  isLast?: boolean;
  showActions?: boolean;
  onToggleArtifact?: () => void;
}) {
  return (
    <div className="mb-6">
      {/* Tool calls — summary line that expands */}
      {toolCalls?.map((tc) => (
        <ToolCallBlock
          key={tc.id}
          toolCall={tc}
          isLoading={!!toolCallsLoading}
        />
      ))}

      {/* Artifact card (shown inline in chat when message has artifact) */}
      {artifact && !toolCallsLoading && (
        <ArtifactCard title={artifact.title} onClick={onToggleArtifact} />
      )}

      {/* Response text */}
      {content && (
        <div
          className="claude-prose text-[16px] leading-relaxed"
          style={{ color: "#EFEEEA", fontFamily: FONT_SERIF }}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>
      )}

      {/* Action bar — only at the very end when streaming is complete */}
      {showActions && content && (
        <div className="mt-3 flex items-center gap-1">
          {[Copy, ThumbsUp, ThumbsDown, RotateCcw].map((Icon, i) => (
            <button
              key={i}
              className="rounded-lg p-1.5 transition-colors"
              style={{ color: C.textFaint }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = C.textMuted)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = C.textFaint)
              }
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      )}

      {/* Claude sparkle — only at the very end of the conversation */}
      {isLast && (
        <div className="mt-4">
          {toolCallsLoading ? (
            <ClaudeLoadingIcon size={24} />
          ) : (
            <ClaudeLogo size={24} />
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════
// MCP Tool call block (expandable)
// ═══════════════════════════════════════════════

function ToolCallBlock({
  toolCall,
  isLoading,
}: {
  toolCall: ToolCall;
  isLoading?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mb-3">
      {/* Summary line — collapsible */}
      <button
        onClick={() => !isLoading && setExpanded(!expanded)}
        className="flex items-center gap-1.5 text-[14px] transition-colors"
        style={{
          color: C.textMuted,
          cursor: isLoading ? "default" : "pointer",
        }}
        onMouseEnter={(e) => {
          if (!isLoading) e.currentTarget.style.color = C.text;
        }}
        onMouseLeave={(e) => {
          if (!isLoading) e.currentTarget.style.color = C.textMuted;
        }}
      >
        <span
          className={isLoading ? "tool-call-pulse" : ""}
        >
          {toolCall.description}
        </span>
        {!isLoading && (
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 transition-transform duration-200"
            style={{
              transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
            }}
          />
        )}
      </button>

      {/* Expanded step-by-step drawer */}
      {expanded && toolCall.steps && (
        <div className="mt-2 mb-3 space-y-1 pl-1">
          {toolCall.steps.map((step, i) => (
            <ToolStepRow key={i} step={step} />
          ))}
        </div>
      )}
    </div>
  );
}

function ToolStepRow({ step }: { step: ToolStep }) {
  const iconMap: Record<ToolStepType, React.ReactNode> = {
    thinking: (
      <svg className="h-4 w-4 shrink-0" style={{ color: C.textFaint }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    search: (
      <Search className="h-4 w-4 shrink-0" style={{ color: C.textFaint }} />
    ),
    tool: (
      <div
        className="h-3 w-3 shrink-0 rounded-full"
        style={{ background: C.textFaint, marginLeft: 2, marginRight: 2 }}
      />
    ),
    done: (
      <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: C.textFaint }} />
    ),
  };

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center gap-2.5 py-0.5">
        {iconMap[step.type]}
        <span
          className="text-[14px]"
          style={{
            color: step.type === "thinking" ? C.text : C.textMuted,
          }}
        >
          {step.label}
        </span>
      </div>
      {step.hasResult && (
        <div className="ml-[26px]">
          <span
            className="inline-block rounded border px-2 py-0.5 text-[12px]"
            style={{
              borderColor: C.border,
              color: C.textMuted,
              background: C.pillBg,
            }}
          >
            Result
          </span>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════
// Artifact card (shown inline in chat)
// ═══════════════════════════════════════════════

function ArtifactCard({ title, onClick }: { title: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group/artifact-block mb-3 flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-xl border px-4 py-3 text-left transition-colors"
      style={{
        borderColor: C.border,
        background: "rgba(255,255,255,0.03)",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.03)")}
    >
      {/* Tilted document thumbnail */}
      <div className="relative flex w-[68px] shrink-0 items-end">
        <div
          className="absolute right-2 flex h-[71px] w-[52px] flex-1 items-start justify-center overflow-hidden rounded-t-lg border pt-4 transition-transform duration-300 ease-out will-change-transform -rotate-[0.1rad] translate-y-[40px] group-hover/artifact-block:scale-[1.035] group-hover/artifact-block:-rotate-[0.065rad] group-hover/artifact-block:duration-400 group-hover/artifact-block:ease-[cubic-bezier(0,0.9,0.5,1.35)]"
          style={{
            borderColor: C.border,
            background: `linear-gradient(to bottom, ${C.bg}, transparent)`,
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="currentColor"
            viewBox="0 0 256 256"
            style={{ color: C.textMuted }}
          >
            <path d="M212.24,83.76l-56-56A6,6,0,0,0,152,26H56A14,14,0,0,0,42,40V216a14,14,0,0,0,14,14H200a14,14,0,0,0,14-14V88A6,6,0,0,0,212.24,83.76ZM158,46.48,193.52,82H158ZM200,218H56a2,2,0,0,1-2-2V40a2,2,0,0,1,2-2h90V88a6,6,0,0,0,6,6h50V216A2,2,0,0,1,200,218Zm-34-82a6,6,0,0,1-6,6H96a6,6,0,0,1,0-12h64A6,6,0,0,1,166,136Zm0,32a6,6,0,0,1-6,6H96a6,6,0,0,1,0-12h64A6,6,0,0,1,166,168Z" />
          </svg>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-medium" style={{ color: "#EFEEEA" }}>
          {title}
        </p>
        <p className="text-[12px]" style={{ color: C.textMuted }}>
          Document artifact
        </p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0" style={{ color: C.textFaint }} />
    </button>
  );
}

// ═══════════════════════════════════════════════
// Artifact panel (right flyout — 50% viewport)
// ═══════════════════════════════════════════════

function ArtifactPanel({
  data,
  streamedChars,
  setStreamedChars,
  onDoneStreaming,
  onClose,
}: {
  data: ArtifactData;
  streamedChars: number;
  setStreamedChars: React.Dispatch<React.SetStateAction<number>>;
  onDoneStreaming: () => void;
  onClose: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const fullLen = data.content.length;
  const isDone = streamedChars >= fullLen;

  // Stream content into artifact
  useEffect(() => {
    if (isDone) {
      onDoneStreaming();
      return;
    }
    const chunkSize = Math.floor(Math.random() * 9) + 4;
    const timer = setTimeout(
      () => setStreamedChars((c) => Math.min(c + chunkSize, fullLen)),
      12
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streamedChars, isDone, fullLen]);

  // Auto-scroll the artifact panel
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < 200;
    if (isNearBottom) {
      container.scrollTop = container.scrollHeight;
    }
  }, [streamedChars]);

  const visibleContent = data.content.slice(0, streamedChars);

  return (
    <div
      className="flex w-[50vw] shrink-0 flex-col"
      style={{
        background: C.bg,
        borderLeft: `1px solid ${C.border}`,
      }}
    >
      {/* Header */}
      <div
        className="flex shrink-0 items-center justify-between px-5 py-3"
        style={{ borderBottom: `1px solid ${C.border}` }}
      >
        <div className="flex items-center gap-3">
          <FileText className="h-4 w-4" style={{ color: C.accent }} />
          <span className="text-[14px] font-medium" style={{ color: "#EFEEEA" }}>
            {data.title}
          </span>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 transition-colors"
          style={{ color: C.textMuted }}
          onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-8 py-6" ref={scrollRef}>
        <div
          className="claude-prose text-[16px] leading-relaxed"
          style={{ color: "#EFEEEA", fontFamily: FONT_SERIF }}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{visibleContent}</ReactMarkdown>
        </div>
        {!isDone && (
          <div className="mt-4">
            <ClaudeLoadingIcon size={20} />
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// Claude wordmark SVG (sidebar header)
// ═══════════════════════════════════════════════

function ClaudeWordmark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 68 16"
      className="h-4 flex-shrink-0"
      height={16}
      fill={C.textIcon}
      aria-label="Claude"
    >
      <path d="M7.98 15.73C6.50667 15.73 5.17667 15.4367 3.99 14.85C2.81 14.2567 1.88 13.4167 1.2 12.33C0.526669 11.2367 0.190002 9.96334 0.190002 8.51001C0.190002 7.01001 0.526669 5.67334 1.2 4.50001C1.87334 3.32668 2.8 2.41668 3.98 1.77001C5.16667 1.11668 6.49334 0.790009 7.96 0.790009C8.88667 0.790009 9.81667 0.896676 10.75 1.11001C11.69 1.32334 12.5033 1.64001 13.19 2.06001V5.36001H12.29C12.05 4.22668 11.5867 3.36334 10.9 2.77001C10.2133 2.17668 9.24 1.88001 7.98 1.88001C6.85334 1.88001 5.91334 2.15334 5.16 2.70001C4.40667 3.24001 3.84667 3.98334 3.48 4.93001C3.12 5.87001 2.94 6.94668 2.94 8.16001C2.94 9.37334 3.14667 10.4733 3.56 11.46C3.97334 12.44 4.57667 13.2167 5.37 13.79C6.16334 14.3567 7.11 14.64 8.21 14.64C8.97667 14.64 9.63667 14.4733 10.19 14.14C10.75 13.8 11.2167 13.3533 11.59 12.8C11.97 12.2467 12.3367 11.5667 12.69 10.76H13.63L12.99 14.43C12.35 14.8567 11.5733 15.18 10.66 15.4C9.75334 15.62 8.86 15.73 7.98 15.73ZM15.15 14.63C15.4833 14.5833 15.7433 14.53 15.93 14.47C16.1167 14.41 16.2633 14.3167 16.37 14.19C16.4767 14.0567 16.53 13.8733 16.53 13.64V2.96001L15.15 2.31001V1.65001L18.12 0.26001H18.91V13.64C18.91 13.8733 18.9633 14.0567 19.07 14.19C19.1767 14.3167 19.3233 14.41 19.51 14.47C19.6967 14.53 19.96 14.5833 20.3 14.63V15.5H15.15V14.63ZM24.44 15.73C23.8867 15.73 23.39 15.6167 22.95 15.39C22.51 15.1567 22.1667 14.8367 21.92 14.43C21.68 14.0233 21.56 13.5567 21.56 13.03C21.56 12.2633 21.7967 11.6233 22.27 11.11C22.75 10.5967 23.47 10.2033 24.43 9.93001L27.87 8.96001V7.56001C27.87 6.85334 27.7033 6.31668 27.37 5.95001C27.0433 5.58334 26.5633 5.40001 25.93 5.40001C25.37 5.40001 24.93 5.57668 24.61 5.93001C24.2967 6.27668 24.14 6.75668 24.14 7.37001V8.35001H22.47C22.2833 8.23001 22.1367 8.06334 22.03 7.85001C21.93 7.63668 21.88 7.40334 21.88 7.15001C21.88 6.67668 22.06 6.24001 22.42 5.84001C22.78 5.43334 23.2633 5.11334 23.87 4.88001C24.4833 4.64668 25.16 4.53001 25.9 4.53001C26.8133 4.53001 27.5933 4.67334 28.24 4.96001C28.8933 5.24668 29.39 5.66668 29.73 6.22001C30.0767 6.77334 30.25 7.43668 30.25 8.21001V13.5C30.25 13.7333 30.29 13.9133 30.37 14.04C30.45 14.1667 30.5867 14.2667 30.78 14.34C30.98 14.4133 31.2633 14.4767 31.63 14.53V15.39C31.0967 15.5967 30.5633 15.7 30.03 15.7C29.4367 15.7 28.9567 15.56 28.59 15.28C28.23 15 28.0067 14.6 27.92 14.08C27.44 14.62 26.9067 15.03 26.32 15.31C25.7333 15.59 25.1067 15.73 24.44 15.73ZM25.62 14.13C26.0067 14.13 26.3967 14.0433 26.79 13.87C27.1833 13.69 27.5433 13.4433 27.87 13.13V9.87001L25.43 10.61C24.9233 10.7567 24.5433 10.99 24.29 11.31C24.0433 11.6233 23.92 12.0267 23.92 12.52C23.92 12.8267 23.9933 13.1033 24.14 13.35C24.2867 13.59 24.49 13.78 24.75 13.92C25.01 14.06 25.3 14.13 25.62 14.13ZM36.56 15.73C35.48 15.73 34.68 15.4467 34.16 14.88C33.6467 14.3133 33.39 13.53 33.39 12.53V6.91001L32.01 6.37001V5.70001L34.98 4.53001H35.77V12.12C35.77 12.7533 35.9233 13.2233 36.23 13.53C36.5433 13.8367 37.0133 13.99 37.64 13.99C38.0533 13.99 38.4833 13.8967 38.93 13.71C39.3833 13.5167 39.8 13.27 40.18 12.97V6.91001L38.8 6.37001V5.70001L41.77 4.53001H42.56V12.91C42.56 13.17 42.6133 13.37 42.72 13.51C42.8333 13.65 42.9833 13.7533 43.17 13.82C43.3567 13.88 43.6167 13.9333 43.95 13.98V14.84L40.97 15.69H40.18V13.96C39.6667 14.4933 39.0867 14.9233 38.44 15.25C37.8 15.57 37.1733 15.73 36.56 15.73ZM49.61 15.73C48.7367 15.73 47.9567 15.51 47.27 15.07C46.5833 14.6233 46.0467 14.02 45.66 13.26C45.28 12.5 45.09 11.66 45.09 10.74C45.09 9.56668 45.3167 8.51001 45.77 7.57001C46.2233 6.63001 46.8733 5.89001 47.72 5.35001C48.5733 4.80334 49.5767 4.53001 50.73 4.53001C51.0767 4.53001 51.43 4.56668 51.79 4.64001C52.15 4.70668 52.4967 4.81001 52.83 4.95001V2.96001L51.45 2.31001V1.65001L54.42 0.26001H55.21V12.91C55.21 13.17 55.2633 13.37 55.37 13.51C55.4833 13.65 55.6333 13.7533 55.82 13.82C56.0067 13.88 56.2667 13.9333 56.6 13.98V14.84L53.62 15.69H52.83V14.39C52.3833 14.8167 51.8867 15.1467 51.34 15.38C50.7933 15.6133 50.2167 15.73 49.61 15.73ZM50.6 14.12C50.9867 14.12 51.3733 14.0467 51.76 13.9C52.1467 13.7467 52.5033 13.5367 52.83 13.27V6.38001C52.2567 5.92001 51.6167 5.69001 50.91 5.69001C50.1767 5.69001 49.5567 5.89001 49.05 6.29001C48.55 6.68334 48.1767 7.21334 47.93 7.88001C47.69 8.54668 47.57 9.28334 47.57 10.09C47.57 10.8567 47.6767 11.5433 47.89 12.15C48.11 12.7567 48.4467 13.2367 48.9 13.59C49.3533 13.9433 49.92 14.12 50.6 14.12ZM62.93 15.73C61.9433 15.73 61.0533 15.4967 60.26 15.03C59.4733 14.5567 58.8567 13.9033 58.41 13.07C57.9633 12.2367 57.74 11.3 57.74 10.26C57.74 9.18001 57.9667 8.20334 58.42 7.33001C58.88 6.45668 59.51 5.77334 60.31 5.28001C61.1167 4.78001 62.0167 4.53001 63.01 4.53001C63.77 4.53001 64.4667 4.68668 65.1 5.00001C65.7333 5.31334 66.2567 5.76001 66.67 6.34001C67.09 6.92001 67.37 7.59001 67.51 8.35001L60.14 10.66C60.3333 11.62 60.7267 12.38 61.32 12.94C61.92 13.4933 62.67 13.77 63.57 13.77C64.31 13.77 64.9767 13.5733 65.57 13.18C66.17 12.78 66.7 12.18 67.16 11.38L67.93 11.63C67.7633 12.4433 67.44 13.16 66.96 13.78C66.4867 14.4 65.9 14.88 65.2 15.22C64.5067 15.56 63.75 15.73 62.93 15.73ZM64.95 8.03001C64.8567 7.55668 64.6933 7.14001 64.46 6.78001C64.2267 6.42001 63.94 6.14001 63.6 5.94001C63.2667 5.74001 62.9033 5.64001 62.51 5.64001C62.01 5.64001 61.57 5.79334 61.19 6.10001C60.8167 6.40001 60.5267 6.83001 60.32 7.39001C60.1133 7.95001 60.01 8.60001 60.01 9.34001C60.01 9.46668 60.0133 9.56334 60.02 9.63001L64.95 8.03001Z" />
    </svg>
  );
}

// ═══════════════════════════════════════════════
// Claude loading icon (animated arrows)
// ═══════════════════════════════════════════════

function ClaudeLoadingIcon({ size = 24 }: { size?: number }) {
  return (
    <div
      className="claude-sprite-container"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 900"
        fill={C.accent}
        xmlns="http://www.w3.org/2000/svg"
        className="claude-sprite-svg"
        style={{ width: size, height: size * 9 }}
      >
        <path d="m44.724 38.665 8.894-3.265 8.894 1.352 5.588 7.745-1.956 11.57-6.147 5.833h-14.11l-4.423-4.06-1.164-5.83 1.164-7.512zM48.35 133c.36.48 2.65 3.434 3.75 4.85v-14.7l1.45-3.55 2.75-.6h1.25l.75.6c.167.767.5 2.34.5 2.5s.3 2.067.45 3l-.65 3.9-1.35 6.9-.5 3.75 2.5-3.3 4.65-6.65 2.25-2.4 2.4.2 1.9.25.55 2.45.3 3c-.267.817-.84 2.47-1 2.55s-1.767 3.667-2.55 5.45l-1.8 3.25-.85 2.1 2.95-.55 4.25-1.55 2.4-.65 3.8 1.3 1.55 1.45.25 2.1-.4 1.05-3.95 2-4 .8-2.6.5-1.3.6 3.9.2h3.65l3.15.95 1.15 1.05.55 1.45-.55 1.9-1.15.95-1.6.35-1.2-.35-5.65-1.25-4.35-.95-1.65-.15-.25.4 1.05 1 2.25 2.4 3.35 3.1 2.4 1.75.4 1.5-.2 1.85-.7.4h-1.45l-2.8-2.25-2.65-2.05-2.6-1.95-1.7-.95 1.15 1.7 3.55 5.1.35 2.3-.9 2.3-1.05 1.05-3.1.45-2-2.85-2.1-3.05-2.8-4.65-.85 2.95-1.05 4.6c-.45 1.534-1.37 4.62-1.45 4.7s-.933.834-1.35 1.2l-2.35.3-1.75-1.3-.5-1c.25-.883.75-2.67.75-2.75s.767-3.2 1.15-4.75l1.1-4.2h-.35l-3 3.5L41.3 173l-1.4 1.35-2.45-.7-.8-1.05-.2-1.15 1.3-2.2 1.55-1.8 1.6-2.15 2.15-3.25.65-1.05-3.8 1.45-3.25 1.35-3.55 1.95-2.25.55-1.5-.55-1.7-.9-.15-1.05.3-.8c.667-1 2.02-3.01 2.1-3.05s2.067-1.55 3.05-2.3l2.55-1.5 3.95-1.9.85-.45-.4-.3-3.25-.2c-1.533-.183-4.65-.55-4.85-.55s-2.583-.1-3.75-.15l-2.7-.4-1.75-.5-.6-1.65.35-.9 1.4-.5 1.85-.6c.717-.066 2.17-.2 2.25-.2.1 0 3.8.25 4.25.35.36.08 2.217.034 3.1 0l2.95-.35v-.4l-1.1-.9-.85-1.05-2.9-2.25-6.9-5.4-1.1-.8-.45-1.75.35-.9 2-1.55 1.25-.2 3.1 1.4 4.65 2.2 1.95.9.95.45.45-.45v-.75l-.8-1.6-1.7-3.8-1.4-3.75.2-1.55.9-1.35 3.4-.7 2.5 1.55.6 1.45c1.217 1.917 3.74 5.87 4.1 6.35M27.5 227.7l9.85 5.85-4.1-9.3-2.35-5.8-.4-3.5 1.45-2.1 3-1.55 2.4 2.05 2.7 3.85 1.95 4.15 4.5 10.2 2.95 5.3 2.05-3.3V222.2l.35-8 .5-2.6 1-2.35 2.35-1.35 2.1-.5.9 2.6 1.1 3.35-1.1 6.3v13.05l1.45 2.85 5.05-7.25 6-9 1.45-.85 2.45-.55 2.45 1.4 1.55 1.35-2.6 6.7-4.95 9.5-4.2 7.15.5.5 5.65-1.2 10.35-2.65 2.75-.5 2 .5 2 .95.55 2.4-.95 1.8-5.75 3.7-5.35 1.2-4.55 1.25L71.4 253l3.15.85 8.15 1.1 4.75.45 2.05 2 .95 2.1-.95 1.75-2.9 2-3.9-1.15-6.2-1.55-4.7-1.05h-5.55l3 3.3 3.4 3.25 4.9 4.65 3.75 3.05.65 1.45v1.95l-1.25 1.05-2.45 1.45-4.75-4.45-5.25-5.45-4.45-3.7.7 1.85 6.15 10.3.9 1.8.25 3.15-.6 1.55-1.95 1.25-4.05-5.25-6.1-8.15-4.75-5.7-1.25 13.45-1.4 6.1-3.25 2.45-1.95-.6-1-2.3 1-8.8.3-5.55-.3-4.75-2.35 2.9-5.6 7.4-3.75 5.25-3.25 1.75-2.75-1-1.3-1.3 4.5-7.2 2.2-3.3 4.35-8.55v-.7l-3.75 1.55-2.25 1.5-4.5 2.4-5.8 3.45-3.4.75-2.1-1.05-.75-1.4.75-2.8.75-1.35 6.8-3.45 12.3-7.2.75-1.2H36.2l-8.15.55-10.55-.55-4.3.55-1.95-.55-1.65-2.25v-1.55l2.2-1.7 6.25-.55 10-.6 5.5-.7 2.1-.65-6.85-3.45-5.5-2.95-8.85-4.5-1.25-2.85v-4.9l.6-1 5.05-1.2 3.35.7zm-7.878 138.799 19.675-11.033.325-.966-.325-.539h-.973l-3.297-.2-11.243-.301-9.73-.401-9.46-.502-2.378-.501L0 349.097l.216-1.455 2-1.354 2.865.251 6.324.451 9.514.652 6.865.402L38 349.097h1.622l.216-.652-.54-.401-.433-.402-9.838-6.67-10.649-7.021-5.567-4.062-2.973-2.056-1.514-1.906-.648-4.212 2.702-3.009 3.676.25.919.251 3.73 2.859 7.946 6.168 10.378 7.623 1.514 1.254.609-.411.093-.291-.703-1.154-5.621-10.18-6-10.381-2.703-4.313-.703-2.558c-.272-1.073-.432-1.961-.432-3.059l3.081-4.213 1.73-.551 4.162.551 1.73 1.505 2.594 5.917 4.163 9.278 6.486 12.638 1.892 3.761 1.027 3.461.378 1.053h.649v-.602l.54-7.121.974-8.726.972-11.234.325-3.16 1.567-3.811 3.136-2.056 2.432 1.153 2 2.859-.27 1.855-1.19 7.724-2.324 12.086-1.513 8.124h.864l1.028-1.053 4.108-5.416 6.865-8.626 3.026-3.41 3.568-3.762 2.27-1.805h4.325l3.135 4.714-1.406 4.865-4.432 5.617-3.676 4.764-5.27 7.061-3.27 5.677.293.469.788-.068 11.892-2.557 6.432-1.154 7.676-1.304 3.46 1.605.378 1.655-1.352 3.36-8.216 2.006-9.621 1.956-14.328 3.373-.159.128.187.277 6.462.585 2.756.151h6.757l12.595.952 3.297 2.157L100 360.13l-.324 2.056-5.081 2.558-6.811-1.605-15.946-3.812-5.46-1.354h-.756v.452l4.54 4.463 8.379 7.523 10.432 9.729.54 2.407-1.35 1.906-1.406-.201-9.19-6.92-3.567-3.11-8-6.77h-.54v.702l1.837 2.708 9.784 14.694.487 4.514-.703 1.454-2.54.903-2.757-.502-5.784-8.074-5.892-9.027-4.757-8.124-.574.362-2.831 30.229-1.298 1.555L47.405 400l-2.54-1.906-1.352-3.11 1.352-6.168 1.621-8.024 1.298-6.369 1.189-7.924.726-2.647-.064-.177-.58.097-5.974 8.193L34 384.252l-7.19 7.673-1.729.702-2.973-1.554.27-2.759 1.676-2.457L34 373.219l6-7.873 3.95-4.646-.1-.45-.234-.096-26.427 17.228-4.703.601-2.054-1.905.27-3.11.974-1.003zm0 100 19.675-11.033.325-.966-.325-.539h-.973l-3.297-.2-11.243-.301-9.73-.401-9.46-.502-2.378-.501L0 449.097l.216-1.455 2-1.354 2.865.251 6.324.451 9.514.652 6.865.402L38 449.097h1.622l.216-.652-.54-.401-.433-.402-9.838-6.67-10.649-7.021-5.567-4.062-2.973-2.056-1.514-1.906-.648-4.212 2.702-3.009 3.676.25.919.251 3.73 2.859 7.946 6.168 10.378 7.623 1.514 1.254.609-.411.093-.291-.703-1.154-5.621-10.18-6-10.381-2.703-4.313-.703-2.558c-.272-1.073-.432-1.961-.432-3.059l3.081-4.213 1.73-.551 4.162.551 1.73 1.505 2.594 5.917 4.163 9.278 6.486 12.638 1.892 3.761 1.027 3.461.378 1.053h.649v-.602l.54-7.121.974-8.726.972-11.234.325-3.16 1.567-3.811 3.136-2.056 2.432 1.153 2 2.859-.27 1.855-1.19 7.724-2.324 12.086-1.513 8.124h.864l1.028-1.053 4.108-5.416 6.865-8.626 3.026-3.41 3.568-3.762 2.27-1.805h4.325l3.135 4.714-1.406 4.865-4.432 5.617-3.676 4.764-5.27 7.061-3.27 5.677.293.469.788-.068 11.892-2.557 6.432-1.154 7.676-1.304 3.46 1.605.378 1.655-1.352 3.36-8.216 2.006-9.621 1.956-14.328 3.373-.159.128.187.277 6.462.585 2.756.151h6.757l12.595.952 3.297 2.157L100 460.13l-.324 2.056-5.081 2.558-6.811-1.605-15.946-3.812-5.46-1.354h-.756v.452l4.54 4.463 8.379 7.523 10.432 9.729.54 2.407-1.35 1.906-1.406-.201-9.19-6.92-3.567-3.11-8-6.77h-.54v.702l1.837 2.708 9.784 14.694.487 4.514-.703 1.454-2.54.903-2.757-.502-5.784-8.074-5.892-9.027-4.757-8.124-.574.362-2.831 30.229-1.298 1.555L47.405 500l-2.54-1.906-1.352-3.11 1.352-6.168 1.621-8.024 1.298-6.369 1.189-7.924.726-2.647-.064-.177-.58.097-5.974 8.193L34 484.252l-7.19 7.673-1.729.702-2.973-1.554.27-2.759 1.676-2.457L34 473.219l6-7.873 3.95-4.646-.1-.45-.234-.096-26.427 17.228-4.703.601-2.054-1.905.27-3.11.974-1.003zM30.25 529.6l7.2 3.799-1.7-4.049-5.3-11.451-.2-1.6.2-2.9 4.45-2 2.55 2.25 4.2 7.1 3.75 7.501 2.1 5.049 2.05 3.35 1.9-2.85V521.95l.45-8.951 1.4-3.5 1.75-1.5 2.4-.45.65.9 1.4 4.55c-.117 1.967-.4 5.97-.6 6.25s-.283 7.184-.3 10.601l.3 2.65 1.05 2.899h.4l4.1-6.049 3.85-5.451 3.25-5 2.45-.9h1.7l1.15.6 2.05 1.9L77.45 526l-5.55 10.149-3.6 6.351-.8 1.599.8.351 3.95-.75 7.35-1.95 4.95-1.3 2.2-.351 1.85.351 1.7.75.7 2.05v1.5l-1.2 1.299-5.55 3.451-5 1.349c-1.9.484-5.73 1.461-5.85 1.5-.12.04-1.383.417-2 .601l3.7.7 9.65 1.25 2 .25 1.85 1.199 1.45 1.95.45 1-1.45 2.401-2.8 1.399-4.05-.699-9.05-2.25-2-.351c-1.05-.166-3.17-.5-3.25-.5h-1.8l1.4 1.601 1.95 1.949 5.25 5.051c1.85 1.6 5.56 4.81 5.6 4.85.04.039.883.983 1.3 1.45l.25 1.65-.65 2.35-2.2 1.199-.95-.1-2-1.599-2.2-2.1c-1.05-1.017-3.15-3.07-3.15-3.15s-.933-.934-1.4-1.351l-3.55-3.3-2.2-1.849 1.15 2.5 3.05 4.75 2.95 5.099c.233.684.7 2.091.7 2.25 0 .161.2 1.767.3 2.551l-.4 1.65-1.8 1.25-1.85-2.05-3.3-4.551-6.1-8.1-3.05-4.099h-.85l-.9 9.449-1.65 10.101-3.6 2.399-1.8-.85-.6-2.299.9-9.351v-5.35l-.3-4.099-4.25 4.949-4.35 6.351-2.55 3.45-3.1 2-2.6-.85-1.85-1.15 1.85-3.151 4.15-6.65 2.95-6.249 1.8-3.65-4.4 1.549-4.5 2.601-7.05 4.6-2.95.75-2.2-.75-1.2-1.5 1.2-4.3 17.35-9.45 2.75-2.151H11.7L9.6 550.9l-.4-1.2 2.5-1.7 6.1-.85 9.35-.5 6.05-.551 3.05-.649-3.05-1.351-6.05-3.05-11-5.65-2.75-1.5-.55-2.049v-4.551L13.4 526l5.7-1.801 4.2 1zM46.9 632.149c.783 1.184 2.35 3.68 2.35 4.2l2.5-2.85v-20.3l.9-2.85 1.45-1.95 3.5-1 1.8 5.15v2.35l-1 9.9v6.9l1.5 4.2 2.95-4.2 7.15-10.5 1.9-2.25 2.95-1 1.9.6 2.25 1.85-1.15 3.7-1.1 3.5-4.85 8.3-4.05 8.25H70l7.85-1.75 6.8-1.75 3.1-.5 2.75 1.15.55 2.2-.55 1.45-3.65 2.9-2.6 1.4-2.6 1.05-5.7 1.6-4.7 1.4 6.85.75 8.75 1.1 2 1.55 1.65 2.7-1.15 2.25-3.5 1.2-9.9-2.1-4.7-.85-5.2-.5 1.1 1.35 4.75 4.45 7.1 6.5 2.65 2.65v2.9l-1.5 1.55-2.05.5-2.8-2.05-4.05-4.1-4.55-4.7-3.05-2.35.65 1.4 5.05 7.95 1.9 3.85.65 3.65-1.1 1.85-1.45.85-1.5-1.9-5.4-6.5-5.75-7.95-2.15-2.25-.95 9.25-1.85 10.45-3.4 2.15-1.75-.45-.85-2.15.35-5.05.5-10.7-.1-3.5-3.45 3.85-6.05 8.4-2 3.1-3 1.35-2.5-.8-1.7-1.15 5.25-9.25 3.95-7.35 1.8-3.05-3.25 1.15-12.95 7.6-3.25.8-2.2-.35-1.25-2.05 1.25-4.1 1.9-.8 11.15-6 4.4-2.6 3.1-1.75-2.15-.75h-15.9l-6.15.75-3.05-2.15-1.05-2.25 2.95-1.8 8.4-.8 9.45-.7 6.15-.8-6.85-3.4-11.35-5.8-4.65-2.85-1.15-5.3 1.15-2.75 5.55-1.35 5.6 1.35 7.8 5.1 4.55 2.95-3.4-8.05-3.4-7.5v-3.05l.8-1.7 3.6-1.95 2.4 1.95 2.85 3.95 3.65 7.65zm.95 100.1 4.1 5.15v-3.8l.25-9.4v-1.6l1.35-2.95 3.15-.7 1.05.15.85 1.15.55 4.9-.3 2.05-1.6 9-.6 3.6 2.95-4.1 5.55-7.1 1-1.2 3.35.25 1.2.45.55 5.25-.4 1.5-2.7 5.7-3 6 1.2-.4 4.9-1.3 2.55-.75h1.75l3 1 1.5 1.45v2.1l-.35 1.05-3.85 2.2-4 .65-3.9 1.1 3.3.4h4.3l3.4.65.75.85.35 2.5-.35 1.4-2.7.95-5.75-1.3-4.75-1.15-2.1-.3-.3.4 1.7 1.85 4.7 4.65 2.7 1.95.25 1.65-.25 1.9h-2.1l-1.3-1.05-3.15-2.5-3.25-2.25-2-1.35 1.45 2.45 2.95 4.2.55 1.3v2l-1 1.95-1.6.6-2.6.3-2.25-3.2-3.1-5.2-1.35-1.95-.45.9-1.05 5.9-1.7 5.2-.9 1.2-2.55.45-2.45-1.65.35-2.55 1.65-6.3.65-3.8-.65.85-3.55 4.5-3.4 4.05h-1.45l-1.8-.7-.45-1.65.45-1.7 2.45-3 2.9-3.95 1.05-1.7v-.35l-1.25.35-3.5 1.5-2.8 1.1-4.7 2.25h-.85l-2.7-1.4-.3-.85.3-1.35 1.75-2.35 3.25-2.45 2.45-1.65 5.2-2.55-4.1-.5-7.45-.35-2.05-.4-2.35-.3-.95-.4-.55-1.8.55-.85 2.5-.9 1.25-.15 4.3.15h5.15l2.5-.25.2-.3-2.25-1.7-5.35-4.45-4.7-3.8-.9-1.65v-1.25l1.25-1.25 1.2-.8 1.8.35 2.7 1.4 4 1.55 2.5 1.4.75-.6-.25-1.1-3-6.75-.45-1.8.95-2.85 3.7-.5 2.15 1.1 2.45 4.6zm1.05 101.1 5.5 2.85 1.05-1.95 1.55-.9 1.95.35 1.45 1.5 1.15 1.85.5 2.1 1.45-1.2 1.05-.55h1.95l1.6 2.8.6 1.25-.6 3.05-1.6 3 .2.9 2.4 1.2 2.05 2v.5l-1.85 3.4-2.8 2 3.1 3.65-.9 1.65-2.9 1.9-3.1-.4-.65.4-.15 2.7-3.75 1.35-2.4-1.35-3.25 2.65-1.6-.55-2-3.6-1.15 1.5-2.15 1.65-2.3-.55-.75-2.6.75-4.35-4.4.9-3.95-2v-1.8l3.1-3.45-2.05-.65-2.2-2.95v-2.4l3.45-3-2.3-4.35 1.05-3 1.25-.9 5.3 1.5.75-3.7 2.3-2.4z" />
      </svg>
    </div>
  );
}

// ═══════════════════════════════════════════════
// Claude sparkle/asterisk logo
// ═══════════════════════════════════════════════

function ClaudeLogo({ size = 24, color }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="m19.6 66.5 19.7-11 .3-1-.3-.5h-1l-3.3-.2-11.2-.3L14 53l-9.5-.5-2.4-.5L0 49l.2-1.5 2-1.3 2.9.2 6.3.5 9.5.6 6.9.4L38 49.1h1.6l.2-.7-.5-.4-.4-.4L29 41l-10.6-7-5.6-4.1-3-2-1.5-2-.6-4.2 2.7-3 3.7.3.9.2 3.7 2.9 8 6.1L37 36l1.5 1.2.6-.4.1-.3-.7-1.1L33 25l-6-10.4-2.7-4.3-.7-2.6c-.3-1-.4-2-.4-3l3-4.2L28 0l4.2.6L33.8 2l2.6 6 4.1 9.3L47 29.9l2 3.8 1 3.4.3 1h.7v-.5l.5-7.2 1-8.7 1-11.2.3-3.2 1.6-3.8 3-2L61 2.6l2 2.9-.3 1.8-1.1 7.7L59 27.1l-1.5 8.2h.9l1-1.1 4.1-5.4 6.9-8.6 3-3.5L77 13l2.3-1.8h4.3l3.1 4.7-1.4 4.9-4.4 5.6-3.7 4.7-5.3 7.1-3.2 5.7.3.4h.7l12-2.6 6.4-1.1 7.6-1.3 3.5 1.6.4 1.6-1.4 3.4-8.2 2-9.6 2-14.3 3.3-.2.1.2.3 6.4.6 2.8.2h6.8l12.6 1 3.3 2 1.9 2.7-.3 2-5.1 2.6-6.8-1.6-16-3.8-5.4-1.3h-.8v.4l4.6 4.5 8.3 7.5L89 80.1l.5 2.4-1.3 2-1.4-.2-9.2-7-3.6-3-8-6.8h-.5v.7l1.8 2.7 9.8 14.7.5 4.5-.7 1.4-2.6 1-2.7-.6-5.8-8-6-9-4.7-8.2-.5.4-2.9 30.2-1.3 1.5-3 1.2-2.5-2-1.4-3 1.4-6.2 1.6-8 1.3-6.4 1.2-7.9.7-2.6v-.2H49L43 72l-9 12.3-7.2 7.6-1.7.7-3-1.5.3-2.8L24 86l10-12.8 6-7.9 4-4.6-.1-.5h-.3L17.2 77.4l-4.7.6-2-2 .2-3 1-1 8-5.5Z"
        fill={color ?? C.accent}
      />
    </svg>
  );
}
