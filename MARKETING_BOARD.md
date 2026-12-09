# LandedLedger — Growth & Marketing Board

Managed by Division 03: Growth & Marketing (`.agents/marketing/`). Reads `CHANGELOG.md` and `/marketing/` only—never reads or edits `src/`.

> **DIVISION STATUS: `PAUSED` (Safe Mode — set by CEO via T-010, 2026-12-09).**
> Social scraping, outreach, and auto-posting to Reddit / X / LinkedIn / Product Hunt / any external platform are **PROHIBITED** until the CEO explicitly unpauses this division. Autonomous runs MUST skip every `PAUSED` ticket below.

## Active Marketing Queue

| ID | Title | Status | Last Updated | Owner/Blocker |
| :--- | :--- | :--- | :--- | :--- |
| `MKT-001` | Draft launch & T-001/T-002/T-003 update copy (Reddit, X, LinkedIn, Product Hunt) | DONE | 2026-12-09 01:06 | Marketing / Drafts only — publishing PAUSED |
| `MKT-002` | Publish launch copy & social outreach / auto-posting (Reddit, X, LinkedIn, Product Hunt) | PAUSED | 2026-12-09 02:05 | CEO Safe Mode — no scraping or auto-posting until unpaused |
| `MKT-003` | Launch Kit v2 for manual founder posting (Whop billing, 3 tiers, verified sample-PO numbers) | READY FOR REVIEW | 2026-12-10 | CEO — review copy, then post manually (no automation) |

---

## Ticket Notes

### [MKT-001] Draft Launch & T-001/T-002/T-003 Update Copy
- Update `/marketing/social-posts.md` and `/marketing/ad-angles.md` to highlight the new PO Comparison Sidebar, Visual Cost/Profit Breakdown Bar, and 19 global currencies (including `IDR`, `SGD`, `MYR`, `JPY`, `EUR`, `GBP`).
- Keep all claims strictly honest (no invented testimonials, user counts, or revenue figures).
- **Handoff (Copywriter & Social — 2026-12-09):**
  - Updated `marketing/social-posts.md` across X (6-tweet launch thread + standalone T-001/T-002/T-003 update post), Reddit (community-safe value-first post), LinkedIn, and Product Hunt (tagline trimmed to 54 chars, updated description & Maker Comment).
  - Updated `marketing/ad-angles.md` (Concepts 1–3 refreshed + added Concept 4 for 19 global currencies & PO Comparison Sidebar).
  - All copy strictly reflects shipped `CHANGELOG.md` features (PO Comparison Sidebar, Visual Cost/Profit Breakdown Bar, 19 global currencies w/ 0-decimal `IDR`/`JPY`/`KRW`/`VND`, sticky desktop KPI strip, 3-tab mobile-responsive workbench) with zero invented metrics or testimonials.
  - Live URL (`https://landledger-production-b5fab0f0.up.railway.app`) inserted across social copy.

### [MKT-002] Publish Launch Copy & Social Outreach / Auto-Posting
- **Status:** PAUSED
- **Last Updated:** 2026-12-09 02:05
- Paused by CEO via T-010 (Safe Mode). No social scraping, outreach, DM campaigns, or auto-posting on any external platform.
- Resume only after the CEO explicitly sets this division and ticket back to `TODO` / Active.

### [MKT-003] Launch Kit v2 for Manual Founder Posting
- **Status:** READY FOR REVIEW
- **Last Updated:** 2026-12-10
- **Owner:** CEO (manual posting only). MKT-002 automation stays `PAUSED`; this ticket does not unpause the division.
- **Deliverable:** `marketing/v2/launch-kit-v2.md` — X thread, Reddit, LinkedIn and Product Hunt copy updated for Whop billing, 3 tiers (Free $0 / Pro $19 / Brand $49, annual $15 / $39), 14-day refund; plus a sample-PO reference-number table, a manual posting checklist and a tracking table.
- **Number verification (2026-12-10):** every figure was re-run through `src/lib/calculations.ts` on the sample PO and matches the live `/app` (`+25% Tariff` screenshot: net -$8,970.00, landed $16,057.50, impact -$1,999.35). Corrections made:
  - v2 Reddit: carafe landed $22.28 (pre-shrink) → $22.73 incl. shrinkage, plus explicit -$3.19/unit loss vs +$2.31 under an equal split.
  - v2 X post 3: "+15–25% tariffs flip SKUs negative" was not true for the sample PO (no SKU flips from tariff alone) → now "+25% tariff + 1.8× freight", which flips the bottle to -$1.30.
  - v1 `social-posts.md`: $8.35 → $8.36 logistics, $22.72 → $22.73 landed.
  - v1 `ad-angles.md` Concept 1: waterfall breakdown and net (-$1.90 → -$3.19), solver price $65.48 added. Concept 2: baseline is "2 At Risk" (not "All Profitable"); freight 1.4× → 1.8× with real delta -$5,366.35.
- **Process note:** the 14-day refund figure was sourced from `src/lib/legal.ts`; per division rules, future copy should take legal/pricing facts from `CHANGELOG.md` / `COMPLIANCE_LOG.md` instead of `src/`.
- **Known product inconsistency (not marketing):** the Brand card on `/pricing` shows the button label "Upgrade to Team" and the Whop product is named "LandedLedger Team"; copy uses "Brand".
