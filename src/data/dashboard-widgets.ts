// Mock data for dashboard widget modules

export interface EngagementHighlight {
  label: string;
  score: number;
  previousScore: number;
  /** 12-month trend data for sparkline */
  trend: number[];
}

export interface EngagementData {
  overallScore: number; // 0-100
  previousScore: number;
  trend: "up" | "down" | "stable";
  lastSurveyDate: string;
  participation: number; // percentage
  /** 12-month trend for overall engagement */
  overallTrend: number[];
  highlights: EngagementHighlight[];
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  recentChange: string; // notable trend description
}

export interface PerformanceReview {
  cycleName: string;
  deadline: string;
  daysRemaining: number;
  totalReviews: number;
  managerReviewsToWrite: number; // YOUR action items — ready for you to write
  members: {
    memberId: string;
    name: string;
    status: "ready_for_manager" | "in_progress" | "not_started" | "complete";
  }[];
}

export interface OneOnOneSchedule {
  memberId: string;
  memberName: string;
  memberAvatarUrl: string;
  memberRole: string;
  nextDate: string | null; // null = not scheduled
  lastDate: string | null;
  frequency: string;
  daysSinceLastMeeting: number | null;
  isOverdue: boolean;
  agendaItems: number;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

export const engagementData: EngagementData = {
  overallScore: 74,
  previousScore: 71,
  trend: "up",
  lastSurveyDate: "Mar 10",
  participation: 100,
  overallTrend: [65, 66, 67, 68, 69, 70, 70, 71, 71, 72, 73, 74],
  highlights: [
    { label: "Wellness", score: 71, previousScore: 64, trend: [58, 59, 60, 61, 60, 62, 63, 64, 64, 66, 68, 71] },
    { label: "Personal growth", score: 62, previousScore: 68, trend: [70, 71, 72, 72, 71, 70, 69, 68, 67, 65, 64, 62] },
    { label: "Recognition", score: 80, previousScore: 74, trend: [68, 69, 70, 71, 72, 73, 74, 74, 76, 77, 78, 80] },
    { label: "Relationship with manager", score: 88, previousScore: 85, trend: [82, 83, 83, 84, 84, 85, 85, 85, 86, 86, 87, 88] },
    { label: "Happiness", score: 76, previousScore: 73, trend: [70, 70, 71, 71, 72, 72, 73, 73, 74, 74, 75, 76] },
    { label: "Feedback", score: 69, previousScore: 72, trend: [74, 75, 75, 74, 74, 73, 73, 72, 72, 71, 70, 69] },
    { label: "Alignment", score: 82, previousScore: 81, trend: [78, 79, 79, 80, 80, 80, 81, 81, 81, 81, 82, 82] },
    { label: "Satisfaction", score: 73, previousScore: 70, trend: [66, 67, 67, 68, 68, 69, 70, 70, 71, 71, 72, 73] },
    { label: "Ambassadorship", score: 77, previousScore: 76, trend: [74, 74, 75, 75, 75, 76, 76, 76, 76, 76, 77, 77] },
    { label: "Relationship with peers", score: 85, previousScore: 84, trend: [82, 82, 83, 83, 83, 84, 84, 84, 84, 84, 85, 85] },
  ],
  sentimentBreakdown: {
    positive: 3,
    neutral: 1,
    negative: 1,
  },
  recentChange: "Wellness improved +7pts after flexible hours policy",
};

export const performanceReview: PerformanceReview = {
  cycleName: "Q1 2026 Review",
  deadline: "March 28, 2026",
  daysRemaining: 12,
  totalReviews: 5,
  managerReviewsToWrite: 2,
  members: [
    { memberId: "marcus-rivera", name: "Marcus Rivera", status: "ready_for_manager" },
    { memberId: "nina-torres", name: "Nina Torres", status: "ready_for_manager" },
    { memberId: "jordan-lee", name: "Jordan Lee", status: "complete" },
    { memberId: "priya-sharma", name: "Priya Sharma", status: "in_progress" },
    { memberId: "alex-park", name: "Alex Park", status: "not_started" },
  ],
};

export interface GoalStatusChange {
  memberName: string;
  goalTitle: string;
  from: "on_track" | "at_risk" | "off_track" | "overdue";
  to: "on_track" | "at_risk" | "off_track" | "overdue";
  daysAgo: number;
}

export interface GoalsData {
  totalMembers: number;
  membersWithGoals: number;
  membersWithoutGoals: string[]; // names
  totalGoals: number;
  onTrack: number;
  atRisk: number;
  offTrack: number;
  overdue: number;
  progressLast7Days: number; // percentage points gained across all goals
  /** Weekly cumulative progress % over last 12 weeks */
  progressTrend: number[];
  recentChanges: GoalStatusChange[]; // goals that changed status recently
  members: {
    memberId: string;
    name: string;
    avatarUrl: string;
    goalCount: number;
    onTrack: number;
    atRisk: number;
    offTrack: number;
    overdue: number;
    progressDelta: number; // +/- percentage points last 7 days
  }[];
}

export const goalsData: GoalsData = {
  totalMembers: 5,
  membersWithGoals: 4,
  membersWithoutGoals: ["Alex Park"],
  totalGoals: 11,
  onTrack: 6,
  atRisk: 2,
  offTrack: 1,
  overdue: 2,
  progressLast7Days: 8,
  progressTrend: [12, 18, 24, 30, 35, 42, 48, 55, 60, 64, 70, 78],
  recentChanges: [
    { memberName: "Jordan", goalTitle: "Reduce flaky test rate to <2%", from: "on_track", to: "overdue", daysAgo: 3 },
    { memberName: "Priya", goalTitle: "Ship onboarding redesign", from: "on_track", to: "at_risk", daysAgo: 5 },
    { memberName: "Marcus", goalTitle: "Migrate auth service", from: "at_risk", to: "on_track", daysAgo: 2 },
  ],
  members: [
    {
      memberId: "jordan-lee",
      name: "Jordan Lee",
      avatarUrl: "https://i.pravatar.cc/80?img=33",
      goalCount: 3,
      onTrack: 1,
      atRisk: 1,
      offTrack: 0,
      overdue: 1,
      progressDelta: 4,
    },
    {
      memberId: "marcus-rivera",
      name: "Marcus Rivera",
      avatarUrl: "https://i.pravatar.cc/80?img=12",
      goalCount: 3,
      onTrack: 2,
      atRisk: 0,
      offTrack: 1,
      overdue: 0,
      progressDelta: 12,
    },
    {
      memberId: "priya-sharma",
      name: "Priya Sharma",
      avatarUrl: "https://i.pravatar.cc/80?img=45",
      goalCount: 3,
      onTrack: 2,
      atRisk: 1,
      offTrack: 0,
      overdue: 0,
      progressDelta: 3,
    },
    {
      memberId: "nina-torres",
      name: "Nina Torres",
      avatarUrl: "https://i.pravatar.cc/80?img=44",
      goalCount: 2,
      onTrack: 1,
      atRisk: 0,
      offTrack: 0,
      overdue: 1,
      progressDelta: -2,
    },
  ],
};

export const oneOnOnes: OneOnOneSchedule[] = [
  {
    memberId: "jordan-lee",
    memberName: "Jordan Lee",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=33",
    memberRole: "Engineer",
    nextDate: "Tomorrow, 2:00 PM",
    lastDate: "Mar 10",
    frequency: "Weekly",
    daysSinceLastMeeting: 7,
    isOverdue: false,
    agendaItems: 3,
  },
  {
    memberId: "marcus-rivera",
    memberName: "Marcus Rivera",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=12",
    memberRole: "Senior Engineer",
    nextDate: "Wed, 10:00 AM",
    lastDate: "Mar 5",
    frequency: "Biweekly",
    daysSinceLastMeeting: 11,
    isOverdue: false,
    agendaItems: 1,
  },
  {
    memberId: "priya-sharma",
    memberName: "Priya Sharma",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=45",
    memberRole: "Product Designer",
    nextDate: null,
    lastDate: "Feb 28",
    frequency: "Weekly",
    daysSinceLastMeeting: 16,
    isOverdue: true,
    agendaItems: 0,
  },
  {
    memberId: "alex-park",
    memberName: "Alex Park",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=68",
    memberRole: "Engineer",
    nextDate: "Thu, 3:30 PM",
    lastDate: "Mar 12",
    frequency: "Weekly",
    daysSinceLastMeeting: 4,
    isOverdue: false,
    agendaItems: 2,
  },
  {
    memberId: "nina-torres",
    memberName: "Nina Torres",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=44",
    memberRole: "QA Lead",
    nextDate: null,
    lastDate: "Mar 3",
    frequency: "Biweekly",
    daysSinceLastMeeting: 13,
    isOverdue: true,
    agendaItems: 0,
  },
];

// ─── Recognition ──────────────────────────────────────────────────────────────

export interface GoodVibe {
  id: string;
  fromName: string;
  fromAvatarUrl: string;
  toName: string;
  toAvatarUrl: string;
  message: string;
  value: string;
  date: string;
}

export interface RecognitionData {
  totalGoodVibes: number;
  last30Days: number;
  previousPeriod: number;
  topReceivers: { name: string; count: number }[];
  recentGoodVibes: GoodVibe[];
}

export const recognitionData: RecognitionData = {
  totalGoodVibes: 47,
  last30Days: 12,
  previousPeriod: 8,
  topReceivers: [
    { name: "Marcus", count: 5 },
    { name: "Jordan", count: 4 },
    { name: "Nina", count: 3 },
  ],
  recentGoodVibes: [
    {
      id: "gv-1",
      fromName: "Priya Sharma",
      fromAvatarUrl: "https://i.pravatar.cc/80?img=45",
      toName: "Marcus Rivera",
      toAvatarUrl: "https://i.pravatar.cc/80?img=12",
      message: "Thanks for jumping in on the auth migration when I was stuck — your patience walking me through the token flow saved me a full day.",
      value: "Collaboration",
      date: "Mar 14",
    },
    {
      id: "gv-2",
      fromName: "Alex Park",
      fromAvatarUrl: "https://i.pravatar.cc/80?img=68",
      toName: "Jordan Lee",
      toAvatarUrl: "https://i.pravatar.cc/80?img=33",
      message: "The new CI pipeline you set up is incredible — deploys went from 12 min to 4. Everyone on the team noticed.",
      value: "Innovation",
      date: "Mar 12",
    },
  ],
};

// ─── Feedback Themes ──────────────────────────────────────────────────────────

export interface FeedbackTheme {
  label: string;
  mentions: number;
  sentiment: "positive" | "mixed" | "negative";
  trend: "up" | "down" | "stable";
  exampleQuote: string;
}

export interface FeedbackThemesData {
  totalResponses: number;
  surveyDate: string;
  themes: FeedbackTheme[];
}

export const feedbackThemesData: FeedbackThemesData = {
  totalResponses: 5,
  surveyDate: "Mar 10",
  themes: [
    {
      label: "Workload",
      mentions: 4,
      sentiment: "mixed",
      trend: "up",
      exampleQuote: "Sprint commitments feel realistic now, but on-call weeks are still rough.",
    },
    {
      label: "Growth",
      mentions: 3,
      sentiment: "positive",
      trend: "up",
      exampleQuote: "The new mentorship pairing has been really valuable for my development.",
    },
    {
      label: "Office policy",
      mentions: 3,
      sentiment: "negative",
      trend: "down",
      exampleQuote: "The 3-day in-office requirement doesn't account for deep-focus work needs.",
    },
    {
      label: "Team collaboration",
      mentions: 2,
      sentiment: "positive",
      trend: "stable",
      exampleQuote: "Cross-team syncs have improved a lot since we moved to async updates.",
    },
  ],
};

// ─── Pulse Participation ──────────────────────────────────────────────────────

export interface PulseParticipationData {
  currentRate: number;
  previousRate: number;
  trend: number[];
  teamSize: number;
  submitted: number;
  pending: string[];
  streakWeeks: number;
}

export const pulseParticipationData: PulseParticipationData = {
  currentRate: 80,
  previousRate: 100,
  trend: [100, 100, 80, 100, 100, 80, 100, 80],
  teamSize: 5,
  submitted: 4,
  pending: ["Alex Park"],
  streakWeeks: 0,
};

// ─── Retention ───────────────────────────────────────────────────────────────

export interface RetentionData {
  retentionRate: number;
  previousRate: number;
  stayed: number;
  departed: number;
  period: string;
  highestDepartment: string;
}

export const retentionData: RetentionData = {
  retentionRate: 91,
  previousRate: 94,
  stayed: 113,
  departed: 11,
  period: "This quarter",
  highestDepartment: "Eng",
};

// ─── Feedback Sentiment ──────────────────────────────────────────────────────

export interface FeedbackSentimentData {
  positive: number;
  neutral: number;
  negative: number;
  totalResponses: number;
  changeLabel: string;
}

export const feedbackSentimentData: FeedbackSentimentData = {
  positive: 78,
  neutral: 14,
  negative: 8,
  totalResponses: 47,
  changeLabel: "↑ 3% this month",
};
