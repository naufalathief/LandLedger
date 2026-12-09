# LandedLedger — Ready-to-Publish Social Posts

*All claims below are strictly honest: no fabricated user counts, revenue, testimonials, or unverified performance claims.*

---

## 1. X (Twitter) Launch Thread

**Tweet 1 (Hook):**
Most e-commerce brands don't have a traffic problem. They have a Landed Cost Illusion.

Your factory quotes $6.40/unit. You sell it for $38. On paper, that's an 83% margin.
Then ocean freight, brokerage, drayage, tariffs, 2.9% + $0.30 card fees, 3PL, returns, and CAC hit.

I built **LandedLedger** so you see true per-SKU net profit *before* wiring the deposit. 🧵

**Tweet 2 (The Spreadsheet Breaking Point):**
Google Sheets works fine for 1 SKU.
It breaks the moment you import a mixed shipment (heavy bottles + light accessories) and need to allocate shared freight and customs brokerage fairly by **Weight (kg)**, **Volume (CBM)**, or **Customs Value**—without breaking formulas every PO.

**Tweet 3 (Visual Breakdown, Tariff Shock & Reverse Pricing):**
What's built directly into the workbench:
1. **Visual Cost/Profit Breakdown Bar:** See every dollar of retail price split across FOB, logistics, duty, shrinkage, fees, 3PL, returns, CAC, and net profit—backed by a sticky KPI strip.
2. **Tariff & Freight Shock Sliders:** Slide +15% or +25% duty and immediately see which SKUs flip negative.
3. **Reverse Pricing Solver:** Type "I need 28% net margin" and get the exact retail price required after percentage gateway fees and returns.

**Tweet 4 (PO Comparison Sidebar & 19 Global Currencies):**
Shipments don't happen in isolation—and e-commerce isn't USD-only:
• **PO Comparison Sidebar:** Switch between shipments, duplicate a PO in one click to test alternative supplier quotes or freight modes, and work cleanly on desktop or mobile.
• **19 Global Currencies:** Native formatting across `USD`, `EUR`, `GBP`, `IDR`, `SGD`, `MYR`, `JPY`, `KRW`, `VND`, and more (with proper 0-decimal display for `IDR`/`JPY`/`KRW`/`VND`).

**Tweet 5 (Flat Pricing vs. Order-Volume Tax):**
Most Shopify profit apps charge $35–$249/mo based on your monthly order volume—and still ask you to paste your Cost per Item manually.

LandedLedger is flat-rate:
• Free Starter ($0) — try it on 1 PO right now, no signup wall
• Pro ($19/mo) — unlimited POs, unlimited SKUs, 1-click Shopify `Cost per item` CSV export

**Tweet 6 (CTA):**
You can test it in 60 seconds with pre-loaded sample data (or your own PO) right here:
https://landledger-production-b5fab0f0.up.railway.app/app

If you import physical products and want me to audit your last freight invoice with you, reply or DM—happy to run it live.

### X Product Update Post (T-001 / T-002 / T-003 Shipped)
Just shipped a major workbench upgrade to **LandedLedger** for physical-product importers:

• **PO Comparison Sidebar:** Collapsible desktop sidebar + mobile drawer to switch shipments and Duplicate POs for fast scenario checks
• **Visual Cost/Profit Breakdown Bar:** Interactive stacked bar + reconciled `FOB + Logistics + Duty + Shrinkage` waterfall with a sticky desktop KPI strip
• **19 Global Currencies:** Added grouped global/e-commerce currencies including `IDR`, `SGD`, `MYR`, `JPY`, `EUR`, `GBP` (0-decimal formatting for `IDR`/`JPY`/`KRW`/`VND`)
• **Mobile-Responsive Workbench:** Clean 3-tab controls and overflow-free KPI cards on phones (375px+)

Try it with pre-loaded sample data—no signup wall: https://landledger-production-b5fab0f0.up.railway.app/app

---

## 2. Reddit Value-First Posts (Community-Safe)

### Post A — `r/shopify` / `r/ecommerce` (Educational Breakdown First)
**Title:** How switching freight allocation from "Equal Units" to "By Weight" revealed one of our sample SKUs was actually losing money

**Body:**
A mistake I see constantly when physical-product founders calculate `Cost per item` for Shopify is dividing a shared ocean/air freight invoice evenly across total units—or only looking at factory FOB cost.

Here is a concrete math example from a 3-SKU shipment ($3,450 freight + $1,430 insurance/brokerage/drayage = $4,880 shared logistics):
- **SKU A (32oz Bottle):** 600 units @ $6.40 FOB, 0.52 kg each
- **SKU B (Heavy 64oz Carafe):** 250 units @ $11.80 FOB, 1.15 kg each
- **SKU C (Light Replacement Lid):** 800 units @ $1.35 FOB, 0.09 kg each

If you divide $4,880 equally across 1,650 units, every SKU absorbs **$2.96/unit** of logistics—meaning the $1.35 lid gets massively over-costed while the heavy 1.15 kg carafe looks artificially profitable.

When you allocate by **Weight (kg)** instead:
- The heavy carafe absorbs **42.8%** of the freight invoice ($8.36/unit in logistics alone) plus 18% duty ($2.12/unit).
- Its true landed cost jumps from **$11.80 FOB to $22.73/unit** incl. 2% shrinkage (nearly 2x factory cost).
- Once you stack Shopify Payments (2.9% + $0.30), $3.75 3PL pick-and-pack, $2.50 shipping subsidy, 6% return rate, and $14 CAC, a $44 retail price actually **loses money on every sale**.

I got tired of fixing broken Excel tabs for this, so I built a free browser workbench (**LandedLedger**) that lets you toggle Weight / CBM / Customs Value allocation, inspect an interactive **Visual Cost/Profit Breakdown Bar**, duplicate and compare shipments in a **PO Comparison Sidebar**, simulate +15–25% tariff shocks, and reverse-calculate the retail price needed to hit a target net margin—across **19 global currencies** (including `USD`, `EUR`, `GBP`, `IDR`, `SGD`, `MYR`, `JPY`, and more) on desktop or mobile.

Happy to share the link in the comments if anyone wants to test their own PO numbers (no signup needed to run calculations), or feel free to drop your shipment structure here and I'll walk through the allocation math.

*(Moderator note: Keep link in comments only if subreddit rules allow; never spam multiple subreddits with identical text.)*

---

## 3. LinkedIn Launch Post

**Headline / Opening:**
Physical-product founders: your supplier's FOB quote is not your cost of goods.

When you import multi-SKU shipments, the gap between factory price and **true landed cost** (ocean/air freight, cargo insurance, customs brokerage, port drayage, shifting tariffs, and shrinkage) routinely eats 15–30 points of gross margin—before Shopify fees, 3PL fulfillment, returns, and ad spend even enter the picture.

Most teams fall into one of two traps:
1. Fragile Google Sheets that break the moment you add a SKU or switch freight allocation from weight to CBM.
2. Order-volume profit trackers charging $49–$249/mo that still require you to manually compute and paste `Cost per item`.

Today I'm launching **LandedLedger**—a deterministic multi-SKU landed cost and unit-economics workbench built for independent Shopify, DTC, and Amazon brands:
→ Allocate shared logistics invoices across SKUs by Weight (kg), Volume (CBM), Customs Value, or Units
→ Inspect every dollar of retail price with an interactive **Visual Cost/Profit Breakdown Bar**, reconciled `FOB + Logistics + Duty + Shrinkage` waterfall, and sticky KPI strip (desktop + mobile responsive)
→ Switch and duplicate shipments in the **PO Comparison Sidebar** to compare supplier quotes or freight modes without juggling spreadsheet tabs
→ Work in **19 global currencies** (`USD`, `EUR`, `GBP`, `IDR`, `SGD`, `MYR`, `JPY`, `KRW`, `VND`, and more—with clean zero-decimal formatting for `IDR`/`JPY`/`KRW`/`VND`)
→ Stress-test +15% / +25% tariff hikes and reverse-calculate the exact retail price required to clear your target net margin
→ Export clean Shopify `Cost per item` CSVs for one flat price ($0 Free / $19/mo Pro — zero order-volume surcharges)

Try the live interactive workbench with sample data (no signup wall): https://landledger-production-b5fab0f0.up.railway.app/app

I'm looking for 10 e-commerce founders or ops leads to test it on their next PO and give candid feedback. Comment or DM if you'd like a 10-minute walkthrough.

---

## 4. Product Hunt Launch Copy

- **Tagline (≤60 chars):** Multi-SKU landed cost, tariff shock & margin workbench
- **Short Description:** Allocate shared freight, brokerage, and import duties across multi-SKU shipments by weight, CBM, or value across 19 global currencies. Compare POs in a dedicated sidebar, inspect a live Visual Cost/Profit Breakdown Bar, stress-test tariff hikes, reverse-calculate profitable retail prices, and export Shopify Cost-per-Item CSVs for one flat monthly price.
- **Topics:** E-Commerce, Shopify, SaaS, Finance, Productivity
- **Maker Comment:**
  > Hey Product Hunt! I built **LandedLedger** after seeing how often independent e-commerce founders misprice physical products because their spreadsheets only track factory FOB cost—or split container freight evenly across heavy and light SKUs.
  >
  > Existing profit-tracking apps scale pricing aggressively by monthly order volume ($35–$249+/mo) and focus on post-hoc ad dashboards while still asking you to manually compute `Cost per item`.
  >
  > LandedLedger focuses on the pre-shipment & freight-invoice workflow (on both desktop and mobile):
  > 1. **1-click Freight Allocation** by Weight (kg), Volume (CBM), Customs Value ($), or Equal Units.
  > 2. **Visual Cost/Profit Breakdown Bar & Sticky KPI Strip** with a reconciled `FOB + Logistics + Duty + Shrinkage` landed cost and SKU net profit waterfall.
  > 3. **PO Comparison Sidebar** (collapsible desktop sidebar + mobile drawer) to switch shipments and Duplicate POs for fast side-by-side scenario modeling.
  > 4. **19 Global Currencies** including `USD`, `EUR`, `GBP`, `IDR`, `SGD`, `MYR`, `JPY`, `KRW`, and `VND` (with native 0-decimal formatting for `IDR`/`JPY`/`KRW`/`VND`).
  > 5. **Live Tariff & Freight Shock Sliders + Reverse Pricing Solver** to see which SKUs flip negative and compute the exact retail price needed for a target net margin after gateway fees, 3PL, returns, and CAC.
  > 6. **Shopify `Cost per item` CSV Export** on a flat $19/mo Pro plan.
  >
  > You can test the full workbench right now with no signup wall using pre-loaded sample data. I'd love honest feedback from anyone importing physical products—especially what edge cases you hit on your freight invoices!
