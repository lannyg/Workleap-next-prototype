export type SignalSource =
  | "Calendar"
  | "Slack"
  | "Linear"
  | "Goals"
  | "Pulse"
  | "1:1 Notes"
  | "Recognition";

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
  relatedMembers: string[];
  generatedAt: string;
}

// --- Act-level signals ---

export const actSignals: Signal[] = [
  {
    id: "jordan-converging",
    title: "Jordan Lee",
    summary:
      "Jordan is likely overcommitted and starting to drop things.",
    whyItMatters:
      "Jordan has been consistently steady for 8 months, so a near-doubled meeting load, missed 1:1s, and an at-risk goal all at once is a real departure. Worth checking in before this compounds.",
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
      "Jordan's baseline is 14-18hrs of meetings, weekly 1:1s never missed, goals consistently on track. All three of these are deviations from their established pattern.",
    suggestedAction:
      "I'd suggest rescheduling your 1:1 with Jordan this week. Want me to find a time?",
    actionLabel: "Find a time",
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
      "Marcus and Priya have gone completely silent with each other. They normally interact daily — 9 days of zero contact is unprecedented for them.",
    whyItMatters:
      "Priya going quiet in Slack has historically correlated with something being off. This could be nothing, but the pattern is unusual enough to keep an eye on.",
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
    suggestedAction: "It might be worth exploring this gently in your 1:1s this week",
    relatedMembers: ["marcus-rivera", "priya-sharma"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "alex-commitment",
    title: "Alex Park",
    summary:
      "Just a heads up — you committed to giving Alex presentation feedback three weeks ago, and the window is closing.",
    whyItMatters:
      "Alex is 4 months in and still ramping. Commitments like this carry extra weight for newer team members, and the leadership presentation is in two weeks.",
    signalTags: ["Overdue feedback", "Presenting soon"],
    details: [
      "You committed to giving Alex presentation feedback in a 1:1 three weeks ago",
      "No follow-up recorded since then",
      "Alex is presenting to leadership in two weeks — the time window is closing",
    ],
    sources: ["1:1 Notes", "Calendar"],
    severity: "watch",
    scope: "individual",
    cardState: "active",
    workprintNote:
      "Alex is 4 months in and still ramping. Development commitments carry extra weight for newer team members.",
    suggestedAction:
      "I'd recommend blocking 30 minutes this week to review Alex's presentation. Want me to schedule it?",
    actionLabel: "Schedule review",
    relatedMembers: ["alex-park"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "pulse-clarity",
    title: "Product Team",
    summary:
      "Clarity of expectations on your team has dropped 12 points over two consecutive pulse cycles. That's a meaningful shift.",
    whyItMatters:
      "Your team was stable at 78–82 for 14 months — 66 is a real departure. This likely connects to Jordan's at-risk goal and Alex's pending feedback. Both relate to unclear expectations.",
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
      "Possible connection — Jordan's goal moved to at risk and Alex's feedback hasn't landed. Both relate to expectations. Worth addressing in team context, not just 1:1s.",
    suggestedAction:
      "It might be worth addressing expectations clarity in your next team meeting — I can help you frame talking points if you'd like",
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
      "I drafted your 1:1 agenda with Marcus. Your meeting is tomorrow.",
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
    suggestedAction: "Take a look before tomorrow. Let me know if you'd change anything",
    actionLabel: "Review agenda",
    relatedMembers: ["marcus-rivera"],
    generatedAt: "Today at 5:45am",
  },
  {
    id: "nina-recognition",
    title: "Nina Torres",
    summary:
      "I drafted a recognition message for Nina. She just shipped the test automation framework — worth acknowledging quickly.",
    whyItMatters:
      "Nina's been consistent for 3 years. Tenured team members who reliably deliver can become invisible because they're dependable. Specific recognition for a milestone like this matters for retention.",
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
    relatedMembers: ["nina-torres"],
    generatedAt: "Today at 5:45am",
  },
  {
    id: "pulse-reminders",
    title: "Product Team",
    summary:
      "I went ahead and sent pulse survey reminders to 2 team members who hadn't responded yet.",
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
