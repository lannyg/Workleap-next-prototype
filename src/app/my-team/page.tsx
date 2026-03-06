import { TeamTriageList } from "@/components/team-triage-list";
import { HandledSection } from "@/components/handled-item";
import { handledItems } from "@/data/signals";
import { Separator } from "@/components/ui/separator";

export default function MyTeamPage() {
  return (
    <div className="mx-auto max-w-4xl px-8 py-10">
      {/* Page header */}
      <header className="mb-8 animate-entrance">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Good morning, Sarah
        </h1>
        <p className="mt-1 text-base text-muted-foreground">
          Monday, March 17
        </p>
        <p className="mt-3 text-sm text-foreground/60">
          Here&apos;s what needs your attention this week.
        </p>
      </header>

      {/* People-first triage */}
      <TeamTriageList />

      <div className="animate-entrance" style={{ animationDelay: "600ms" }}>
        <Separator className="my-8 bg-border" />

        {/* Handled for you */}
        <HandledSection items={handledItems} />
      </div>
    </div>
  );
}
