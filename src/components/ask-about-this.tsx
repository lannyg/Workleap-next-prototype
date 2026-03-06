"use client";

import { MessageCircle } from "lucide-react";
import type { Signal } from "@/data/signals";
import { useCommandBar } from "@/components/command-bar-context";

export function AskAboutThis({ signal }: { signal: Signal }) {
  const { open } = useCommandBar();

  return (
    <button
      onClick={() => open(signal)}
      className="group flex items-center gap-2 rounded-lg border border-dashed border-signal-purple/20 px-3 py-2 text-[12px] text-signal-purple/60 transition-all hover:border-signal-purple/40 hover:bg-signal-purple/5 hover:text-signal-purple/80"
    >
      <MessageCircle className="h-3 w-3" />
      <span>Ask about this</span>
    </button>
  );
}
