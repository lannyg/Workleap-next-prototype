import { Brain } from "lucide-react";

export function WorkprintNote({ note }: { note: string }) {
  return (
    <div className="flex gap-2.5 rounded-lg border border-signal-purple/15 bg-signal-purple/5 px-3.5 py-3">
      <Brain className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal-purple" />
      <p className="text-[13px] leading-relaxed text-signal-purple/80">
        {note}
      </p>
    </div>
  );
}
