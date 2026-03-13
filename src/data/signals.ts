export type SignalSource =
  | "Calendar"
  | "Slack"
  | "Linear"
  | "Goals"
  | "Pulse"
  | "1:1 Notes"
  | "Recognition"
  | "GitHub";

export type SignalSeverity = "act" | "watch";

export type CardState = "active" | "needs_review" | "done_by_ai";

export interface Signal {
  id: string;
  title: string;
  summary: string;
  whyItMatters: string;
  signalTags: string[];
  details: string[];
  sources: SignalSource[];
  severity: SignalSeverity;
  scope: "individual" | "team";
  cardState: CardState;
  workprintNote: string;
  suggestedAction: string;
  actionLabel?: string;
  todoLabel?: string;
  relatedMembers: string[];
  generatedAt: string;
}

// --- Act-level signals ---

export const actSignals: Signal[] = [
  {
    id: "jordan-converging",
    title: "Jordan Lee",
    summary:
      "Jordan may be stretched too thin right now.",
    whyItMatters:
      "Jordan's been consistently steady for 8 months, so all three shifting at once is a real departure from their baseline. Individually these happen — together they suggest it's worth checking in before things compound.",
    signalTags: ["High meeting load", "Goal at risk", "Missed 1:1s", "Blocked tickets"],
    details: [
      "Meeting load jumped from a typical 16hrs to 28hrs this week — nearly double their baseline",
      "Q1 goal \"Ship checkout redesign\" moved to \"at risk\" as of Friday",
      "1:1 with you was cancelled for the second consecutive week",
      "Three blocked tickets in Linear haven't been updated in 4 days",
    ],
    sources: ["Calendar", "Goals", "Linear"],
    severity: "act",
    scope: "individual",
    cardState: "active",
    workprintNote:
      "Jordan's baseline is 14–18hrs of meetings, weekly 1:1s never missed, goals consistently on track. All three are deviations from their established pattern.",
    suggestedAction:
      "Rescheduling your 1:1 this week would be a good starting point. Want me to find a time?",
    actionLabel: "Find a time",
    todoLabel: "See what changed",
    relatedMembers: ["jordan-lee"],
    generatedAt: "Today at 6:00am",
  },
];

// --- Watch-level signals ---

export const watchSignals: Signal[] = [
  {
    id: "marcus-priya-gap",
    title: "Marcus & Priya",
    summary:
      "Marcus and Priya may have a communication gap forming.",
    whyItMatters:
      "Their design-eng sync has gone completely quiet, and Priya's dropped 60% in shared Slack channels. Could be a workflow change, but the pattern is unusual enough to keep an eye on.",
    signalTags: ["Collaboration gap", "Slack quiet", "9-day silence"],
    details: [
      "Marcus and Priya normally interact daily on the design-eng sync — zero direct interaction in 9 days",
      "Priya went quiet in shared Slack channels — 60% drop from her 3-week average",
      "For Priya, going quiet is unusual and has historically correlated with something being off",
    ],
    sources: ["Calendar", "Slack"],
    severity: "watch",
    scope: "individual",
    cardState: "active",
    workprintNote:
      "Marcus and Priya collaborate daily. Priya is normally very active in Slack. Both deviations are meaningful for them.",
    suggestedAction: "Worth exploring gently in your 1:1s this week",
    relatedMembers: ["marcus-rivera", "priya-sharma"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "alex-scope-creep",
    title: "Alex Park",
    summary:
      "Alex is getting pulled into work outside his core role.",
    whyItMatters:
      "Alex is 4 months in and still building expertise in his area. Spreading thin this early can slow his ramp and blur ownership lines for the team.",
    signalTags: ["Off-scope work", "Ramp risk", "Output drop"],
    details: [
      "Alex joined 3 meetings this week for the payments workstream — he's not assigned to it",
      "He's been tagged in 8 Slack threads outside his project area in the last 10 days, up from 1–2 normally",
      "His commits to his own project dropped 40% over the same period",
    ],
    sources: ["Calendar", "Slack", "GitHub"],
    severity: "watch",
    scope: "individual",
    cardState: "active",
    workprintNote:
      "Alex is 4 months in and still ramping. Getting pulled into adjacent workstreams this early can fragment his focus and slow down ownership of his core area.",
    suggestedAction:
      "Worth a quick chat with Alex about how he's feeling about his workload and where his time is going",
    actionLabel: "Talk to Alex",
    relatedMembers: ["alex-park"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "pulse-clarity",
    title: "Product Team",
    summary:
      "Clarity of expectations is declining across your team.",
    whyItMatters:
      "Your team held steady at 78–82 for 14 months. Hitting 66 is a real departure, and it may connect to other signals this week — Jordan's at-risk goal and Alex's blurred ownership lines both touch on expectations.",
    signalTags: ["Pulse survey", "2-cycle decline", "Clarity score 66"],
    details: [
      "\"Clarity of expectations\" dropped 12 points for the second consecutive cycle",
      "Team baseline has been stable at 78-82 for 14 months — now at 66",
      "This is anonymous team-level data, not attributed to any individual",
    ],
    sources: ["Pulse"],
    severity: "watch",
    scope: "team",
    cardState: "active",
    workprintNote:
      "Possible connection — Jordan's goal moved to at risk and Alex is spreading across workstreams. Both relate to clarity of role and expectations. Worth addressing in team context, not just 1:1s.",
    suggestedAction:
      "Consider addressing expectations clarity in your next team meeting — I can help frame talking points",
    relatedMembers: [],
    generatedAt: "Today at 6:00am",
  },
];

// --- Done by AI / Needs review signals ---

export const handledSignals: Signal[] = [
  {
    id: "marcus-agenda",
    title: "Marcus Rivera",
    summary:
      "Your 1:1 agenda with Marcus is ready.",
    whyItMatters:
      "Covers release blockers and the collaboration gap with Priya. Marcus prefers async prep, so getting this to him early gives him time to add his own topics.",
    signalTags: ["1:1 prep", "Release timeline"],
    details: [
      "Agenda drafted based on the upcoming release timeline",
      "Includes talking points about the collaboration gap with Priya",
    ],
    sources: ["Calendar"],
    severity: "watch",
    scope: "individual",
    cardState: "needs_review",
    workprintNote:
      "Marcus prefers async prep. Having the agenda ready early gives him time to add his own topics.",
    suggestedAction: "Take a look before tomorrow — let me know if you'd change anything",
    actionLabel: "Review agenda",
    todoLabel: "See the agenda",
    relatedMembers: ["marcus-rivera"],
    generatedAt: "Today at 5:45am",
  },
  {
    id: "nina-recognition",
    title: "Nina Torres",
    summary:
      "Nina's recognition message is ready to send.",
    whyItMatters:
      "Nina's been consistent for 3 years — tenured people who reliably deliver can become invisible. Specific recognition for a milestone like this matters for retention.",
    signalTags: ["Milestone shipped", "Recognition queued"],
    details: [
      "Nina shipped the test automation framework — a multi-month effort",
      "Recognition message drafted and ready to send",
    ],
    sources: ["Recognition"],
    severity: "watch",
    scope: "individual",
    cardState: "needs_review",
    workprintNote:
      "Nina has been consistent for 3 years. Recognizing major milestones is important for retention of tenured team members.",
    suggestedAction: "Review the message and send when you're ready — you can personalize it first",
    actionLabel: "Review & send",
    todoLabel: "See the message",
    relatedMembers: ["nina-torres"],
    generatedAt: "Today at 5:45am",
  },
  {
    id: "pulse-reminders",
    title: "Product Team",
    summary:
      "Pulse survey reminders sent — 2 responses outstanding.",
    whyItMatters:
      "You're watching the clarity-of-expectations trend, so full participation matters. Reminders typically bring it to 90%+ within 24 hours.",
    signalTags: ["Pulse survey", "Reminders sent"],
    details: [
      "Reminders sent to 2 team members who had not yet completed the pulse survey",
      "No further action needed from you",
    ],
    sources: ["Pulse"],
    severity: "watch",
    scope: "team",
    cardState: "done_by_ai",
    workprintNote:
      "Pulse response rate is at 60% — reminders typically bring it to 90%+ within 24 hours.",
    suggestedAction: "Nothing to do — already handled",
    relatedMembers: [],
    generatedAt: "Yesterday at 11:30pm",
  },
];

// All signals combined
export const allSignals: Signal[] = [
  ...actSignals,
  ...watchSignals,
  ...handledSignals,
];
