# Graph Report - New Digital  Product  (2026-12-08)

## Corpus Check
- 64 files · ~34,715 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .example 1)

## Summary
- 405 nodes · 721 edges · 22 communities (20 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b2f95131`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- auth.ts
- Workbench.tsx
- next
- Phase 2: Product Requirements Document & Technical Architecture
- package.json
- Workbench
- Phase 2: Product Requirements Document & Technical Architecture
- compilerOptions
- LandedLedger — Cold Outreach & Email Sequences
- LandedLedger — Multi-Agent Engineering Workflow
- eslint.config.mjs
- LandedLedger — 14-Day Launch Plan (Target: First 10 Paying Customers)
- LandedLedger — Ready-to-Publish Social Posts
- LandedLedger — Task Board
- vercel.json
- LandedLedger — Short-Form Video & Ad Concepts
- Role 01: Team Leader / Product Manager
- Role 02: Principal Full-Stack Developer
- Role 03: Ruthless QA & Security Auditor
- Role 04: Source Control & Release Manager
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `next` - 32 edges
2. `getDb()` - 25 edges
3. `Workbench()` - 24 edges
4. `getCurrentUser()` - 19 edges
5. `compilerOptions` - 16 edges
6. `calculateShipment()` - 15 edges
7. `lucide-react` - 11 edges
8. `formatMoney()` - 10 edges
9. `react` - 10 edges
10. `3. Winning Idea Selection: **LandedLedger**` - 9 edges

## Surprising Connections (you probably didn't know these)
- `[T-003] SaaS Shipments Sidebar, Visual Cost/Profit Breakdown Bar & 19 Global Currencies` --references--> `ShipmentCalculationResult`  [INFERRED]
  TASK_BOARD.md → src/lib/calculations.ts
- `[T-003] SaaS Shipments Sidebar, Visual Cost/Profit Breakdown Bar & 19 Global Currencies` --references--> `calculateShipment()`  [INFERRED]
  TASK_BOARD.md → src/lib/calculations.ts
- `[T-003] SaaS Shipments Sidebar, Visual Cost/Profit Breakdown Bar & 19 Global Currencies` --references--> `formatMoney()`  [INFERRED]
  TASK_BOARD.md → src/lib/currencies.ts
- `Workbench()` --calls--> `CostBreakdownBar()`  [EXTRACTED]
  src/components/Workbench.tsx → src/components/CostBreakdownBar.tsx
- `Workbench()` --calls--> `ShipmentsSidebar()`  [EXTRACTED]
  src/components/Workbench.tsx → src/components/ShipmentsSidebar.tsx

## Import Cycles
- None detected.

## Communities (22 total, 2 thin omitted)

### Community 0 - "auth.ts"
Cohesion: 0.09
Nodes (49): POST(), POST(), GET(), POST(), POST(), POST(), sandboxSchema, GET() (+41 more)

### Community 1 - "Workbench.tsx"
Cohesion: 0.08
Nodes (49): POST(), CostBreakdownBar(), CostBreakdownBarProps, Segment, formatShortDate(), SavedShipmentItem, ShipmentsSidebar(), ShipmentsSidebarProps (+41 more)

### Community 2 - "next"
Cohesion: 0.05
Nodes (32): nextConfig, dependencies, lucide-react@^0.511.0, next@^15.3.2, react@^19.1.0, react-dom@^19.1.0, zod@^3.25.23, lucide-react (+24 more)

### Community 3 - "Phase 2: Product Requirements Document & Technical Architecture"
Cohesion: 0.04
Nodes (43): 1. Three Urgent, Underserved Pain Points Researched, 2. Opportunity Evaluation Matrix, 3. Winning Idea Selection: **LandedLedger**, 4. Financial Viability Assessment, 5. Market Validation Boundary & Low-Cost Experiment, Competitor Gap Analysis, Core Use Case & Promised Outcome, Estimated Monthly Operating Costs (Commercial Production Baseline) (+35 more)

### Community 4 - "package.json"
Cohesion: 0.08
Nodes (30): devDependencies, eslint@^9.27.0, eslint-config-next@^15.3.2, tailwindcss@^4.1.7, @tailwindcss/postcss@^4.1.7, @types/node@^22.15.18, @types/react@^19.1.2, @types/react-dom@^19.1.2 (+22 more)

### Community 5 - "Workbench"
Cohesion: 0.12
Nodes (9): AppPage(), metadata, AdornedNumberInput(), fmtMoney(), fmtPct(), FragmentRow(), Workbench(), handleDeleteShipment() (+1 more)

### Community 6 - "Phase 2: Product Requirements Document & Technical Architecture"
Cohesion: 0.11
Nodes (19): 1. Product Definition, 2. User Stories & Acceptance Criteria, 3. Critical User Journeys, 4. Technical Architecture, 5. Design System, 6. Monetization Architecture, API Contracts & Security Controls, Backup, Retention & Scalability (+11 more)

### Community 7 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "LandedLedger — Cold Outreach & Email Sequences"
Cohesion: 0.15
Nodes (12): 1. Personalized Cold Outreach Templates, 2. Short Product Demo Invitation (After Positive Reply), 3. Polite Follow-Up Messages, 4. Three-Part Onboarding / Sales Email Sequence (For Free Account Signups), Email 1 — Immediate Welcome (Day 0), Email 2 — Tariff & Fixed-Fee Margin Check (Day 3), Email 3 — Honest Pro Upgrade Offer (Day 7), Follow-Up 1 (Day 4 — Value Nudge) (+4 more)

### Community 9 - "LandedLedger — Multi-Agent Engineering Workflow"
Cohesion: 0.20
Nodes (9): 1. Roles & Strict Separation of Duties, 2. Ticket Lifecycle, 3. Project Technical Context (LandedLedger), 4. Token Management & Graphify Rules (MANDATORY), 5. Standard Verification Commands, 6. How to Invoke, LandedLedger — Multi-Agent Engineering Workflow, Mode A: Single-Chat Relay (Sequential) (+1 more)

### Community 10 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (4): compat, __dirname, eslintConfig, __filename

### Community 11 - "LandedLedger — 14-Day Launch Plan (Target: First 10 Paying Customers)"
Cohesion: 0.25
Nodes (7): 14-Day Daily Execution Plan, Conversion Tracking & Lightweight GTM Measurement Framework, LandedLedger — 14-Day Launch Plan (Target: First 10 Paying Customers), Measurable Immediately at Launch (Week 1–2), Requires More Data (Month 2–3+), Success, Failure & Pivot Thresholds (Day 14 Review), Target Audience & Prospecting Sources

### Community 12 - "LandedLedger — Ready-to-Publish Social Posts"
Cohesion: 0.29
Nodes (6): 1. X (Twitter) Launch Thread, 2. Reddit Value-First Posts (Community-Safe), 3. LinkedIn Launch Post, 4. Product Hunt Launch Copy, LandedLedger — Ready-to-Publish Social Posts, Post A — `r/shopify` / `r/ecommerce` (Educational Breakdown First)

### Community 13 - "LandedLedger — Task Board"
Cohesion: 0.40
Nodes (4): Board Rules, Completed Log, LandedLedger — Task Board, Standard Ticket Template

### Community 14 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, regions, $schema

### Community 15 - "LandedLedger — Short-Form Video & Ad Concepts"
Cohesion: 0.40
Nodes (4): Concept 1: "The $10 Factory Cost Illusion", Concept 2: "What Happens If Tariffs Jump +25% Tomorrow?", Concept 3: "Stop Paying $100/mo Just to Paste Your Own COGS", LandedLedger — Short-Form Video & Ad Concepts

### Community 16 - "Role 01: Team Leader / Product Manager"
Cohesion: 0.50
Nodes (3): Responsibilities, Role 01: Team Leader / Product Manager, Strict Guardrails (NON-NEGOTIABLE)

### Community 17 - "Role 02: Principal Full-Stack Developer"
Cohesion: 0.50
Nodes (3): Role 02: Principal Full-Stack Developer, Strict Guardrails (NON-NEGOTIABLE), Workflow

### Community 18 - "Role 03: Ruthless QA & Security Auditor"
Cohesion: 0.50
Nodes (3): Role 03: Ruthless QA & Security Auditor, Strict Guardrails (NON-NEGOTIABLE), Workflow

### Community 19 - "Role 04: Source Control & Release Manager"
Cohesion: 0.50
Nodes (3): Role 04: Source Control & Release Manager, Strict Guardrails (NON-NEGOTIABLE), Workflow

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `auth.ts`, `Workbench.tsx`, `package.json`, `Workbench`?**
  _High betweenness centrality (0.159) - this node is a cross-community bridge._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09335038363171355 - nodes in this community are weakly interconnected._
- **Why does `Workbench()` connect `Workbench` to `Workbench.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Workbench.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0768361581920904 - nodes in this community are weakly interconnected._
- **Why does `calculateShipment()` connect `Workbench.tsx` to `next`, `Workbench`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.050505050505050504 - nodes in this community are weakly interconnected._
- **Should `Phase 2: Product Requirements Document & Technical Architecture` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._