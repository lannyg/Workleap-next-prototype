interface SignalChatConfig {
  signalId: string;
  suggestedQuestions: string[];
  responses: Record<string, string>;
  fallbackResponse: string;
}

const signalChatConfigs: SignalChatConfig[] = [
  {
    signalId: "jordan-converging",
    suggestedQuestions: [
      "How should I approach this?",
      "Could this be temporary?",
      "What's behind the meeting spike?",
    ],
    responses: {
      "How should I approach this?":
        "I'd recommend opening with curiosity — something like \"I noticed we've missed our last two 1:1s. I want to make sure I'm not adding to your plate — what would be most helpful right now?\" This keeps it open-ended and avoids signaling that you're monitoring metrics. Jordan's pattern has been consistently strong for 8 months, so this is likely situational.",
      "Could this be temporary?":
        "It could be. The meeting spike appears tied to the checkout redesign entering cross-functional review — 6 new recurring meetings with Design, QA, and Product. That part may resolve naturally. The missed 1:1s are the piece worth watching: Jordan has never skipped one before, which suggests they're deprioritizing relationship time to keep execution going. That's often what happens before things compound.",
      "What's behind the meeting spike?":
        "The jump from 16hrs to 28hrs appears to be driven by the checkout redesign entering its cross-functional review phase. There are 6 new recurring meetings this week with stakeholders from Design, QA, and Product. This is likely a temporary spike tied to the project phase, but combined with the at-risk goal status, it may mean Jordan is getting pulled into alignment work instead of execution time.",
    },
    fallbackResponse:
      "Based on what I'm seeing, I'd suggest addressing this in your next 1:1 with an open-ended check-in. Jordan's 8-month track record of consistency suggests this is situational — the key is understanding what's driving the shift before it compounds.",
  },
  {
    signalId: "marcus-priya-gap",
    suggestedQuestions: [
      "Should I bring this up directly?",
      "Is this normal for project phases?",
      "What could explain the silence?",
    ],
    responses: {
      "Should I bring this up directly?":
        "I'd recommend against asking either of them directly about the other — that can create awkwardness. Instead, in your 1:1 with each, try a general question like \"How's the design-eng handoff going for you lately?\" This gives them space to surface anything without feeling monitored. If both say everything is fine, it may just be a temporary workflow shift.",
      "Is this normal for project phases?":
        "Looking at their history, Marcus and Priya's collaboration has been remarkably consistent — daily interactions for the past 14 months across project phases including two major launches. A 9-day gap with zero direct interaction is unprecedented for them. Project phase changes typically show a shift in interaction type, not a complete stop.",
      "What could explain the silence?":
        "A few possibilities. Most benign: one of them shifted to a deep-focus workstream that temporarily reduced collaboration needs. More concerning: there may be an unresolved disagreement from the last design review. Priya's broader Slack drop (60%) suggests she may be the one pulling back. In past patterns, when Priya goes quiet it has correlated with interpersonal friction, not workload.",
    },
    fallbackResponse:
      "The collaboration gap between Marcus and Priya is unusual given their 14-month baseline of daily interaction. I'd recommend exploring this gently in your upcoming 1:1s this week rather than addressing it head-on.",
  },
  {
    signalId: "alex-commitment",
    suggestedQuestions: [
      "How should I approach the feedback?",
      "What did I commit to exactly?",
      "How much time do I need?",
    ],
    responses: {
      "How should I approach the feedback?":
        "Alex is presenting to leadership in two weeks, so focus feedback on the audience. Leadership presentations at this stage typically need: a clear problem framing (not just solution), a \"what we learned\" narrative, and explicit asks. Since Alex is 4 months in, they may not know these norms yet. Frame it as \"let me share what I know about what this audience responds to\" rather than critiquing content.",
      "What did I commit to exactly?":
        "In your 1:1 on February 24th, you said you'd review Alex's draft presentation and give feedback on both content and delivery. You also mentioned potentially doing a dry run together. No timeline was set explicitly, but Alex noted it in their 1:1 doc as an action item.",
      "How much time do I need?":
        "For a meaningful review: about 30–45 minutes. 15 minutes to read the deck, 15–20 for a live walkthrough with Alex, and 10 for written follow-up notes. If you also do the dry run you mentioned, add another 30 minutes. The minimum viable version is 30 minutes for a combined review and verbal feedback.",
    },
    fallbackResponse:
      "The key context is that Alex is 4 months in and still building confidence. Following through on development commitments during this ramp period reinforces that you're invested in their growth.",
  },
  {
    signalId: "pulse-clarity",
    suggestedQuestions: [
      "What could be causing this?",
      "How should I address it?",
      "Is this connected to other signals?",
    ],
    responses: {
      "What could be causing this?":
        "A 12-point drop for two consecutive cycles is significant — your team was stable at 78–82 for 14 months. Common drivers include shifting priorities without explicit communication, implicit expectations that haven't been verbalized, or role ambiguity during project transitions. Given the timing, the team may be experiencing scope uncertainty or unclear ownership boundaries.",
      "How should I address it?":
        "I'd suggest a dedicated 30-minute session (not tacked onto a standup) where you explicitly name the topic: \"I want to make sure everyone is clear on what success looks like for the next three weeks.\" Have each person state their top priority and what they think is expected of them. Misalignments surface naturally. Avoid framing it as \"the pulse scores dropped\" — focus on the behavior you want, not the metric.",
      "Is this connected to other signals?":
        "There's a plausible connection. Jordan's goal going to at-risk and Alex's pending feedback both relate to expectations — one about project expectations, the other about development expectations. If you've been stretched thin, expectation-setting across the board may have slipped. The pulse data is anonymous so we can't confirm who's driving the drop, but the pattern is suggestive.",
    },
    fallbackResponse:
      "A sustained drop in \"clarity of expectations\" usually points to communication gaps rather than performance issues. The most effective intervention is typically an explicit realignment conversation, not individual check-ins.",
  },
  {
    signalId: "marcus-agenda",
    suggestedQuestions: [
      "What's on the agenda?",
      "Should I add anything about Priya?",
      "What's Marcus's communication style?",
    ],
    responses: {
      "What's on the agenda?":
        "Three main topics: (1) Release timeline status and remaining blockers — Marcus has been tracking two dependency issues. (2) The collaboration dynamic with Priya — framed as 'How's the design-eng handoff going?' rather than directly referencing the silence. (3) His capacity for the final sprint. Structured to let Marcus lead, since he prefers to set the pace in 1:1s.",
      "Should I add anything about Priya?":
        "The agenda already includes a soft entry point about design-eng collaboration. I'd suggest keeping it general — 'How's the handoff going for you lately?' — rather than saying you've noticed they haven't been talking. If Marcus raises something specific, follow that thread. If he says everything is fine, note it and compare with what Priya says in her 1:1.",
      "What's Marcus's communication style?":
        "Marcus is async-first and prefers structured conversations. He typically prepares for 1:1s ahead of time, which is why sharing the agenda early helps. He responds better to specific questions than open-ended check-ins. His meeting load (28–34hrs) is high but normal for his role.",
    },
    fallbackResponse:
      "The 1:1 agenda was drafted based on Marcus's current context — the release timeline, his collaboration patterns, and your upcoming priorities. Review it to make sure the tone and topics feel right.",
  },
  {
    signalId: "nina-recognition",
    suggestedQuestions: [
      "What did Nina ship?",
      "What should the message say?",
      "Why is this worth calling out?",
    ],
    responses: {
      "What did Nina ship?":
        "Nina shipped a comprehensive test automation framework she's been building for several months. It covers end-to-end testing for core product flows, reduces manual QA time by an estimated 40%, and establishes patterns the rest of the team can build on. Largely a solo effort from proposal through implementation.",
      "What should the message say?":
        "The draft highlights both the technical achievement and its team impact: 'I want to recognize Nina for shipping the test automation framework — a multi-month effort she drove from concept to completion. This doesn't just improve our testing; it sets a foundation the whole team will benefit from.' Feel free to personalize with specific details you've observed.",
      "Why is this worth calling out?":
        "Nina is 3 years tenured — highly reliable but potentially at risk of feeling taken for granted. People who consistently deliver can become invisible precisely because they're so dependable. Timely, specific recognition for a major milestone reinforces that high-impact work doesn't go unnoticed. That matters for long-term engagement and retention.",
    },
    fallbackResponse:
      "Nina's test automation framework is a significant milestone — recognizing it promptly reinforces that major contributions are valued. The draft is ready for your review; personalize it before sending.",
  },
  {
    signalId: "pulse-reminders",
    suggestedQuestions: [
      "Who hasn't responded yet?",
      "What's our response rate?",
      "Why does participation matter?",
    ],
    responses: {
      "Who hasn't responded yet?":
        "Pulse survey responses are anonymous, so I can't identify specific individuals. 3 out of 5 team members have completed the survey so far. Reminders were sent to the 2 who haven't — typically, reminders bring participation to 90%+ within 24 hours.",
      "What's our response rate?":
        "Currently 60% (3 of 5). Your historical average is 95%, so this cycle is lower than usual. Full participation is especially important right now because you're tracking the clarity-of-expectations decline — incomplete data makes it harder to know if the trend is continuing or improving.",
      "Why does participation matter?":
        "With a team of 5, every missing response has a significant impact. At 60% participation, the clarity-of-expectations score could swing 5–8 points based on who hasn't responded yet. Full participation gives you a clearer signal about whether intervention is needed or if the previous drop was an anomaly.",
    },
    fallbackResponse:
      "The pulse survey reminders were sent automatically — no action needed from you. Full participation will give you better data on the clarity-of-expectations trend you're monitoring.",
  },
];

export function getSuggestedQuestions(signalId: string): string[] {
  const config = signalChatConfigs.find((c) => c.signalId === signalId);
  return config?.suggestedQuestions ?? [];
}

// ─── General Slack conversation responses (not signal-specific) ───

interface GeneralChatRule {
  keywords: string[];
  minMatches: number;
  response: string;
}

const generalChatRules: GeneralChatRule[] = [
  {
    keywords: ["jordan", "stretched", "overloaded", "meeting load", "too many meetings"],
    minMatches: 1,
    response:
      "Jordan's meeting load nearly doubled this week — from a typical 16hrs to 28hrs. That coincided with the checkout redesign entering cross-functional review. On top of that, your 1:1 was cancelled for the second week running and three Linear tickets are stalled. Jordan's been rock-solid for 8 months, so all of this shifting at once is unusual. I'd suggest rescheduling that 1:1 as a first step — want me to find a time?",
  },
  {
    keywords: ["marcus", "priya", "collaboration", "gap", "silent", "quiet"],
    minMatches: 1,
    response:
      "Marcus and Priya haven't had a direct interaction in 9 days — they normally sync daily on the design-eng handoff. Priya's also gone quiet in shared Slack channels, down about 60% from her 3-week average. It could just be a deep-focus sprint, but given their 14-month baseline of daily collaboration, it's worth a gentle check in your 1:1s. I'd avoid asking either about the other directly — try something like \"How's the design-eng handoff going for you lately?\"",
  },
  {
    keywords: ["alex", "scope", "off-scope", "ramp", "new hire", "pulled in"],
    minMatches: 1,
    response:
      "Alex is 4 months in and getting pulled into work outside his core area — he joined 3 payments meetings this week (not his project), got tagged in 8 off-scope Slack threads, and his own commits dropped 40%. Spreading thin this early can slow his ramp and blur ownership. A quick chat about how he's feeling about his workload would be a good next step. Want me to add it to his 1:1 agenda?",
  },
  {
    keywords: ["pulse", "clarity", "expectations", "survey", "score"],
    minMatches: 1,
    response:
      "Your team's \"clarity of expectations\" score dropped to 66 — that's down 12 points for two consecutive cycles, after holding steady in the 78–82 range for over 14 months. It's anonymous data, so I can't tell you who's driving it, but there's a plausible connection to what we're seeing with Jordan's at-risk goal and Alex's scope creep. I'd suggest a dedicated 30-minute session to realign on priorities — not tacked onto standup. Frame it around \"what does success look like for the next three weeks\" rather than mentioning the scores.",
  },
  {
    keywords: ["nina", "recognition", "shipped", "test automation", "framework"],
    minMatches: 1,
    response:
      "Nina shipped the test automation framework — a multi-month solo effort from proposal through implementation. It reduces manual QA time by about 40% and gives the team patterns to build on. She's been consistently delivering for 3 years, which means she's the kind of person who can become invisible precisely because she's so dependable. I've drafted a recognition message you can personalize and send. Want to take a look?",
  },
  {
    keywords: ["marcus", "1:1", "agenda", "talking points", "prep"],
    minMatches: 1,
    response:
      "The agenda for your 1:1 with Marcus covers three main topics: (1) Release timeline status and remaining blockers — he's tracking two dependency issues. (2) The collaboration dynamic with Priya, framed as a general design-eng handoff question. (3) His capacity for the final sprint. Marcus is async-first and prefers structured conversations, so having this early helps. Want me to share it with him ahead of time?",
  },
  {
    keywords: ["week", "summary", "overview", "everything", "what's going on", "recap", "catch me up"],
    minMatches: 1,
    response:
      "Here's your week at a glance:\n\n• *Jordan Lee* — may be overstretched. Meeting load doubled, Q1 goal at risk, missed 1:1s. Worth rescheduling that 1:1.\n• *Alex Park* — getting pulled into off-scope work. Commits down 40%. Quick chat about workload focus would help.\n• *Marcus & Priya* — 9-day communication gap, unusual for them. Explore gently in 1:1s.\n• *Team pulse* — \"Clarity of expectations\" dropped to 66 from a steady 78–82. Consider a team realignment session.\n• *Done for you* — Marcus's 1:1 agenda is drafted, Nina's recognition message is ready to review, and pulse survey reminders went out to 2 non-respondents.\n\nWhat would you like to dig into?",
  },
  {
    keywords: ["priority", "priorities", "most important", "urgent", "focus", "first", "start with"],
    minMatches: 1,
    response:
      "If I were ranking by urgency:\n\n1. *Reschedule your 1:1 with Jordan* — this is the most time-sensitive. Two missed weeks in a row and a goal going at-risk means the longer you wait, the more likely things compound.\n2. *Review Nina's recognition message* — she just shipped a big milestone. Timely recognition matters most in the first few days.\n3. *Check in with Alex about scope* — important but less urgent since his ramp timeline is longer.\n4. *Plan a clarity session with the team* — this one benefits from some prep, so it can wait until mid-week.\n\nThe Marcus–Priya dynamic is worth monitoring but doesn't need intervention today. Want me to help with any of these?",
  },
  {
    keywords: ["help", "what can you", "what do you", "capabilities", "how do you work"],
    minMatches: 1,
    response:
      "I monitor signals across your team's tools — Calendar, Slack, Linear, Goals, Pulse surveys, and GitHub — and surface patterns that might need your attention. I can:\n\n• Give you context on any signal (ask me about a specific person or topic)\n• Draft 1:1 agendas and talking points\n• Prepare recognition messages\n• Help you think through how to approach a conversation\n• Summarize what's happening across your team\n\nJust ask naturally — I'll work with whatever context I have.",
  },
  {
    keywords: ["thank", "thanks", "great", "helpful", "awesome", "perfect"],
    minMatches: 1,
    response:
      "Happy to help. I'll keep watching for anything else that comes up this week — if something shifts, I'll let you know. Have a good one! 👋",
  },
  {
    keywords: ["1:1", "one on one", "1-on-1", "check in", "check-in"],
    minMatches: 1,
    response:
      "You have a couple of 1:1s worth paying attention to this week:\n\n• *Jordan Lee* — this one got cancelled for the second week running. Given the converging signals (doubled meetings, at-risk goal, stalled tickets), I'd recommend rescheduling it as a priority.\n• *Marcus Rivera* — agenda is already drafted covering the release timeline, the Priya dynamic, and sprint capacity.\n\nFor your other 1:1s, nothing unusual is flagged right now. Want me to prep talking points for anyone else?",
  },
  {
    keywords: ["team", "how is my team", "team doing", "everyone", "team health"],
    minMatches: 1,
    response:
      "Overall, your team is in a transitional moment — not crisis territory, but several things shifting at once:\n\n• *Jordan* is the one to watch most closely — multiple signals converging, which is rare for him.\n• *Alex* is still ramping and starting to drift in scope — normal growing pain if caught early.\n• *Marcus & Priya* have an unusual communication gap that's worth monitoring.\n• *Nina* is a bright spot — she just shipped a major framework and deserves recognition.\n• *Team-level pulse* shows declining clarity of expectations, which connects to some of the individual dynamics.\n\nThe good news is nothing here is irreversible, and you have clear next steps for each.",
  },
];

function getGeneralChatResponse(question: string): string | null {
  const questionLower = question.toLowerCase();
  for (const rule of generalChatRules) {
    const matchCount = rule.keywords.filter((kw) =>
      questionLower.includes(kw.toLowerCase())
    ).length;
    if (matchCount >= rule.minMatches) return rule.response;
  }
  return null;
}

const generalFallback =
  "That's a good question. Based on what I'm seeing this week, the signals worth your attention are around Jordan's increased load, the Marcus–Priya communication gap, Alex drifting into off-scope work, and the team's declining clarity scores. Want me to go deeper on any of those?";

export function getSlackChatResponse(question: string): string {
  // First try general chat rules (broader matching)
  const general = getGeneralChatResponse(question);
  if (general) return general;

  // Then try signal-specific responses across all configs
  const questionLower = question.toLowerCase();
  for (const config of signalChatConfigs) {
    // Exact match
    const exactMatch = config.responses[question];
    if (exactMatch) return exactMatch;

    // Keyword match
    for (const [key, response] of Object.entries(config.responses)) {
      const keyWords = key
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3);
      const matchCount = keyWords.filter((w) =>
        questionLower.includes(w)
      ).length;
      if (matchCount >= 2) return response;
    }
  }

  return generalFallback;
}

export function getChatResponse(signalId: string, question: string): string {
  const config = signalChatConfigs.find((c) => c.signalId === signalId);
  if (!config) {
    return "I don't have enough context about this signal to provide a helpful response.";
  }

  // Exact match
  const exactMatch = config.responses[question];
  if (exactMatch) return exactMatch;

  // Keyword fuzzy match
  const questionLower = question.toLowerCase();
  for (const [key, response] of Object.entries(config.responses)) {
    const keyWords = key
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3);
    const matchCount = keyWords.filter((w) =>
      questionLower.includes(w)
    ).length;
    if (matchCount >= 2) return response;
  }

  return config.fallbackResponse;
}
