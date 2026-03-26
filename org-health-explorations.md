# Org Health Page — 3 Explorations (Mild → Wild)

## Research-Backed Design Decisions

### Nav structure
**"Cycles"** replaces "Programs" — it's the dominant industry term (Lattice, Leapsome) for recurring HR activities. "Programs" skews L&D.

```
INSIGHTS
  Org Health          ← org-wide triage (this page)
  My Teams            ← scoped to direct/indirect reports

CYCLES
  Engagement          ← pulse, custom, DEIB, AI-generated surveys
  Performance         ← review cycles
  Compensation        ← comp review cycles
```

### Page architecture (all 3 variants share this skeleton)
| Layer | Purpose | Rationale |
|-------|---------|-----------|
| **Triage strip** | Agent-surfaced top 1–3 items needing HR attention now | Mirrors the Monday Brief pattern at HR altitude. NNg: reduce cognitive load by pre-ranking. |
| **Vital signs** | 5–7 KPI cards with sparklines + directional arrows | Google data design: 5–9 metrics per screen. Apple HIG: let data tell the story. |
| **Org map / main canvas** | Visual representation of org with signal overlay | ChartHop/Nakisa pattern: analytics-on-structure. Progressive disclosure via drill-down. |
| **Agent log** | What the agent did, what was acted on, what it handled | Design brief requirement: trust + control for the buyer persona. |

### Data sources mapped to KPIs
| KPI | Primary source | Integration enrichment |
|-----|---------------|----------------------|
| Engagement score + trend | OV pulse surveys | Slack sentiment, meeting frequency (Outlook) |
| Turnover risk forecast | OV turnover data | HiBob terminations, Jira velocity drops, calendar patterns |
| eNPS | OV surveys | — |
| Performance distribution | Workleap Performance | Jira output, goal completion |
| Comp equity ratio | Workleap Comp | HiBob salary bands, market benchmarks |
| Manager effectiveness | 1:1 cadence, feedback freq | Slack responsiveness, Outlook 1:1 patterns |
| DEIB index | OV DEIB surveys | HiBob demographic data, comp equity cross-ref |

---

## Variant 1 — "The Dashboard" (Mild)

**Philosophy:** Clean, structured, familiar. An HR admin who's used Lattice or BambooHR would feel instantly at home. Trust through convention.

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ NAV (left sidebar)           HEADER              │
├──────┬──────────────────────────────────────────┤
│      │ TRIAGE STRIP                              │
│ Nav  │ "3 items need attention" — expandable     │
│      ├──────────────────────────────────────────┤
│      │ KPI CARDS (row of 5–7)                    │
│      │ [Engagement] [Turnover] [eNPS] [Perf]...  │
│      ├──────────────────────────────────────────┤
│      │ TWO-COLUMN LAYOUT                         │
│      │ Left: Team health table (sortable)        │
│      │ Right: Trend chart (engagement over time)  │
│      ├──────────────────────────────────────────┤
│      │ AGENT ACTIVITY LOG (collapsible)           │
│      │ "12 actions taken this week"               │
└──────┴──────────────────────────────────────────┘
```

**Key design choices:**
- KPI cards are flat, single-stat with a sparkline and a small up/down arrow. No heavy charts on first load.
- Team health uses a simple table: team name, health score (color-coded dot), engagement trend, turnover risk badge, top signal.
- Click a team row → slides in a detail panel (progressive disclosure, not a new page).
- Agent log is collapsed by default ("12 actions this week ▸"), expands to a timeline.
- Org chart is NOT on this page — available as a separate tab within Org Health for users who want spatial context.

---

## Variant 2 — "The Radar" (Moderate)

**Philosophy:** The org chart IS the page. A simplified bubble/node map of the org with heat-signal overlays. The HR admin "sees" the org spatially and spots trouble by color/size, then drills in. Inspired by ChartHop's visual approach but stripped to essentials.

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ NAV (left sidebar)           HEADER              │
├──────┬──────────────────────────────────────────┤
│      │ TRIAGE STRIP (condensed — 1 line per item)│
│ Nav  ├──────────────────────────────────────────┤
│      │ SIGNAL TOGGLE BAR                         │
│      │ [Engagement] [Turnover] [Performance]     │
│      │ [Comp equity] [Manager health]            │
│      ├──────────────────────────────────────────┤
│      │                                           │
│      │         ORG MAP (main canvas)             │
│      │    Simplified tree/bubble chart            │
│      │    Nodes = teams, colored by signal        │
│      │    Size = headcount                        │
│      │    Click node → detail panel slides in     │
│      │                                           │
│      ├──────────────────────────────────────────┤
│      │ AGENT LOG + KPI SUMMARY (bottom bar)      │
└──────┴──────────────────────────────────────────┘
```

**Key design choices:**
- The org map is a simplified tree (not a full detailed org chart). Department → team level. Each node is a circle or rounded rect.
- Signal toggle bar lets the admin switch which metric colors the map (engagement = green/yellow/red, turnover = blue gradient, etc.).
- Hovering a node shows a tooltip with that team's vital signs (progressive disclosure via hover — NNg preattentive processing).
- Clicking a node opens a slide-in panel with full team detail: individual member signals, trend charts, agent recommendations.
- KPIs are embedded in the bottom bar alongside the agent log — compact, always visible but not dominant.
- The triage strip is minimal (just colored dots + text) since the map itself communicates urgency spatially.

---

## Variant 3 — "The Nerve Center" (Wild)

**Philosophy:** Forget the dashboard. This is a living, agent-driven command surface. The page is organized around *decisions and actions*, not metrics. The agent presents what matters, the HR admin acts — the data serves the decision, not the other way around. Closest analog: a mission control / Slack-like feed for the org.

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ NAV (left sidebar)           HEADER              │
├──────┬─────────────────────┬────────────────────┤
│      │ DECISION FEED       │ CONTEXT PANEL       │
│ Nav  │ (center, scrollable)│ (right, reactive)   │
│      │                     │                     │
│      │ Card: "Engineering  │ Shows detail for    │
│      │ turnover risk is    │ whatever card is    │
│      │ trending up — 3     │ selected:           │
│      │ signals converging" │                     │
│      │ [Investigate] [Act] │ • Relevant KPIs     │
│      │                     │ • Sparklines        │
│      │ Card: "Comp equity  │ • Affected people   │
│      │ gap widening in     │ • Org map highlight  │
│      │ Sales — ₿12% below  │ • Agent reasoning   │
│      │ market"             │ • Recommended actions│
│      │ [Review] [Dismiss]  │                     │
│      │                     │                     │
│      │ Card: "DEIB survey  │                     │
│      │ results ready —     │                     │
│      │ 2 areas flagged"    │                     │
│      │                     │                     │
│      │ Section: "Resolved" │                     │
│      │ (collapsed) — items │                     │
│      │ agent handled       │                     │
│      ├─────────────────────┤                     │
│      │ ORG PULSE (mini)    │                     │
│      │ Tiny heatmap strip  │                     │
└──────┴─────────────────────┴────────────────────┘
```

**Key design choices:**
- No traditional KPI cards at the top. The agent has already triaged everything — the feed IS the interface.
- Each card in the feed = one decision the HR admin needs to make. Framed as a sentence, not a metric. ("Engineering turnover risk is rising" not "Turnover: 18%").
- Clicking a card populates the right context panel with all supporting data: charts, affected employees, org map zoomed to that team, agent's chain of reasoning, and actionable buttons.
- The agent log is integrated directly — resolved items appear as "handled" cards at the bottom of the feed with a collapsed state.
- A tiny "org pulse" heatmap strip at the bottom gives spatial context without dedicating screen real estate to a full org chart.
- KPIs exist but are embedded in the context panel, not as standalone widgets. They appear when relevant to the selected decision.
- This is the design brief's vision fully realized: "design for decisions, not dashboards."

---

## Implementation Notes for All Variants

**Tech stack:** React + TypeScript, ShadCN/UI + Tailwind CSS (NOT Hopper). Follow existing prototype conventions in App.tsx.

**Visual style:** Match the warm neutral palette and mixed typography (serif/mono/sans) from the existing concept car prototype — see the `token` object and font stacks in App.tsx.

**Data:** All data is mock/hardcoded. Use realistic names, numbers, and trends. The prototype should feel like a real org with ~200 employees across 5–6 departments.

**Progressive disclosure patterns to use:**
- Hover → tooltip with secondary data
- Click row/node → slide-in detail panel
- Collapsed sections with "N items ▸" pattern
- Toggle bars for switching signal overlays

**ShadCN components to install:**
`card`, `badge`, `tooltip`, `sheet` (for slide-in panels), `tabs`, `separator`, `scroll-area`, `collapsible`, `toggle-group`, `table`
