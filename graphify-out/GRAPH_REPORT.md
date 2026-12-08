# Graph Report - New Digital  Product  (2026-12-09)

## Corpus Check
- 93 files · ~43,484 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .example 1)

## Summary
- 569 nodes · 897 edges · 50 communities (47 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.7)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0b6164e4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- auth.ts
- calculations.ts
- layout.tsx
- 3. Winning Idea Selection: **LandedLedger**
- package.json
- Workbench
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
- next
- currencies.ts
- postcss.config.mjs
- studio/page.tsx
- 2026-12-08
- PricingClient.tsx
- LandedLedger — Operations & Publishing Board
- LandedLedger — Growth & Marketing Board
- Workbench.tsx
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
- ShipmentsSidebar.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 35 edges
2. `getDb()` - 27 edges
3. `Workbench()` - 24 edges
4. `getCurrentUser()` - 19 edges
5. `compilerOptions` - 16 edges
6. `calculateShipment()` - 14 edges
7. `lucide-react` - 13 edges
8. `react` - 11 edges
9. `getBillingConfigStatus()` - 10 edges
10. `formatMoney()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `RootLayout()` --calls--> `SiteChrome()`  [EXTRACTED]
  src/app/layout.tsx → src/components/SiteChrome.tsx
- `getRuntimeHealth()` --calls--> `getBillingConfigStatus()`  [EXTRACTED]
  src/app/studio/page.tsx → src/lib/billing.ts
- `getRuntimeHealth()` --calls--> `getDb()`  [EXTRACTED]
  src/app/studio/page.tsx → src/lib/db.ts
- `PublicUser` --references--> `PlanTier`  [EXTRACTED]
  src/lib/auth.ts → src/lib/entitlements.ts
- `POST()` --calls--> `deleteSessionByToken()`  [EXTRACTED]
  src/app/api/auth/logout/route.ts → src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (50 total, 3 thin omitted)

### Community 0 - "auth.ts"
Cohesion: 0.09
Nodes (54): POST(), POST(), GET(), POST(), POST(), POST(), sandboxSchema, GET() (+46 more)

### Community 1 - "calculations.ts"
Cohesion: 0.22
Nodes (16): POST(), FragmentRowProps, AllocationMethod, calculateShipment(), clampMin(), DEFAULT_SCENARIO, generateFullLedgerCsv(), generateShopifyCostCsv() (+8 more)

### Community 2 - "layout.tsx"
Cohesion: 0.12
Nodes (11): jakarta, jetbrainsMono, metadata, RootLayout(), metadata, metadata, metadata, Footer() (+3 more)

### Community 3 - "3. Winning Idea Selection: **LandedLedger**"
Cohesion: 0.04
Nodes (43): 1. Three Urgent, Underserved Pain Points Researched, 2. Opportunity Evaluation Matrix, 3. Winning Idea Selection: **LandedLedger**, 4. Financial Viability Assessment, 5. Market Validation Boundary & Low-Cost Experiment, Competitor Gap Analysis, Core Use Case & Promised Outcome, Estimated Monthly Operating Costs (Commercial Production Baseline) (+35 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (38): dependencies, lucide-react@^0.511.0, next@^15.3.2, react@^19.1.0, react-dom@^19.1.0, zod@^3.25.23, devDependencies, eslint@^9.27.0 (+30 more)

### Community 5 - "Workbench"
Cohesion: 0.13
Nodes (6): AppPage(), metadata, AdornedNumberInput(), Workbench(), handleDeleteShipment(), loadSampleShipment()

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

### Community 18 - "next"
Cohesion: 0.12
Nodes (12): nextConfig, lucide-react, next, react, LoginPage(), FAQS, HomePage(), SignupPage() (+4 more)

### Community 19 - "currencies.ts"
Cohesion: 0.17
Nodes (14): CostBreakdownBar(), CostBreakdownBarProps, Segment, ShipmentCalculationResult, CURRENCIES, CURRENCY_GROUPS, CURRENCY_MAP, CurrencyCode (+6 more)

### Community 22 - "studio/page.tsx"
Cohesion: 0.18
Nodes (12): buildAgentPrompt(), DIVISIONS, dynamic, getRuntimeHealth(), isAuthorizedKey(), metadata, RED_FLAG_STATUSES, statusBadgeClass() (+4 more)

### Community 23 - "2026-12-08"
Cohesion: 0.18
Nodes (10): 2026-12-08, 2026-12-09, LandedLedger — Release Changelog, [T-001] Sticky KPI Bar, Tabbed Controls & P0/P1 Financial QA Fixes (`9f6ff86`), [T-002] Mobile Responsive Workbench & KPI Overflow Fix (`d881b36`), [T-003] SaaS Shipments Sidebar, Visual Cost Breakdown Bar & 19 Global Currencies (`b2f9513`), [T-004] Remote Studio Monitoring (`/studio` Dashboard + GitHub Actions) (`c16484e`), [T-005] Auth Email Normalization & SQLite Railway Volume Audit (`a0322e1`) (+2 more)

### Community 24 - "PricingClient.tsx"
Cohesion: 0.38
Nodes (5): metadata, PricingPage(), PricingClient(), handleSandboxSwitch(), refreshStatus()

### Community 25 - "LandedLedger — Operations & Publishing Board"
Cohesion: 0.33
Nodes (5): Active Operations Queue, Environment / Production URL, LandedLedger — Operations & Publishing Board, [OPS-001] Verify Railway Auto-Deploy & Live Mobile Smoke Test — `LIVE VERIFIED`, Ticket Notes

### Community 26 - "LandedLedger — Growth & Marketing Board"
Cohesion: 0.40
Nodes (4): Active Marketing Queue, LandedLedger — Growth & Marketing Board, [MKT-001] Draft Launch & T-001/T-002/T-003 Update Copy, Ticket Notes

### Community 27 - "Workbench.tsx"
Cohesion: 0.23
Nodes (11): AdornedNumberInputProps, AuthUser, fmtMoney(), fmtPct(), FragmentRow(), SavedShipment, ShipmentInput, getCurrencySymbol() (+3 more)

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

### Community 49 - "ShipmentsSidebar.tsx"
Cohesion: 0.50
Nodes (4): formatShortDate(), SavedShipmentItem, ShipmentsSidebar(), ShipmentsSidebarProps

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `auth.ts`, `calculations.ts`, `layout.tsx`, `package.json`, `Workbench`, `ShipmentsSidebar.tsx`, `studio/page.tsx`, `PricingClient.tsx`, `Workbench.tsx`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08504504504504505 - nodes in this community are weakly interconnected._
- **Why does `Workbench()` connect `Workbench` to `currencies.ts`, `ShipmentsSidebar.tsx`, `Workbench.tsx`, `calculations.ts`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11594202898550725 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `next` to `layout.tsx`, `package.json`, `ShipmentsSidebar.tsx`, `studio/page.tsx`, `Workbench.tsx`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `3. Winning Idea Selection: **LandedLedger**` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06219512195121951 - nodes in this community are weakly interconnected._