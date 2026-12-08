# LandedLedger — Release Changelog

Concise 3-line release log maintained by Dev Source Control (`.agents/dev/04-source-control.md`). Non-dev divisions (`marketing`, `ops`, `product`, `revenue`, `compliance`) read this file instead of `src/`.

---

## 2026-12-09

### [T-004] Remote Studio Monitoring (`/studio` Dashboard + GitHub Actions) (`c16484e`)
- **What Changed:** Upgraded `scripts/studio_monitor.py` to export `src/data/studio-status.json`, added key-protected mobile-friendly `/studio` Server Component dashboard (`403` without `STUDIO_MONITOR_KEY`), and added `.github/workflows/studio-monitor.yml` for push-triggered health alerts.
- **Area:** Remote Studio Ops (`/studio`), `scripts/studio_monitor.py`, GitHub Actions, `.agents/`.

## 2026-12-08

### [T-003] SaaS Shipments Sidebar, Visual Cost Breakdown Bar & 19 Global Currencies (`b2f9513`)
- **What Changed:** Added collapsible desktop PO sidebar + mobile slide-over drawer (with PO switching, Duplicate PO, Delete confirmation, and guest empty state), interactive stacked Revenue Cost/Profit Breakdown Bar, and 19 grouped global/e-commerce currencies (0 decimals for `IDR`/`JPY`/`KRW`/`VND`).
- **Area:** `/app` Workbench, Currency Engine, Vitest Suite (15/15 passing).

### [T-002] Mobile Responsive Workbench & KPI Overflow Fix (`d881b36`)
- **What Changed:** Fixed mobile KPI card overflow (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`, `min-w-0`, `flex-wrap`), disabled sticky KPI bar on mobile (`md:sticky md:top-16`), and made control tabs horizontally scrollable on narrow viewports (375px–430px).
- **Area:** `/app` Workbench Mobile UX.

### [T-001] Sticky KPI Bar, Tabbed Controls & P0/P1 Financial QA Fixes (`9f6ff86`)
- **What Changed:** Reconciled Total Landed Cost (`FOB + Logistics + Duty + Shrinkage`) and SKU Net Profit Waterfall (`Retail Price - Itemized Costs`), gated non-live Paddle upgrade buttons, cleaned legal placeholders (`LandLedger Corp` / `landledgercorp@gmail.com`), and converted top controls into a collapsible 3-tab bar with sticky desktop KPI strip.
- **Area:** `/app` Workbench, `/pricing`, `/terms`, `/privacy`, Calculation Tests.
