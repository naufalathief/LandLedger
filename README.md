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
- **Go-To-Market Kit:** [`marketing/`](marketing/) (`launch-plan.md`, `social-posts.md`, `cold-outreach-and-emails.md`, `ad-angles.md`)

---

## Current Readiness Status

- **Code & Core Features:** `IMPLEMENTED`
- **Production Build:** `BUILD VERIFIED`
- **Automated & Live E2E Tests:** `TEST VERIFIED`
- **Live Hosting & Paddle Payments:** `CONFIGURATION REQUIRED` (see `docs/04-shipping-guide.md`)
- **Customer Validation:** `NOT YET VALIDATED` (see `docs/01-research.md` and `marketing/launch-plan.md`)
