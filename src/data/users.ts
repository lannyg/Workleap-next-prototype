import type { TeamMember } from "./team";
import type { Signal } from "./signals";

interface SignalChatConfig {
  signalId: string;
  suggestedQuestions: string[];
  responses: Record<string, string>;
  fallbackResponse: string;
}

export interface UserProfile {
  id: string;
  isAdmin?: boolean;
  manager: {
    name: string;
    firstName: string;
    role: string;
    avatarUrl: string;
    teamSize: number;
    weekContext: string;
  };
  team: TeamMember[];
  signals: Signal[];
  chatConfigs: SignalChatConfig[];
}

// ─── User 1: Tom Nguyen — 1 direct report (minimal extreme) ──────────────────

const tomTeam: TeamMember[] = [
  {
    id: "lena-okafor",
    name: "Lena Okafor",
    role: "Product Designer",
    tenure: "6 months",
    avatarUrl: "https://i.pravatar.cc/80?img=25",
    notes:
      "Still ramping. Settling into the team and finding her rhythm. Tom checks in weekly during their 1:1.",
    baseline: {
      meetingHours: "10-14hrs/week",
      slackActivity: "Moderate — tends to ask questions in channels",
      goalStatus: "On track but early in cycle",
    },
    currentStatus: "watch",
    statusSummary: "Unusually quiet this week.",
    signalTags: ["Slack quiet", "Skipped optional meeting"],
  },
];

const tomSignals: Signal[] = [
  {
    id: "lena-quiet-week",
    title: "Lena Okafor",
    summary: "Lena had an unusually quiet week.",
    whyItMatters:
      "Lena's Slack activity dropped noticeably this week and she skipped the design critique for the first time since joining. She's only 6 months in, so her patterns are still forming — but it's enough of a shift to be worth a gentle check-in.",
    signalTags: ["Slack quiet", "Skipped optional meeting"],
    details: [
      "Slack messages down 45% from her 4-week average",
      "Skipped the optional design critique on Thursday — she's attended every one since joining",
      "No updates to her Figma project files since Wednesday",
    ],
    sources: ["Slack", "Calendar"],
    severity: "watch",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "With only 6 months of baseline, Lena's patterns are still forming. But skipping a meeting she always attends is a notable shift.",
    suggestedAction: "Worth a casual check-in in your next 1:1",
    slackBrief:
      "{handle} had an unusually quiet week — Slack down 45%, skipped design critique for the first time.",
    relatedMembers: ["lena-okafor"],
    generatedAt: "Today at 6:00am",
  },
];

const tomChatConfigs: SignalChatConfig[] = [
  {
    signalId: "lena-quiet-week",
    suggestedQuestions: [
      "Should I be worried?",
      "What could explain the drop?",
      "How should I check in?",
    ],
    responses: {
      "Should I be worried?":
        "Not yet — but it's worth paying attention to. With only 6 months of baseline, Lena's patterns are still forming. The skipped design critique is the most notable data point since she's attended every one since joining. It could be a one-off, or it could signal she's feeling less engaged or confident. One more quiet week and it becomes a clearer pattern.",
      "What could explain the drop?":
        "A few possibilities: she might be heads-down on the onboarding redesign and going quiet to focus. She could be feeling stuck without direction. Or something personal could be going on. With a team of one, every shift in behavior is more visible.",
      "How should I check in?":
        "Keep it light in your 1:1 — 'How was your week? Anything feel different?' gives her space without signaling that you're tracking her activity. If she brings up feeling stuck or disengaged, that's your opening to dig deeper.",
    },
    fallbackResponse:
      "With a team of one, every shift is visible. The best approach is a gentle, curious check-in rather than assuming something is wrong.",
  },
];

// ─── User 2: Sarah Chen — 5 direct reports (existing default) ────────────────
// Imported from existing team.ts and signals.ts files

// ─── User 3: Diana Morales — Manager of Managers, 4 reports ──────────────────

const dianaTeam: TeamMember[] = [
  {
    id: "james-whitfield",
    name: "James Whitfield",
    role: "Engineering Manager, Platform",
    tenure: "3 years",
    avatarUrl: "https://i.pravatar.cc/80?img=52",
    notes:
      "Manages 8 engineers on the Platform team. Strong technically, sometimes avoids difficult performance conversations. Team has been stable.",
    baseline: {
      meetingHours: "22-28hrs/week",
      oneOnOneAttendance: "Consistent",
      goalStatus: "Team goals on track",
    },
    currentStatus: "watch",
    statusSummary: "Avoiding a difficult performance conversation.",
    signalTags: ["Performance gap", "Manager coaching"],
  },
  {
    id: "mei-lin-chang",
    name: "Mei-Lin Chang",
    role: "Engineering Manager, Mobile",
    tenure: "2 years",
    avatarUrl: "https://i.pravatar.cc/80?img=27",
    notes:
      "Manages 6 engineers on the Mobile team. High performer, strong people skills. Team is cutting a release branch this week.",
    baseline: {
      meetingHours: "20-24hrs/week",
      collaboration: "Active cross-functional partner",
      goalStatus: "Consistently exceeds targets",
    },
    currentStatus: "quiet",
    statusSummary: "Release branch cut going smoothly.",
    signalTags: ["Release week", "On track"],
  },
  {
    id: "carlos-gutierrez",
    name: "Carlos Gutierrez",
    role: "Engineering Manager, Infrastructure",
    tenure: "4 years",
    avatarUrl: "https://i.pravatar.cc/80?img=14",
    notes:
      "Manages 5 engineers on Infrastructure. Very tenured, deeply trusted. His team has had 3 departures in the last 6 months — attrition is a concern.",
    baseline: {
      meetingHours: "18-22hrs/week",
      goalStatus: "On track but understaffed",
    },
    currentStatus: "alert",
    statusSummary: "Third departure in 6 months — attrition pattern emerging.",
    signalTags: ["Attrition risk", "Team health", "Understaffed"],
  },
  {
    id: "aisha-robinson",
    name: "Aisha Robinson",
    role: "Engineering Manager, Data",
    tenure: "1.5 years",
    avatarUrl: "https://i.pravatar.cc/80?img=20",
    notes:
      "Manages 7 engineers on the Data team. Relatively new to management. Strong IC background, still developing manager instincts. Recently had a conflict with James's team over API ownership.",
    baseline: {
      meetingHours: "20-26hrs/week",
      collaboration: "Growing cross-team relationships",
    },
    currentStatus: "watch",
    statusSummary: "Cross-team tension with Platform over API ownership.",
    signalTags: ["Cross-team conflict", "API ownership"],
  },
  {
    id: "sarah-chen",
    name: "Sarah Chen",
    role: "Product Team Lead",
    tenure: "2.5 years",
    avatarUrl: "https://i.pravatar.cc/80?img=47",
    notes:
      "Manages 5 on the Product team. Strong people manager, proactive about signals. Three weeks from major product release.",
    baseline: {
      meetingHours: "16-20hrs/week",
      oneOnOneAttendance: "Never missed",
      goalStatus: "On track for release",
    },
    currentStatus: "quiet",
    statusSummary: "Team on track for release. All signals clear.",
    signalTags: ["Release prep", "On track"],
  },
];

const dianaSignals: Signal[] = [
  {
    id: "carlos-attrition",
    title: "Carlos Gutierrez — Infrastructure",
    summary: "Infrastructure is showing a concerning attrition pattern.",
    whyItMatters:
      "Carlos's Infrastructure team has lost its third engineer in 6 months — they're down to 4 from 7. His 1:1 notes are increasingly mentioning burnout, and the on-call rotation is getting unsustainable. If this keeps up, you risk losing institutional knowledge that took years to build.",
    signalTags: ["Attrition risk", "Team health", "3 departures in 6mo"],
    details: [
      "Third engineer departing Infrastructure in 6 months — resignation submitted Friday",
      "Team is now at 4 engineers (from 7), with one more expressing flight risk in their last Pulse survey",
      "Carlos's 1:1 notes show increasing mentions of 'burnout' and 'sustainability' over the last 8 weeks",
      "Infrastructure on-call rotation is now unsustainable with current headcount",
    ],
    sources: ["1:1 Notes", "Pulse", "Calendar"],
    severity: "act",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Carlos is deeply trusted and 4 years tenured, but even strong managers hit a wall when attrition compounds. The risk isn't just the team — it's losing Carlos himself if this doesn't get addressed.",
    suggestedAction:
      "Schedule a dedicated 1:1 with Carlos this week focused specifically on team health and what support he needs. Consider whether this warrants escalating to your VP for headcount acceleration.",
    actionLabel: "Add to Carlos's 1:1",
    todoLabel: "1:1 topic: team health",
    slackBrief:
      "Infrastructure has lost its 3rd engineer in 6 months — team down to 4 from 7, on-call unsustainable.",
    slackActionLabel: "Add to Carlos's 1:1",
    relatedMembers: ["carlos-gutierrez"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "james-performance-avoidance",
    title: "James Whitfield — Platform",
    summary: "James may be avoiding a necessary performance conversation.",
    whyItMatters:
      "One of James's engineers has missed deliverables three sprints in a row. James keeps noting it in his 1:1s but hasn't had the conversation yet — his action items stay at 'will address next week.' This is a coaching moment for him as a manager.",
    signalTags: ["Performance gap", "Manager coaching", "Delayed action"],
    details: [
      "Engineer on James's team has missed sprint commitments 3 consecutive sprints",
      "James's 1:1 notes reference the issue 4 times but no formal action taken",
      "James's own 1:1 with you hasn't included this topic — he may be hoping it resolves",
      "The engineer's peers are starting to express frustration in retro feedback",
    ],
    sources: ["1:1 Notes", "Goals", "Linear"],
    severity: "watch",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "James is technically strong but has historically avoided confrontation. This is a growth edge for him as a manager. Your role is to coach him through it, not do it for him.",
    suggestedAction:
      "In your next 1:1 with James, ask directly: 'How are things going with [engineer]? I noticed the sprint history — what's your plan?' This gives him space to share while making clear you're aware.",
    actionLabel: "Add to James's 1:1",
    slackBrief:
      "{handle} may be avoiding a performance conversation — 3 consecutive sprint misses on his team, no action taken.",
    slackActionLabel: "Add to James's 1:1",
    relatedMembers: ["james-whitfield"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "platform-data-conflict",
    title: "Platform & Data Teams",
    summary: "A cross-team dependency conflict is escalating between Platform and Data.",
    whyItMatters:
      "Aisha and James both submitted competing API ownership proposals, and what started as a technical disagreement is getting personal — their Slack exchanges have gotten terse. Neither team can move on Q2 roadmap items until this is resolved, and as their shared manager, you're the natural escalation point.",
    signalTags: ["Cross-team conflict", "API ownership", "Escalation risk"],
    details: [
      "Platform and Data teams both submitted competing API design proposals last week",
      "Aisha and James had a tense exchange in #eng-architecture — visible to the broader org",
      "Neither team can proceed with Q2 roadmap items until ownership is decided",
      "Two engineers have asked their respective managers 'who owns this?' with no clear answer",
    ],
    sources: ["Slack", "Linear", "Goals"],
    severity: "watch",
    scope: "team",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "This is a natural growing pain as the org scales. The important thing is resolving it quickly and cleanly — letting it fester will erode trust between the teams and set a bad precedent.",
    suggestedAction:
      "Set up a 3-way meeting with James, Aisha, and yourself to make a clear ownership decision. Come in with a recommendation — don't make them debate it in real-time.",
    actionLabel: "Schedule 3-way with James & Aisha",
    slackBrief:
      "Platform and Data teams have a competing API ownership dispute — blocking Q2 roadmap items.",
    slackActionLabel: "Schedule 3-way with James & Aisha",
    relatedMembers: ["james-whitfield", "aisha-robinson"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "org-engagement-dip",
    title: "Engineering Organization",
    summary: "Engagement scores dropped across all four engineering teams.",
    whyItMatters:
      "All four of your engineering teams showed drops in 'confidence in direction' this cycle — the first time they've all declined together in 18 months. That pattern points to something org-level, likely tied to the recent reorg and Q2 uncertainty, rather than anything one manager is doing wrong.",
    signalTags: ["Pulse survey", "Org-wide decline", "Engagement drop"],
    details: [
      "All four teams showed 5-10 point drops in 'confidence in direction' this cycle",
      "Infrastructure's drop is the steepest at 12 points, likely compounded by attrition",
      "Anonymous comments mention 'unclear priorities' and 'too many changes at once'",
      "This is the first synchronized decline across all your teams in 18 months",
    ],
    sources: ["Pulse"],
    severity: "watch",
    scope: "team",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "As a manager of managers, org-wide engagement drops are your signal — individual managers may not see the pattern across teams. This needs a unified response, not four separate ones.",
    suggestedAction:
      "Consider an all-hands or skip-level listening session to address direction uncertainty directly. Coordinate with your managers on a consistent message.",
    slackBrief:
      "Engagement scores dropped across all 4 engineering teams — first synchronized decline in 18 months.",
    relatedMembers: [],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "mei-lin-release-update",
    title: "Mei-Lin Chang — Mobile",
    summary: "I confirmed Mei-Lin's mobile release branch cut is on track.",
    whyItMatters:
      "Everything went smoothly — blockers resolved, QA signed off, and Mei-Lin shared the update proactively. Nothing for you to do here, just a good signal about her team's operational maturity.",
    signalTags: ["Release on track", "No action needed"],
    details: [
      "Release branch cut completed Thursday as planned",
      "All P0 bugs resolved, QA sign-off received",
      "Mei-Lin shared status update proactively in #eng-releases",
    ],
    sources: ["GitHub", "Slack"],
    severity: "watch",
    scope: "individual",
    insightType: "agent-action",
    cardState: "done_by_ai",
    workprintNote:
      "Mei-Lin consistently runs smooth releases. Worth acknowledging in your next 1:1.",
    suggestedAction: "Nothing to do — already tracked",
    slackBrief:
      "Mei-Lin's mobile release branch cut completed on schedule — all P0s resolved, QA signed off.",
    relatedMembers: ["mei-lin-chang"],
    generatedAt: "Yesterday at 11:30pm",
  },
  {
    id: "diana-skip-levels",
    title: "Engineering Organization",
    summary: "I sent your skip-level 1:1 reminders for this month.",
    whyItMatters:
      "You have 4 skip-levels this week across Platform, Mobile, Infra, and Data. I pre-populated the agendas with each person's recent context so you're ready to go.",
    signalTags: ["Skip-levels", "Reminders sent"],
    details: [
      "4 skip-level 1:1s scheduled across Platform, Mobile, Infra, and Data",
      "Agendas pre-populated with relevant context for each conversation",
    ],
    sources: ["Calendar"],
    severity: "watch",
    scope: "team",
    insightType: "agent-action",
    cardState: "done_by_ai",
    workprintNote:
      "Regular skip-levels are especially important during periods of org-wide engagement drops.",
    suggestedAction: "Nothing to do — already handled",
    slackBrief:
      "Skip-level 1:1 reminders sent — 4 sessions this week, agendas pre-populated.",
    relatedMembers: [],
    generatedAt: "Yesterday at 11:30pm",
  },
];

const dianaChatConfigs: SignalChatConfig[] = [
  {
    signalId: "carlos-attrition",
    suggestedQuestions: [
      "What's driving the attrition?",
      "Is Carlos at risk of leaving too?",
      "What should I do first?",
    ],
    responses: {
      "What's driving the attrition?":
        "The exit interviews point to three themes: (1) On-call burden — with a shrinking team, the rotation has become unsustainable. (2) Career growth — Infrastructure work is critical but often invisible, and team members feel undervalued relative to product-facing teams. (3) Compensation — two of the three departures cited competing offers 15-20% above current comp. The root cause is a compounding loop: as people leave, the remaining team absorbs more load, making it harder to retain them.",
      "Is Carlos at risk of leaving too?":
        "There are early warning signs. Carlos's 1:1 notes show increasing mentions of 'sustainability' and 'burnout' — words he hasn't used before in 4 years. He hasn't updated his LinkedIn or shown obvious flight signals, but his engagement in cross-team initiatives has dropped. The biggest risk factor is if he feels the org isn't taking the attrition seriously. Your response this week will matter a lot.",
      "What should I do first?":
        "Three things in priority order: (1) This week — have a dedicated conversation with Carlos about what he needs. Not a quick check-in; a real conversation about team health, his wellbeing, and what support would make a difference. (2) This week — start the headcount request process. Even if it takes months to fill, signaling that you're acting matters. (3) Within two weeks — review on-call rotation with Carlos and consider temporarily redistributing some Infrastructure on-call to other teams.",
    },
    fallbackResponse:
      "The attrition on Carlos's team is the most urgent signal you have right now. Three departures from a small team in 6 months creates a compounding risk — addressing it quickly and visibly is critical for retaining the remaining team and Carlos himself.",
  },
  {
    signalId: "james-performance-avoidance",
    suggestedQuestions: [
      "How do I coach James on this?",
      "Should I intervene directly?",
      "What if James pushes back?",
    ],
    responses: {
      "How do I coach James on this?":
        "Start by making the implicit explicit: 'I've noticed the sprint miss pattern on your team. Tell me how you're thinking about it.' This acknowledges you see it without prescribing a solution. Then coach him on next steps — help him frame the conversation, offer to role-play it, and set a timeline. The goal is to build his muscle for these conversations, not bypass him.",
      "Should I intervene directly?":
        "Not yet. This is James's responsibility and an important growth opportunity for him. If you step in, it signals to James (and his team) that hard conversations get escalated to his boss. That undermines his authority. Your role is to coach and set expectations: 'I need you to have this conversation by end of next week. How can I help you prepare?'",
      "What if James pushes back?":
        "If James minimizes the issue, use data: 'Three consecutive sprint misses with peer frustration showing up in retros — that's a pattern that won't resolve on its own.' If he's anxious about the conversation, normalize it: 'This is one of the hardest parts of management, and it doesn't get easier by waiting. Let's talk through how to approach it.' If he truly won't act after coaching, then you may need to have a broader conversation about his growth as a manager.",
    },
    fallbackResponse:
      "This is a coaching moment, not a crisis. James is strong technically but needs support developing his people management skills. Your role is to set clear expectations and help him build confidence in having difficult conversations.",
  },
  {
    signalId: "platform-data-conflict",
    suggestedQuestions: [
      "What's the core disagreement?",
      "How should I resolve this?",
      "Is this a people problem or a technical one?",
    ],
    responses: {
      "What's the core disagreement?":
        "Both teams want ownership of the shared data ingestion API. Platform sees it as infrastructure they should control for consistency. Data sees it as a data pipeline component that should follow their team's patterns. Technically, both arguments have merit. The real issue is that neither team was given clear ownership when the API was created, and now both have built roadmap items that depend on controlling it.",
      "How should I resolve this?":
        "Come into the meeting with a recommendation, not an open question. Based on the technical architecture, I'd suggest Platform owns the API contract and infrastructure, while Data owns the transformation layer and business logic. Present this as a starting point and let them react — but make it clear that a decision will be made in this meeting, not deferred. Ambiguity is what's causing the tension.",
      "Is this a people problem or a technical one?":
        "It started as technical but has become interpersonal. The Slack exchange between Aisha and James was visible to the broader org and had a combative tone. Left unaddressed, this sets a precedent for how disagreements are handled across your teams. The technical decision will resolve the immediate blocker, but you should also address the communication dynamic separately with each of them in your 1:1s.",
    },
    fallbackResponse:
      "Cross-team ownership disputes are normal at this scale. The key is making a clear, timely decision and addressing the interpersonal dynamic before it hardens into an ongoing friction between teams.",
  },
  {
    signalId: "org-engagement-dip",
    suggestedQuestions: [
      "Is this about the reorg?",
      "Should I do an all-hands?",
      "How do I coordinate with my managers?",
    ],
    responses: {
      "Is this about the reorg?":
        "Almost certainly a factor. The reorg was announced three weeks ago and Q2 priorities still haven't been finalized. When people don't know where they're going, engagement drops — it's predictable. The anonymous comments ('unclear priorities,' 'too many changes') confirm this. The good news is that this is addressable: clarity is the antidote to ambiguity.",
      "Should I do an all-hands?":
        "Yes, but make it substantive, not ceremonial. An all-hands that says 'things are fine, trust the process' will backfire. Instead, be direct about what's decided and what isn't: 'Here's what I can tell you today about Q2 priorities. Here's what's still being worked out and when you'll know.' People can handle uncertainty — they can't handle feeling like no one is acknowledging it.",
      "How do I coordinate with my managers?":
        "Brief your four managers before the all-hands so they're not caught off guard. Give them a consistent message: 'Here's what I'm going to share, here's what we know, here's what we don't.' Then ask each of them to reinforce the message in their own team meetings. The worst outcome is your managers giving four different interpretations of the same information.",
    },
    fallbackResponse:
      "An org-wide engagement dip during a reorg is common but shouldn't be ignored. The most effective response is direct communication about what's known, what isn't, and when clarity is coming.",
  },
];

// ─── User 4: Raj Patel — 15 direct reports (large team extreme) ──────────────

const rajTeam: TeamMember[] = [
  {
    id: "emma-walsh",
    name: "Emma Walsh",
    role: "Senior CSM",
    tenure: "4 years",
    avatarUrl: "https://i.pravatar.cc/80?img=5",
    notes: "Top performer, handles enterprise accounts. Mentors newer CSMs informally.",
    baseline: { meetingHours: "24-30hrs/week", goalStatus: "Consistently exceeds quota" },
    currentStatus: "watch",
    statusSummary: "Key account escalation this week.",
    signalTags: ["Account escalation", "Enterprise risk"],
  },
  {
    id: "derek-huang",
    name: "Derek Huang",
    role: "CSM",
    tenure: "2 years",
    avatarUrl: "https://i.pravatar.cc/80?img=53",
    notes: "Solid performer, handles mid-market. Recently took on 3 new accounts after Lisa's departure.",
    baseline: { meetingHours: "20-24hrs/week", goalStatus: "On track" },
    currentStatus: "watch",
    statusSummary: "Overloaded after absorbing departed colleague's accounts.",
    signalTags: ["Capacity risk", "Account overload"],
  },
  {
    id: "sophia-martinez",
    name: "Sophia Martinez",
    role: "CSM",
    tenure: "1 year",
    avatarUrl: "https://i.pravatar.cc/80?img=23",
    notes: "Strong relationship builder. NPS scores consistently high across her portfolio.",
    baseline: { meetingHours: "18-22hrs/week", slackActivity: "Very active" },
    currentStatus: "quiet",
    statusSummary: "Strong quarter — all accounts renewed.",
    signalTags: ["Renewals complete"],
  },
  {
    id: "tyler-brooks",
    name: "Tyler Brooks",
    role: "CSM",
    tenure: "3 months",
    avatarUrl: "https://i.pravatar.cc/80?img=61",
    notes: "New hire, still in onboarding. Assigned 5 starter accounts. Eager but needs guidance.",
    baseline: { meetingHours: "14-18hrs/week" },
    currentStatus: "watch",
    statusSummary: "Ramping — first solo QBR coming up.",
    signalTags: ["Ramp risk", "First QBR"],
  },
  {
    id: "rachel-kim",
    name: "Rachel Kim",
    role: "Senior CSM",
    tenure: "3.5 years",
    avatarUrl: "https://i.pravatar.cc/80?img=9",
    notes: "Handles strategic accounts. Very independent, low-touch management style works for her.",
    baseline: { meetingHours: "22-26hrs/week", goalStatus: "Self-directed, always on track" },
    currentStatus: "quiet",
    statusSummary: "Running smoothly — strategic reviews complete.",
    signalTags: ["On track"],
  },
  {
    id: "marcus-johnson",
    name: "Marcus Johnson",
    role: "CSM",
    tenure: "1.5 years",
    avatarUrl: "https://i.pravatar.cc/80?img=57",
    notes: "Previously high performer. Output has declined over last 6 weeks. May be disengaged.",
    baseline: { meetingHours: "18-22hrs/week", slackActivity: "Usually active" },
    currentStatus: "alert",
    statusSummary: "Performance declining — possible disengagement.",
    signalTags: ["Performance decline", "Disengagement risk"],
  },
  {
    id: "amanda-chen",
    name: "Amanda Chen",
    role: "CSM",
    tenure: "2 years",
    avatarUrl: "https://i.pravatar.cc/80?img=24",
    notes: "Detail-oriented, handles complex onboarding projects. Strong technically.",
    baseline: { meetingHours: "20-24hrs/week" },
    currentStatus: "quiet",
    statusSummary: "Major onboarding project completed successfully.",
    signalTags: ["Project complete"],
  },
  {
    id: "ben-okafor",
    name: "Ben Okafor",
    role: "CSM",
    tenure: "8 months",
    avatarUrl: "https://i.pravatar.cc/80?img=58",
    notes: "Steady performer. Recently started handling a few enterprise accounts — a stretch assignment.",
    baseline: { meetingHours: "16-20hrs/week" },
    currentStatus: "watch",
    statusSummary: "Adjusting to enterprise account complexity.",
    signalTags: ["Stretch assignment", "Learning curve"],
  },
  {
    id: "jessica-nguyen",
    name: "Jessica Nguyen",
    role: "CSM",
    tenure: "1 year",
    avatarUrl: "https://i.pravatar.cc/80?img=26",
    notes: "Good instincts with customers. Needs development on internal stakeholder management.",
    baseline: { meetingHours: "18-22hrs/week" },
    currentStatus: "quiet",
    statusSummary: "Solid quarter, no flags.",
    signalTags: ["On track"],
  },
  {
    id: "daniel-park",
    name: "Daniel Park",
    role: "CSM",
    tenure: "6 months",
    avatarUrl: "https://i.pravatar.cc/80?img=60",
    notes: "Joined from competitor. Brings good industry knowledge. Still learning internal processes.",
    baseline: { meetingHours: "16-20hrs/week" },
    currentStatus: "watch",
    statusSummary: "Account handoff from departing colleague creating gaps.",
    signalTags: ["Handoff gaps", "Process learning"],
  },
  {
    id: "olivia-taylor",
    name: "Olivia Taylor",
    role: "Senior CSM",
    tenure: "5 years",
    avatarUrl: "https://i.pravatar.cc/80?img=32",
    notes: "Most tenured on the team. Informal team lead. Has been hinting at wanting a promotion.",
    baseline: { meetingHours: "22-28hrs/week", goalStatus: "Consistently exceeds" },
    currentStatus: "watch",
    statusSummary: "Promotion conversation is overdue.",
    signalTags: ["Career conversation", "Retention risk"],
  },
  {
    id: "chris-wilson",
    name: "Chris Wilson",
    role: "CSM",
    tenure: "1.5 years",
    avatarUrl: "https://i.pravatar.cc/80?img=59",
    notes: "Works well independently. Has strong technical skills for a CSM.",
    baseline: { meetingHours: "18-22hrs/week" },
    currentStatus: "quiet",
    statusSummary: "Stable performance, no flags.",
    signalTags: ["On track"],
  },
  {
    id: "natalie-reed",
    name: "Natalie Reed",
    role: "CSM",
    tenure: "10 months",
    avatarUrl: "https://i.pravatar.cc/80?img=35",
    notes: "Strong communicator. Her accounts have the highest CSAT scores on the team.",
    baseline: { meetingHours: "18-22hrs/week", slackActivity: "Active" },
    currentStatus: "quiet",
    statusSummary: "Highest CSAT on the team this quarter.",
    signalTags: ["Top CSAT"],
  },
  {
    id: "ryan-cooper",
    name: "Ryan Cooper",
    role: "CSM",
    tenure: "4 months",
    avatarUrl: "https://i.pravatar.cc/80?img=62",
    notes: "New hire cohort with Tyler. Ramping faster than expected. Good attention to detail.",
    baseline: { meetingHours: "14-18hrs/week" },
    currentStatus: "quiet",
    statusSummary: "Ramping well — ahead of onboarding milestones.",
    signalTags: ["On track", "Strong ramp"],
  },
  {
    id: "kate-morrison",
    name: "Kate Morrison",
    role: "CSM",
    tenure: "2.5 years",
    avatarUrl: "https://i.pravatar.cc/80?img=36",
    notes: "Handles healthcare vertical accounts. Domain expert, very reliable.",
    baseline: { meetingHours: "20-24hrs/week", goalStatus: "On track" },
    currentStatus: "alert",
    statusSummary: "Two key accounts at churn risk simultaneously.",
    signalTags: ["Churn risk", "Account health"],
  },
];

const rajSignals: Signal[] = [
  {
    id: "marcus-j-disengagement",
    title: "Marcus Johnson",
    summary: "Marcus may be disengaging — output has dropped significantly.",
    whyItMatters:
      "Marcus was one of your strongest performers for his first year, but over the last 6 weeks things have shifted. His customer response times have doubled, he's missed internal deadlines for the first time, and he stopped attending the knowledge-sharing sessions he used to organize. That combination usually means something's going on.",
    signalTags: ["Performance decline", "Disengagement risk", "Response time up"],
    details: [
      "Customer response time averaged 4.2 hours last week vs. his baseline of 1.8 hours",
      "Missed two internal reporting deadlines in the last 3 weeks — first time ever",
      "Slack activity down 55% from his 3-month average",
      "Skipped the optional team knowledge-sharing session he previously organized",
    ],
    sources: ["Slack", "Goals", "Calendar"],
    severity: "act",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Marcus organized the team knowledge-sharing sessions himself — stopping attendance is a strong disengagement signal. Worth understanding what changed.",
    suggestedAction:
      "Have a direct but caring conversation: 'I've noticed some changes and I want to check in — how are you doing?' Focus on understanding, not metrics.",
    actionLabel: "Add to Marcus's 1:1",
    todoLabel: "1:1 topic: engagement check",
    slackBrief:
      "{handle} may be disengaging — response times doubled, Slack down 55%, stopped attending knowledge-sharing sessions.",
    slackActionLabel: "Add to Marcus's 1:1",
    relatedMembers: ["marcus-johnson"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "kate-churn-risk",
    title: "Kate Morrison",
    summary: "Two of Kate's key healthcare accounts are at churn risk.",
    whyItMatters:
      "Two of Kate's healthcare accounts — HealthFirst and MedCore — both renew in 45 days, and both are showing warning signs. Usage is down, support escalations are up, and together they represent $300K in ARR. Kate flagged them but hasn't put a save plan together yet.",
    signalTags: ["Churn risk", "$300K ARR at risk", "Renewal in 45 days"],
    details: [
      "HealthFirst usage dropped 30% month-over-month — their admin hasn't logged in for 2 weeks",
      "MedCore filed 3 support tickets in the last 10 days after filing 0 in the prior quarter",
      "Kate flagged both accounts in her weekly report but hasn't proposed a save plan yet",
      "Combined ARR at risk: $300K with renewals in 45 days",
    ],
    sources: ["Goals", "Slack", "1:1 Notes"],
    severity: "act",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Kate is your healthcare domain expert — if she's flagging concern, take it seriously. She rarely escalates unless the risk is real.",
    suggestedAction:
      "Work with Kate on executive save plans for both accounts. Consider whether you need to join the next customer calls personally.",
    actionLabel: "Draft save plan with Kate",
    todoLabel: "Save plan: HealthFirst + MedCore",
    slackBrief:
      "Two of {handle}'s healthcare accounts are at churn risk — $300K ARR, renewals in 45 days.",
    slackActionLabel: "Draft save plan with Kate",
    relatedMembers: ["kate-morrison"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "emma-escalation",
    title: "Emma Walsh",
    summary: "Emma's enterprise account Meridian Corp has escalated to executive review.",
    whyItMatters:
      "Meridian Corp is a $450K account, and their VP of Operations has asked for an executive business review after our implementation timeline slipped. Emma's managing it well, but at this level of account, your presence on the call signals that the org takes it seriously.",
    signalTags: ["Account escalation", "Enterprise risk", "$450K ARR"],
    details: [
      "Meridian Corp's VP of Operations requested an executive business review",
      "Implementation timeline slipped 3 weeks due to integration issues on our side",
      "Emma has been managing the relationship well but the customer wants senior leadership visibility",
      "Call is scheduled for Thursday at 2pm",
    ],
    sources: ["Calendar", "Slack"],
    severity: "act",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Emma is your best enterprise CSM, but $450K accounts warrant your direct involvement when they escalate. Your presence on the call signals organizational commitment.",
    suggestedAction:
      "Confirm you'll join Thursday's call with Emma. Review the implementation timeline before then.",
    actionLabel: "RSVP to Thursday's call",
    slackBrief:
      "{handle}'s enterprise account Meridian Corp has escalated — $450K ARR, executive review Thursday.",
    slackActionLabel: "RSVP to Thursday's call",
    relatedMembers: ["emma-walsh"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "derek-capacity",
    title: "Derek Huang",
    summary: "Derek is overloaded after absorbing accounts from a departed colleague.",
    whyItMatters:
      "When Lisa left, Derek quietly absorbed her accounts — going from 12 to 15. His response times are starting to slip, and his after-hours Slack activity is up 40%. He's not complaining, but he's clearly compensating by working more hours, which isn't sustainable.",
    signalTags: ["Capacity risk", "After-hours work up 40%", "Account overload"],
    details: [
      "Account load increased from 12 to 15 after Lisa's departure",
      "Customer response time increased from 2.1hrs to 3.4hrs average",
      "After-hours Slack messages up 40% over the last 3 weeks",
      "No decline in quality — he's maintaining standards by working more hours",
    ],
    sources: ["Slack", "Calendar", "Goals"],
    severity: "watch",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Derek is absorbing the overload silently. Managers who don't ask for help until they're burned out are harder to recover. Proactive rebalancing now prevents a bigger problem later.",
    suggestedAction:
      "Discuss account redistribution in your next 1:1 — consider moving 2-3 accounts to Ryan or Tyler as they complete onboarding.",
    slackBrief:
      "{handle} is overloaded after absorbing 3 accounts — after-hours work up 40%.",
    relatedMembers: ["derek-huang"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "olivia-promotion",
    title: "Olivia Taylor",
    summary: "Olivia's promotion conversation is overdue.",
    whyItMatters:
      "Olivia's been your top CSM for 5 years and she's brought up career growth in three consecutive 1:1s. She's already doing lead-level work — mentoring 4 newer CSMs informally. A competitor reached out to her recently, and at this point, not having the conversation starts to feel like avoidance.",
    signalTags: ["Career conversation", "Retention risk", "5 years tenured"],
    details: [
      "Olivia mentioned career growth in her last 3 consecutive 1:1s",
      "She informally mentors 4 newer CSMs — already doing lead-level work",
      "Her LinkedIn profile was updated 2 weeks ago — not conclusive but worth noting",
      "A competitor reached out to her last month (she mentioned it casually)",
    ],
    sources: ["1:1 Notes", "Slack"],
    severity: "watch",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Olivia is a flight risk not because she's unhappy, but because she's outgrown her role. The cost of losing her — institutional knowledge, informal leadership, mentorship — far exceeds the cost of a promotion.",
    suggestedAction:
      "Have the promotion conversation this week. Come prepared with a title, timeline, and comp adjustment — don't just acknowledge her interest, make a concrete offer.",
    actionLabel: "Draft promotion case",
    slackBrief:
      "{handle}'s promotion conversation is overdue — brought up career growth in 3 consecutive 1:1s.",
    slackActionLabel: "Draft promotion case",
    relatedMembers: ["olivia-taylor"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "tyler-first-qbr",
    title: "Tyler Brooks",
    summary: "Tyler's first solo QBR is next week — he may need support.",
    whyItMatters:
      "Tyler's 3 months in and has his first solo QBR coming up next Tuesday with CloudTech Solutions. He's drafted a deck but hasn't shared it yet. The account is healthy, so the stakes are low — this is more of a coaching opportunity than a risk.",
    signalTags: ["First QBR", "Ramp support", "Coaching opportunity"],
    details: [
      "QBR with CloudTech Solutions scheduled for next Tuesday",
      "Tyler has drafted a deck but hasn't shared it for review yet",
      "He asked Emma for advice in Slack — she gave some tips but suggested he run it by you too",
      "CloudTech is a healthy account — good context for a first solo QBR",
    ],
    sources: ["Calendar", "Slack"],
    severity: "watch",
    scope: "individual",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "Tyler's first QBR is a coaching opportunity. The account is healthy, so the risk is low — focus on building his skills and confidence rather than perfecting the deck.",
    suggestedAction:
      "Offer to do a dry run with Tyler this week. Keep it supportive, not evaluative.",
    actionLabel: "Message Tyler about dry run",
    slackBrief:
      "{handle}'s first solo QBR is next week — may need a dry run.",
    slackActionLabel: "Message Tyler about dry run",
    relatedMembers: ["tyler-brooks"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "team-pulse-response",
    title: "Customer Success Team",
    summary: "Team satisfaction is high overall, but 'manager availability' scored low.",
    whyItMatters:
      "Your team's overall satisfaction is solid at 76, and they rate you high on trust. But 'manager availability' came in at 58 — well below the benchmark. With 15 direct reports, that's more of a structural challenge than anything personal.",
    signalTags: ["Pulse survey", "Manager availability 58", "Team of 15"],
    details: [
      "Overall team satisfaction: 76 (healthy)",
      "'Manager availability' dimension: 58 (below benchmark of 72)",
      "'Trust in manager' dimension: 85 (well above benchmark)",
      "'Clarity of expectations' dimension: 74 (at benchmark)",
      "Anonymous comment: 'Hard to get time with Raj but when I do it's always valuable'",
    ],
    sources: ["Pulse"],
    severity: "watch",
    scope: "team",
    insightType: "person",
    cardState: "active",
    workprintNote:
      "The gap between trust (85) and availability (58) is notable — your team values your input but can't get enough of it. This is a span-of-control issue, not a quality issue.",
    suggestedAction:
      "Consider office hours, a team lead structure, or adjusting 1:1 cadence for tenured team members to free up time for those who need more support.",
    slackBrief:
      "Team satisfaction is solid at 76, but 'manager availability' scored 58 — below benchmark.",
    relatedMembers: [],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "sophia-renewals",
    title: "Sophia Martinez",
    summary: "I drafted a recognition message for Sophia's perfect renewal quarter.",
    whyItMatters:
      "Sophia had a perfect quarter — all 8 accounts renewed with 12% average expansion. For someone at the 1-year mark, that's exceptional. Public recognition here reinforces the standard for the whole team.",
    signalTags: ["100% renewal", "12% expansion", "Recognition ready"],
    details: [
      "8/8 accounts renewed — 100% retention rate",
      "12% average expansion across renewals",
      "Highest NPS scores on the team for the second consecutive quarter",
    ],
    sources: ["Goals", "Recognition"],
    severity: "watch",
    scope: "individual",
    insightType: "agent-action",
    cardState: "needs_review",
    workprintNote:
      "Public recognition for Sophia sets a positive example and signals to the team what great looks like.",
    suggestedAction: "Review the recognition message and send when ready",
    actionLabel: "Review & send",
    todoLabel: "See the message",
    slackBrief:
      "Recognition message drafted for {handle} — perfect renewal quarter, 100% retention, 12% expansion.",
    slackActionLabel: "Review & send",
    relatedMembers: ["sophia-martinez"],
    generatedAt: "Today at 5:45am",
  },
  {
    id: "raj-weekly-digest",
    title: "Customer Success Team",
    summary: "I sent the weekly team digest — 3 renewals pending, 2 escalations active.",
    whyItMatters:
      "I posted the weekly summary to #cs-team covering this week's priorities. There are 3 renewals coming up and 2 active escalations you're already tracking.",
    signalTags: ["Weekly digest", "Auto-sent"],
    details: [
      "Team digest sent to #cs-team channel summarizing this week's priorities",
      "3 renewals pending this month, 2 active escalations tracked",
    ],
    sources: ["Slack", "Goals"],
    severity: "watch",
    scope: "team",
    insightType: "agent-action",
    cardState: "done_by_ai",
    workprintNote: "Automated digest helps the large team stay aligned without additional meetings.",
    suggestedAction: "Nothing to do — already handled",
    slackBrief:
      "Weekly team digest sent — 3 renewals pending, 2 escalations active.",
    relatedMembers: [],
    generatedAt: "Yesterday at 11:30pm",
  },
  {
    id: "raj-11-batch",
    title: "Customer Success Team",
    summary: "I prepared talking points for your 8 check-ins this week.",
    whyItMatters:
      "You've got 8 check-ins this week on your bi-weekly rotation. I flagged Marcus, Kate, and Tyler as the priority conversations based on what's going on with each of them right now.",
    signalTags: ["1:1 prep", "8 agendas ready"],
    details: [
      "8 1:1 agendas pre-populated based on each person's recent context and signals",
      "Priority conversations flagged: Marcus, Kate, Tyler",
    ],
    sources: ["Calendar"],
    severity: "watch",
    scope: "team",
    insightType: "agent-action",
    cardState: "done_by_ai",
    workprintNote: "Bi-weekly 1:1 cadence with priority flagging helps manage a large team effectively.",
    suggestedAction: "Nothing to do — already handled",
    slackBrief:
      "Talking points prepared for your 8 check-ins this week — Marcus, Kate, Tyler flagged as priority.",
    relatedMembers: [],
    generatedAt: "Yesterday at 11:30pm",
  },
];

const rajChatConfigs: SignalChatConfig[] = [
  {
    signalId: "marcus-j-disengagement",
    suggestedQuestions: [
      "What changed 6 weeks ago?",
      "How should I approach this?",
      "Is he likely to resign?",
    ],
    responses: {
      "What changed 6 weeks ago?":
        "Looking at the timeline, Marcus's decline started around the time you reorganized account assignments. He lost two accounts he'd nurtured for over a year and was assigned three new ones. He didn't push back at the time, but his engagement dropped steadily from that point. It's possible he felt the reassignment was a demotion signal, even though it wasn't intended that way.",
      "How should I approach this?":
        "Be direct but warm: 'Marcus, I've noticed you seem less engaged lately and I want to understand what's going on. You've been a high performer and I value your contribution — I want to make sure I'm not missing something.' Avoid referencing specific metrics; focus on the relationship. If the account reassignment is a factor, acknowledge it and explain your reasoning.",
      "Is he likely to resign?":
        "The pattern is concerning. The combination of performance decline, reduced Slack activity, and withdrawing from activities he previously led (the knowledge-sharing sessions) mirrors patterns that have preceded departures on other teams. However, Marcus hasn't shown explicit flight signals like LinkedIn updates or suddenly using PTO. You likely have a 2-4 week window to course-correct if you act now.",
    },
    fallbackResponse:
      "Marcus's disengagement pattern needs prompt attention. The longer it goes unaddressed, the harder it is to recover. A genuine, curious conversation this week is the most important thing you can do.",
  },
  {
    signalId: "kate-churn-risk",
    suggestedQuestions: [
      "Which account is higher priority?",
      "Should I join the calls?",
      "What save strategies work for healthcare?",
    ],
    responses: {
      "Which account is higher priority?":
        "HealthFirst ($180K) is more urgent. Their admin hasn't logged in for 2 weeks, which often signals a decision-maker disengaging before a formal churn conversation. MedCore's support tickets suggest frustration but still engagement — they're trying to make it work. Focus your energy on HealthFirst first, then MedCore.",
      "Should I join the calls?":
        "For HealthFirst, yes — your presence signals executive commitment and gives Kate air cover. For MedCore, let Kate handle it with a clear save plan. She's your healthcare expert and MedCore's issues are more tactical (support responsiveness). Joining both calls would also take 2-3 hours from your already constrained calendar.",
      "What save strategies work for healthcare?":
        "Healthcare accounts respond to three things: (1) Executive sponsorship — having a senior leader acknowledge the relationship matters. (2) Concrete remediation plans with dates — healthcare buyers are process-oriented and want to see the fix, not just hear about it. (3) Value realization proof — can you show them what they'd lose? Usage data, time saved, outcomes achieved. Kate knows the vertical well — ask her to lead the strategy and support her with your executive presence where needed.",
    },
    fallbackResponse:
      "Two key accounts at churn risk simultaneously is serious but manageable. Kate is your healthcare expert — support her with executive presence on the highest-stakes account and let her run the save strategy on the other.",
  },
  {
    signalId: "emma-escalation",
    suggestedQuestions: [
      "What caused the implementation delay?",
      "How should I prepare for Thursday?",
      "Is the account really at risk?",
    ],
    responses: {
      "What caused the implementation delay?":
        "The integration with Meridian's legacy HR system hit unexpected compatibility issues. Our engineering team underestimated the complexity by about 3 weeks. Emma flagged the risk early but the timeline wasn't adjusted until it was already slipping. The customer feels blindsided, which is driving the escalation more than the delay itself.",
      "How should I prepare for Thursday?":
        "Three things: (1) Review the revised implementation timeline — make sure you can speak confidently to when things will be delivered. (2) Prepare a brief acknowledgment of what went wrong and what we've changed to prevent recurrence. (3) Come with a goodwill gesture — extended support hours, a dedicated implementation engineer, or a QBR within 30 days of go-live. Emma can brief you on the customer's specific hot buttons.",
      "Is the account really at risk?":
        "Not immediately — Meridian signed a 2-year contract with 18 months remaining. But the escalation is a relationship risk that affects expansion potential ($450K could grow to $700K+ if the implementation lands well). The VP requesting executive review is a warning shot, not an ultimatum. Your goal Thursday is to de-escalate and rebuild confidence.",
    },
    fallbackResponse:
      "The Meridian escalation is manageable — the customer wants to see senior leadership care, not necessarily make changes. Show up prepared, acknowledge the miss, and present a concrete path forward.",
  },
  {
    signalId: "team-pulse-response",
    suggestedQuestions: [
      "How do I fix manager availability with 15 reports?",
      "Should I restructure the team?",
      "What's the ideal span of control?",
    ],
    responses: {
      "How do I fix manager availability with 15 reports?":
        "A few structural options: (1) Office hours — set 2-3 hours per week where anyone can drop in. This feels more accessible than formal 1:1s. (2) Tiered 1:1 cadence — weekly for newer team members (Tyler, Ryan, Ben), bi-weekly for tenured high performers (Rachel, Olivia, Emma), monthly for steady-state performers. (3) Promote a team lead — Olivia is already doing this informally. Making it official gives her the title she wants and gives you a layer of support.",
      "Should I restructure the team?":
        "15 direct reports is at the edge of what's sustainable. The pulse data confirms it's affecting your team's experience. Consider splitting into two pods — you manage one and a team lead manages the other, with you overseeing both. Olivia is the natural choice for team lead. This would also solve the promotion conversation that's been pending.",
      "What's the ideal span of control?":
        "Research suggests 5-9 direct reports for managers who need to coach and develop their teams (like CSMs). At 15, you're forced into a more transactional management style — you can set direction and clear blockers but can't do deep coaching. The 'availability' score of 58 reflects this structural constraint. The team isn't saying you're a bad manager; they're saying the math doesn't work.",
    },
    fallbackResponse:
      "The manager availability gap is a structural problem, not a personal one. With 15 reports, the math is challenging. Consider creating a team lead layer or adjusting your 1:1 cadence to focus your time where it matters most.",
  },
];

// ─── User 5: Maya Rodriguez — HR Admin, 2 reports, org-wide access ──────────

const mayaTeam: TeamMember[] = [
  {
    id: "claire-dubois",
    name: "Claire Dubois",
    role: "People Operations Manager",
    tenure: "3 years",
    avatarUrl: "https://i.pravatar.cc/80?img=38",
    notes:
      "Runs all HR operations — payroll, benefits, compliance. Highly organized, trusted across the org. Currently managing the annual benefits renewal.",
    baseline: {
      meetingHours: "16-20hrs/week",
      oneOnOneAttendance: "Never missed",
    },
    currentStatus: "quiet",
    statusSummary: "Benefits renewal on track, no flags.",
    signalTags: ["On track", "Benefits renewal"],
  },
  {
    id: "jason-park",
    name: "Jason Park",
    role: "People Analytics Lead",
    tenure: "1 year",
    avatarUrl: "https://i.pravatar.cc/80?img=64",
    notes:
      "Built the people analytics function from scratch. Strong with data, still developing stakeholder communication skills. Working on the board-ready people metrics dashboard.",
    baseline: {
      meetingHours: "12-16hrs/week",
      slackActivity: "Moderate — more async than sync",
    },
    currentStatus: "watch",
    statusSummary: "Board metrics dashboard behind schedule.",
    signalTags: ["Deadline risk", "Board prep"],
  },
];

const mayaSignals: Signal[] = [
  {
    id: "org-attrition-pattern",
    title: "Engineering & Customer Success",
    summary:
      "Attrition is accelerating — 7 departures this quarter vs 3 last quarter.",
    whyItMatters:
      "Engineering has lost 3 people from Infrastructure alone, and Customer Success lost 2 after a reorg of account assignments. The departures aren't random — exit interviews cite workload, unclear growth paths, and compensation gaps. If the pattern holds, you're on pace for 20%+ annual attrition in these departments.",
    signalTags: ["Attrition spike", "Exit interview themes", "2 departments"],
    details: [
      "7 departures this quarter across Engineering (4) and Customer Success (2) and Product (1)",
      "Exit interview themes: workload (5 of 7), growth paths (4 of 7), compensation (3 of 7)",
      "Engineering Infrastructure hit hardest — down to 4 from 7 in 6 months",
      "Customer Success departures followed the account reassignment in week 8",
      "Remaining employees in affected teams showing elevated flight risk signals",
    ],
    sources: ["Pulse", "1:1 Notes", "Calendar"],
    severity: "act" as const,
    scope: "team" as const,
    insightType: "person" as const,
    cardState: "active" as const,
    workprintNote:
      "The convergence of attrition across multiple departments suggests systemic issues — not isolated manager problems. This needs a coordinated response from People and leadership.",
    suggestedAction:
      "Convene a retention task force with Diana (Engineering) and Raj (CS) this week. Bring the exit interview data and a draft stay-interview plan for high-risk employees.",
    actionLabel: "Schedule with Diana & Raj",
    todoLabel: "Retention meeting this week",
    slackBrief:
      "Attrition accelerating — 7 departures this quarter vs 3 last. Engineering and CS hardest hit.",
    slackActionLabel: "Schedule with Diana & Raj",
    relatedMembers: [],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "manager-effectiveness-gap",
    title: "Manager Development",
    summary:
      "Two managers scored below threshold on upward feedback — both are first-time managers.",
    whyItMatters:
      "James Whitfield (Engineering) and one CS manager both scored below 60 on 'provides clear feedback' and 'supports career development' in upward reviews. Both are first-time managers who were promoted from IC roles. Without intervention, their teams are 2.3x more likely to experience attrition in the next 6 months.",
    signalTags: [
      "Manager effectiveness",
      "Below threshold",
      "First-time managers",
    ],
    details: [
      "James Whitfield: 'provides clear feedback' score 52 (threshold 65), down from 64 last cycle",
      "CS manager: 'supports career development' score 48 (threshold 65)",
      "Both promoted from IC roles within the last 18 months",
      "Research shows teams with sub-60 manager scores have 2.3x attrition risk",
      "Neither manager has completed the manager development program",
    ],
    sources: ["Pulse", "Goals"],
    severity: "act" as const,
    scope: "team" as const,
    insightType: "person" as const,
    cardState: "active" as const,
    workprintNote:
      "First-time managers often struggle with feedback and career development because they were promoted for technical skills, not people skills. This is a coaching gap, not a character flaw.",
    suggestedAction:
      "Enroll both in the manager development cohort starting next month. Schedule a 1:1 with Diana to discuss James's specific coaching needs.",
    actionLabel: "Add to Diana's 1:1",
    todoLabel: "1:1 topic: James's coaching plan",
    slackBrief:
      "Two first-time managers scored below threshold on upward feedback — coaching gap identified.",
    slackActionLabel: "Add to Diana's 1:1",
    relatedMembers: [],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "engagement-divergence",
    title: "Organization-wide",
    summary:
      "Engagement scores are diverging between departments — a 22-point spread has opened up.",
    whyItMatters:
      "Product team engagement is at 81 and climbing. Engineering is at 62 and falling. Customer Success sits at 72 but 'manager availability' is dragging it down. A 22-point spread between departments creates cultural fractures — people in lower-scoring departments start to feel like second-class citizens, and cross-team collaboration suffers.",
    signalTags: [
      "Engagement divergence",
      "22-point spread",
      "Cultural risk",
    ],
    details: [
      "Product: 81 (+4 from last cycle) — highest in 12 months",
      "Customer Success: 72 (flat) — 'manager availability' at 58 is the drag",
      "Engineering: 62 (-8 from last cycle) — 'confidence in direction' at 55 is critical",
      "Design: 76 (flat) — small team, stable",
      "22-point spread between highest (Product) and lowest (Engineering) departments",
    ],
    sources: ["Pulse"],
    severity: "watch" as const,
    scope: "team" as const,
    insightType: "person" as const,
    cardState: "active" as const,
    workprintNote:
      "Department-level engagement gaps often reflect structural issues — reorgs, unclear direction, manager effectiveness — not just morale. The fix needs to be targeted by department, not one-size-fits-all.",
    suggestedAction:
      "Share the department comparison with the leadership team at Thursday's meeting. Propose department-specific action plans rather than org-wide initiatives.",
    actionLabel: "Draft department comparison brief",
    slackBrief:
      "22-point engagement spread between departments — Product at 81, Engineering at 62.",
    relatedMembers: [],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "onboarding-nps-decline",
    title: "New Hire Experience",
    summary:
      "Onboarding NPS dropped from 72 to 58 — new hires are rating their first 90 days lower.",
    whyItMatters:
      "Your last 3 cohorts rated onboarding progressively lower. The biggest complaints: 'no clear 30/60/90 plan,' 'manager was too busy,' and 'buddy system didn't work.' Poor onboarding correlates with 34% higher first-year attrition — you can't afford that on top of the existing attrition trend.",
    signalTags: ["Onboarding NPS", "↓14 points", "New hire risk"],
    details: [
      "Onboarding NPS: 58 (was 72 six months ago, was 68 three months ago)",
      "Top complaint: 'No clear 30/60/90 day plan' — cited by 60% of recent hires",
      "Second: 'Manager was too busy for check-ins' — especially in Engineering and CS",
      "Buddy program participation dropped to 40% (was 85% at launch)",
      "Time-to-productivity up 15% for Q1 cohort vs Q3 2025 cohort",
    ],
    sources: ["Pulse", "Goals"],
    severity: "watch" as const,
    scope: "team" as const,
    insightType: "person" as const,
    cardState: "active" as const,
    workprintNote:
      "Onboarding decay is often a leading indicator of broader organizational strain — when managers are too stretched to onboard well, it signals capacity problems across the system.",
    suggestedAction:
      "Review the onboarding program with Claire. Prioritize reinstating the buddy system and adding structured 30/60/90 check-ins to the manager playbook.",
    actionLabel: "Add to Claire's 1:1",
    slackBrief:
      "Onboarding NPS dropped from 72 to 58 — new hires rating first 90 days lower.",
    slackActionLabel: "Add to Claire's 1:1",
    relatedMembers: ["claire-dubois"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "compensation-equity-flag",
    title: "Compensation & Equity",
    summary:
      "Gender pay gap in engineering roles widened to 6.2% — above your 5% threshold.",
    whyItMatters:
      "The adjusted gender pay gap in engineering grew from 4.1% to 6.2% this cycle, crossing the threshold you set last year. The gap is concentrated in senior IC roles where women are clustered at the lower end of the band. This matters for retention, compliance, and the credibility of your pay equity commitment.",
    signalTags: ["Pay equity", "6.2% gap", "Above threshold"],
    details: [
      "Adjusted gender pay gap in Engineering: 6.2% (was 4.1% last cycle, threshold is 5%)",
      "Gap concentrated at Senior Engineer level — women averaging 92nd percentile of band vs men at 97th",
      "3 of the 4 women at Senior Engineer level haven't had a market adjustment in 18 months",
      "Customer Success shows no significant gap (1.8%)",
      "Board-ready equity report due in 4 weeks",
    ],
    sources: ["Goals"],
    severity: "watch" as const,
    scope: "team" as const,
    insightType: "person" as const,
    cardState: "active" as const,
    workprintNote:
      "Pay equity gaps that cross stated thresholds need proactive correction — waiting for the next comp cycle risks losing trust and talent. This is also a board-reportable metric.",
    suggestedAction:
      "Flag to Diana for engineering-specific market adjustments. Jason should prepare the equity analysis for the board report.",
    actionLabel: "Open comp adjustment workflow",
    slackBrief:
      "Gender pay gap in engineering widened to 6.2% — above your 5% threshold.",
    slackActionLabel: "Open comp adjustment workflow",
    relatedMembers: ["jason-park"],
    generatedAt: "Today at 6:00am",
  },
  {
    id: "org-health-digest",
    title: "Organization",
    summary:
      "I sent the monthly org health digest to the leadership team.",
    whyItMatters:
      "The digest covers attrition trends, engagement by department, manager effectiveness scores, and open headcount status. All metrics are current as of this morning.",
    signalTags: ["Monthly digest", "Auto-sent"],
    details: [
      "Monthly org health digest sent to leadership Slack channel",
      "Covers: attrition, engagement, manager scores, headcount",
    ],
    sources: ["Slack"],
    severity: "watch" as const,
    scope: "team" as const,
    insightType: "agent-action" as const,
    cardState: "done_by_ai" as const,
    workprintNote:
      "Automated monthly digest keeps leadership informed without requiring a separate meeting.",
    suggestedAction: "Nothing to do — already handled",
    slackBrief:
      "Monthly org health digest sent to leadership — attrition, engagement, manager scores covered.",
    relatedMembers: [],
    generatedAt: "Yesterday at 11:30pm",
  },
  {
    id: "board-metrics-draft",
    title: "Board Reporting",
    summary:
      "I drafted the quarterly people metrics summary for board review.",
    whyItMatters:
      "Jason's dashboard is behind schedule, so I prepared a board-ready summary of key people metrics — attrition, engagement, headcount, DEI indicators — based on current data. Jason can refine it, but you have a working draft.",
    signalTags: ["Board prep", "Draft ready"],
    details: [
      "Board-ready people metrics summary drafted",
      "Covers: attrition (7 this quarter), engagement (org avg 72), headcount (4 open), DEI indicators",
    ],
    sources: ["Goals", "Pulse"],
    severity: "watch" as const,
    scope: "team" as const,
    insightType: "agent-action" as const,
    cardState: "done_by_ai" as const,
    workprintNote:
      "Having a working draft takes pressure off Jason while he catches up on the dashboard.",
    suggestedAction: "Nothing to do — already handled",
    slackBrief:
      "Board-ready people metrics summary drafted — covers attrition, engagement, headcount, DEI.",
    relatedMembers: ["jason-park"],
    generatedAt: "Yesterday at 11:30pm",
  },
];

const mayaChatConfigs: SignalChatConfig[] = [
  {
    signalId: "org-attrition-pattern",
    suggestedQuestions: [
      "What's driving the departures?",
      "Which teams are most at risk?",
      "What should we do first?",
    ],
    responses: {
      "What's driving the departures?":
        "Exit interviews reveal three overlapping themes: (1) Workload — cited by 5 of 7 departing employees. Infrastructure lost 3 engineers, so the remaining team absorbed unsustainable on-call and project load. CS saw a similar dynamic after the account reassignment. (2) Growth paths — 4 of 7 said they didn't see a clear path to promotion or skill development. (3) Compensation — 3 cited competing offers 10-20% above current comp. The concerning pattern is that these themes feed each other: overloaded people can't invest in growth, and if comp doesn't reflect the extra burden, they look elsewhere.",
      "Which teams are most at risk?":
        "Engineering Infrastructure is critical — they're at 4 from 7, with one more flagged as flight risk in Pulse. If Carlos loses one more engineer, the team may not be viable as an independent unit. In CS, Derek absorbed 3 extra accounts and his after-hours work is up 40% — he's compensating silently. The common thread: departments that recently went through structural changes (reorg, reassignment) without adding capacity to absorb the disruption.",
      "What should we do first?":
        "Three parallel tracks: (1) This week — convene a retention task force with Diana and Raj. Bring the exit interview data and propose stay-interviews for the 5-6 highest-risk employees. (2) Within two weeks — fast-track market adjustments for the roles where comp was cited as a factor. (3) Within a month — launch a workload audit in Engineering and CS to identify where capacity is critically low and propose rebalancing or backfill.",
    },
    fallbackResponse:
      "The attrition pattern needs a coordinated response across departments. The exit interview themes — workload, growth paths, compensation — suggest systemic issues that require structural fixes, not just individual retention conversations.",
  },
  {
    signalId: "manager-effectiveness-gap",
    suggestedQuestions: [
      "Is this a training issue or a hiring issue?",
      "What support should we provide?",
      "How do we prevent this with future promotions?",
    ],
    responses: {
      "Is this a training issue or a hiring issue?":
        "Training. Both James and the CS manager were strong ICs promoted for their technical expertise. The skills that made them great ICs — deep focus, independent problem-solving, technical excellence — don't automatically translate to management. Providing feedback and developing careers are skills that need to be built deliberately. The fact that neither completed the manager development program suggests the problem is structural — the program may not be mandatory, accessible, or well-timed relative to when people get promoted.",
      "What support should we provide?":
        "A three-part approach: (1) Enroll both in the next manager development cohort — make it mandatory, not optional. (2) Pair each with a management mentor — Diana could mentor James, and an experienced CS leader could support the other. (3) Set specific improvement targets: 'feedback quality' score above 65 by next cycle, with monthly check-ins on progress. The goal is to make management development a supported journey, not a sink-or-swim expectation.",
      "How do we prevent this with future promotions?":
        "Three changes to the promotion process: (1) Require a 'management readiness' assessment before promoting ICs to people manager roles — not to block promotions, but to identify where new managers will need support. (2) Make the first 6 months a 'manager residency' with structured learning, mentorship, and lighter team loads. (3) Create an IC career track that's equally valued — some great engineers shouldn't become managers, and that should be okay.",
    },
    fallbackResponse:
      "First-time manager struggles are predictable and preventable. The current gap reflects a systemic issue in how we prepare new managers — invest in structured development rather than assuming management skills will emerge naturally.",
  },
  {
    signalId: "engagement-divergence",
    suggestedQuestions: [
      "Why is Engineering so much lower?",
      "Should we run a targeted survey?",
      "How do I present this to leadership?",
    ],
    responses: {
      "Why is Engineering so much lower?":
        "Three compounding factors: (1) The reorg 3 weeks ago created uncertainty about Q2 priorities — Engineering anonymous comments say 'unclear priorities' and 'too many changes.' (2) Infrastructure attrition is dragging the department average down — that team's score alone is in the low 50s. (3) The Platform-Data conflict over API ownership is creating visible tension that affects morale beyond just those two teams. Product, by contrast, has clear Q2 goals, stable teams, and a release that's going well — clarity drives engagement.",
      "Should we run a targeted survey?":
        "Not yet — you have enough data to act. Running another survey right now risks survey fatigue, especially in Engineering where people are already feeling overburdened. Instead, use the exit interview themes and Pulse data you already have. If you want more qualitative input, skip-level listening sessions would be more valuable than another survey — Diana could host one for Engineering this month.",
      "How do I present this to leadership?":
        "Frame it as a risk-and-action story, not just metrics: 'We have a 22-point engagement spread between our highest and lowest departments. Here's what's driving it in each case, and here's our targeted plan.' Avoid presenting it as a single org-wide problem — each department needs a different intervention. Come with department-specific recommendations: Engineering needs clarity and retention support, CS needs structural capacity fixes, Product is a model to learn from.",
    },
    fallbackResponse:
      "The engagement divergence reflects different challenges in different departments — not one org-wide issue. The most effective response targets each department's specific drivers rather than launching a blanket initiative.",
  },
  {
    signalId: "onboarding-nps-decline",
    suggestedQuestions: [
      "What broke in the buddy system?",
      "Is this connected to the attrition?",
      "What's the quick fix?",
    ],
    responses: {
      "What broke in the buddy system?":
        "Participation dropped from 85% to 40% because buddies weren't given protected time. When teams got stretched — especially in Engineering and CS — buddy duties were the first thing to go. The program was voluntary and had no accountability mechanism. The new hires who did get active buddies rated onboarding 25 points higher than those who didn't, so the program works when it's actually used.",
      "Is this connected to the attrition?":
        "Yes, in two ways. First, the teams losing people are exactly the teams where managers are too stretched to onboard well — Infrastructure and CS. When remaining team members absorb more work, they have less bandwidth for new hire support. Second, poor onboarding is a leading indicator of future attrition — research shows 34% higher first-year turnover when onboarding is rated poorly. So today's onboarding problems become tomorrow's attrition data.",
      "What's the quick fix?":
        "Two things that can change this week: (1) Reinstate mandatory 30/60/90 check-ins between new hires and their managers — add them to the calendar automatically, not optionally. (2) For the buddy program, convert from voluntary to structured: assign buddies, protect 2 hours/week of buddy time, and check in with new hires at day 30. The longer-term fix is building onboarding quality into manager scorecards so it's not treated as optional overhead.",
    },
    fallbackResponse:
      "Onboarding NPS decline is both a symptom and a cause of broader organizational strain. Fix the immediate structural issues (buddy system, 30/60/90 plans) while addressing the root capacity problems that are making onboarding deteriorate.",
  },
  {
    signalId: "compensation-equity-flag",
    suggestedQuestions: [
      "How did the gap widen?",
      "What will this cost to fix?",
      "What do I tell the board?",
    ],
    responses: {
      "How did the gap widen?":
        "Two factors converged: (1) The last round of market adjustments in Engineering skewed toward roles where men were overrepresented (DevOps, Infrastructure), while Senior Engineer roles with more gender balance didn't receive the same adjustment. (2) Three of the four women at Senior Engineer level haven't had a band adjustment in 18 months — they were hired at competitive rates that have since fallen below market. The gap isn't from intentional bias; it's from well-intentioned market adjustments that didn't account for equity impact.",
      "What will this cost to fix?":
        "Rough estimate: $45-60K in total adjustments across the 3-4 impacted roles. That's a combination of market adjustments to bring them to the 95th+ percentile of their bands and a small equity correction. In the context of the risk — attrition of experienced senior engineers, board scrutiny, legal exposure — the cost is very manageable. I'd recommend Jason build the precise model this week for your approval.",
      "What do I tell the board?":
        "Be direct: 'Our adjusted gender pay gap in Engineering exceeded our 5% threshold this cycle. We've identified the root cause — market adjustments that didn't account for equity impact — and we have a correction plan that will bring us back within threshold by next quarter. Total investment is $45-60K.' Boards respond well to: awareness, root cause, plan, timeline. What they don't respond well to is being surprised or feeling like it wasn't being monitored.",
    },
    fallbackResponse:
      "The pay equity gap crossing your stated threshold requires proactive correction. The root cause is identifiable and fixable — act before it becomes a retention, compliance, or board-level issue.",
  },
];

// ─── Assemble all user profiles ──────────────────────────────────────────────

import { manager as sarahManager, team as sarahTeam } from "./team";
import { allSignals as sarahSignals } from "./signals";

// Re-import chat configs from signal-chat-data for Sarah
// We'll reference them by re-exporting the existing functions
import { getSuggestedQuestions as sarahGetSuggested, getChatResponse as sarahGetChat } from "./signal-chat-data";

export const userProfiles: UserProfile[] = [
  {
    id: "tom-nguyen",
    manager: {
      name: "Tom Nguyen",
      firstName: "Tom",
      role: "Design Lead",
      avatarUrl: "https://i.pravatar.cc/80?img=11",
      teamSize: 1,
      weekContext: "Week 14 of Q1 — quiet week across the board",
    },
    team: tomTeam,
    signals: tomSignals,
    chatConfigs: tomChatConfigs,
  },
  {
    id: "sarah-chen",
    manager: {
      ...sarahManager,
      firstName: "Sarah",
    },
    team: sarahTeam,
    signals: sarahSignals,
    chatConfigs: [], // Sarah uses the existing signal-chat-data.ts functions
  },
  {
    id: "diana-morales",
    isAdmin: true,
    manager: {
      name: "Diana Morales",
      firstName: "Diana",
      role: "VP of Engineering",
      avatarUrl: "https://i.pravatar.cc/80?img=48",
      teamSize: 5,
      weekContext: "Week 14 of Q1 — post-reorg, Q2 planning in progress",
    },
    team: dianaTeam,
    signals: dianaSignals,
    chatConfigs: dianaChatConfigs,
  },
  {
    id: "raj-patel",
    manager: {
      name: "Raj Patel",
      firstName: "Raj",
      role: "Customer Success Director",
      avatarUrl: "https://i.pravatar.cc/80?img=69",
      teamSize: 15,
      weekContext: "Week 14 of Q1 — renewal season, 3 key accounts due",
    },
    team: rajTeam,
    signals: rajSignals,
    chatConfigs: rajChatConfigs,
  },
  {
    id: "maya-rodriguez",
    isAdmin: true,
    manager: {
      name: "Maya Rodriguez",
      firstName: "Maya",
      role: "Head of People",
      avatarUrl: "https://i.pravatar.cc/80?img=29",
      teamSize: 2,
      weekContext: "Week 14 of Q1 — annual engagement survey closing Friday",
    },
    team: mayaTeam,
    signals: mayaSignals,
    chatConfigs: mayaChatConfigs,
  },
];

export function getUserProfile(id: string): UserProfile {
  return userProfiles.find((p) => p.id === id) ?? userProfiles[1]; // default to Sarah
}

export function getUserChatResponse(profile: UserProfile, signalId: string, question: string): string {
  // For Sarah, use the existing chat data system
  if (profile.id === "sarah-chen") {
    return sarahGetChat(signalId, question);
  }

  const config = profile.chatConfigs.find((c) => c.signalId === signalId);
  if (!config) {
    return "I don't have enough context about this signal to provide a helpful response.";
  }

  // Exact match
  const exactMatch = config.responses[question];
  if (exactMatch) return exactMatch;

  // Keyword fuzzy match
  const questionLower = question.toLowerCase();
  for (const [key, response] of Object.entries(config.responses)) {
    const keyWords = key.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    const matchCount = keyWords.filter((w) => questionLower.includes(w)).length;
    if (matchCount >= 2) return response;
  }

  return config.fallbackResponse;
}

export function getUserSuggestedQuestions(profile: UserProfile, signalId: string): string[] {
  // For Sarah, use the existing chat data system
  if (profile.id === "sarah-chen") {
    return sarahGetSuggested(signalId);
  }

  const config = profile.chatConfigs.find((c) => c.signalId === signalId);
  return config?.suggestedQuestions ?? [];
}
