# LandedLedger — 14-Day Launch Plan (Target: First 10 Paying Customers)

*Note: 10 paying customers in 14 days is an explicit acquisition target for learning and validation—not a guaranteed outcome. Every day is structured to generate direct founder conversations and observable conversion signals.*

---

## Target Audience & Prospecting Sources
- **Primary Target:** Independent Shopify, WooCommerce, and Amazon FBA physical-product founders importing multi-SKU inventory ($50k–$2M annual GMV, 5–200 SKUs).
- **Secondary Referrers:** Boutique e-commerce bookkeepers, fractional CFOs, and independent freight/sourcing consultants.
- **Prospecting Sources (Non-Spammy):**
  1. Public Shopify/DTC brand directories and LinkedIn searches (`"Founder" AND ("Shopify" OR "DTC") AND ("home goods" OR "apparel" OR "pet" OR "gear")`).
  2. Active discussions on `r/shopify`, `r/ecommerce`, `r/FulfillmentByAmazon`, `r/smallbusiness` where founders ask about landed cost, tariffs, or Shopify `Cost per item`.
  3. Indie Hackers & e-commerce founder Slack/Discord groups (following each community's self-promotion rules).

---

## 14-Day Daily Execution Plan

| Day | Primary Action | Expected Output |
| :--- | :--- | :--- |
| **Day 1** | Finalize production deploy, custom domain, live Paddle checkout, and verify `/api/health` + 1 real test transaction. | Verified live production URL + working checkout. |
| **Day 2** | Build a curated prospect list of 50 indie physical-product founders (verify they sell multi-SKU physical goods). | 50-row CRM/spreadsheet with store URL, SKU examples, and founder contact. |
| **Day 3** | Publish value-first Reddit breakdown post ("How weight vs. value freight allocation changes SKU margins") without dropping a hard sales link unless allowed/requested. | 1 educational post live + active comment replies. |
| **Day 4** | Send 15 personalized cold outreach messages (LinkedIn/email) offering a free 10-minute landed-cost audit of their last PO. | 15 tailored messages sent (0 copy-paste blasts). |
| **Day 5** | Publish X launch thread + LinkedIn launch post with a 30-second screen recording of the Tariff Shock & Reverse Pricing Solver. | 2 social launches live; reply to every comment within 1 hour. |
| **Day 6** | Send 15 more personalized outreach messages (batch 2) + follow up politely with Day 4 prospects. | 30 total founders contacted; first 2–4 live demos booked. |
| **Day 7** | Run live 15-minute "Bring Your Last Freight Invoice" walkthroughs; watch where founders hesitate in `/app` and log exact friction. | 3+ founder interviews documented; quick UX copy fixes shipped. |
| **Day 8** | Send 15 personalized outreach messages to e-commerce bookkeepers & sourcing agents (partner/referral angle). | 15 partner outreach messages sent. |
| **Day 9** | Launch on Product Hunt (optional mid-week launch) + engage with makers and e-commerce founders. | Product Hunt page live + traffic spike to `/app`. |
| **Day 10** | Follow up with all free-account signups who saved 1 shipment: ask what stopped them from upgrading to Pro ($19/mo). | Direct qualitative pricing/objection data from active users. |
| **Day 11** | Record and post 1 short-form demo video (Ad Angle #1: "The $10 Factory Cost Illusion") on X, LinkedIn, and TikTok/Reels. | 1 organic short-form video live. |
| **Day 12** | Ship the single highest-impact friction fix discovered during Day 7–10 user sessions. | 1 customer-driven product improvement shipped. |
| **Day 13** | Final polite follow-up pass to warm demo leads & engaged commenters (no high-pressure tactics). | Clear yes/no/why-not answers from warm pipeline. |
| **Day 14** | Review full 14-day funnel metrics against Success/Failure thresholds and decide: Double Down, Reposition, or Pivot. | Written 14-day retrospective & V2 decision. |

---

## Conversion Tracking & Lightweight GTM Measurement Framework

### Measurable Immediately at Launch (Week 1–2)
- **Qualified Visitors:** Unique visitors to `/` and `/app` (via privacy-friendly analytics such as Plausible or server logs).
- **Workbench Engagement Rate:** % of landing page visitors clicking into `/app`.
- **Signup Conversion Rate:** New accounts created (`users` table count) ÷ unique `/app` visitors.
- **Activation Rate:** % of registered users who save at least 1 real (non-sample) shipment (`shipments` table count).
- **Free-to-Paid Conversion Rate:** Paid `pro`/`brand` accounts ÷ activated free accounts.
- **Outreach Reply & Demo Rate:** Replies ÷ personalized outreach sent; demos completed ÷ replies.

### Requires More Data (Month 2–3+)
- **Blended Customer Acquisition Cost (CAC):** Only meaningful once paid acquisition or repeatable content channels run for 30+ days.
- **Monthly Churn & Retention:** Requires at least 2–3 billing cycles.
- **Refund Rate & Support Ticket Volume per 100 Users:** Track via Paddle dashboard and support inbox.

---

## Success, Failure & Pivot Thresholds (Day 14 Review)
- **Green (Scale Channel):** ≥5–10 paying customers OR ≥15% activation rate with clear paid intent → Double down on SEO landed-cost templates + Shopify App Store wrapper for V2.
- **Yellow (Fix Positioning / Onboarding):** High `/app` visits (>300) but <5% signup rate → Simplify landing page CTA, add CSV import of supplier quotes, and test $149/year-only framing.
- **Red (Pivot Product Scope):** Founders love the calculator but explicitly refuse to pay $19/mo without live Shopify API write-back → Build a native Shopify App Store plugin syncing `InventoryItem.unitCost` directly via Shopify Admin API.
