# Graph Report - New Digital  Product  (2026-12-09)

## Corpus Check
- 91 files · ~42,689 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .example 1)

## Summary
- 559 nodes · 872 edges · 48 communities (45 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.7)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a6528dc1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- auth.ts
- Workbench.tsx
- next
- Phase 2: Product Requirements Document & Technical Architecture
- package.json
- Phase 5: Shipping & Deployment Readiness Guide
- Phase 2: Product Requirements Document & Technical Architecture
- compilerOptions
- LandedLedger — Cold Outreach & Email Sequences
- LandedLedger — 6-Division Autonomous SaaS Studio Constitution
- eslint.config.mjs
- LandedLedger — 14-Day Launch Plan (Target: First 10 Paying Customers)
- LandedLedger — Ready-to-Publish Social Posts
- LandedLedger — Task Board
- vercel.json
- LandedLedger — Short-Form Video & Ad Concepts
- studio_monitor.py
- 1. Terms of Service (`/terms`)
- lucide-react
- layout.tsx
- postcss.config.mjs
- studio/page.tsx
- 2026-12-08
- PricingClient.tsx
- LandedLedger — Operations & Publishing Board
- LandedLedger — Growth & Marketing Board
- Compliance Role 01: Compliance & FinOps Lead
- Division 06: Legal, Finance & Compliance (`.agents/compliance/`)
- Role 01: Team Leader / Product Manager
- Role 02: Principal Full-Stack Developer
- Role 03: Ruthless QA & Security Auditor
- Role 04: Source Control & Release Manager
- Marketing Role 01: Growth & SEO Strategist
- Marketing Role 02: Copywriter & Social
- Division 03: Growth & Marketing (`.agents/marketing/`)
- Ops Role 01: Release Manager
- Ops Role 02: Live QA & SRE
- Division 02: Publishing & Ops (`.agents/ops/`)
- Product Role 01: Product Manager
- Division 04: Product & Strategy (`.agents/product/`)
- Revenue Role 01: Customer Success & Conversion Lead
- Division 05: Revenue & Customer Success (`.agents/revenue/`)
- LandedLedger — Compliance & FinOps Log
- LandedLedger — Customer Feedback Log
- LandedLedger — Product Roadmap
- LandedLedger — Studio Status Dashboard
- Division 01: Engineering / Dev (`.agents/dev/`)

## God Nodes (most connected - your core abstractions)
1. `next` - 34 edges
2. `getDb()` - 25 edges
3. `Workbench()` - 24 edges
4. `getCurrentUser()` - 19 edges
5. `compilerOptions` - 16 edges
6. `calculateShipment()` - 14 edges
7. `lucide-react` - 12 edges
8. `react` - 10 edges
9. `1. Terms of Service (`/terms`)` - 9 edges
10. `formatMoney()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `PublicUser` --references--> `PlanTier`  [EXTRACTED]
  src/lib/auth.ts → src/lib/entitlements.ts
- `POST()` --calls--> `deleteSessionByToken()`  [EXTRACTED]
  src/app/api/auth/logout/route.ts → src/lib/auth.ts
- `GET()` --indirect_call--> `rowToShipment()`  [INFERRED]
  src/app/api/shipments/route.ts → src/lib/db.ts
- `POST()` --calls--> `getCurrentUser()`  [EXTRACTED]
  src/app/api/export/shopify-csv/route.ts → src/lib/auth.ts
- `POST()` --calls--> `getEntitlements()`  [EXTRACTED]
  src/app/api/export/shopify-csv/route.ts → src/lib/entitlements.ts

## Import Cycles
- None detected.

## Communities (48 total, 3 thin omitted)

### Community 0 - "auth.ts"
Cohesion: 0.08
Nodes (55): POST(), POST(), GET(), POST(), POST(), POST(), sandboxSchema, GET() (+47 more)

### Community 1 - "Workbench.tsx"
Cohesion: 0.06
Nodes (50): POST(), AppPage(), metadata, CostBreakdownBar(), CostBreakdownBarProps, Segment, formatShortDate(), SavedShipmentItem (+42 more)

### Community 2 - "next"
Cohesion: 0.15
Nodes (6): nextConfig, next, metadata, metadata, metadata, LEGAL_CONFIG

### Community 3 - "Phase 2: Product Requirements Document & Technical Architecture"
Cohesion: 0.08
Nodes (23): 1. Three Urgent, Underserved Pain Points Researched, 2. Opportunity Evaluation Matrix, 3. Winning Idea Selection: **LandedLedger**, 4. Financial Viability Assessment, 5. Market Validation Boundary & Low-Cost Experiment, Competitor Gap Analysis, Core Use Case & Promised Outcome, Estimated Monthly Operating Costs (Commercial Production Baseline) (+15 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (38): dependencies, lucide-react@^0.511.0, next@^15.3.2, react@^19.1.0, react-dom@^19.1.0, zod@^3.25.23, devDependencies, eslint@^9.27.0 (+30 more)

### Community 5 - "Phase 5: Shipping & Deployment Readiness Guide"
Cohesion: 0.08
Nodes (20): 1. Automated Verification Summary, 2. Detailed Feature & Boundary Verification Matrix, 3. Defects Found & Revisions Applied, 4. Ruthless Commercial Review, Phase 4: Ruthless Review, QA & Revisions, Remaining Medium/Low Issues & Owner Follow-Ups, 1. Readiness Status Summary, 2. Hosting Recommendation (+12 more)

### Community 6 - "Phase 2: Product Requirements Document & Technical Architecture"
Cohesion: 0.11
Nodes (19): 1. Product Definition, 2. User Stories & Acceptance Criteria, 3. Critical User Journeys, 4. Technical Architecture, 5. Design System, 6. Monetization Architecture, API Contracts & Security Controls, Backup, Retention & Scalability (+11 more)

### Community 7 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "LandedLedger — Cold Outreach & Email Sequences"
Cohesion: 0.15
Nodes (12): 1. Personalized Cold Outreach Templates, 2. Short Product Demo Invitation (After Positive Reply), 3. Polite Follow-Up Messages, 4. Three-Part Onboarding / Sales Email Sequence (For Free Account Signups), Email 1 — Immediate Welcome (Day 0), Email 2 — Tariff & Fixed-Fee Margin Check (Day 3), Email 3 — Honest Pro Upgrade Offer (Day 7), Follow-Up 1 (Day 4 — Value Nudge) (+4 more)

### Community 9 - "LandedLedger — 6-Division Autonomous SaaS Studio Constitution"
Cohesion: 0.25
Nodes (7): 1. 6-Division Directory Map, 2. Event-Driven Communication (Zero Cross-Chat Bloat), 3. Token Management & Graphify-First Rules (MANDATORY), 4. Fail-Loud & Anti-Looping Rule (MANDATORY), 5. MCP Security & Anti-Tool-Poisoning Guardrails (MANDATORY), 6. Project Technical Context & Verification, LandedLedger — 6-Division Autonomous SaaS Studio Constitution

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

### Community 16 - "studio_monitor.py"
Cohesion: 0.09
Nodes (20): jobs, studio-health-check, name, on, push, workflow_dispatch, branches, name (+12 more)

### Community 17 - "1. Terms of Service (`/terms`)"
Cohesion: 0.09
Nodes (22): 1. Acceptance of Terms, 1. Information We Collect, 1. Merchant of Record, 1. Terms of Service (`/terms`), 2. 14-Day Refund Guarantee, 2. Description of Service, 2. How We Use Your Information, 2. Privacy Policy (`/privacy`) (+14 more)

### Community 18 - "lucide-react"
Cohesion: 0.22
Nodes (7): lucide-react, react, LoginPage(), FAQS, HomePage(), SignupPage(), HeroInteractivePreview()

### Community 19 - "layout.tsx"
Cohesion: 0.21
Nodes (7): jakarta, jetbrainsMono, metadata, RootLayout(), Footer(), Navbar(), NavUser

### Community 22 - "studio/page.tsx"
Cohesion: 0.24
Nodes (8): DIVISIONS, dynamic, isAuthorizedKey(), metadata, statusBadgeClass(), StudioDashboardPage(), StudioStatusSnapshot, StudioTicket

### Community 23 - "2026-12-08"
Cohesion: 0.20
Nodes (9): 2026-12-08, 2026-12-09, LandedLedger — Release Changelog, [T-001] Sticky KPI Bar, Tabbed Controls & P0/P1 Financial QA Fixes (`9f6ff86`), [T-002] Mobile Responsive Workbench & KPI Overflow Fix (`d881b36`), [T-003] SaaS Shipments Sidebar, Visual Cost Breakdown Bar & 19 Global Currencies (`b2f9513`), [T-004] Remote Studio Monitoring (`/studio` Dashboard + GitHub Actions) (`c16484e`), [T-005] Auth Email Normalization & SQLite Railway Volume Audit (`a0322e1`) (+1 more)

### Community 24 - "PricingClient.tsx"
Cohesion: 0.31
Nodes (6): metadata, PricingPage(), BillingStatusResponse, PricingClient(), handleSandboxSwitch(), refreshStatus()

### Community 25 - "LandedLedger — Operations & Publishing Board"
Cohesion: 0.33
Nodes (5): Active Operations Queue, Environment / Production URL, LandedLedger — Operations & Publishing Board, [OPS-001] Verify Railway Auto-Deploy & Live Mobile Smoke Test — `LIVE VERIFIED`, Ticket Notes

### Community 26 - "LandedLedger — Growth & Marketing Board"
Cohesion: 0.40
Nodes (4): Active Marketing Queue, LandedLedger — Growth & Marketing Board, [MKT-001] Draft Launch & T-001/T-002/T-003 Update Copy, Ticket Notes

### Community 28 - "Compliance Role 01: Compliance & FinOps Lead"
Cohesion: 0.50
Nodes (3): Compliance Role 01: Compliance & FinOps Lead, Responsibilities, Strict Guardrails

### Community 29 - "Division 06: Legal, Finance & Compliance (`.agents/compliance/`)"
Cohesion: 0.50
Nodes (3): Division 06: Legal, Finance & Compliance (`.agents/compliance/`), Guardrails, Role

### Community 30 - "Role 01: Team Leader / Product Manager"
Cohesion: 0.50
Nodes (3): Responsibilities, Role 01: Team Leader / Product Manager, Strict Guardrails (NON-NEGOTIABLE)

### Community 31 - "Role 02: Principal Full-Stack Developer"
Cohesion: 0.50
Nodes (3): Role 02: Principal Full-Stack Developer, Strict Guardrails (NON-NEGOTIABLE), Workflow

### Community 32 - "Role 03: Ruthless QA & Security Auditor"
Cohesion: 0.50
Nodes (3): Role 03: Ruthless QA & Security Auditor, Strict Guardrails (NON-NEGOTIABLE), Workflow

### Community 33 - "Role 04: Source Control & Release Manager"
Cohesion: 0.50
Nodes (3): Role 04: Source Control & Release Manager, Strict Guardrails (NON-NEGOTIABLE), Workflow

### Community 34 - "Marketing Role 01: Growth & SEO Strategist"
Cohesion: 0.50
Nodes (3): Marketing Role 01: Growth & SEO Strategist, Responsibilities, Strict Guardrails

### Community 35 - "Marketing Role 02: Copywriter & Social"
Cohesion: 0.50
Nodes (3): Marketing Role 02: Copywriter & Social, Responsibilities, Strict Guardrails

### Community 36 - "Division 03: Growth & Marketing (`.agents/marketing/`)"
Cohesion: 0.50
Nodes (3): Division 03: Growth & Marketing (`.agents/marketing/`), Roles, Strict Guardrails

### Community 37 - "Ops Role 01: Release Manager"
Cohesion: 0.50
Nodes (3): Ops Role 01: Release Manager, Responsibilities, Strict Guardrails

### Community 38 - "Ops Role 02: Live QA & SRE"
Cohesion: 0.50
Nodes (3): Ops Role 02: Live QA & SRE, Responsibilities, Strict Guardrails

### Community 39 - "Division 02: Publishing & Ops (`.agents/ops/`)"
Cohesion: 0.50
Nodes (3): Division 02: Publishing & Ops (`.agents/ops/`), Roles, Strict Guardrails

### Community 40 - "Product Role 01: Product Manager"
Cohesion: 0.50
Nodes (3): Product Role 01: Product Manager, Responsibilities, Strict Guardrails

### Community 41 - "Division 04: Product & Strategy (`.agents/product/`)"
Cohesion: 0.50
Nodes (3): Division 04: Product & Strategy (`.agents/product/`), Guardrails, Role

### Community 42 - "Revenue Role 01: Customer Success & Conversion Lead"
Cohesion: 0.50
Nodes (3): Responsibilities, Revenue Role 01: Customer Success & Conversion Lead, Strict Guardrails

### Community 43 - "Division 05: Revenue & Customer Success (`.agents/revenue/`)"
Cohesion: 0.50
Nodes (3): Division 05: Revenue & Customer Success (`.agents/revenue/`), Guardrails, Role

### Community 44 - "LandedLedger — Compliance & FinOps Log"
Cohesion: 0.40
Nodes (4): Active Compliance & FinOps Queue, LandedLedger — Compliance & FinOps Log, Live Legal Audit Findings (2026-12-09), Paddle Approval Checklist (`CMP-001`)

### Community 45 - "LandedLedger — Customer Feedback Log"
Cohesion: 0.50
Nodes (3): Entry Template, Feedback Entries, LandedLedger — Customer Feedback Log

### Community 46 - "LandedLedger — Product Roadmap"
Cohesion: 0.50
Nodes (3): LandedLedger — Product Roadmap, Prioritization Rules, Roadmap Queue

### Community 47 - "LandedLedger — Studio Status Dashboard"
Cohesion: 0.50
Nodes (3): 1. Active & Latest Tickets Across Divisions, 2. Health Alerts & Diagnostics, LandedLedger — Studio Status Dashboard

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `auth.ts`, `Workbench.tsx`, `package.json`, `lucide-react`, `layout.tsx`, `studio/page.tsx`, `PricingClient.tsx`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08315789473684211 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `Workbench.tsx`, `next`, `package.json`, `layout.tsx`, `studio/page.tsx`, `PricingClient.tsx`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `Workbench.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0629399585921325 - nodes in this community are weakly interconnected._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.14619883040935672 - nodes in this community are weakly interconnected._
- **Should `Phase 2: Product Requirements Document & Technical Architecture` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06219512195121951 - nodes in this community are weakly interconnected._