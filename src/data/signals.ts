export type SignalSource =
  | "Calendar"
  | "Slack"
  | "Linear"
  | "Goals"
  | "Pulse"
  | "1:1 Notes"
  | "Recognition";

export type SignalSeverity = "act" | "watch" | "handled";

export interface Signal {
  id: string;
  title: string;
  summary: string;
  details: string[];
  sources: SignalSource[];
  severity: SignalSeverity;
  workprintNote: string;
  suggestedAction: string;
  actionLabel?: string;
  relatedMembers: string[];
}

export interface HandledItem {
  id: string;
  description: string;
  actionLabel?: string;
  source: SignalSource;
}

export const topConcern: Signal = {
  id: "jordan-converging",
  title: "Jordan Lee — Multiple signals converging",
  summary:
    "Three independent signals shifted at once for Jordan this week, which is unusual for someone who's been consistently steady.",
  details: [
    "Meeting load jumped from a typical 16hrs to 28hrs this week — nearly double their baseline",
    "Q1 goal \"Ship checkout redesign\" moved to \"at risk\" as of Friday",
    "1:1 with you was cancelled for the second consecutive week",
    "Three blocked tickets in Linear haven't been updated in 4 days",
  ],
  sources: ["Calendar", "Goals", "Linear", "Calendar"],
  severity: "act",
  workprintNote:
    "Jordan's baseline is 14-18hrs of meetings, weekly 1:1s never missed, goals consistently on track. All three of these are deviations from their established pattern.",
  suggestedAction:
    "Reschedule your 1:1 with Jordan this week — want me to find a time?",
  actionLabel: "Find a time",
  relatedMembers: ["jordan-lee"],
};

export const emergingSignals: Signal[] = [
  {
    id: "marcus-priya-gap",
    title: "Marcus & Priya — collaboration gap",
    summary:
      "Two team members who normally work closely together have gone silent with each other.",
    details: [
      "Marcus and Priya normally interact daily on the design-eng sync — zero direct interaction in 9 days",
      "Priya went quiet in shared Slack channels — 60% drop from her 3-week average",
      "For Priya, going quiet is unusual and has historically correlated with something being off",
    ],
    sources: ["Calendar", "Slack"],
    severity: "watch",
    workprintNote:
      "Marcus and Priya collaborate daily. Priya is normally very active in Slack. Both deviations are meaningful for them.",
    suggestedAction: "Worth checking in during your 1:1s this week",
    relatedMembers: ["marcus-rivera", "priya-sharma"],
  },
  {
    id: "alex-commitment",
    title: "Alex Park — unfulfilled commitment",
    summary:
      "A development commitment you made is approaching its deadline without follow-through.",
    details: [
      "You committed to giving Alex presentation feedback in a 1:1 three weeks ago",
      "No follow-up recorded since then",
      "Alex is presenting to leadership in two weeks — the time window is closing",
    ],
    sources: ["1:1 Notes", "Calendar"],
    severity: "watch",
    workprintNote:
      "Alex is 4 months in and still ramping. Development commitments carry extra weight for newer team members.",
    suggestedAction:
      "Block 30 minutes to review Alex's presentation this week — want me to schedule it?",
    actionLabel: "Schedule review",
    relatedMembers: ["alex-park"],
  },
  {
    id: "pulse-clarity",
    title: "Team pulse — clarity of expectations dropping",
    summary:
      "A key engagement metric has declined significantly over two consecutive cycles.",
    details: [
      "\"Clarity of expectations\" dropped 12 points for the second consecutive cycle",
      "Team baseline has been stable at 78-82 for 14 months — now at 66",
      "This is anonymous team-level data, not attributed to any individual",
    ],
    sources: ["Pulse"],
    severity: "watch",
    workprintNote:
      "Possible connection — Jordan's goal moved to at risk and Alex's feedback hasn't landed. Both relate to expectations. Worth addressing in team context, not just 1:1s.",
    suggestedAction:
      "Consider addressing expectations clarity in your next team meeting",
    relatedMembers: [],
  },
];

export const handledItems: HandledItem[] = [
  {
    id: "marcus-agenda",
    description:
      "Drafted your 1:1 agenda with Marcus based on the upcoming release timeline",
    actionLabel: "Review",
    source: "Calendar",
  },
  {
    id: "nina-recognition",
    description:
      "Queued recognition for Nina's test automation framework ship",
    actionLabel: "Review & Send",
    source: "Recognition",
  },
  {
    id: "pulse-reminders",
    description:
      "Sent pulse survey reminders to 2 team members who haven't responded",
    source: "Pulse",
  },
];
