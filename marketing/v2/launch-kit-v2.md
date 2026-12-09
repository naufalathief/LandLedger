# LandedLedger — Launch Kit v2 (Manual Posting)

> Created 2026-12-09 (MKT-003). Adds to, does not replace, `marketing/social-posts.md`, `ad-angles.md`, `cold-outreach-and-emails.md`, `launch-plan.md`.
> Publishing mode: **MANUAL by founder only.** No auto-posting, scraping, or DMs (Safe Mode from T-010 still applies to automation).

## 0. What changed vs v1 drafts
- Billing is **Whop**, not Paddle (v1 `launch-plan.md` Day 1 still says Paddle — ignore that line).
- Pricing now has **3 tiers**: Free $0 (1 saved shipment, up to 3 SKUs) · Pro $19/mo ($15/mo billed annually) · Brand $49/mo ($39/mo billed annually). v1 drafts only mention Free/Pro.
- **14-day refund guarantee** (from `src/lib/legal.ts`) — usable as a trust line.
- Support email: landledgercorp@gmail.com.
- All numbers below were re-run through `src/lib/calculations.ts` on the sample PO (2026-12-10); v1 `social-posts.md` and `ad-angles.md` were corrected to match.

### Reference numbers (sample PO, Shopify Payments preset, allocation By Weight)
Use these to check a screenshot before posting. **Reset the shock to Baseline** for the Reddit/LinkedIn math; the `+25% Tariff` state is only for the stress-test clip.

| Scenario | Net profit | Total landed | Bottle net/unit | Carafe landed / net | Lid net/unit | At Risk |
| :-- | --: | --: | --: | --: | --: | :-- |
| Baseline | -$6,970.65 | $14,058.15 | +$2.92 | $22.73 / -$3.19 | -$9.91 | 2 |
| +15% Tariff | -$8,170.26 | $15,257.76 | +$1.95 | $24.53 / -$5.00 | -$10.11 | 2 |
| +25% Tariff | -$8,970.00 (-$1,999.35 vs base) | $16,057.50 | +$1.30 | $25.74 / -$6.20 | -$10.25 | 2 |
| +25% Tariff + 1.8× Freight | -$12,337.00 | — | -$1.30 | — / -$11.99 | -$10.70 | 3 |
| Baseline, Equal Units split | -$6,954.69 | $14,042.19 | +$3.76 | $17.22 / **+$2.31** | -$12.24 | 1 |

- Reverse Pricing Solver (baseline carafe, $22.73 landed): 0% net → $47.51 · 10% → $53.37 · 20% → $60.87 · 25% → $65.48.
- The lid is negative in every scenario (a $14 CAC on a $14 retail item), so don't present it as "flipping" negative.

Live URL (until a custom domain exists): https://landledger-production-b5fab0f0.up.railway.app

---

## 1. X (Twitter) — short launch thread (5 posts)
1/ Most DTC founders price a product off factory cost. Then freight, duty, payment fees and returns quietly eat the margin.
I built LandedLedger: a landed-cost workbench for multi-SKU shipments. 🧵

2/ Split freight by weight, CBM, customs value, or equal units. A heavy SKU and a light lid should not absorb the same $/unit of a container invoice.

3/ Stress-test it: stack +25% tariffs on a 1.8x freight spike and watch even the bestseller flip negative. Then the reverse pricing solver tells you the retail price that hits your target net margin.

4/ 19 currencies (USD, EUR, GBP, IDR, SGD, MYR, JPY…), side-by-side PO comparison, and 1-click Shopify "Cost per item" CSV export.

5/ Flat pricing, no order-volume tiers: Free $0 · Pro $19/mo · Brand $49/mo. 14-day refund. Try it on the sample PO: https://landledger-production-b5fab0f0.up.railway.app/app

## 2. Reddit — value-first (r/ecommerce, r/FulfillmentByAmazon, r/smallbusiness; check each sub's self-promo rule first)
**Title:** Splitting freight "per unit" made our heaviest SKU look profitable when it wasn't — quick math

**Body:**
Common mistake when setting Shopify "Cost per item": dividing a shared freight invoice evenly across all units.

Example 3-SKU shipment, $4,880 shared logistics (freight + insurance/brokerage/drayage), 1,650 units:
- SKU A bottle: 600 units, $6.40 FOB, 0.52 kg
- SKU B carafe: 250 units, $11.80 FOB, 1.15 kg
- SKU C lid: 800 units, $1.35 FOB, 0.09 kg

Equal split: every unit gets ~$2.96 of logistics. The $1.35 lid is over-costed, the heavy carafe looks cheap.

By weight: total 671.5 kg, carafe = 287.5 kg = 42.8% of the weight → ~$8.36/unit logistics. Add 18% duty on FOB ($2.12) and 2% shrinkage ($0.45) and the carafe lands at ~$22.73 — almost 2x its $11.80 factory cost. Stack payment fees (2.9% + $0.30), $3.75 3PL, $2.50 shipping subsidy, 6% returns and $14 CAC, and at $44 retail it loses ~$3.19 on every unit. Split the same invoice equally and it shows a ~$2.31 profit instead.

Rule of thumb: allocate by weight for air/LCL-by-weight invoices, by CBM for container space, by customs value for duty/insurance.

I got tired of fixing spreadsheets for this, so I built a small tool for it — happy to drop the link in the comments if mods allow, or walk through your own shipment structure here.

## 3. LinkedIn
Pricing a physical product off factory cost is the fastest way to sell at a loss without noticing.

Freight, duty, brokerage, payment fees, returns and CAC all land after the PO is placed — and a spreadsheet that splits freight evenly per unit hides which SKU is actually underwater.

I built LandedLedger to make that visible before you set a price:
• Allocate shared freight by weight, CBM, customs value or units
• Simulate tariff and freight shocks per SKU
• Reverse-solve the retail price for a target net margin
• Compare POs side by side, 19 currencies
• Export Shopify "Cost per item" CSV

Flat pricing (Free / $19 Pro / $49 Brand), no order-volume tiers, 14-day refund.
Try the sample shipment: https://landledger-production-b5fab0f0.up.railway.app/app

If you import physical products, I'd value your feedback on the edge cases your freight invoices throw at you.

## 4. Product Hunt (use v1 tagline + maker comment; replace pricing line with:)
> 6. **Shopify `Cost per item` CSV Export** on flat plans: Pro $19/mo or Brand $49/mo (multi-currency & channel presets, priority support). Free plan keeps 1 shipment with up to 3 SKUs. 14-day refund guarantee.

---

## 5. Manual posting checklist (Bahasa Indonesia — untuk Goza)
**Sebelum posting apa pun**
- [ ] Buka /app di browser incognito: pastikan sample PO bisa dipakai tanpa login (klaim "no signup" di draft).
- [ ] Screenshot atau rekam 20–30 detik: alokasi By Weight → tariff +25% → Reverse Pricing Solver. Cocokkan angka di post dengan angka di layar.
- [ ] Tes checkout Whop sekali (Pro bulanan) dan pastikan /pricing, /terms, /privacy, /refund bisa dibuka.
- [ ] (Disarankan) Pasang custom domain dulu; link Railway terlihat kurang meyakinkan di Reddit/PH.

**Urutan posting (1 channel per hari, balas semua komentar < 2 jam)**
1. Hari 1: LinkedIn (risiko paling rendah, akun pribadi).
2. Hari 2: thread X.
3. Hari 3–5: Reddit, maksimal 1 subreddit per hari, teks disesuaikan, link hanya di komentar kalau aturan sub mengizinkan. Jangan posting teks identik di banyak sub.
4. Setelah ada 3–5 feedback nyata: Product Hunt (jadwalkan Selasa–Kamis, 00:01 PT).

**Catat setelah tiap post** (di `FEEDBACK_LOG.md` atau tabel di bawah): channel, tanggal, link post, jumlah komentar, signup, upgrade, keberatan yang muncul.

| Tanggal | Channel | Link post | Komentar | Signup | Catatan |
| :-- | :-- | :-- | :-- | :-- | :-- |
