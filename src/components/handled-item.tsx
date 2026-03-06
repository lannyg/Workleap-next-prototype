import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignalSourceTag } from "@/components/signal-source-tag";
import type { HandledItem as HandledItemType } from "@/data/signals";

export function HandledSection({ items }: { items: HandledItemType[] }) {
  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-signal-green/15">
          <CheckCircle2 className="h-3 w-3 text-signal-green" />
        </div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-signal-green">
          Handled for you
        </h2>
      </div>

      <div className="rounded-xl border border-border bg-card p-1">
        {items.map((item, i) => (
          <div
            key={item.id}
            className={
              "flex items-center justify-between gap-4 rounded-lg px-4 py-3" +
              (i < items.length - 1 ? " border-b border-border" : "")
            }
          >
            <div className="flex items-center gap-3 min-w-0">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-signal-green/60" />
              <p className="text-sm text-foreground/80 truncate">
                {item.description}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <SignalSourceTag source={item.source} />
              {item.actionLabel && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-signal-green hover:text-signal-green hover:bg-signal-green/10"
                >
                  {item.actionLabel}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
