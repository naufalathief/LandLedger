# LandedLedger

**Multi-SKU Landed Cost, Tariff Shock & Unit Economics Workbench for Independent E-Commerce Brands.**

LandedLedger replaces fragile spreadsheets with a deterministic financial workbench: allocate shared ocean/air freight, cargo insurance, customs brokerage, and port/drayage fees across multi-SKU shipments by **Weight (kg)**, **Volume (CBM)**, **Customs Value ($)**, or **Equal Units**; model channel fees (Shopify Payments, Amazon FBA, 3PL, returns, blended CAC); stress-test tariff & freight spikes; reverse-calculate profitable retail prices; and export Shopify-ready `Cost per item` CSVs.

---

## Quick Start (Local Development)

**Prerequisites:** Node.js 22.5+ (uses built-in `node:sqlite`) and npm.

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env.local

# 3. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (Landing Page) or [http://localhost:3000/app](http://localhost:3000/app) (Interactive Workbench).

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production standalone bundle |
| `npm run start` | Run production server |
| `npm run typecheck` | Run TypeScript strict check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm test` | Run Vitest unit & integration test suite |

---

## Project Documentation & Assets

- **Market Research & Financial Model:** [`docs/01-research.md`](docs/01-research.md)
- **PRD, Architecture & Design System:** [`docs/02-prd-and-architecture.md`](docs/02-prd-and-architecture.md)
- **QA Report & Commercial Review:** [`docs/03-qa-and-revisions.md`](docs/03-qa-and-revisions.md)
- **Shipping & Deployment Guide:** [`docs/04-shipping-guide.md`](docs/04-shipping-guide.md)
- **Go-To-Market Kit:** [`marketing/`](marketing/) (`launch-plan.md`, `social-posts.md`, `cold-outreach-and-emails.md`, `ad-angles.md`) and the current Whop-aligned [`marketing/v2/launch-kit-v2.md`](marketing/v2/launch-kit-v2.md)
- **Billing & Compliance Log:** [`COMPLIANCE_LOG.md`](COMPLIANCE_LOG.md)

---

## Current Readiness Status

- **Code & Core Features:** `IMPLEMENTED`
- **Production Build:** `BUILD VERIFIED`
- **Automated & Live E2E Tests:** `TEST VERIFIED`
- **Live Hosting:** `LIVE` on Railway — https://landledger-production-b5fab0f0.up.railway.app (custom domain not yet configured)
- **Payments (Whop):** `LIVE` — `BILLING_PROVIDER=whop`, hardened webhook at `/api/billing/webhook` (see `COMPLIANCE_LOG.md` CMP-002 / CMP-003)
- **Customer Validation:** `NOT YET VALIDATED` (see `docs/01-research.md` and `marketing/v2/launch-kit-v2.md`)

---

## Billing (Whop)

Payments run through **Whop** as Merchant of Record (`$0` monthly platform fee). Paddle code remains only as a legacy fallback (`BILLING_PROVIDER=paddle`).

| Plan | Monthly | Annual |
| :--- | :--- | :--- |
| Free Starter | $0 (1 saved shipment, up to 3 SKUs) | — |
| Pro Merchant | $19/mo | $180/yr ($15/mo) |
| Brand Operations (Whop product: "LandedLedger Team") | $49/mo | $468/yr ($39/mo) |

- **Checkout:** hosted Whop checkout links (`NEXT_PUBLIC_WHOP_CHECKOUT_*`), email prefilled for signed-in users.
- **Entitlements:** granted only by the signature-verified Whop webhook (`payment.succeeded`, `membership.activated`, `membership.deactivated`), with idempotency, replay/out-of-order guards, pending-purchase claim (`/api/billing/claim`), and refund revocation.
- **Refunds:** 14-day refund window (`src/lib/legal.ts`), reflected on `/terms`, `/refund`, `/privacy`.
- **Required env vars** (set in `.env.local` locally and in Railway Variables in production — never commit them): `BILLING_PROVIDER=whop`, `WHOP_API_KEY`, `WHOP_WEBHOOK_SECRET`, `WHOP_PLAN_{PRO,TEAM}_{MONTHLY,ANNUAL}`, `NEXT_PUBLIC_WHOP_CHECKOUT_{PRO,TEAM}_{MONTHLY,ANNUAL}`. Billing reports `live` once the Pro + Team monthly checkout URLs and the webhook secret are set; otherwise `/pricing` shows a "configuration required" state.

> Note: `docs/04-shipping-guide.md` still describes the older Paddle setup and has not yet been rewritten for Whop.
