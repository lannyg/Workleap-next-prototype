/**
 * Scripted demo conversation for the Claude MCP prototype.
 *
 * Flow: Manager asks to do Jordan's performance review → Claude makes a series
 * of MCP tool calls to Workleap, then produces a structured draft review.
 */

import type { ChatMessage, ToolCall } from "@/app/claude/page";

// ─── Tool call groups (collapsed into summary lines with expandable steps) ───

const identifyAndLocateReview: ToolCall = {
  id: "tc-group-1",
  name: "workleap_mcp",
  description: "Finding Jordan Lee and the active review cycle",
  status: "complete",
  steps: [
    { type: "thinking", label: 'The user wants to do Jordan\'s performance review. Let me resolve the employee first, then find the active review cycle.' },
    { type: "search", label: "Loading tools", hasResult: true },
    { type: "thinking", label: "Now let me call the Workleap MCP resolve_employee for \"Jordan\" scoped to this manager." },
    { type: "tool", label: "Resolve employee", hasResult: true },
    { type: "thinking", label: "Found Jordan Lee (Senior Software Engineer). There are two review cycles — the Mid-Year 2026 is in progress and due April 15. Let me select that one." },
    { type: "tool", label: "Get active review cycles", hasResult: true },
    { type: "done", label: "Done" },
  ],
};

const gatherAllReviewContext: ToolCall = {
  id: "tc-group-2",
  name: "workleap_mcp",
  description: "Gathering review template, peer feedback, and performance data for Jordan Lee",
  status: "complete",
  steps: [
    { type: "thinking", label: "I have the Mid-Year 2026 cycle. I need to pull the review template, peer and self-reviews, Jordan's goals and achievements, and any Workleap signals. Let me make all the calls." },
    { type: "search", label: "Loading tools", hasResult: true },
    { type: "thinking", label: "Now let me get the HR-defined review template for this cycle." },
    { type: "tool", label: "Get review template", hasResult: true },
    { type: "thinking", label: "Got the template — 6 sections including Overall Summary, Goals & Outcomes, Key Strengths, Development Areas, Performance Rating, and Manager Comments. Now the peer and self-reviews." },
    { type: "tool", label: "Get peer and self-reviews", hasResult: true },
    { type: "thinking", label: "Excellent — 3 peer reviews received (all positive, ratings at Exceeding/Exceptional) and a completed self-review. Now let me pull Jordan's full work context — goals, achievements, metrics, 1:1 notes, recognition." },
    { type: "tool", label: "Get workprint", hasResult: true },
    { type: "thinking", label: "Rich data. Now let me check for any Workleap signals or risk indicators." },
    { type: "tool", label: "Get signals", hasResult: true },
    { type: "thinking", label: "I have everything I need — template, 3 peer reviews, self-review, goals with progress, recognition, 1:1 themes, metrics, and 4 signals (2 watch, 1 opportunity, 1 positive). Let me compile the draft review." },
    { type: "done", label: "Done" },
  ],
};

// ─── Pre-artifact inline message ───

const preArtifactContent = `I've gathered everything I need — the review template, 3 peer reviews, Jordan's self-review, goal progress, 1:1 notes, Slack activity, GitHub contributions, and 4 active Workleap signals. Here's your draft:`;

// ─── The draft review content (structured as an HR form) ───

const draftReviewContent = `### 1. Overall Performance Summary
*Provide a brief summary of this employee's overall performance during the review period. Consider their contributions, impact, and growth.*

Jordan has been one of the highest-impact individual contributors on the team this cycle. The standout achievement is leading the notification service migration to an event-driven architecture — a project that reduced p95 latency by 62% (374ms → 142ms) and directly improved SLA compliance. This earned recognition from the VP of Engineering.

Beyond technical output, Jordan has become a force multiplier: mentoring two junior engineers through their first production deployments, authoring 14 internal documentation pages, and consistently raising code review quality across the team. Peers describe Jordan's reviews as "thorough but kind" and cite them as a team-wide quality driver.

One area to monitor: Jordan's meeting load has nearly doubled (8 → 15/week) due to Phase 3 cross-team coordination. Two consecutive 1:1 cancellations suggest bandwidth pressure that warrants a conversation about delegation.

---

### 2. Goal Progress
*Review the employee's goals for this period and assess progress against each.*

| Goal | Target | Status | Assessment |
|------|--------|--------|------------|
| Notification service rewrite | Complete migration to event-driven architecture | 🟢 On track (75%) | Phase 1 & 2 shipped. p95 latency at 142ms (target: <200ms). Phase 3 (zero-downtime deploy) at 60%. |
| Reduce on-call incidents by 30% | ≤13 incidents/month | ✅ Exceeded | 41% reduction (18 → 11 incidents/month) through improved alerting and runbooks. |
| Mentor 1 junior engineer | Guide 1 junior engineer through first production deployment | ✅ Exceeded | Actively mentoring 2 engineers (Priya Sharma, Marcus Webb), both successfully deploying to production. |

---

### 3. Key Strengths
*Identify 2-3 key strengths demonstrated during this review period. Reference specific examples where possible.*

**Technical leadership & reliability** — Jordan is the person teams turn to when something needs to work. The canary release process Jordan implemented has already caught two potential production incidents. Cross-team collaborators specifically call out Jordan's proactive problem-finding ("identified three edge cases we'd missed" — Alex Nguyen, peer review).

**Mentorship & knowledge sharing** — This is Jordan's standout growth area. From mentoring two engineers to authoring architecture docs that are now referenced team-wide, Jordan is actively building team capability. Maya Patel notes in her peer review: "Jordan's technical mentorship has been transformative for our team."

**Incident response & prevention** — 8 incidents responded to with a 22-minute mean time to resolve. More importantly, Jordan reduced the team's overall incident volume by 41%, demonstrating a focus on prevention over reaction.

---

### 4. Development Areas
*Identify 1-2 areas where this employee could grow or improve. Be specific and constructive.*

**Cross-functional communication** — Jordan has strong technical ideas but tends to share them in 1:1 settings rather than in larger planning forums. Multiple peer reviews noted this pattern. Encouraging Jordan to bring proposals directly to cross-functional meetings would increase their influence and reduce the bottleneck of context living "only in Jordan's head" (David Kim, peer review).

**Delegation & workload management** — Jordan's instinct to take full ownership is a strength, but the current meeting spike and peer feedback about "taking on too much" suggest a need to practice delegation — especially as Phase 3 coordination intensifies. This also connects directly to Jordan's interest in the tech lead track, where delegation is a core competency.

---

### 5. Performance Rating
*Select the rating that best reflects this employee's overall performance.*

**☐** Does Not Meet Expectations
**☐** Partially Meets Expectations
**☐** Meets Expectations
**☑** Exceeds Expectations
**☐** Exceptional

**Rationale:** All three goals met or exceeded. Consistent peer ratings at "Exceeding" or above (3/3 peers). VP-level recognition for the notification service project. Measurable impact beyond individual scope through mentorship and documentation. One peer rated Jordan as "Exceptional" — calibration guidance suggests reserving that for the top 15%. Jordan is at the high end of "Exceeds" and on a trajectory toward "Exceptional" if the tech lead growth path materializes.

---

### 6. Manager Comments & Next Steps
*Any additional observations, discussion topics, or action items for the next review period.*

- **Tech lead track** — Jordan has raised this in three consecutive 1:1s and the peer evidence supports readiness. Recommend discussing a formal path with the engineering director.
- **Conference talk proposal** — Jordan mentioned interest on Feb 17; could be good visibility for both Jordan and the team.
- **Phase 3 bandwidth** — The meeting spike and cancelled 1:1s suggest Jordan may need support with delegation or scope reduction before this becomes a burnout risk.
- **Recognition** — Consider nominating Jordan for the quarterly engineering excellence award based on the notification service impact.`;

// ─── Clarification message after first tool call group ───

const clarificationContent = `I found **Jordan Lee** (Senior Software Engineer) and the active **Mid-Year 2026 Review** cycle, due April 15.

I'll pull in context from Workleap and your connected apps — Slack, Notion, Google Calendar, GitHub — including peer reviews, goals, signals, 1:1 notes, and recognition. Before I draft, is there anything else you'd like me to factor in?

- Specific projects or contributions you want to highlight
- A particular tone or focus (e.g. growth-oriented, promotion case)
- Any files or docs you'd like to attach

Or I can go ahead with everything I have access to.`;

// ─── Follow-up message after artifact is created ───

const followUpContent = `I've drafted Jordan's full mid-year review based on the Workleap template, 3 peer reviews, a self-review, goal progress, and 4 active signals. A few things I'd flag for your attention:

- **Rating recommendation is "Exceeding Expectations"** — all 3 peers rated Jordan at that level or above, and every goal is met or exceeded. Let me know if you want to adjust.
- **The development areas section** calls out cross-functional communication and delegation — both came up in multiple peer reviews. I can soften or sharpen the language.
- **Jordan's tech lead interest** came up in 3 consecutive 1:1s. I included it in the comments section as a discussion point.

Would you like me to adjust the tone, expand any section, or save this draft directly to Workleap?`;

// ─── Phase 1: Initial prompt → resolve user/review → ask for context ───

export const demoPhase1: ChatMessage[] = [
  {
    id: "msg-1",
    role: "user",
    content: "I want to do Jordan's performance review",
  },
  {
    id: "msg-2",
    role: "assistant",
    content: clarificationContent,
    toolCalls: [identifyAndLocateReview],
  },
];

// ─── Phase 2: User provides context → gather data → artifact → follow-up ───

export const demoPhase2: ChatMessage[] = [
  {
    id: "msg-3",
    role: "assistant",
    content: preArtifactContent,
    toolCalls: [gatherAllReviewContext],
    artifact: {
      title: "Jordan Lee — Mid-Year 2026 Review",
      content: draftReviewContent,
    },
  },
  {
    id: "msg-4",
    role: "assistant",
    content: followUpContent,
  },
];

// ─── Phase 3: User says "push" → confirm submission with link ───

const submitToWorkleap: ToolCall = {
  id: "tc-group-3",
  name: "workleap_mcp",
  description: "Submitting performance review to Workleap",
  status: "complete",
  steps: [
    { type: "thinking", label: "The user wants to submit the review as-is. Let me push it to Workleap via the MCP." },
    { type: "tool", label: "Submit performance review", hasResult: true },
    { type: "done", label: "Done" },
  ],
};

const pushConfirmContent = `Done! I've submitted Jordan's Mid-Year 2026 Performance Review to Workleap.

You can review the submitted content here: [Jordan Lee — Mid-Year 2026 Review](https://app.workleap.com/performance/reviews/jordan-lee-mid-year-2026)

Jordan will be notified once the review enters the next stage of your organization's approval workflow. Let me know if you need anything else.`;

export const demoPhase3: ChatMessage[] = [
  {
    id: "msg-push",
    role: "assistant",
    content: pushConfirmContent,
    toolCalls: [submitToWorkleap],
  },
];
