# Phase 5: Shipping & Deployment Readiness Guide

**Product:** LandedLedger V1.0  
**Last Verified:** 2026-12-07

---

## 1. Readiness Status Summary

| Component | Status | Notes |
| :--- | :--- | :--- |
| Core Product & Landing Page | **IMPLEMENTED · BUILD VERIFIED · TEST VERIFIED** | Next.js 15 standalone build succeeds; 10 unit/integration + 21 live E2E checks pass. |
| SQLite Persistence (`node:sqlite`) | **IMPLEMENTED · TEST VERIFIED** | Requires persistent volume mount (`/app/data`) on Docker/VPS. |
| Paddle Checkout & Webhook | **IMPLEMENTED · TEST VERIFIED · CONFIGURATION REQUIRED** | HMAC-SHA256 webhook signature verification tested; requires owner's live Paddle API key, Price IDs, and Webhook secret. |
| Public Production Deployment | **CONFIGURATION REQUIRED** | No public URL exists yet; owner must deploy to Docker/VPS (recommended for SQLite) or Vercel + external DB. |
| Legal / Support Contact | **CONFIGURATION REQUIRED** | Replace `support@landedledger.example` in `src/components/Footer.tsx`, `src/app/terms/page.tsx`, and `src/app/privacy/page.tsx`. |

---

## 2. Hosting Recommendation

Because LandedLedger V1 uses embedded **SQLite (`node:sqlite`)** for zero-maintenance, sub-millisecond persistence:
- **Recommended Production Path (Simplest & Lowest Cost — ~$10–$15/mo):** Deploy the included `Dockerfile` to a single persistent-volume host (**Fly.io**, **Railway**, **Render**, or a **Hetzner/DigitalOcean** VPS with Caddy/Nginx HTTPS). Mount a persistent disk at `/app/data`.
- **Serverless Path (Vercel Pro — $20/mo + Managed DB $25/mo):** `vercel.json` is included, **but** Vercel serverless functions have ephemeral filesystems. To run on Vercel in production with persistent user accounts, swap `src/lib/db.ts` to Turso (LibSQL) or Supabase Postgres before launching paid tiers.

---

## 3. Environment Variables Reference

Copy `.env.example` to `.env.local` (never commit `.env` or `.env.local`):

| Variable | Required? | Purpose |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_APP_URL` | Yes (Prod) | Public HTTPS origin (e.g., `https://landedledger.com`) for sitemap, robots, and OpenGraph. |
| `DATABASE_PATH` | Optional | SQLite file path (default: `./data/landedledger.db`; Docker default: `/app/data/landedledger.db`). |
| `PADDLE_ENV` | For Billing | `sandbox` or `live`. |
| `PADDLE_API_KEY` | For Billing | Paddle server-side API key (`pdl_live_...` or `pdl_sdbx_...`). |
| `PADDLE_WEBHOOK_SECRET` | For Billing | Paddle notification destination secret (`pdl_ntfset_...`) for HMAC-SHA256 verification. |
| `PADDLE_PRICE_ID_PRO_MONTHLY` | For Billing | Paddle Price ID for Pro Monthly ($19/mo). |
| `PADDLE_PRICE_ID_PRO_ANNUAL` | For Billing | Paddle Price ID for Pro Annual ($180/yr). |
| `PADDLE_PRICE_ID_BRAND_MONTHLY` | For Billing | Paddle Price ID for Brand Monthly ($49/mo). |
| `PADDLE_PRICE_ID_BRAND_ANNUAL` | For Billing | Paddle Price ID for Brand Annual ($468/yr). |
| `ALLOW_BILLING_SANDBOX` | Dev Only | Set `false` in production (code also enforces `NODE_ENV !== 'production'`). |

---

## 4. Deployment Guide (Immediate Steps vs. Provider Waiting Periods)

### Part A — Immediate Owner Steps (10–20 minutes)
1. **Replace Support Contact:** Update `support@landedledger.example` in `src/components/Footer.tsx`, `src/app/terms/page.tsx`, and `src/app/privacy/page.tsx` with your real support email and business entity name.
2. **Push Repository:** Initialize Git and push to a private GitHub repository (`git init && git add . && git commit -m "Initial LandedLedger V1"`).
3. **Provision Docker Host (e.g., Railway or Fly.io):**
   - Connect your GitHub repo and select the root `Dockerfile`.
   - Attach a **Persistent Volume** mounted at `/app/data` (minimum 1 GB).
   - Set `NEXT_PUBLIC_APP_URL=https://your-domain.com`, `DATABASE_PATH=/app/data/landedledger.db`, and `NODE_ENV=production`.
4. **Deploy & Verify Health:**
   - Trigger deployment.
   - Verify `GET https://your-domain.com/api/health` returns `{"status":"ok","database":"connected",...}`.
   - Test `/`, `/app`, signup, saving a shipment, and `/pricing`.

### Part B — Provider-Dependent Steps (Can Take 1–5 Business Days)
1. **Domain & DNS Propagation (5 min – 24 hours):**
   - Point your domain's `A`/`AAAA` or `CNAME` record to your hosting provider and verify automatic HTTPS/TLS certificate issuance.
2. **Paddle Merchant Verification & Live Billing (1–5 business days):**
   - Apply for a Paddle Billing account (Paddle reviews your live website, pricing page, Terms of Service, and Privacy Policy).
   - Create two Products (**Pro Merchant** and **Brand Operations**) with Monthly & Annual prices ($19/mo, $180/yr, $49/mo, $468/yr).
   - Configure a Paddle Webhook Notification Destination pointing to `https://your-domain.com/api/billing/webhook` subscribed to:
     - `subscription.activated`
     - `subscription.updated`
     - `subscription.canceled`
     - `subscription.past_due`
   - Paste `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, and the four `PADDLE_PRICE_ID_*` values into your hosting environment variables, set `PADDLE_ENV=live`, and redeploy.
   - Verify `/pricing` shows `Mode: LIVE` and complete a real $1 test or Paddle Sandbox checkout before announcing publicly.

---

## 5. Backups, Monitoring & Rollback

- **Automated SQLite Backups:** Schedule a daily cron job or Litestream sidecar to copy `/app/data/landedledger.db` (using SQLite online `.backup` or `VACUUM INTO`) to encrypted S3 / Backblaze B2 with 30-day retention.
- **Monitoring:** Configure UptimeRobot or Better Stack to ping `GET /api/health` every 5 minutes and alert on non-200 responses. Forward container stdout logs to your host's log viewer.
- **Rollback Procedure:**
  1. Re-deploy the previous known-good Git commit or Docker image tag via your host dashboard.
  2. If a schema change ever requires database restoration, stop the container, restore the latest verified `landedledger.db` snapshot into `/app/data/landedledger.db`, and restart the container.

---

## 6. Final Pre-Handover Verification Log

- **Commands Executed:**
  - `npm run typecheck` → **PASS** (0 errors)
  - `npm run lint` → **PASS** (0 errors, 0 warnings)
  - `npm test` → **PASS** (10/10 unit & integration tests)
  - `npm run build` → **PASS** (Next.js 15.5.29 standalone build, 24/24 routes)
  - Live E2E HTTP suite against local server → **PASS** (21/21 checks)
- **Public Deployment URL:** None yet (**CONFIGURATION REQUIRED** by owner).
