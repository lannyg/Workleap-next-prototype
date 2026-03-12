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
      "What should I say to Jordan?",
      "Is this a burnout pattern?",
      "What's behind the meeting spike?",
    ],
    responses: {
      "What should I say to Jordan?":
        "I'd recommend opening with curiosity rather than concern — something like \"I noticed we've missed our last two 1:1s. I want to make sure I'm not adding to your plate — what would be most helpful right now?\" This avoids signaling that you're monitoring their metrics. Jordan's pattern has been consistently strong for 8 months, so this is likely situational, not a trajectory change.",
      "Is this a burnout pattern?":
        "It's too early to label this as burnout, but the combination is worth watching. The meeting load nearly doubled while a major goal went to at-risk — that's a classic overcommitment signal. The missed 1:1s are the most telling piece: Jordan has never missed one before, which suggests they're deprioritizing relationship maintenance to keep execution going. That's often what happens before someone hits a wall.",
      "What's behind the meeting spike?":
        "The jump from 16hrs to 28hrs appears to be driven by the checkout redesign entering its cross-functional review phase. There are 6 new recurring meetings this week with stakeholders from Design, QA, and Product. This is likely a temporary spike tied to the project phase, but combined with the at-risk goal status, it may mean Jordan is getting pulled into alignment work instead of execution time.",
    },
    fallbackResponse:
      "Based on Jordan's signal pattern, I'd suggest addressing this in your next 1:1 with an open-ended check-in. Jordan's 8-month track record of consistency suggests this is situational — the key is understanding what's driving the shift before it compounds.",
  },
  {
    signalId: "marcus-priya-gap",
    suggestedQuestions: [
      "Should I bring this up directly?",
      "Is this normal for project phases?",
      "What could be going on between them?",
    ],
    responses: {
      "Should I bring this up directly?":
        "I'd recommend against asking either of them directly about the other — that can create awkwardness or defensiveness. Instead, in your 1:1 with each, try a general question like \"How's the design-eng handoff going for you lately?\" This gives them space to surface anything without feeling monitored. If both say everything is fine, it may just be a temporary workflow shift.",
      "Is this normal for project phases?":
        "Looking at their historical pattern, Marcus and Priya's collaboration has been remarkably consistent — daily interactions for the past 14 months across project phases including two major launches. A 9-day gap with zero direct interaction is unprecedented for them. Project phase changes typically show a shift in interaction type, not a complete stop.",
      "What could be going on between them?":
        "There are a few possibilities. The most benign: one of them shifted to a deep-focus workstream that temporarily reduced collaboration needs. More concerning: there may be an unresolved disagreement from the last design review that's creating avoidance. Priya's Slack quiet (60% drop) suggests she may be the one pulling back. In past patterns, when Priya goes quiet it has correlated with interpersonal friction, not workload.",
    },
    fallbackResponse:
      "The collaboration gap between Marcus and Priya is unusual given their 14-month baseline of daily interaction. I'd recommend exploring this gently in your upcoming 1:1s this week rather than addressing it head-on.",
  },
  {
    signalId: "alex-commitment",
    suggestedQuestions: [
      "How should I approach the feedback?",
      "What did I commit to exactly?",
      "How much time do I need to prepare?",
    ],
    responses: {
      "How should I approach the feedback?":
        "Alex is presenting to leadership in two weeks, so the feedback will be most useful if it focuses on the audience. Leadership presentations at this stage typically need: a clear problem framing (not just solution), a \"what we learned\" narrative, and explicit asks. Since Alex is 4 months in, they may not know these norms yet. Consider framing your review as \"let me share what I know about what this audience responds to\" rather than critiquing the content.",
      "What did I commit to exactly?":
        "In your 1:1 on February 24th, you said you'd review Alex's draft presentation and give feedback on both content and delivery. You also mentioned potentially doing a dry run together. No timeline was set explicitly, but Alex noted it in their 1:1 doc as an action item.",
      "How much time do I need to prepare?":
        "For a meaningful review, I'd estimate 30-45 minutes: 15 minutes to read through the deck, 15-20 minutes for a live walkthrough with Alex, and 10 minutes for written follow-up notes. If you also do the dry run you mentioned, add another 30 minutes. The minimum viable version would be 30 minutes for a combined review and verbal feedback.",
    },
    fallbackResponse:
      "The key context here is that Alex is 4 months in and still building confidence. Development commitments carry extra weight during this ramp period — following through reinforces that you're invested in their growth.",
  },
  {
    signalId: "pulse-clarity",
    suggestedQuestions: [
      "What could be causing this drop?",
      "How should I address this in a team setting?",
      "Is this connected to the other signals?",
    ],
    responses: {
      "What could be causing this drop?":
        "A 12-point drop for two consecutive cycles is significant — your team was stable at 78-82 for 14 months. Common drivers of \"clarity of expectations\" decline include: shifting priorities without explicit communication, implicit expectations that haven't been verbalized, or role ambiguity during project transitions. Given the timing, the team may be experiencing scope uncertainty or unclear ownership boundaries.",
      "How should I address this in a team setting?":
        "I'd suggest creating a dedicated 30-minute session (not tacked onto a standup) where you explicitly name the topic: \"I want to make sure everyone is clear on what success looks like for the next three weeks.\" Have each person state their top priority and what they think is expected of them. Misalignments will surface naturally. Avoid framing it as \"the pulse scores dropped\" — focus on the behavior you want (clarity) not the metric.",
      "Is this connected to the other signals?":
        "There's a plausible connection. Jordan's goal going to at-risk and Alex's pending feedback both relate to expectations — one is about project expectations, the other about development expectations. If you've been stretched thin, it's possible that expectation-setting across the board has slipped. The pulse data is anonymous so we can't confirm who's driving the drop, but the pattern is suggestive.",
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
        "The drafted agenda covers three main topics: (1) Release timeline status and remaining blockers — Marcus has been tracking two dependency issues. (2) The collaboration dynamic with Priya — framed as 'How's the design-eng handoff going?' rather than directly referencing the silence. (3) His capacity for the final sprint. The agenda is structured to let Marcus lead, since he prefers to set the pace in 1:1s.",
      "Should I add anything about Priya?":
        "The agenda already includes a soft entry point about design-eng collaboration. I'd suggest keeping it general — 'How's the handoff going for you lately?' — rather than saying you've noticed they haven't been talking. If Marcus raises something specific, follow that thread. If he says everything is fine, you can note it and compare with what Priya says in her 1:1.",
      "What's Marcus's communication style?":
        "Marcus is async-first and prefers structured conversations. He typically prepares for 1:1s ahead of time, which is why sharing the agenda early helps. He responds better to specific questions than open-ended check-ins. His meeting load (28-34hrs) is high but normal for his role — don't flag it as a concern.",
    },
    fallbackResponse:
      "The 1:1 agenda was drafted based on Marcus's current context — the release timeline, his collaboration patterns, and your upcoming priorities. Review it to make sure the tone and topics feel right for where you are with Marcus.",
  },
  {
    signalId: "nina-recognition",
    suggestedQuestions: [
      "What did Nina ship?",
      "What should the recognition say?",
      "Why is this important for Nina?",
    ],
    responses: {
      "What did Nina ship?":
        "Nina shipped a comprehensive test automation framework that she's been building for several months. It covers end-to-end testing for the core product flows, reduces manual QA time by an estimated 40%, and establishes patterns the rest of the team can build on. This was largely a solo effort that she drove from proposal through implementation.",
      "What should the recognition say?":
        "The drafted message highlights both the technical achievement and its impact on the team. Something like: 'I want to recognize Nina for shipping the test automation framework — a multi-month effort she drove from concept to completion. This doesn't just improve our testing; it sets a foundation the whole team will benefit from. The quality and thoroughness reflect the standard Nina consistently brings.' Feel free to personalize it with specific details you've observed.",
      "Why is this important for Nina?":
        "Nina is 3 years tenured — highly reliable but potentially at risk of feeling taken for granted. Tenured team members who consistently deliver can become invisible precisely because they're so dependable. Timely, specific recognition for a major milestone like this reinforces that high-impact work doesn't go unnoticed, which matters for long-term engagement and retention.",
    },
    fallbackResponse:
      "Nina's test automation framework is a significant milestone — recognizing it promptly reinforces that major contributions are valued. The draft message is ready for your review; you can personalize it before sending.",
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
        "Pulse survey responses are anonymous, so I can't identify specific individuals. What I can tell you is that 3 out of 5 team members have completed the survey so far. The reminders were sent to the 2 who haven't yet — typically, reminders bring participation to 90%+ within 24 hours.",
      "What's our response rate?":
        "Your team's current response rate is 60% (3 of 5). Your historical average is 95%, so this cycle is lower than usual. Full participation is especially important right now because you're tracking the clarity-of-expectations decline — incomplete data makes it harder to know if the trend is continuing or improving.",
      "Why does participation matter?":
        "With a team of 5, every missing response has a significant impact on the data. At 60% participation, the clarity-of-expectations score could swing 5-8 points based on who hasn't responded yet. Full participation gives you a clearer signal about whether the intervention you're considering is needed or if the previous drop was an anomaly.",
    },
    fallbackResponse:
      "The pulse survey reminders were sent automatically — no action needed from you. Full participation will give you better data on the clarity-of-expectations trend you're monitoring.",
  },
];

export function getSuggestedQuestions(signalId: string): string[] {
  const config = signalChatConfigs.find((c) => c.signalId === signalId);
  return config?.suggestedQuestions ?? [];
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
