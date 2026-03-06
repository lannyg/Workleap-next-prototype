export interface TeamMember {
  id: string;
  name: string;
  role: string;
  tenure: string;
  avatarUrl: string;
  notes: string;
  baseline: {
    meetingHours?: string;
    slackActivity?: string;
    collaboration?: string;
    goalStatus?: string;
    oneOnOneAttendance?: string;
  };
  currentStatus: "alert" | "watch" | "quiet";
  statusSummary: string;
  signalTags?: string[];
}

export const manager = {
  name: "Sarah Chen",
  role: "Product Team Lead",
  avatarUrl: "https://i.pravatar.cc/80?img=47",
  teamSize: 5,
  weekContext: "Week 14 of Q1 — three weeks from major product release",
};

export const team: TeamMember[] = [
  {
    id: "jordan-lee",
    name: "Jordan Lee",
    role: "Engineer",
    tenure: "8 months",
    avatarUrl: "https://i.pravatar.cc/80?img=33",
    notes:
      "Typical meeting load 14-18hrs. Never misses 1:1s. Goals consistently on track. Has been reliable and steady.",
    baseline: {
      meetingHours: "14-18hrs/week",
      oneOnOneAttendance: "Never missed",
      goalStatus: "Consistently on track",
    },
    currentStatus: "alert",
    statusSummary:
      "Jordan may be overwhelmed and pulling back — three patterns that have never shifted together all broke at once.",
    signalTags: ["High meeting load", "Goal at risk", "Missed 1:1s"],
  },
  {
    id: "marcus-rivera",
    name: "Marcus Rivera",
    role: "Senior Engineer",
    tenure: "2 years",
    avatarUrl: "https://i.pravatar.cc/80?img=12",
    notes:
      "High meeting load is normal for him (28-34hrs/wk). Async-first. Collaborates daily with Priya.",
    baseline: {
      meetingHours: "28-34hrs/week",
      collaboration: "Daily sync with Priya Sharma",
    },
    currentStatus: "watch",
    statusSummary:
      "A key working relationship may have stalled — Marcus and Priya's daily collaboration went silent.",
    signalTags: ["Collaboration gap", "Silent 9 days"],
  },
  {
    id: "priya-sharma",
    name: "Priya Sharma",
    role: "Product Designer",
    tenure: "1.5 years",
    avatarUrl: "https://i.pravatar.cc/80?img=45",
    notes:
      "Very active in Slack normally. Goes quiet only when something is off. Collaborates daily with Marcus.",
    baseline: {
      slackActivity: "Very active — high message volume",
      collaboration: "Daily sync with Marcus Rivera",
    },
    currentStatus: "watch",
    statusSummary:
      "Priya went unusually quiet — historically this means something is off.",
    signalTags: ["Slack quiet", "Collaboration gap"],
  },
  {
    id: "alex-park",
    name: "Alex Park",
    role: "Engineer",
    tenure: "4 months",
    avatarUrl: "https://i.pravatar.cc/80?img=68",
    notes:
      "Still ramping. Sarah committed to giving them presentation feedback 3 weeks ago. Presenting to leadership in 2 weeks.",
    baseline: {
      meetingHours: "12-16hrs/week",
    },
    currentStatus: "watch",
    statusSummary:
      "You made a commitment to Alex that you haven't followed through on yet — the window is closing.",
    signalTags: ["Overdue feedback", "Presenting soon"],
  },
  {
    id: "nina-torres",
    name: "Nina Torres",
    role: "QA Lead",
    tenure: "3 years",
    avatarUrl: "https://i.pravatar.cc/80?img=44",
    notes:
      "Very tenured, reliable. Just shipped test automation framework — significant milestone.",
    baseline: {
      meetingHours: "18-22hrs/week",
    },
    currentStatus: "quiet",
    statusSummary:
      "Everything looks good. Just shipped a significant milestone.",
    signalTags: ["Milestone shipped"],
  },
];
