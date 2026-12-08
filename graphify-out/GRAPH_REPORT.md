# Graph Report - New Digital  Product  (2026-12-08)

## Corpus Check
- 61 files · ~31,665 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .example 1)

## Summary
- 382 nodes · 651 edges · 22 communities (20 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a59e015d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- auth.ts
- Workbench.tsx
- next
- Phase 2: Product Requirements Document & Technical Architecture
- package.json
- 3. Winning Idea Selection: **LandedLedger**
- signup/route.ts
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
1. `next` - 31 edges
2. `getDb()` - 25 edges
3. `Workbench()` - 20 edges
4. `getCurrentUser()` - 19 edges
5. `compilerOptions` - 16 edges
6. `calculateShipment()` - 12 edges
7. `lucide-react` - 10 edges
8. `3. Winning Idea Selection: **LandedLedger**` - 9 edges
9. `scripts` - 8 edges
10. `react` - 8 edges

## Surprising Connections (you probably didn't know these)
- `POST()` --calls--> `toPublicUser()`  [EXTRACTED]
  src/app/api/auth/login/route.ts → src/lib/auth.ts
- `POST()` --calls--> `getDb()`  [EXTRACTED]
  src/app/api/auth/login/route.ts → src/lib/db.ts
- `POST()` --calls--> `deleteSessionByToken()`  [EXTRACTED]
  src/app/api/auth/logout/route.ts → src/lib/auth.ts
- `POST()` --calls--> `toPublicUser()`  [EXTRACTED]
  src/app/api/auth/signup/route.ts → src/lib/auth.ts
- `POST()` --calls--> `getDb()`  [EXTRACTED]
  src/app/api/auth/signup/route.ts → src/lib/db.ts

## Import Cycles
- None detected.

## Communities (22 total, 2 thin omitted)

### Community 0 - "auth.ts"
Cohesion: 0.11
Nodes (36): POST(), GET(), POST(), sandboxSchema, GET(), PaddleWebhookPayload, POST(), GET() (+28 more)

### Community 1 - "Workbench.tsx"
Cohesion: 0.08
Nodes (34): POST(), AppPage(), metadata, AdornedNumberInput(), AdornedNumberInputProps, AuthUser, CURRENCY_SYMBOLS, fmtMoney() (+26 more)

### Community 2 - "next"
Cohesion: 0.06
Nodes (24): nextConfig, lucide-react, next, react, jakarta, jetbrainsMono, metadata, RootLayout() (+16 more)

### Community 3 - "Phase 2: Product Requirements Document & Technical Architecture"
Cohesion: 0.05
Nodes (39): 1. Product Definition, 2. User Stories & Acceptance Criteria, 3. Critical User Journeys, 4. Technical Architecture, 5. Design System, 6. Monetization Architecture, API Contracts & Security Controls, Backup, Retention & Scalability (+31 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (38): dependencies, lucide-react@^0.511.0, next@^15.3.2, react@^19.1.0, react-dom@^19.1.0, zod@^3.25.23, devDependencies, eslint@^9.27.0 (+30 more)

### Community 5 - "3. Winning Idea Selection: **LandedLedger**"
Cohesion: 0.09
Nodes (23): 1. Three Urgent, Underserved Pain Points Researched, 2. Opportunity Evaluation Matrix, 3. Winning Idea Selection: **LandedLedger**, 4. Financial Viability Assessment, 5. Market Validation Boundary & Low-Cost Experiment, Competitor Gap Analysis, Core Use Case & Promised Outcome, Estimated Monthly Operating Costs (Commercial Production Baseline) (+15 more)

### Community 6 - "signup/route.ts"
Cohesion: 0.19
Nodes (18): POST(), POST(), POST(), buildSessionCookie(), createSession(), hashPassword(), verifyPassword(), createPaddleCheckoutTransaction() (+10 more)

### Community 7 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "LandedLedger — Cold Outreach & Email Sequences"
Cohesion: 0.15
Nodes (12): 1. Personalized Cold Outreach Templates, 2. Short Product Demo Invitation (After Positive Reply), 3. Polite Follow-Up Messages, 4. Three-Part Onboarding / Sales Email Sequence (For Free Account Signups), Email 1 — Immediate Welcome (Day 0), Email 2 — Tariff & Fixed-Fee Margin Check (Day 3), Email 3 — Honest Pro Upgrade Offer (Day 7), Follow-Up 1 (Day 4 — Value Nudge) (+4 more)

### Community 9 - "LandedLedger — Multi-Agent Engineering Workflow"
Cohesion: 0.22
Nodes (8): 1. Roles & Strict Separation of Duties, 2. Ticket Lifecycle, 3. Project Technical Context (LandedLedger), 4. Standard Verification Commands, 5. How to Invoke, LandedLedger — Multi-Agent Engineering Workflow, Mode A: Single-Chat Relay (Sequential), Mode B: Multi-Tab Parallel Sessions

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
Cohesion: 0.33
Nodes (5): Active Sprint / Queue, Board Rules, Completed Log, LandedLedger — Task Board, Standard Ticket Template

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

- **Why does `next` connect `next` to `auth.ts`, `Workbench.tsx`, `package.json`, `signup/route.ts`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1138763197586727 - nodes in this community are weakly interconnected._
- **Should `Workbench.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0783673469387755 - nodes in this community are weakly interconnected._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.06205673758865248 - nodes in this community are weakly interconnected._
- **Should `Phase 2: Product Requirements Document & Technical Architecture` be split into smaller, more focused modules?**
  _Cohesion score 0.045454545454545456 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06219512195121951 - nodes in this community are weakly interconnected._
- **Should `3. Winning Idea Selection: **LandedLedger**` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._