import type { SignalSource } from "@/data/signals";
import { cn } from "@/lib/utils";

const sourceConfig: Record<SignalSource, { color: string }> = {
  Calendar: { color: "bg-signal-blue/15 text-signal-blue" },
  Slack: { color: "bg-signal-purple/15 text-signal-purple" },
  Linear: { color: "bg-signal-amber/15 text-signal-amber" },
  Goals: { color: "bg-signal-coral/15 text-signal-coral" },
  Pulse: { color: "bg-signal-green/15 text-signal-green" },
  "1:1 Notes": { color: "bg-signal-purple/15 text-signal-purple" },
  Recognition: { color: "bg-signal-green/15 text-signal-green" },
  GitHub: { color: "bg-foreground/[0.06] text-foreground/60" },
};

export function SignalSourceTag({ source }: { source: SignalSource }) {
  const config = sourceConfig[source];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
        config.color
      )}
    >
      {source}
    </span>
  );
}

export function SignalSourceTags({
  sources,
}: {
  sources: SignalSource[];
}) {
  const unique = [...new Set(sources)];
  return (
    <div className="flex flex-wrap gap-1.5">
      {unique.map((source) => (
        <SignalSourceTag key={source} source={source} />
      ))}
    </div>
  );
}
