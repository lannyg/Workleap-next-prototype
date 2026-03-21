// ─── Per-user TLDR data ──────────────────────────────────────────────────────
// Each user gets a headline, risk callout, sparklines, and expanded detail
// tailored to their team scope and the signals in this prototype.

const MONTHS_12 = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

export interface TldrSparkline {
  label: string;
  value: number;
  delta: number;
  isUp: boolean;
  unit: string;
  trendData: number[];
  /** "risk" uses --ai-tile-risk color, "neutral" uses foreground */
  color: "risk" | "neutral";
}

export interface TldrChartLine {
  key: string;
  shortName: string;
  cssVar: string; // e.g. "--ai-tile-line-engage"
}

export interface TldrData {
  headline: string;
  riskCallout: string;
  sparklines: TldrSparkline[];
  recommendation: string;
  actionLabel: string;
  signals: string[];
  chartLines: TldrChartLine[];
  chartData: Record<string, string | number>[];
  sources: string[];
  /** Optional team breakdown — only for org-level views */
  teams?: { name: string; health: number }[];
}

// ─── Tom Nguyen — Design Lead, 1 report ─────────────────────────────────────

const tomTldr: TldrData = {
  headline: "Lena went quiet this week. With only 6 months of baseline, it's hard to tell if this is meaningful — but it's a break in pattern.",
  riskCallout: "No Figma updates since Wednesday and she skipped design critique for the first time.",
  sparklines: [
    {
      label: "Slack Activity",
      value: 12,
      delta: -10,
      isUp: false,
      unit: " msgs",
      trendData: [18, 22, 20, 24, 21, 23, 22, 20, 22, 21, 22, 12],
      color: "risk",
    },
    {
      label: "Engagement",
      value: 76,
      delta: 0,
      isUp: false,
      unit: "",
      trendData: [74, 74, 75, 75, 76, 76, 76, 76, 76, 76, 76, 76],
      color: "neutral",
    },
  ],
  recommendation: "Ask how the week went before bringing up the quiet spell — she may just need space, or there may be something to surface early.",
  actionLabel: "Add to 1:1 agenda",
  signals: [
    "Slack messages: 12 this week vs 22 avg (↓45%)",
    "Design critique attendance: missed Thursday — first absence since joining",
    "Figma: last update Wednesday, typically daily",
    "Engagement score steady at 76 — no decline yet",
  ],
  chartLines: [
    { key: "slack", shortName: "Slack", cssVar: "--ai-tile-line-engage" },
    { key: "figma", shortName: "Figma", cssVar: "--ai-tile-line-perf" },
  ],
  chartData: MONTHS_12.map((month, i) => ({
    month,
    slack: [18, 22, 20, 24, 21, 23, 22, 20, 22, 21, 22, 12][i],
    figma: [8, 10, 12, 14, 15, 16, 18, 17, 19, 18, 20, 6][i],
  })),
  sources: ["Slack", "Figma", "Calendar"],
};

// ─── Sarah Chen — Product Team Lead, 5 reports ──────────────────────────────

const sarahTldr: TldrData = {
  headline: "Your team's clarity of expectations is falling and Jordan is overloaded. These are probably connected.",
  riskCallout: "Jordan cancelled his last two 1:1s — he's at 28hrs of meetings this week.",
  sparklines: [
    {
      label: "Engagement",
      value: 74,
      delta: 3,
      isUp: true,
      unit: "",
      trendData: [68, 69, 70, 70, 71, 71, 71, 72, 72, 73, 73, 74],
      color: "neutral",
    },
    {
      label: "Clarity",
      value: 66,
      delta: -12,
      isUp: false,
      unit: "",
      trendData: [80, 80, 81, 80, 79, 78, 78, 76, 74, 72, 68, 66],
      color: "risk",
    },
  ],
  recommendation: "Start with Jordan — reschedule the 1:1 he's cancelled twice. Understand what's pulling him into so many meetings, then check if that's bleeding into how the rest of the team understands their scope.",
  actionLabel: "Reschedule 1:1 with Jordan",
  signals: [
    "Jordan: 28hrs meetings this week (baseline 16hrs), 3 blocked tickets 4 days stale",
    "\"Ship checkout redesign\" moved to at-risk — first goal regression in 3 months",
    "Alex: commits to core project ↓40%, joining meetings for payments (not his workstream)",
    "Marcus ↔ Priya: 9-day silence in daily design-eng sync",
    "Clarity of expectations: 66, ↓12pts — second consecutive cycle of decline",
  ],
  chartLines: [
    { key: "engagement", shortName: "Engage", cssVar: "--ai-tile-line-engage" },
    { key: "clarity", shortName: "Clarity", cssVar: "--ai-tile-line-turnover" },
    { key: "goals", shortName: "Goals", cssVar: "--ai-tile-line-perf" },
  ],
  chartData: MONTHS_12.map((month, i) => ({
    month,
    engagement: [68, 69, 70, 70, 71, 71, 71, 72, 72, 73, 73, 74][i],
    clarity: [80, 80, 81, 80, 79, 78, 78, 76, 74, 72, 68, 66][i],
    goals: [85, 84, 85, 86, 85, 84, 82, 80, 78, 76, 74, 72][i],
  })),
  sources: ["Pulse", "Calendar", "Linear", "Slack"],
};

// ─── Diana Morales — VP of Engineering, 4 manager reports ───────────────────

const dianaTldr: TldrData = {
  headline: "Confidence in direction dropped across all 4 teams simultaneously — first time in 18 months. Infrastructure is the sharpest decline.",
  riskCallout: "Carlos's team is at 4 of original 7 engineers. One more is flagged as flight risk.",
  sparklines: [
    {
      label: "Confidence",
      value: 62,
      delta: -8,
      isUp: false,
      unit: "",
      trendData: [78, 78, 77, 76, 76, 74, 72, 70, 68, 66, 64, 62],
      color: "risk",
    },
    {
      label: "Attrition",
      value: 3,
      delta: 2,
      isUp: true,
      unit: " departures",
      trendData: [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 3],
      color: "risk",
    },
  ],
  recommendation: "Two separate issues. Carlos needs a dedicated 1:1 about team health — his notes mention burnout increasingly. The confidence drop is org-wide and likely tied to reorg uncertainty — that needs an all-hands or skip-level listening sessions.",
  actionLabel: "Schedule 1:1 with Carlos",
  signals: [
    "Infrastructure: 3 departures in 6 months, on-call rotation now unsustainable",
    "Carlos's 1:1 notes: \"burnout\" and \"sustainability\" mentioned 8 times in 8 weeks",
    "Anonymous Pulse comments across teams cite \"unclear priorities\" and \"too many changes\"",
    "Platform & Data: competing API proposals, terse Slack exchanges visible org-wide",
    "Mobile is the only team trending up — Mei-Lin's team on track for release",
  ],
  chartLines: [
    { key: "confidence", shortName: "Confidence", cssVar: "--ai-tile-line-engage" },
    { key: "infraHealth", shortName: "Infra Health", cssVar: "--ai-tile-line-turnover" },
    { key: "platformHealth", shortName: "Platform", cssVar: "--ai-tile-line-perf" },
    { key: "mobileHealth", shortName: "Mobile", cssVar: "--ai-tile-line-mgr" },
  ],
  chartData: MONTHS_12.map((month, i) => ({
    month,
    confidence: [78, 78, 77, 76, 76, 74, 72, 70, 68, 66, 64, 62][i],
    infraHealth: [82, 80, 78, 76, 72, 68, 65, 62, 60, 58, 55, 52][i],
    platformHealth: [80, 80, 79, 78, 78, 76, 75, 74, 72, 71, 70, 68][i],
    mobileHealth: [76, 76, 77, 78, 78, 79, 79, 80, 80, 80, 81, 82][i],
  })),
  sources: ["Pulse", "1:1 Notes", "Slack", "Linear"],
  teams: [
    { name: "Platform", health: 68 },
    { name: "Mobile", health: 82 },
    { name: "Infrastructure", health: 52 },
    { name: "Data", health: 70 },
  ],
};

// ─── Raj Patel — CS Director, 15 reports ────────────────────────────────────

const rajTldr: TldrData = {
  headline: "$300K in renewals are at risk in 45 days and you may be about to lose Marcus. Both need you this week.",
  riskCallout: "Marcus's pattern mirrors pre-resignation signals — the window to course-correct is 2-4 weeks.",
  sparklines: [
    {
      label: "ARR at Risk",
      value: 300,
      delta: 300,
      isUp: true,
      unit: "K",
      trendData: [0, 0, 0, 0, 0, 0, 0, 0, 0, 80, 180, 300],
      color: "risk",
    },
    {
      label: "Avg Response",
      value: 3.1,
      delta: 0.8,
      isUp: true,
      unit: "hrs",
      trendData: [2.1, 2.0, 2.1, 2.2, 2.1, 2.3, 2.4, 2.5, 2.7, 2.8, 3.0, 3.1],
      color: "risk",
    },
  ],
  recommendation: "Two tracks: work with Kate on executive save plans for HealthFirst and MedCore before the 45-day window closes. Separately, have a direct conversation with Marcus — don't wait for the next scheduled 1:1.",
  actionLabel: "Review Kate's account plans",
  signals: [
    "HealthFirst ($180K): usage ↓30%, admin hasn't logged in 2 weeks",
    "MedCore ($120K): 3 support tickets in 10 days vs 0 prior quarter",
    "Marcus: response time 4.2hrs (was 1.8), Slack ↓55%, skipped his own knowledge-share session",
    "Derek: absorbing 3 extra accounts silently, after-hours Slack ↑40%",
    "Team pulse: manager availability 58 vs 72 benchmark — trust is high (85) but access is the bottleneck",
  ],
  chartLines: [
    { key: "responseTime", shortName: "Resp Time", cssVar: "--ai-tile-line-turnover" },
    { key: "renewalRate", shortName: "Renewal", cssVar: "--ai-tile-line-engage" },
    { key: "satisfaction", shortName: "CSAT", cssVar: "--ai-tile-line-perf" },
  ],
  chartData: MONTHS_12.map((month, i) => ({
    month,
    responseTime: [2.1, 2.0, 2.1, 2.2, 2.1, 2.3, 2.4, 2.5, 2.7, 2.8, 3.0, 3.1][i],
    renewalRate: [96, 97, 96, 95, 96, 94, 93, 92, 91, 90, 88, 85][i],
    satisfaction: [88, 89, 88, 87, 88, 87, 86, 85, 84, 83, 82, 80][i],
  })),
  sources: ["Goals", "Slack", "Calendar", "1:1 Notes"],
  teams: [
    { name: "Enterprise", health: 62 },
    { name: "Mid-Market", health: 78 },
    { name: "SMB", health: 85 },
  ],
};

// ─── Maya Rodriguez — Head of People, 2 reports, org-wide ────────────────────

const mayaTldr: TldrData = {
  headline: "Attrition is accelerating across Engineering and CS, and a 22-point engagement spread has opened between your highest and lowest departments.",
  riskCallout: "7 departures this quarter vs 3 last quarter. Infrastructure is at 4 of original 7 engineers.",
  sparklines: [
    {
      label: "Attrition",
      value: 7,
      delta: 4,
      isUp: true,
      unit: " departures",
      trendData: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 5, 7],
      color: "risk",
    },
    {
      label: "Engagement",
      value: 72,
      delta: -3,
      isUp: false,
      unit: "",
      trendData: [78, 78, 77, 77, 76, 76, 75, 75, 74, 74, 73, 72],
      color: "risk",
    },
  ],
  recommendation: "Two tracks: convene a retention task force with Diana and Raj this week to address the attrition pattern, and prepare department-specific engagement action plans for Thursday's leadership meeting.",
  actionLabel: "Convene retention task force",
  signals: [
    "Attrition: 7 departures this quarter (4 Engineering, 2 CS, 1 Product) vs 3 last quarter",
    "Exit themes: workload (5/7), growth paths (4/7), compensation (3/7)",
    "Engagement spread: Product 81, CS 72, Engineering 62 — 22-point gap",
    "Manager effectiveness: 2 first-time managers below threshold on upward feedback",
    "Onboarding NPS: 58 (was 72 six months ago) — buddy program participation at 40%",
    "Pay equity: engineering gender gap at 6.2%, above 5% threshold",
  ],
  chartLines: [
    { key: "engagement", shortName: "Engagement", cssVar: "--ai-tile-line-engage" },
    { key: "attrition", shortName: "Attrition", cssVar: "--ai-tile-line-turnover" },
    { key: "managerScore", shortName: "Mgr Score", cssVar: "--ai-tile-line-mgr" },
    { key: "onboardingNps", shortName: "Onboard", cssVar: "--ai-tile-line-perf" },
  ],
  chartData: MONTHS_12.map((month, i) => ({
    month,
    engagement: [78, 78, 77, 77, 76, 76, 75, 75, 74, 74, 73, 72][i],
    attrition: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 5, 7][i],
    managerScore: [74, 74, 73, 73, 72, 72, 71, 70, 70, 69, 68, 67][i],
    onboardingNps: [72, 72, 71, 70, 70, 68, 67, 66, 64, 62, 60, 58][i],
  })),
  sources: ["Pulse", "1:1 Notes", "Goals", "Exit Interviews"],
  teams: [
    { name: "Product", health: 81 },
    { name: "Design", health: 76 },
    { name: "Customer Success", health: 72 },
    { name: "Engineering", health: 62 },
  ],
};

// ─── Lookup ──────────────────────────────────────────────────────────────────

const tldrByUser: Record<string, TldrData> = {
  "tom-nguyen": tomTldr,
  "sarah-chen": sarahTldr,
  "diana-morales": dianaTldr,
  "raj-patel": rajTldr,
  "maya-rodriguez": mayaTldr,
};

export function getTldrForUser(userId: string): TldrData {
  return tldrByUser[userId] ?? sarahTldr;
}

export { MONTHS_12 };
