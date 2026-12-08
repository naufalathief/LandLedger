# LandedLedger — Compliance & FinOps Log

Managed by Division 06: Legal, Finance & Compliance (`.agents/compliance/`). Tracks Paddle Merchant-of-Record approval readiness and monthly operating costs.

## Active Compliance & FinOps Queue

| ID | Title | Status | Last Updated | Owner/Blocker |
| :--- | :--- | :--- | :--- | :--- |
| `CMP-001` | Paddle verification checklist — ToS, Privacy, Refund Policy, Live Domain & Support Email | IN PROGRESS | 2026-12-09 00:53 | Owner / All site pages LIVE VERIFIED; remaining: Custom Domain + Paddle application |
| `CMP-002` | `$0` Whop Merchant-of-Record Billing Activation (Products, Redirects, v1 Webhook & Railway Vars) | DONE | 2026-12-09 01:57 | Live (`BILLING_PROVIDER=whop` deployed on Railway; secrets stored strictly in `.env.local` & Railway Variables) |
| `CMP-003` | Whop Payment Pipeline Hardening (Atomic Idempotency, Out-of-Order/Replay Guard, Pending Claim & Refund Revocation) + Growth & Marketing Safe Mode (`PAUSED`) | DONE | 2026-12-09 02:21 | Shipped in `T-010`; Growth & Marketing social scraping/auto-posting `PAUSED` until CEO unpauses |

---

## Live Verification Evidence (2026-12-09 00:53)
- Verified on `https://landledger-production-b5fab0f0.up.railway.app`:
  - `/terms` (HTTP 200, Paddle.com MoR = True, `/refund` link = True)
  - `/privacy` (HTTP 200, Paddle.com MoR = True, 30-day GDPR/CCPA SLA)
  - `/refund` (HTTP 200, Paddle.com MoR = True, 14-day refund guarantee)
  - `/pricing`, `/sitemap.xml`, `/robots.txt` (all HTTP 200; `/refund` indexed, `/studio` disallowed)

## Paddle Approval Checklist (`CMP-001`)
- [x] Operator (`LandLedger`) & support email (`landledgercorp@gmail.com`) centralized in `src/lib/legal.ts` and live across Footer, `/terms`, `/privacy`, `/refund`.
- [x] Non-live paid buttons gated (`Billing Setup in Progress`) — zero broken checkout paths.
- [x] Standalone `/refund` (14-day guarantee) + updated `/terms` & `/privacy` live verified (`T-006`).
- [ ] **Owner Action 1:** Attach custom HTTPS domain in Railway → Networking and update `NEXT_PUBLIC_APP_URL`.
- [ ] **Owner Action 2:** Submit Paddle Billing merchant application using the submission packet below, create 4 Price IDs, register webhook, and set `PADDLE_ENV=live` + keys in Railway Variables.

## Paddle Onboarding Submission Packet (Copy-Paste Ready)
- **Business / Product Name:** LandLedger / LandedLedger
- **Product Category:** B2B SaaS — E-Commerce Landed Cost, Tariff & Unit Economics Calculator
- **Support Email:** `landledgercorp@gmail.com`
- **Public URLs (replace with custom domain once attached):**
  - Homepage: `https://<your-domain>/` · Pricing: `https://<your-domain>/pricing`
  - Terms: `https://<your-domain>/terms` · Privacy: `https://<your-domain>/privacy` · Refund: `https://<your-domain>/refund`
- **Catalog Prices to Create in Paddle:**
  - `Pro Merchant`: `$19/month` (`PADDLE_PRICE_ID_PRO_MONTHLY`), `$180/year` (`PADDLE_PRICE_ID_PRO_ANNUAL`)
  - `Brand Operations`: `$49/month` (`PADDLE_PRICE_ID_BRAND_MONTHLY`), `$468/year` (`PADDLE_PRICE_ID_BRAND_ANNUAL`)
- **Webhook Endpoint:** `https://<your-domain>/api/billing/webhook` (Events: `subscription.activated`, `subscription.updated`, `subscription.canceled`, `subscription.past_due`)

## FinOps Baseline
- **Active Billing Provider:** **Whop** (`$0` monthly fee, Merchant of Record) — `LandedLedger Pro` (`$19/mo` [`plan_vbGqxdzFgMGCn`], `$180/yr` [`plan_zfJ1RHqIDrDzv`]) and `LandedLedger Team` (`$49/mo` [`plan_BwVdBlfNZiCRT`], `$468/yr` [`plan_qSTqSENliue43`]), `v1` webhook active at `https://landledger-production-b5fab0f0.up.railway.app/api/billing/webhook` (`payment.succeeded`, `membership.activated`, `membership.deactivated`).
- **Fixed Monthly Infra:** ~$6–$16/mo (Railway container + persistent volume + domain amortized).
- **Variable Cost:** Whop processing fees (`$0` fixed monthly billing platform fee; `$0` LLM/API inference cost).
- **Break-Even:** **1–2 Pro Merchant customers** ($19/mo) cover fixed monthly infrastructure.
