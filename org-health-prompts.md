# Claude Code Prompts — Org Health Page (3 Variants)

Use these prompts sequentially. Each builds a separate view. Run each in a fresh conversation or clearly delineate which variant you're building.

---

## PROMPT 1: "The Dashboard" (Mild)

```
Build an "Org Health" page for Workleap Next — Variant 1: "The Dashboard."

This is the HR admin's org-wide triage view inside the native Workleap UI. The persona is an HR Leader who oversees a ~200-person company across 6 departments (Engineering, Sales, Marketing, Customer Success, People Ops, Finance). She needs to instantly understand org health and act on what matters.

IMPORTANT: Read CLAUDE.md first. This project uses ShadCN/UI + Tailwind CSS, NOT Hopper. Match the existing warm neutral palette and serif/mono/sans typography from App.tsx (see the `token` object and font stacks).

TECH:
- Install these ShadCN components first: card, badge, tooltip, sheet, tabs, separator, scroll-area, collapsible, table, toggle-group
- Create this as a new component: src/components/OrgHealthDashboard.tsx
- Wire it into App.tsx as a new viewable concept (add it alongside the existing 5 concepts, or replace the current view — ask me which I prefer)
- All data is mock/hardcoded but should feel realistic

PAGE STRUCTURE (top to bottom):

1. LEFT SIDEBAR NAV
   - Two sections:
     - INSIGHTS: "Org Health" (active, highlighted), "My Teams"
     - CYCLES: "Engagement", "Performance", "Compensation"
   - Clean, minimal. Use monospace uppercase labels for section headers.

2. TRIAGE STRIP (top of main content area)
   - Agent-driven: 1–3 items that need HR attention NOW
   - Each item: colored urgency indicator (red/amber/green dot) + one-sentence description + action button
   - Example items:
     - 🔴 "Engineering team turnover risk elevated — 3 converging signals detected" [Investigate]
     - 🟡 "Q1 comp review deadline in 12 days — 4 managers haven't started" [Nudge]
     - 🟡 "DEIB survey results ready — 2 areas flagged below benchmark" [Review]
   - Expandable: clicking an item shows the agent's reasoning + data sources

3. KPI CARDS ROW (5-7 cards in a horizontal row)
   Each card: metric name (mono, uppercase, small), big number, sparkline (tiny inline SVG or CSS), directional arrow (up/down + color).
   - Engagement Score: 72 ↑ (was 68)
   - Turnover Risk: 14% ↓ (was 17%)
   - eNPS: +32
   - Performance Distribution: 78% meets/exceeds (small bar showing distribution)
   - Comp-to-Market: 96% (with equity flag if gap detected)
   - Manager Effectiveness: 81% (1:1 completion, feedback frequency composite)
   - DEIB Index: 74 (with benchmark line)

4. TWO-COLUMN SECTION
   Left (wider): Team Health Table
   - Columns: Team Name, Health Score (colored dot), Engagement Trend (mini sparkline), Turnover Risk (badge), Top Signal (one-line text)
   - 6 rows (one per department)
   - Clicking a row opens a Sheet (slide-in panel from right) with full team detail
   - Sortable by any column

   Right (narrower): Engagement Trend Chart
   - Simple line chart showing org-wide engagement over last 6 months
   - Subtle grid lines, warm palette
   - Annotations for key events ("Pulse survey", "Reorg announced")

5. AGENT ACTIVITY LOG (bottom, collapsible)
   - Header: "Agent Activity · 12 actions this week ▸"
   - Expanded: timeline list of what the agent did
   - Example items:
     - "Sent 1:1 nudge to 3 managers with overdue check-ins"
     - "Flagged compensation gap in Sales — surfaced to you above"
     - "Auto-generated DEIB survey summary — ready for review"
     - "Queued recognition prompt for 2 managers re: team milestones"
   - Each item shows timestamp, action type badge, and a "View details" link

DESIGN DETAILS:
- Background: warm off-white (#f7f4ef)
- Cards: white with subtle warm border (#d0ccc4), soft shadow
- Typography: section headers in monospace uppercase (SF Mono/Fira Code), body text in system sans, agent quotes/insights in serif (Georgia)
- Color coding: use warm tones — muted red for risk, warm amber for watch, sage green for healthy. Never harsh neon.
- Progressive disclosure everywhere: hover for tooltips on KPIs, click for detail panels, collapse for the agent log
- Responsive is NOT required — design for a comfortable desktop width (~1200px content area)
```

---

## PROMPT 2: "The Radar" (Moderate)

```
Build an "Org Health" page for Workleap Next — Variant 2: "The Radar."

This variant puts a simplified org map at the center of the page. The HR admin sees the organization spatially — departments as nodes, colored by whichever health signal they're viewing. It's a "heat map on a tree" approach inspired by ChartHop's visual analytics.

IMPORTANT: Read CLAUDE.md first. ShadCN/UI + Tailwind CSS only. Match the warm neutral palette and serif/mono/sans typography from App.tsx.

TECH:
- Install ShadCN components: card, badge, tooltip, sheet, tabs, separator, scroll-area, toggle-group, collapsible
- Create: src/components/OrgHealthRadar.tsx
- All data is mock/hardcoded, ~200 person org, 6 departments, 2-4 teams per department

PAGE STRUCTURE:

1. LEFT SIDEBAR NAV (same as Variant 1)
   INSIGHTS: "Org Health" (active), "My Teams"
   CYCLES: "Engagement", "Performance", "Compensation"

2. TRIAGE STRIP (condensed — single line per item, horizontal or stacked)
   - Same 3 items as Variant 1 but more compact: just a colored dot + short text + action link
   - Takes up minimal vertical space since the map is the star

3. SIGNAL TOGGLE BAR (horizontal, below triage)
   - Toggle buttons: [Engagement] [Turnover Risk] [Performance] [Comp Equity] [Manager Health]
   - Selecting one recolors the org map nodes by that signal
   - Default: Engagement
   - Use ShadCN ToggleGroup component

4. ORG MAP (main canvas — takes up ~60% of the page height)
   Build a simplified org tree visualization:
   - Top node: Company ("Acme Corp · 203 people")
   - Second level: 6 department nodes arranged in a horizontal row or arc
   - Each node is a rounded rectangle or circle containing:
     - Department name
     - Headcount
     - The active signal's score
     - Background color = signal value mapped to a warm green→amber→red gradient
   - Nodes are sized proportionally to headcount (subtle, not extreme)
   - Connect nodes with simple lines/paths to show hierarchy
   - Build this with pure HTML/CSS or inline SVG — no heavy charting libraries needed

   HOVER BEHAVIOR:
   - Hovering a department node shows a tooltip card with:
     - All 5 KPI values for that department
     - A tiny sparkline for the active signal
     - "Click to expand" prompt

   CLICK BEHAVIOR:
   - Clicking a node opens a Sheet (slide-in panel) with:
     - Department detail: all KPIs with sparklines
     - Team-level breakdown (sub-nodes within the department)
     - Individual flags (e.g., "3 people at flight risk", "1 manager with no 1:1s in 4 weeks")
     - Agent recommendations for this department
     - Mini org chart of the department showing team leads

5. KPI SUMMARY + AGENT LOG (bottom bar, compact)
   - Left side: 5 mini KPI pills (just the number + tiny arrow, no labels — labels are in the toggle bar)
   - Right side: "Agent: 12 actions this week" — click to expand full log

DESIGN DETAILS:
- The map should feel calm and spatial, not cluttered. Plenty of whitespace between nodes.
- Node colors use a 3-step warm gradient:
  - Healthy: sage/soft green (#7a9e7e → bg)
  - Watch: warm amber (#c4933f → bg)
  - Risk: muted terracotta (#b85c4f → bg)
  - Text on colored nodes: always white or very dark, whichever has better contrast
- Connecting lines: thin, warm gray (#d0ccc4)
- Background: same warm off-white (#f7f4ef)
- Typography: same serif/mono/sans mixing
- The overall feel should be like looking at a living map of the organization — spatial, intuitive, immediate
```

---

## PROMPT 3: "The Nerve Center" (Wild)

```
Build an "Org Health" page for Workleap Next — Variant 3: "The Nerve Center."

This is the bold variant. There is NO traditional dashboard. No KPI cards at the top. No charts as the primary surface. Instead, the page is organized around DECISIONS — the agent has already triaged everything and presents the HR admin with a feed of items that need their judgment or action. Data serves the decision, not the other way around. Think: mission control meets Slack inbox, not analytics dashboard.

This aligns with the design brief's core principle: "Design for decisions, not dashboards."

IMPORTANT: Read CLAUDE.md first. ShadCN/UI + Tailwind CSS only. Match the warm neutral palette and serif/mono/sans typography.

TECH:
- Install ShadCN components: card, badge, tooltip, sheet, tabs, separator, scroll-area, collapsible, toggle-group
- Create: src/components/OrgHealthNerveCenter.tsx
- All data is mock, ~200 person org, 6 departments

PAGE STRUCTURE (two-panel layout):

1. LEFT SIDEBAR NAV (same as other variants)

2. CENTER: DECISION FEED (scrollable, ~55% of content width)
   A vertical feed of "decision cards" — each card represents one thing the HR admin needs to decide on or act on. The agent has already done the analysis.

   Card anatomy:
   - Top-left: Category badge (e.g., "TURNOVER", "COMPENSATION", "ENGAGEMENT", "DEIB", "MANAGER HEALTH") in monospace
   - Top-right: Urgency indicator (red/amber dot) + timestamp ("2h ago", "Today")
   - Title: A SENTENCE, not a metric. Written in serif, feels like a brief from a chief of staff.
     Examples:
     - "Engineering's attrition risk just crossed your threshold — three signals converging"
     - "The compensation gap in Sales has widened to 12% below market"
     - "Your Q1 DEIB survey surfaced two areas that need attention before the board meeting"
     - "Four managers haven't started their performance reviews — deadline is in 12 days"
     - "Customer Success engagement jumped 8 points after the team offsite — worth reinforcing"
   - Body: 2-3 lines of agent reasoning in muted text. What data did the agent look at? Why does this matter now?
   - Actions: 1-2 buttons per card. Primary: [Investigate], [Act], [Review]. Secondary: [Dismiss], [Snooze].
   - Data source tags at bottom: tiny pills showing "OV Pulse", "Slack", "HiBob", "Jira", "Outlook" etc.

   Feed sections:
   - "Needs your attention" (red/amber items — 3-5 cards)
   - "Worth watching" (emerging signals — 2-3 cards, more muted styling)
   - "Resolved" (collapsed by default — items the agent handled autonomously, e.g., "Sent nudge to 3 managers", "Generated survey summary")

3. RIGHT: CONTEXT PANEL (reactive, ~45% of content width)
   This panel is EMPTY or shows a default state until a card is selected. When the admin clicks a decision card, this panel fills with:

   - Header: Repeats the card title
   - RELEVANT KPIs: Only the KPIs that matter for THIS decision (not all 7). Shown as small stat blocks with sparklines.
   - AFFECTED PEOPLE/TEAMS: A mini list or mini org-chart snippet highlighting the affected area
   - TREND CHART: One relevant chart (e.g., engagement trend for that team, turnover forecast, comp distribution)
   - AGENT REASONING: A short paragraph explaining the agent's chain of logic — which data sources, what patterns, why now. Written in serif, conversational tone.
   - RECOMMENDED ACTIONS: 2-3 specific actions with buttons.
     Examples:
     - "Schedule skip-level with Engineering leads" [Schedule]
     - "Run targeted stay interviews for the 3 flagged individuals" [Draft questions]
     - "Adjust Sales comp bands to close the market gap" [Open comp review]
   - DATA SOURCES: Expandable section showing exactly which integrations fed this insight

   Default state (no card selected):
   - Show an "org pulse" summary — a tiny horizontal heatmap strip (one cell per department, colored by overall health) + a one-liner: "Your org at a glance — select an item to dive in."

4. BOTTOM STRIP: ORG PULSE (persistent, thin)
   - A single-row heatmap: 6 cells, one per department, colored by overall health score
   - Hovering a cell shows department name + health score
   - Clicking a cell filters the decision feed to only show items for that department
   - This gives spatial context without dedicating real estate to a full org chart

DESIGN DETAILS:
- Decision cards should feel like reading a brief, not viewing a dashboard. Serif for titles, mono for labels, sans for body.
- Cards have a subtle left border color matching their urgency (red stripe for urgent, amber for watch)
- The context panel should feel like a "spotlight" — when populated, it's the focus. When empty, the feed is the focus.
- Transitions: when selecting a card, the context panel should populate with a subtle fade-in (use Tailwind transitions)
- Resolved/handled items in the feed use muted colors and a "✓" badge — the agent log IS the feed, not a separate section
- The overall feel should be: "My AI chief of staff already processed everything and is showing me what needs my brain." The HR admin's job is judgment and decision-making, not data analysis.
- Background: warm off-white (#f7f4ef)
- Card backgrounds: white with subtle shadow
- Active card: slightly elevated shadow + faint warm highlight on left border
```

---

## General Notes for All Prompts

After pasting any prompt above, follow up with:

```
Before building, please:
1. Show me the mock data structure you plan to use (TypeScript types + sample data)
2. Confirm which ShadCN components you'll install
3. Describe how you'll wire this into the existing App.tsx
Then build it.
```

This ensures alignment before code is written — saves iteration time.
