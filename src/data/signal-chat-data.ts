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
