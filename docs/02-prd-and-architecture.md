# Phase 2: Product Requirements Document & Technical Architecture

**Product Name:** LandedLedger  
**Version:** V1.0  
**Date:** 2026-12-07

---

## 1. Product Definition

### Positioning
**LandedLedger** is a deterministic **Multi-SKU Landed Cost, Tariff Shock & Unit Economics Workbench** built for independent Shopify, DTC, and multichannel physical-product brands. It replaces fragile spreadsheets with a fast, auditable financial workspace that allocates shared freight, duties, and brokerage across SKUs, models full-stack channel fees, reverse-calculates profitable retail prices, and exports Shopify-ready `Cost per item` CSVs for a flat monthly price.

### ICP & Primary Use Case
- **ICP:** Independent e-commerce founders and ops leads ($50k–$2M GMV, 5–200 SKUs) importing multi-SKU inventory from overseas suppliers.
- **Primary Use Case:** Before placing a purchase order (PO) or after receiving a freight/customs invoice, the merchant enters shipment SKUs and shared logistics invoices to compute exact landed cost per SKU, verify true net profit after Shopify/Stripe/3PL/returns/CAC, stress-test tariff or freight spikes, and export updated unit costs to Shopify.

### User Problem & Measurable Desired Outcome
- **Problem:** Merchants misprice SKUs or overspend on ads because they rely on factory FOB costs or broken spreadsheets that fail to allocate shared freight/brokerage by weight, CBM, or customs value and omit fixed payment fees and returns.
- **Desired Outcome:** In under **60 seconds**, a merchant knows the exact landed cost per unit, true net margin, break-even ROAS, and minimum profitable retail price for every SKU in a multi-SKU shipment—with zero formula errors.

### V1 Scope (Focused on 3 Killer Features)
1. **Multi-SKU Shipment & Landed Cost Allocation Engine**
   - Create, edit, duplicate, and save multi-SKU shipments (POs) with shared costs: ocean/air freight, cargo insurance, customs brokerage, port/drayage fees, and other shared fees.
   - Per-SKU inputs: SKU code, product name, quantity, factory unit cost, unit weight (kg), unit volume (CBM), import duty/tariff rate (%), shrinkage/defect buffer (%).
   - Switchable allocation methods: **By Weight (kg)**, **By Volume (CBM)**, **By Customs Value ($)**, and **Equal Per Unit**.
   - Transparent per-SKU cost waterfall: Factory Cost → Allocated Freight & Insurance → Import Duty/Tariff → Allocated Brokerage/Port → Shrinkage Buffer = **True Landed Cost / Unit**.
2. **Full-Stack Unit Economics, Tariff Shock Simulator & Reverse Pricing Solver**
   - Channel fee modeling: Retail price, payment gateway % + fixed fee (e.g., Shopify Payments `2.9% + $0.30`, PayPal `3.49% + $0.49`, Amazon FBA `15%`), 3PL pick-and-pack, outbound shipping subsidy, return/refund rate (%), and blended CAC / ad spend per order.
   - Instant outputs per SKU: **Gross Margin %**, **Contribution Margin ($ and %)**, **Net Profit / Unit**, **Break-Even ROAS**, and **Total Shipment Net Profit**.
   - **Tariff & Freight Shock Simulator:** Live sliders for Global Tariff Delta (`-10%` to `+50%`), Freight Multiplier (`0.5x` to `2.5x`), and Return Rate shock—highlighting immediately which SKUs flip into loss.
   - **Reverse Pricing Solver:** Enter a target net profit ($) or target net margin (%) to compute the exact required retail price, accounting mathematically for percentage-based payment fees and return rates.
3. **Shopify-Ready Export & Persistent Workspace with Plan Entitlements**
   - 1-click **Shopify Products `Cost per item` CSV export** and **Executive Landed Cost Ledger CSV export** (Pro/Brand entitlement).
   - Pre-loaded **Sample Shipment (Clearly Labeled as Sample Data)** so first-time visitors experience immediate value on `/app` without a signup wall, plus full email/password accounts to persist shipments server-side.

### Explicit V1 Non-Goals
- No live Shopify OAuth API write-back (V2 after market validation; V1 ships Shopify CSV export).
- No automated customs/HS-code legal lookup or tax filing advice.
- No multi-user RBAC teams or SSO.
- No AI/LLM chat features (keeps calculations 100% deterministic, auditable, and zero marginal inference cost).

---

## 2. User Stories & Acceptance Criteria

| ID | User Story | Acceptance Criteria |
| :--- | :--- | :--- |
| **US-1** | As a first-time visitor, I want to try the landed cost calculator immediately without creating an account so I can verify its accuracy on my numbers. | Visiting `/app` loads an interactive workspace pre-populated with clearly labeled sample data (3 SKUs). Editing any cost, quantity, weight, or allocation method updates landed cost, net margin, and break-even ROAS in real time (<50ms). |
| **US-2** | As an e-commerce founder, I want to switch freight allocation between Weight, CBM, Value, and Units so I can reflect how my freight forwarder bills me. | Changing the allocation method recalculates every SKU's allocated freight/brokerage and proves that the sum of allocated costs across all SKUs equals 100% of total shared shipment costs (within $0.01 rounding tolerance). |
| **US-3** | As a merchant facing tariff volatility, I want to simulate a +15% or +25% tariff increase and see which SKUs become unprofitable. | Adjusting the Tariff Shock or Freight Multiplier slider updates all SKU net margins live, flags negative-margin SKUs with a clear crimson warning badge, and shows total shipment profit delta vs. baseline. |
| **US-4** | As a brand owner, I want to reverse-calculate the retail price needed to clear $15 net profit (or 30% net margin) per unit. | Entering a target net profit ($) or net margin (%) computes the exact required retail price solving `Price * (1 - feeRate) * (1 - returnRate) - fixedCosts = targetProfit`, with a 1-click "Apply Price" action. |
| **US-5** | As a returning user, I want to register, sign in, save multiple shipments, and reload them later. | Users can sign up and log in with email + password (scrypt hashed, HttpOnly session cookie). Saved shipments persist in SQLite and load across sessions. Free accounts are capped at 1 saved shipment & 3 SKUs/shipment (enforced server-side). |
| **US-6** | As a Pro subscriber, I want to export a Shopify-compatible `Cost per item` CSV and unlock unlimited shipments. | Server-side entitlement check allows `pro`/`brand` plans to save unlimited shipments/SKUs and download CSV exports. Free users see an honest upgrade prompt explaining the limit and billing status. |

---

## 3. Critical User Journeys

1. **Visitor → Instant Value → Signup:** Landing page (`/`) → Click "Open Interactive Workbench" → Inspect sample 3-SKU shipment on `/app` → Tweak tariff shock slider & allocation method → Click "Save Shipment" → Sign up (`/signup`) → Shipment persists to account.
2. **Saved Shipment → Reverse Pricing → Export:** Log in (`/login`) → Open saved shipment → Notice SKU #2 has 6% margin → Use Reverse Pricing Solver to target 28% net margin → Apply new retail price → Save → Export Shopify CSV (Pro) or view Upgrade modal (Free).
3. **Free → Pro Upgrade Flow:** Click "Upgrade to Pro ($19/mo)" → `/pricing` or Billing drawer → Initiates server-side `/api/billing/checkout` → Redirects to Paddle Checkout (when configured) OR displays clearly labeled Sandbox/Configuration Required status (never faking live payment). Entitlements update strictly via verified server-side webhook (`/api/billing/webhook`).

---

## 4. Technical Architecture

### Selected Stack & Rationale
- **Framework:** **Next.js (App Router) + React + TypeScript** — Unified full-stack framework with server-side API route handlers, strong TypeScript safety, built-in SEO metadata/sitemap/robots support, and seamless deployment to Docker or Vercel.
- **Styling:** **Tailwind CSS v4** — Fast, consistent design-token implementation with zero runtime CSS overhead.
- **Database:** **SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`)** — Zero external database dependency for local development and single-container Docker production, ACID transactions, sub-millisecond reads, and cleanly isolated behind `src/lib/db.ts` for future Postgres/Turso migration if scaling horizontally.
- **Validation:** **Zod** — Strict runtime schema validation for all API payloads and CSV generation inputs.
- **Testing:** **Vitest** (unit & API/domain tests) + **Playwright** or headless browser verification (E2E UI inspection).

### Folder Structure
```text
/
├── docs/
│   ├── 01-research.md
│   ├── 02-prd-and-architecture.md
│   ├── 03-qa-and-revisions.md
│   └── 04-shipping-guide.md
├── marketing/
│   ├── launch-plan.md
│   ├── social-posts.md
│   ├── cold-outreach-and-emails.md
│   └── ad-angles.md
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                  # Conversion-focused landing page
│   │   ├── globals.css               # Design tokens & typography
│   │   ├── sitemap.ts                # SEO sitemap
│   │   ├── robots.ts                 # SEO robots.txt
│   │   ├── app/page.tsx              # Core interactive workbench
│   │   ├── pricing/page.tsx          # Transparent pricing & billing status
│   │   ├── login/page.tsx            # Sign in
│   │   ├── signup/page.tsx           # Create account
│   │   ├── terms/page.tsx            # Terms of Service
│   │   ├── privacy/page.tsx          # Privacy Policy
│   │   └── api/
│   │       ├── health/route.ts
│   │       ├── auth/
│   │       │   ├── signup/route.ts
│   │       │   ├── login/route.ts
│   │       │   ├── logout/route.ts
│   │       │   └── me/route.ts
│   │       ├── shipments/
│   │       │   ├── route.ts          # GET list, POST create
│   │       │   └── [id]/route.ts     # GET, PUT, DELETE single shipment
│   │       ├── export/
│   │       │   └── shopify-csv/route.ts
│   │       └── billing/
│   │           ├── status/route.ts
│   │           ├── checkout/route.ts
│   │           ├── webhook/route.ts  # Paddle HMAC-SHA256 verified webhook
│   │           └── sandbox-simulate/route.ts # Explicitly gated local sandbox only
│   ├── components/                   # Modular UI components
│   └── lib/
│       ├── calculations.ts           # Pure deterministic landed-cost & reverse-pricing engine
│       ├── validation.ts             # Zod schemas
│       ├── db.ts                     # SQLite schema & query helpers
│       ├── auth.ts                   # scrypt hashing & HttpOnly session cookies
│       ├── entitlements.ts           # Plan limits & enforcement
│       ├── billing.ts                # Paddle integration boundary & HMAC verifier
│       ├── rate-limit.ts             # In-memory sliding window rate limiter
│       └── sample-data.ts            # Clearly labeled sample shipment data
├── tests/
│   ├── calculations.test.ts          # Financial engine & edge-case tests
│   └── api-and-entitlements.test.ts  # DB, auth, entitlement & webhook signature tests
├── Dockerfile
├── vercel.json
├── .env.example
└── README.md
```

### Data Model & Relationships
1. **`users`**
   - `id` (TEXT PK, UUID), `email` (TEXT UNIQUE NOT NULL), `password_hash` (TEXT NOT NULL), `name` (TEXT), `plan` (`'free' | 'pro' | 'brand'`, DEFAULT `'free'`), `paddle_customer_id` (TEXT), `paddle_subscription_id` (TEXT), `subscription_status` (TEXT DEFAULT `'inactive'`), `created_at` (TEXT), `updated_at` (TEXT).
2. **`sessions`**
   - `id` (TEXT PK), `user_id` (TEXT FK → `users.id` ON DELETE CASCADE), `token_hash` (TEXT UNIQUE NOT NULL), `expires_at` (TEXT NOT NULL), `created_at` (TEXT).
3. **`shipments`**
   - `id` (TEXT PK, UUID), `user_id` (TEXT FK → `users.id` ON DELETE CASCADE), `name` (TEXT NOT NULL), `supplier_name` (TEXT), `origin_country` (TEXT), `destination_country` (TEXT), `currency` (TEXT DEFAULT `'USD'`), `allocation_method` (`'weight' | 'cbm' | 'value' | 'units'`), `freight_cost` (REAL), `insurance_cost` (REAL), `brokerage_cost` (REAL), `port_drayage_cost` (REAL), `other_shared_cost` (REAL), `channel_preset` (TEXT), `payment_fee_pct` (REAL), `payment_fee_fixed` (REAL), `fulfillment_fee` (REAL), `shipping_subsidy` (REAL), `return_rate_pct` (REAL), `blended_cac` (REAL), `items_json` (TEXT — validated JSON array of SKU line items), `created_at` (TEXT), `updated_at` (TEXT).
4. **`billing_events`**
   - `id` (TEXT PK), `provider_event_id` (TEXT UNIQUE), `event_type` (TEXT), `user_id` (TEXT), `payload_summary` (TEXT), `processed_at` (TEXT). (Ensures webhook idempotency.)

### API Contracts & Security Controls
- **Input Validation:** Every POST/PUT endpoint validates JSON bodies with Zod (`src/lib/validation.ts`), rejecting negative costs, NaN/Infinity, oversized arrays, or invalid enums with HTTP `400`.
- **Auth & Sessions:** Passwords hashed using Node's `crypto.scryptSync` with random 16-byte salt and timing-safe comparison (`crypto.timingSafeEqual`). Sessions stored as SHA-256 hashed tokens in SQLite and sent via `HttpOnly; SameSite=Lax; Path=/` cookies (`Secure` in production).
- **Authorization:** Every shipment read/update/delete enforces `WHERE id = ? AND user_id = ?`.
- **Rate Limiting:** Sliding-window in-memory rate limiter protects `/api/auth/*` (20 req / 15 min per IP) and `/api/billing/*` (30 req / 15 min per IP).
- **CSV Injection Protection:** Exported CSV cells starting with `=`, `+`, `-`, `@` are prefixed safely to prevent spreadsheet formula injection.
- **Error Handling & Observability:** Structured JSON server logging without leaking stack traces, secrets, or SQL internals to API responses.

### Backup, Retention & Scalability
- **Backup:** For Docker/VPS deployments, daily automated SQLite `.backup` snapshots to S3/Backblaze B2 (documented in `04-shipping-guide.md`).
- **Deletion:** Users can delete any shipment immediately; full account deletion instructions included in Privacy Policy.
- **Scalability Limits:** Single-node SQLite comfortably handles thousands of active merchants and tens of thousands of shipments (read-heavy, small JSON payloads). Primary future bottleneck would be multi-region serverless writes (solved by migrating `src/lib/db.ts` to Turso/LibSQL or Supabase Postgres).

---

## 5. Design System

### Visual Direction: *Maritime Financial Ledger*
A calm, high-trust editorial financial aesthetic—zero neon gradients, zero generic SaaS clutter. Built for founders making real money decisions.

- **Color Palette & Semantic Tokens:**
  - Canvas / Surface Base: `#FAF9F6` (Warm Alabaster)
  - Elevated Card Surface: `#FFFFFF` (Crisp White) with `1px solid #E5E7EB` hairline border
  - Subtle Table / Input Tint: `#F3F4F6` / `#F8FAFC`
  - Primary Ink: `#0F172A` (Deep Slate)
  - Secondary Muted Ink: `#475569`
  - Brand Primary Accent: `#0F766E` (Ledger Teal — hover `#115E59`)
  - Positive / Profit Semantic: `#047857` (Emerald) on `#ECFDF5` tint
  - Warning / Tariff Shock Semantic: `#B45309` (Amber) on `#FFFBEB` tint
  - Danger / Negative Margin Semantic: `#B91C1C` (Crimson) on `#FEF2F2` tint
- **Typography:**
  - UI & Headings: `Plus Jakarta Sans` (clean geometric legibility, tight display tracking `-0.025em`)
  - Financial Figures & SKU Codes: `JetBrains Mono` with `tabular-nums` so every decimal column aligns vertically
- **Spacing, Radius & Shadows:**
  - 4px base grid; generous card padding (`20px–24px`), crisp `8px`–`12px` radii, ultra-subtle `0 1px 2px rgba(15,23,42,0.05)` elevation.
- **Responsive Breakpoints & Accessibility:**
  - Mobile-first stacked cards (`<768px`), split workbench layout on desktop (`≥1024px`).
  - WCAG AA contrast (`≥4.5:1`), semantic landmarks (`header`, `main`, `nav`, `footer`), keyboard-navigable controls, visible `2px` teal focus rings, explicit `<label htmlFor>` bindings.

---

## 6. Monetization Architecture

### Payment Provider Selection: **Paddle (Merchant of Record)**
- **Why Paddle:** Global Merchant of Record (handles VAT, GST, US sales tax, and chargebacks automatically) at **5% + $0.50** with **$0 monthly fee**, available to indie software businesses across 200+ buyer countries. (Lemon Squeezy was rejected due to its announced shutdown on March 31, 2027.)
- **Pricing Tiers & Server-Enforced Entitlements:**
  - `free` ($0/mo): Max 1 saved shipment, max 3 SKUs per shipment, full calculator & tariff simulator, no CSV export.
  - `pro` ($19/mo or $180/yr): Unlimited saved shipments & SKUs, Shopify `Cost per item` CSV export, Ledger CSV export.
  - `brand` ($49/mo or $468/yr): Everything in Pro + unlimited supplier/channel presets & priority onboarding support.
- **Checkout & Webhook Verification Flow:**
  1. Authenticated user clicks Upgrade → Frontend calls `POST /api/billing/checkout` with `{ plan: 'pro' | 'brand', interval: 'month' | 'year' }`.
  2. If `PADDLE_API_KEY` and corresponding `PADDLE_PRICE_ID_*` env vars are configured, the server calls Paddle's Transactions API and returns the hosted checkout URL.
  3. If credentials are not configured, the API returns `{ mode: 'unconfigured', message: '...' }` and the UI displays an honest **"Live Payments Not Yet Configured"** notice—never pretending a mock checkout is live.
  4. When Paddle completes a subscription (`subscription.activated`, `subscription.updated`, `subscription.canceled`, `subscription.past_due`), Paddle sends a webhook to `POST /api/billing/webhook`.
  5. The server verifies the `Paddle-Signature` header (`ts=...;h1=...`) using HMAC-SHA256 with `PADDLE_WEBHOOK_SECRET` and timing-safe equality before updating `users.plan` and `users.subscription_status`.
  6. Client-side redirects **never** grant paid entitlements.
- **Sandbox Testing Boundary:** An explicitly gated endpoint (`POST /api/billing/sandbox-simulate`) is active **only** when `ALLOW_BILLING_SANDBOX=true` and `NODE_ENV !== 'production'`, allowing local QA of Pro/Brand entitlements and downgrade behavior.
