// Weekly timeline events for the team

export interface TimelineEvent {
  id: string;
  /** Day of the week: 0 = Mon, 1 = Tue, 2 = Wed, 3 = Thu, 4 = Fri */
  dayIndex: number;
  date: string; // e.g. "Mar 17"
  time?: string; // e.g. "2:00 PM"
  title: string;
  subtitle: string;
  type: "birthday" | "anniversary" | "one-on-one" | "review-deadline" | "milestone" | "presentation";
  memberId: string;
  memberName: string;
  memberAvatarUrl: string;
  action: {
    label: string;
    description: string;
    /** The kind of action — determines the icon and behavior */
    kind: "slack-message" | "prepare-agenda" | "write-review" | "send-kudos" | "prep-feedback";
    /** Pre-written message or content to suggest */
    draft?: string;
  };
}

export const weekDays = [
  { label: "Mon", date: "Mar 17", full: "Monday" },
  { label: "Tue", date: "Mar 18", full: "Tuesday" },
  { label: "Wed", date: "Mar 19", full: "Wednesday" },
  { label: "Thu", date: "Mar 20", full: "Thursday" },
  { label: "Fri", date: "Mar 21", full: "Friday" },
];

/** Current day index (0-based, Monday = 0). In production this would be computed. */
export const currentDayIndex = 0; // Monday

export const timelineEvents: TimelineEvent[] = [
  {
    id: "jordan-1on1",
    dayIndex: 1,
    date: "Mar 18",
    time: "2:00 PM",
    title: "1:1 with Jordan",
    subtitle: "3 agenda items",
    type: "one-on-one",
    memberId: "jordan-lee",
    memberName: "Jordan Lee",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=33",
    action: {
      label: "Prep agenda",
      description: "3 agenda items to review before your 1:1",
      kind: "prepare-agenda",
    },
  },
  {
    id: "priya-birthday",
    dayIndex: 2,
    date: "Mar 19",
    title: "Priya's birthday",
    subtitle: "Wednesday",
    type: "birthday",
    memberId: "priya-sharma",
    memberName: "Priya Sharma",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=45",
    action: {
      label: "Send wishes",
      description: "Draft a birthday message on Slack",
      kind: "slack-message",
      draft: "Happy birthday, Priya! Hope you have an amazing day. Your creativity and energy make such a difference on our team. Enjoy celebrating!",
    },
  },
  {
    id: "marcus-1on1",
    dayIndex: 2,
    date: "Mar 19",
    time: "10:00 AM",
    title: "1:1 with Marcus",
    subtitle: "1 agenda item",
    type: "one-on-one",
    memberId: "marcus-rivera",
    memberName: "Marcus Rivera",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=12",
    action: {
      label: "Prep agenda",
      description: "1 agenda item to review before your 1:1",
      kind: "prepare-agenda",
    },
  },
  {
    id: "nina-anniversary",
    dayIndex: 3,
    date: "Mar 20",
    title: "Nina's 3-year anniversary",
    subtitle: "Joined Mar 20, 2023",
    type: "anniversary",
    memberId: "nina-torres",
    memberName: "Nina Torres",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=44",
    action: {
      label: "Celebrate",
      description: "Send a congratulations message on Slack",
      kind: "slack-message",
      draft: "Happy 3-year work anniversary, Nina! Your dedication and the test automation framework you just shipped are a testament to the impact you've had. Here's to many more milestones together!",
    },
  },
  {
    id: "alex-1on1",
    dayIndex: 3,
    date: "Mar 20",
    time: "3:30 PM",
    title: "1:1 with Alex",
    subtitle: "2 agenda items",
    type: "one-on-one",
    memberId: "alex-park",
    memberName: "Alex Park",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=68",
    action: {
      label: "Prep agenda",
      description: "2 agenda items — don't forget the presentation feedback you owe",
      kind: "prep-feedback",
    },
  },
  {
    id: "alex-presentation",
    dayIndex: 4,
    date: "Mar 21",
    time: "11:00 AM",
    title: "Alex presents to leadership",
    subtitle: "Q1 progress review",
    type: "presentation",
    memberId: "alex-park",
    memberName: "Alex Park",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=68",
    action: {
      label: "Send encouragement",
      description: "Send a good luck message before the big presentation",
      kind: "slack-message",
      draft: "Hey Alex — just wanted to say good luck with the leadership presentation today! You've put in great work this quarter and it's going to show. You've got this.",
    },
  },
  {
    id: "review-deadline",
    dayIndex: 4,
    date: "Mar 21",
    title: "Reviews due in 1 week",
    subtitle: "2 reviews still to write",
    type: "review-deadline",
    memberId: "marcus-rivera",
    memberName: "Marcus & Nina",
    memberAvatarUrl: "https://i.pravatar.cc/80?img=12",
    action: {
      label: "Start writing",
      description: "Begin your manager reviews for Marcus and Nina",
      kind: "write-review",
    },
  },
];
