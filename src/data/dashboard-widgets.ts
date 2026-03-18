// Mock data for dashboard widget modules

export interface EngagementData {
  overallScore: number; // 0-100
  previousScore: number;
  trend: "up" | "down" | "stable";
  lastSurveyDate: string;
  participation: number; // percentage
  highlights: {
    label: string;
    score: number;
    previousScore: number;
  }[];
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
  highlights: [
    { label: "Wellness", score: 71, previousScore: 64 },
    { label: "Personal growth", score: 62, previousScore: 68 },
    { label: "Recognition", score: 80, previousScore: 74 },
    { label: "Relationship with manager", score: 88, previousScore: 85 },
    { label: "Happiness", score: 76, previousScore: 73 },
    { label: "Feedback", score: 69, previousScore: 72 },
    { label: "Alignment", score: 82, previousScore: 81 },
    { label: "Satisfaction", score: 73, previousScore: 70 },
    { label: "Ambassadorship", score: 77, previousScore: 76 },
    { label: "Relationship with peers", score: 85, previousScore: 84 },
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
