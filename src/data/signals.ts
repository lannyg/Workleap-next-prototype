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

export type InsightType = "person" | "agent-action";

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
  insightType: InsightType;
  cardState: CardState;
  workprintNote: string;
  suggestedAction: string;
  actionLabel?: string;
  todoLabel?: string;
  /** Self-contained copy for the Slack brief — includes enough context that the action (if any) makes sense without expanding. */
  slackBrief?: string;
  /** Label for the inline action link in the Slack brief. */
  slackActionLabel?: string;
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
      "Jordan's meetings nearly doubled this week, a key goal moved to at-risk, and your 1:1 was cancelled for the second week in a row. Any one of those happens — but Jordan's been steady for 8 months, so all of them shifting at once stands out.",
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
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Jordan's baseline is 14–18hrs of meetings, weekly 1:1s never missed, goals consistently on track. All three are deviations from their established pattern.",
    suggestedAction:
      "Rescheduling your 1:1 this week would be a good starting point. Want me to find a time?",
    actionLabel: "Find a time",
    todoLabel: "See what changed",
    slackBrief:
      "{handle} may be overstretched — missed 1:1s, doubled meeting load, Q1 goal at risk.",
    slackActionLabel: "Reschedule your 1:1",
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
      "Marcus and Priya haven't interacted in 9 days, and Priya's gone noticeably quiet in shared Slack channels. Could be nothing, but for two people who normally collaborate daily, it's worth keeping an eye on.",
    signalTags: ["Collaboration gap", "Slack quiet", "9-day silence"],
    details: [
      "Marcus and Priya normally interact daily on the design-eng sync — zero direct interaction in 9 days",
      "Priya went quiet in shared Slack channels — 60% drop from her 3-week average",
      "For Priya, going quiet is unusual and has historically correlated with something being off",
    ],
    sources: ["Calendar", "Slack"],
    severity: "watch",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Marcus and Priya collaborate daily. Priya is normally very active in Slack. Both deviations are meaningful for them.",
    suggestedAction: "Worth exploring gently in your 1:1s this week",
    slackBrief:
      "{marcus.rivera} and {priya.sharma}'s design-eng sync has gone quiet for 9 days.",
    relatedMembers: ["marcus-rivera", "priya-sharma"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "alex-scope-creep",
    title: "Alex Park",
    summary:
      "Alex is getting pulled into work outside his core role.",
    whyItMatters:
      "Alex is only 4 months in, but he's been showing up in meetings and Slack threads for workstreams he's not assigned to. His output on his own project has dipped as a result. Spreading thin this early can slow his ramp and blur ownership for the team.",
    signalTags: ["Off-scope work", "Ramp risk", "Output drop"],
    details: [
      "Alex joined 3 meetings this week for the payments workstream — he's not assigned to it",
      "He's been tagged in 8 Slack threads outside his project area in the last 10 days, up from 1–2 normally",
      "His commits to his own project dropped 40% over the same period",
    ],
    sources: ["Calendar", "Slack", "GitHub"],
    severity: "watch",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Alex is 4 months in and still ramping. Getting pulled into adjacent workstreams this early can fragment his focus and slow down ownership of his core area.",
    suggestedAction:
      "Worth a quick chat with Alex about how he's feeling about his workload and where his time is going",
    actionLabel: "Add to Alex's 1:1",
    slackBrief:
      "{handle} is getting pulled into off-scope work — commits down 40%, joining meetings outside his project.",
    slackActionLabel: "Add to Alex's 1:1",
    relatedMembers: ["alex-park"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "pulse-clarity",
    title: "Product Team",
    summary:
      "Clarity of expectations is declining across your team.",
    whyItMatters:
      "Your team's clarity-of-expectations score dropped to 66 after holding steady in the high 70s for over a year. That's a meaningful shift, and it lines up with some of the individual signals you're seeing this week around goals and ownership.",
    signalTags: ["Pulse survey", "2-cycle decline", "Clarity score 66"],
    details: [
      "\"Clarity of expectations\" dropped 12 points for the second consecutive cycle",
      "Team baseline has been stable at 78-82 for 14 months — now at 66",
      "This is anonymous team-level data, not attributed to any individual",
    ],
    sources: ["Pulse"],
    severity: "watch",
    scope: "team",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Possible connection — Jordan's goal moved to at risk and Alex is spreading across workstreams. Both relate to clarity of role and expectations. Worth addressing in team context, not just 1:1s.",
    suggestedAction:
      "Consider addressing expectations clarity in your next team meeting — I can help frame talking points",
    slackBrief:
      "\"Clarity of expectations\" dropped 12pts to 66 — second consecutive decline from a 14-month baseline.",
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
      "I added some talking points to your 1:1 with Marcus.",
    whyItMatters:
      "I pulled in context around the upcoming release timeline and the communication gap with Priya. Marcus tends to prefer async prep, so having this early gives him time to add his own topics.",
    signalTags: ["1:1 prep", "Release timeline"],
    details: [
      "Agenda drafted based on the upcoming release timeline",
      "Includes talking points about the collaboration gap with Priya",
    ],
    sources: ["Calendar"],
    severity: "watch",
    scope: "individual",
    insightType: "agent-action",
    cardState: "needs_review",
    workprintNote:
      "Marcus prefers async prep. Having the agenda ready early gives him time to add his own topics.",
    suggestedAction: "Take a look before tomorrow — let me know if you'd change anything",
    actionLabel: "Review agenda",
    todoLabel: "See the agenda",
    slackBrief:
      "1:1 agenda for {handle} is ready — covers release blockers and the Priya gap.",
    slackActionLabel: "Review agenda",
    relatedMembers: ["marcus-rivera"],
    generatedAt: "Today at 5:45am",
  },
  {
    id: "nina-recognition",
    title: "Nina Torres",
    summary:
      "I drafted a recognition message for Nina.",
    whyItMatters:
      "Nina just shipped the test automation framework — a multi-month effort. She's been consistently delivering for 3 years, and people like that can become invisible. A specific callout for a milestone like this goes a long way.",
    signalTags: ["Milestone shipped", "Recognition queued"],
    details: [
      "Nina shipped the test automation framework — a multi-month effort",
      "Recognition message drafted and ready to send",
    ],
    sources: ["Recognition"],
    severity: "watch",
    scope: "individual",
    insightType: "agent-action",
    cardState: "needs_review",
    workprintNote:
      "Nina has been consistent for 3 years. Recognizing major milestones is important for retention of tenured team members.",
    suggestedAction: "Review the message and send when you're ready — you can personalize it first",
    actionLabel: "Review & send",
    todoLabel: "See the message",
    slackBrief:
      "{handle} shipped the test automation framework. Recognition message drafted.",
    slackActionLabel: "Review & send",
    relatedMembers: ["nina-torres"],
    generatedAt: "Today at 5:45am",
  },
  {
    id: "pulse-reminders",
    title: "Product Team",
    summary:
      "I sent pulse survey reminders — 2 responses still outstanding.",
    whyItMatters:
      "Two team members hadn't responded yet, so I nudged them. You're watching the clarity-of-expectations trend closely, so full participation matters. Reminders like this typically get response rates to 90%+ within a day.",
    signalTags: ["Pulse survey", "Reminders sent"],
    details: [
      "Reminders sent to 2 team members who had not yet completed the pulse survey",
      "No further action needed from you",
    ],
    sources: ["Pulse"],
    severity: "watch",
    scope: "team",
    insightType: "agent-action",
    cardState: "done_by_ai",
    workprintNote:
      "Pulse response rate is at 60% — reminders typically bring it to 90%+ within 24 hours.",
    suggestedAction: "Nothing to do — already handled",
    slackBrief:
      "Pulse reminders sent to 2 non-respondents — nothing needed from you.",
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
