# Phase 1: Deep Research & Ideation

**Document Date:** 2026-12-07  
**Validation Status:** **NOT YET VALIDATED** (Desk research and competitor analysis completed; no live customer interviews, preorders, or paid transactions have occurred yet.)

---

## 1. Three Urgent, Underserved Pain Points Researched

### Opportunity A: Freelancer & Small Agency Scope Creep / Change-Order Tool
- **Audience:** Solo freelancers, web/design studios, and small agencies (1–10 people).
- **Pain Point:** Clients casually request out-of-scope additions via Slack or email ("can you just add one quick thing?"). Because drafting formal change orders in Google Docs or PDFs feels heavy and socially awkward, freelancers absorb the work for free and erode project margins.
- **Evidence & Community Signals (accessed 2026-12-07):**
  - Discussions on `r/freelance`, `r/Freelancers`, and `r/smallbusiness` confirm that unbilled scope creep is a major profit leak, driven by social friction rather than lack of awareness.
  - However, when standalone "change order" SaaS tools are pitched on Reddit, experienced freelancers push back strongly: *"a tool won't fix a behavioral problem"*, and rigid legalistic tools can alienate clients. Users prefer simple scheduling scripts ("Option A: paid change order; Option B: Phase 2") over paying for another standalone subscription.
  - Incumbent all-in-one suites (**HoneyBook**: ~$29–$109+/mo; **Dubsado**: ~$20–$52+/mo; **Bonsai**: ~$9–$49+/user/mo) face heavy Reddit backlash over 50–80% price hikes, feature gating, and per-seat traps, yet they already bundle proposals, contracts, and invoicing.
- **Key Sources (accessed 2026-12-07):**
  - Reddit discussions on scope creep & change-order software (`r/freelance`, `r/smallbusiness`, `r/SaaS`): via Google Search grounding results on 2026-12-07.
  - Competitor pricing & backlash analysis (`honeybook.com`, `assembly.com`, `agiled.app`, `raoura.com`, Reddit `r/weddingphotography`, `r/freelancers`): accessed 2026-12-07.

---

### Opportunity B: Lightweight Client Onboarding & Asset Collection Portal
- **Audience:** Boutique marketing, web design, accounting, and creative agencies (2–15 people).
- **Pain Point:** Agencies lose days or weeks chasing clients over fragmented email threads for brand assets, copy, credentials, and questionnaires.
- **Evidence & Community Signals (accessed 2026-12-07):**
  - **Content Snare** (~$35+/mo billed annually, capped by active requests) is praised for chasing documents/files via automated reminders, but users note it lacks a permanent branded client hub.
  - **LaunchBay** (formerly Motion.io) charges per team seat, which scales quickly for small agencies, and draws complaints about setup learning curve.
  - **Assembly** (formerly Copilot) offers white-label portals with CRM/billing, but caps plans by *active client contacts*, forcing agencies to upgrade when historical clients pile up.
- **Key Sources (accessed 2026-12-07):**
  - Client portal comparisons & Reddit feedback (`droova-workflow.com`, `onboardhive.com`, `getcor.ai`, `portico.run`, Reddit): accessed 2026-12-07.
- **Operational Risk:** Requires reliable email/SMS reminder deliverability, large file upload storage/antivirus scanning, white-label custom domain routing, and competes in a crowded agency-portal market.

---

### Opportunity C: E-Commerce Landed Cost, Multi-SKU Freight Allocation & True Unit Economics Workbench (`LandedLedger`)
- **Audience:** Independent e-commerce founders, Shopify/DTC physical-product brands, Amazon/multichannel sellers, and small importers (typically $50k–$2M annual GMV, 5–200 SKUs).
- **Pain Point:** Physical-product merchants routinely misprice products because they base margins on factory FOB unit cost while underestimating or misallocating **true landed cost** (international ocean/air freight, customs brokerage, port/drayage fees, fluctuating import tariffs/duties, FX conversion spreads, damaged/shrinkage buffers) and **full-stack order fees** (Shopify/Stripe percentage + fixed $0.30 fee, 3PL pick-and-pack, shipping subsidies, return rates, and blended CAC).
- **Evidence & Community Signals (accessed 2026-12-07):**
  - Across Shopify and e-commerce Reddit communities, merchants repeatedly describe the *"Landed Cost Illusion"*: a product with a $10 factory cost sold at $20 appears to have a 50% margin, but drops below 20% once freight, Section 301/import duties, brokerage, returns, and fixed payment fees are stacked.
  - **The Spreadsheet Breaking Point:** Merchants start in Google Sheets/Excel, which breaks down on **multi-SKU shipments** where shared freight and brokerage invoices must be allocated fairly across SKUs by **weight, volume (CBM), customs value, or unit count**, and where tariff hikes or supplier invoice revisions require manual formula rewrites.
  - **The Competitor Gap (Verified 2025/2026 Pricing, accessed 2026-12-07):**
    - **TrueProfit (Shopify):** $35/mo (300 orders) → $60/mo (600 orders) → $100/mo (1,500 orders) → $200/mo (3,500 orders), plus overage fees ($0.07–$0.30/extra order). Source: `podvector.ai`.
    - **BeProfit (Shopify):** Free (150 orders) → $29/mo (450 orders) → $99/mo (900 orders) → $149/mo (1,700 orders) → $249+/mo (3,000+ orders). Source: `beprofit.co`.
    - **Lifetimely (Shopify):** Free (50 orders) → ~$49/mo → $149/mo (3,000 orders) → $499–$999/mo. Source: `mixedmetrics.com`, `datalyr.com`.
    - **Critical Gap:** These apps charge steep, order-volume-scaled fees for *post-hoc* ad-spend dashboards, yet **still require merchants to manually calculate and paste blended Landed Cost (`Cost per Item`) into Shopify** (`supplyautomate.com`, `storeprofit.io`, Reddit). None give small brands a fast, flat-rate pre-shipment landed cost allocation, tariff shock simulator, and reverse-pricing workbench with direct Shopify `Cost per Item` CSV export.
- **Key Sources (accessed 2026-12-07):**
  - Reddit e-commerce / Shopify landed cost & margin threads (`reddit.com`), `storeprofit.io`, `supplyautomate.com`, `excelloservices.com`, `metricmosaic.io`.
  - Competitor pricing: `podvector.ai` (TrueProfit), `beprofit.co` (BeProfit), `mixedmetrics.com` & `datalyr.com` (Lifetimely).

---

## 2. Opportunity Evaluation Matrix

Each idea is scored **1–10** across six criteria. Scores are informed estimates based on desk research—not statistically validated market measurements.

| Criterion | A: Scope Creep / Change Orders | B: Client Onboarding Portal | C: LandedLedger (E-Com Landed Cost & Margin) |
| :--- | :---: | :---: | :---: |
| **1. Market Demand & Urgency** | 6 | 8 | **9** |
| **2. Monetization & WTP Evidence** | 4 | 8 | **8** |
| **3. Build Feasibility (V1 Scope)** | 8 | 6 | **9** |
| **4. Competitive Opportunity & Defensibility** | 4 | 5 | **8** |
| **5. Customer Reachability & Distribution** | 7 | 7 | **8** |
| **6. Operational Simplicity & Gross Margin** | 9 | 6 | **9** |
| **Total Score (out of 60)** | **38** | **40** | **51** |

### Scoring Rationale & Main Uncertainties
- **Idea A (38/60):** Easy to build and high margin, but Reddit evidence shows severe buyer skepticism toward paying for a standalone change-order app. *Main uncertainty:* Whether any positioning can overcome "I'll just use an email script."
- **Idea B (40/60):** Strong proven spend ($35–$100+/mo), but crowded with funded incumbents (Assembly, LaunchBay, Content Snare) and operationally heavier (large file uploads, email deliverability, custom domains). *Main uncertainty:* Differentiating enough to pull agencies off existing portals.
- **Idea C (51/60):** Direct, quantifiable financial urgency (a single mispriced container or tariff increase costs thousands of dollars). Proven software spend ($29–$249/mo for profit tools), clear gap in pre-shipment multi-SKU landed cost allocation & reverse pricing, deterministic calculation engine (zero LLM/API inference costs, >90% gross margin), and crisp first-session value. *Main uncertainty:* Whether spreadsheet-habitual merchants will pay $19–$49/mo for a standalone workbench without automatic live Shopify API sync in V1 (mitigated by offering 1-click Shopify `Cost per Item` CSV export in V1 and validating live sync demand post-launch).

---

## 3. Winning Idea Selection: **LandedLedger**

### Ideal Customer Profile (ICP)
- **Primary ICP:** Solo founders, operations leads, and finance-minded owners of independent physical-product e-commerce brands (Shopify, WooCommerce, Amazon FBA, wholesale/DTC) importing multi-SKU inventory from overseas manufacturers, generating **$50,000–$2,000,000/year** in revenue with **5–200 active SKUs**.
- **Buyer / User / Decision-Maker:** At $50k–$500k GMV, the founder is buyer, user, and decision-maker. At $500k–$2M GMV, the Operations Manager or Supply Chain Coordinator is the daily user and the Founder/CFO approves the $19–$49/mo spend.

### Exact Pain Point & Current Workaround
- **Pain Point:** When placing a purchase order (PO) or receiving a freight/customs invoice, merchants must allocate shared costs (ocean/air freight, insurance, customs brokerage, port/drayage fees) across multiple SKUs with different weights, dimensions, quantities, and duty rates—then stack Shopify/Stripe fees, 3PL fulfillment, return rates, and CAC to verify whether each SKU is actually profitable.
- **Current Workaround:** Fragile, error-prone Google Sheets/Excel workbooks that break when adding SKUs, fail to model weight-vs-volume-vs-value freight allocation accurately, and don't support rapid tariff-shock stress testing or reverse retail pricing.
- **Consequence of Leaving Unsolved:** Selling "hero" products at hidden negative contribution margins, running unprofitable ad campaigns because Shopify `Cost per Item` is wrong, or getting blindsided by a 10–25% tariff/freight surge.

### Unique Value Proposition (UVP)
> **Know your true landed cost and net profit per SKU in 60 seconds—before you wire the supplier deposit.**  
> Allocate shared freight, duties, and brokerage across multi-SKU shipments by weight, volume (CBM), value, or units; stress-test tariff & freight shocks; reverse-calculate profitable retail prices; and export Shopify-ready `Cost per Item` CSVs—for one flat monthly price with zero order-volume surcharges.

### Core Use Case & Promised Outcome
1. Build a multi-SKU shipment (PO) with factory unit costs, quantities, unit weights, CBM volumes, and HS/duty rates, plus shared freight, insurance, brokerage, and drayage costs.
2. Choose allocation method (**Weight**, **Volume/CBM**, **Customs Value**, or **Equal Units**) and instantly see exact **True Landed Cost per Unit** and **Cost Breakdown** for every SKU.
3. Layer selling channel economics (retail price, payment gateway % + fixed fee, 3PL pick-and-pack, shipping subsidy, return rate %, blended CAC) to see **Contribution Margin, Net Profit/Unit, Break-Even ROAS, and Reverse-Priced Target Retail Price**.
4. Run **Tariff & Freight Shock Scenarios** (+10%, +25%, custom) to see which SKUs flip negative and export a clean **Shopify Products CSV (`Cost per item`)** or executive summary report.

### Competitor Gap Analysis
| Capability | DIY Spreadsheets | TrueProfit / BeProfit / Lifetimely | **LandedLedger (V1)** |
| :--- | :--- | :--- | :--- |
| Multi-SKU shared freight/brokerage allocation (weight/CBM/value) | Manual, fragile formulas | Not built-in (expects manual COGS input) | **Native, 1-click switchable methods** |
| Pre-shipment tariff & freight shock simulator | Custom build required | Post-hoc historical only | **Real-time interactive scenario sliders** |
| Reverse pricing ("I need $X net profit / Y% margin") | Manual goal-seek | Not included | **Instant per-SKU reverse price solver** |
| Fixed + % payment fee & return-rate stacking | Often missed | Included (post-order) | **Built-in exact channel fee presets** |
| Pricing model | Free (high time/error cost) | $29–$999/mo scaled by order volume | **Flat $0 Free / $19 Pro / $49 Brand** |

### Monetization Model & Proposed Pricing Tiers
- **Free (Starter):** $0/mo — Up to 1 saved shipment, up to 3 SKUs per shipment, full landed cost & unit economics calculator, live tariff simulator, and interactive demo workspace.
- **Pro (Merchant):** **$19/month** (or $15/mo billed annually at $180/yr) — Unlimited saved shipments & SKUs, all 4 allocation methods (Weight, CBM, Value, Units), saved channel fee presets, scenario snapshots, and 1-click Shopify `Cost per Item` CSV & Markdown/CSV financial report export.
- **Brand (Team / Multi-Store):** **$49/month** (or $39/mo billed annually at $468/yr) — Everything in Pro + unlimited saved supplier/channel profiles, multi-currency FX presets, bulk SKU CSV import, and priority onboarding support.

### Primary Acquisition Channels
1. **Reddit & E-commerce Communities (Organic Value-First):** `r/shopify`, `r/ecommerce`, `r/FulfillmentByAmazon`, `r/smallbusiness` — sharing landed-cost breakdowns and offering the free interactive calculator without spam.
2. **Programmatic SEO / Free Tool Funnel:** Landing page doubles as an instant-value landed cost & break-even ROAS tool targeting high-intent queries ("shopify landed cost calculator", "multi sku freight allocation calculator", "tariff impact margin calculator").
3. **Direct Cold Outreach to Indie DTC Brands & 3PL/Freight Consultants:** Reaching out to Shopify store owners (via public store directories/LinkedIn) and boutique e-commerce bookkeepers/freight forwarders who can refer clients.

### Key Assumptions Requiring Real-World Validation
1. Merchants importing multi-SKU shipments will trust and adopt a standalone web workbench before live Shopify OAuth sync is built.
2. $19/mo flat pricing converts spreadsheet users who are fatigued by $49–$149/mo order-volume apps.
3. Reverse pricing and tariff shock modeling are strong enough "aha!" hooks to convert Free users to Pro within 14 days.

---

## 4. Financial Viability Assessment

*Note: Provider pricing cited below was verified via web search on 2026-12-07. Usage, churn, and conversion figures are explicit estimates.*

### Verified Provider Pricing (accessed 2026-12-07)
- **Hosting (Vercel Pro):** $20/month per developer seat (includes $20 usage credit, 1 TB bandwidth, 10M edge requests). *Vercel Hobby ($0) is strictly non-commercial and cannot be used for a paid SaaS.* (Source: `vercel.com`, `flexprice.io`). Alternative: Docker VPS (e.g., Hetzner/DigitalOcean/Fly.io) ~$6–$15/month.
- **Database (Supabase Pro / Managed Postgres or SQLite on persistent volume):** Supabase Free is $0 (pauses after 7 days inactivity; unsuitable for paid production); Supabase Pro is $25/month (includes $10 compute credit, 8 GB DB, daily backups). (Source: `supabase.com`, `uibakery.io`). Alternatively, containerized SQLite with automated Litestream/S3 backups on a $10–$15/mo VPS costs ~$12/mo total.
- **Payment Provider (Merchant of Record — Paddle):** **5% + $0.50** per transaction, $0 monthly fee, handles global VAT/sales tax/chargebacks. (Source: `getpricepulse.com`, `dev.to`). *Note: Lemon Squeezy was explicitly rejected because it announced a wind-down closing new signups with shutdown on March 31, 2027 (verified 2026-12-07 via `medium.com`, `creem.io`).*
- **Alternative Payment Provider (Stripe):** 2.9% + $0.30 domestic + 0.7% Stripe Billing + 0.5% Stripe Tax (~4.1% + $0.30, plus merchant bears global tax registration liability).
- **Domain & Email:** Domain ~$12–$15/yr (~$1.25/mo); transactional email (Resend/Postmark free/starter tier) $0–$15/mo.

### Estimated Monthly Operating Costs (Commercial Production Baseline)
| Cost Item | Lean Docker/VPS Path | Managed Vercel + Supabase Path |
| :--- | :---: | :---: |
| Compute & Hosting | $10–$15 / mo | $20 / mo (Vercel Pro) |
| Database & Automated Backups | $2–$5 / mo (S3 backups) | $25 / mo (Supabase Pro) |
| Domain & Transactional Email | $2–$5 / mo | $2–$15 / mo |
| **Fixed Monthly Infrastructure** | **$14–$25 / mo** | **$47–$60 / mo** |
| Variable Cost per Customer (Paddle @ $19/mo) | $1.45 / mo (5% + $0.50) | $1.45 / mo (5% + $0.50) |
| Variable Cost per Customer (Paddle @ $49/mo) | $2.95 / mo (5% + $0.50) | $2.95 / mo (5% + $0.50) |
| LLM / Third-Party API Costs | **$0 / mo** (100% deterministic) | **$0 / mo** |

### Gross Margin & Break-Even Analysis (Managed Path @ $55/mo Fixed Cost, Paddle MoR)
- **At 10 Pro Customers ($190 MRR):**
  - Payment fees: $14.50 | Fixed infra: $55.00 | Net before marketing/owner time: **+$120.50/mo**
  - Gross margin (excluding fixed infra): **92.4%** | Contribution after infra: **63.4%**
- **At 50 Customers (40 Pro + 10 Brand = $1,250 MRR):**
  - Payment fees: $87.50 | Fixed infra: ~$60.00 | Net before marketing: **+$1,102.50/mo**
  - Net operating margin (pre-marketing): **88.2%**
- **At 200 Customers (160 Pro + 40 Brand = $5,000 MRR):**
  - Payment fees: $350.00 | Fixed infra: ~$90.00 | Net before marketing: **+$4,560.00/mo**
  - Net operating margin (pre-marketing): **91.2%**
- **Break-Even Customer Count (Fixed Infra Only):**
  - **Lean Docker/VPS ($20/mo):** **2 Pro customers** ($35.10 net after Paddle fees) or **1 Brand customer** ($46.05 net).
  - **Managed Vercel + Supabase ($55/mo):** **4 Pro customers** ($70.20 net) or **2 Brand customers** ($92.10 net).

### Initial Setup Costs (Owner-Borne)
- Domain registration: ~$12–$15
- Hosting/DB first month (when launching commercially): $20–$45
- Total cash outlay to launch: **<$65** (excluding owner labor).

### Main Cost Risks as Usage Scales
1. **Support Load:** Accounting/customs edge cases (e.g., compound duties, VAT reclaim in EU/UK) could increase support emails if scope is not clearly documented as managerial unit-economics estimation (not legal customs advice).
2. **Future Shopify API Sync:** Adding live order ingestion in V2 would introduce webhook volume and database storage growth, though still modest compared to order-volume analytics suites.

---

## 5. Market Validation Boundary & Low-Cost Experiment

**Current Market Validation Status: NOT YET VALIDATED**

Because direct outreach and live payment collection cannot be executed autonomously from this local workspace, the owner should run this **7-day, <$50 validation experiment** before investing in V2 features:

- **Target Participants:** 20 independent Shopify/DTC physical-product founders importing multi-SKU inventory (recruited from `r/shopify`, `r/ecommerce`, LinkedIn founder searches, and Indie Hackers).
- **Experiment Design:**
  1. Deploy LandedLedger to a public URL with the free interactive landed-cost workbench unlocked (no signup wall for first calculation).
  2. Offer a 15-minute "Bring Your Last Freight Invoice" live walkthrough or direct link to test with one real PO.
  3. Present the Pro ($19/mo) upgrade modal/waitlist or live Paddle checkout for saving multiple shipments and exporting Shopify `Cost per Item` CSVs.
- **Core Discovery Interview Questions:**
  1. *"Walk me through the last time you calculated landed cost for a multi-SKU shipment—what tool did you use and how long did it take?"*
  2. *"How do you currently split shared freight and customs brokerage across heavy vs. light SKUs?"*
  3. *"Have you ever discovered a product was losing money after ads, returns, and shipping? What caused the miss?"*
  4. *"If this saved your POs, simulated tariff hikes, and exported Shopify Cost-per-Item CSVs for $19/mo flat, what would stop you from paying for it today?"*
- **Measurable Success / Failure Thresholds (14-Day Window):**
  - **Strong Signal (Proceed & Scale):** ≥5 paying Pro/Brand customers OR ≥10 qualified founders completing a full real PO calculation and expressing explicit willingness to pay $19/mo once a specific missing feature (e.g., Shopify API sync) is added.
  - **Weak Signal (Pivot Positioning / Pricing):** <20% of landing-page visitors who start a shipment finish adding 2+ SKUs, OR 0 paid conversions after 100 qualified e-commerce visitors.
  - **Kill / Pivot Criterion:** Repeated feedback that merchants refuse to leave Excel/Sheets even for a $19/mo flat tool, indicating a need to pivot into a native Shopify App Store plugin with automated PO sync.
