# LandedLedger — Release Changelog

Concise 3-line release log maintained by Dev Source Control (`.agents/dev/04-source-control.md`). Non-dev divisions (`marketing`, `ops`, `product`, `revenue`, `compliance`) read this file instead of `src/`.

---

## 2026-12-10

### Legal Pages Aligned to Whop Billing
- **What Changed:** Replaced Paddle.com "Merchant of Record" wording on `/terms`, `/refund`, and `/privacy` with the active billing platform (Whop), sourced from new `billingProviderName`/`billingProviderDomain`/`billingProviderPrivacyUrl`/`billingProviderBuyerTermsUrl` fields in `src/lib/legal.ts`; set T-010 commit hash to `9cd1f2f` on `TASK_BOARD.md`.
- **Area:** Legal pages, `src/lib/legal.ts`, boards.

## 2026-12-09

### [T-010] Whop Payment Pipeline Hardening & Growth/Marketing Safe Mode (`PAUSED`)
- **What Changed:** Replaced legacy `billing_events` with an atomic `BEGIN IMMEDIATE` idempotency ledger (`event_id` PK, `provider`, `event_type`, `payload_hash`, `processed_at`) returning `200 { ok: true, deduplicated: true }` on retries; added `users.billing_updated_at` & `users.whop_membership_id` out-of-order downgrade protection and `>300s` replay rejection; added `pending_entitlements` auto-claim on signup + `/api/billing/claim` & `ClaimPurchaseBanner` on `/app?checkout=success`; added immediate refund/dispute/chargeback/cancellation revocation to `free`, `/studio` Billing Alerts, `/pricing` click-lock & double-buy block; and set Growth & Marketing to `PAUSED` (Safe Mode) across boards, SOPs, `studio_monitor.py`, and `/studio`.
- **Area:** Billing (`src/lib/db.ts`, `src/lib/billing-ledger.ts`, `/api/billing/webhook`, `/api/billing/claim`, `/api/auth/signup`), UI (`PricingClient`, `ClaimPurchaseBanner`, `/app`, `/studio`), Studio Monitor & `.agents/` SOPs, `tests/whop-billing.test.ts` (31/31 passing).

### [T-009] Autonomous External Service Browser Protocol & `$0` Whop Billing Integration
- **What Changed:** Added Section 8 External Service Browser Protocol (Playwright MCP + Human-in-the-Loop Gate + Secret Hygiene) to `.agents/README.md` and `.agents/ops/README.md`; autonomously provisioned `LandedLedger Pro` (`$19/mo`, `$180/yr`) and `LandedLedger Team` (`$49/mo`, `$468/yr`) on Whop with post-checkout redirect, Account API Key, and `v1` webhook, injected all 11 variables into `.env.local` & Railway production, unlocked `/pricing` Whop checkout links with `?email=` prefill, updated `/api/health` and `/studio` to report `whop: live`, implemented HMAC-SHA256 Whop webhook signature verification + SQLite `pro`/`team`/`free` plan sync, and added 6 Vitest unit tests (22/22 passing).
- **Area:** Billing (`src/lib/billing.ts`, `/api/billing/webhook`, `/api/health`, `/pricing`, `/studio`, `src/lib/db.ts`, `src/lib/entitlements.ts`), `.agents/` Constitution, `tests/whop-billing.test.ts`.

### [T-008] CEO-Standard Autonomous Execution Across All 6 Divisions & `/studio` Copy Prompt
- **What Changed:** Added Zero-Placeholder & Source-of-Truth Rule and Autonomous End-to-End Definition of Done to `.agents/README.md` and all 6 division SOPs (`dev`, `ops`, `marketing`, `product`, `revenue`, `compliance`), upgraded `buildAgentPrompt()` in `src/app/studio/page.tsx` to append the autonomous completion footer to every `Copy Prompt` button, and resolved all remaining `[INSERT_LIVE_URL]` placeholders in `marketing/cold-outreach-and-emails.md`.
- **Area:** `.agents/` Constitution & 6 Division SOPs, `/studio` (`src/app/studio/page.tsx`), `marketing/`.

### [T-007] Solo-Founder Mission Control Upgrade for `/studio` (`0b6164e`)
- **What Changed:** Hid public marketing Navbar/Footer on `/studio` via `SiteChrome`, added standalone Studio Header with live SQLite DB & Paddle billing indicators, added top "Needs Your Action" queue with one-click `Copy Prompt` buttons (`CopyPromptButton`), and collapsed `DONE` tickets inside `<details>` by default.
- **Area:** `/studio` Mission Control, `SiteChrome`, `CopyPromptButton`.

### [T-006] Paddle-Compliant `/refund`, `/terms`, `/privacy` & Centralized Legal Config (`a6528dc`)
- **What Changed:** Created `src/lib/legal.ts` (`LandLedger` / `landledgercorp@gmail.com`), published standalone `/refund` (14-day refund guarantee + Paddle.com MoR), updated `/terms` and `/privacy` (30-day GDPR/CCPA deletion SLA), added Footer `Refund Policy` link, and added `/refund` to `sitemap.ts` & `robots.ts`.
- **Area:** Legal & Compliance (`/refund`, `/terms`, `/privacy`, `Footer`, `COMPLIANCE_LOG.md`).

### [T-005] Auth Email Normalization & SQLite Railway Volume Audit (`a0322e1`)
- **What Changed:** Enforced `.trim().toLowerCase()` on email inputs across both Zod schemas (`signupSchema`, `loginSchema`) and `/api/auth/signup` + `/api/auth/login`, added Vitest regression coverage (16/16), and verified production SQLite path (`/app/data/landedledger.db` → Railway Volume mount `/app/data`).
- **Area:** Auth API (`signup`, `login`), Validation, Vitest Suite.

### [T-004] Remote Studio Monitoring (`/studio` Dashboard + GitHub Actions) (`c16484e`)
- **What Changed:** Upgraded `scripts/studio_monitor.py` to export `src/data/studio-status.json`, added key-protected mobile-friendly `/studio` Server Component dashboard (`403` without `STUDIO_MONITOR_KEY`), and added `.github/workflows/studio-monitor.yml` for push-triggered health alerts.
- **Area:** Remote Studio Ops (`/studio`), `scripts/studio_monitor.py`, GitHub Actions, `.agents/`.

## 2026-12-08

### [T-003] SaaS Shipments Sidebar, Visual Cost Breakdown Bar & 19 Global Currencies (`b2f9513`)
- **What Changed:** Added collapsible desktop PO sidebar + mobile slide-over drawer (with PO switching, Duplicate PO, Delete confirmation, and guest empty state), interactive stacked Revenue Cost/Profit Breakdown Bar, and 19 grouped global/e-commerce currencies (0 decimals for `IDR`/`JPY`/`KRW`/`VND`).
- **Area:** `/app` Workbench, Currency Engine, Vitest Suite (15/15 passing).

### [T-002] Mobile Responsive Workbench & KPI Overflow Fix (`d881b36`)
- **What Changed:** Fixed mobile KPI card overflow (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`, `min-w-0`, `flex-wrap`), disabled sticky KPI bar on mobile (`md:sticky md:top-16`), and made control tabs horizontally scrollable on narrow viewports (375px–430px).
- **Area:** `/app` Workbench Mobile UX.

### [T-001] Sticky KPI Bar, Tabbed Controls & P0/P1 Financial QA Fixes (`9f6ff86`)
- **What Changed:** Reconciled Total Landed Cost (`FOB + Logistics + Duty + Shrinkage`) and SKU Net Profit Waterfall (`Retail Price - Itemized Costs`), gated non-live Paddle upgrade buttons, cleaned legal placeholders (`LandLedger Corp` / `landledgercorp@gmail.com`), and converted top controls into a collapsible 3-tab bar with sticky desktop KPI strip.
- **Area:** `/app` Workbench, `/pricing`, `/terms`, `/privacy`, Calculation Tests.
