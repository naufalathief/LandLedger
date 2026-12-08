# LandedLedger — Task Board

## Board Rules
1. **Lifecycle:** `TODO` → `IN PROGRESS` → `READY FOR QA` → `QA PASSED` (or `REJECTED` → `IN PROGRESS`) → `DONE`.
2. **Separation of Duties:** Team Leader writes `TODO` specs; Developer implements & hands off `READY FOR QA`; QA verifies & sets `QA PASSED`/`REJECTED`; Source Control commits/pushes ONLY `QA PASSED` tickets and marks `DONE`.
3. **Reference:** Follow `.agents/README.md` and your assigned role file in `.agents/01–04-*.md`.

---

## Active Sprint / Queue

### [T-003] SaaS Shipments Sidebar, Visual Cost/Profit Breakdown Bar & 19 Global Currencies
- **Priority:** P1
- **Status:** QA PASSED
- **Owner Request:** Transform `/app` Landed Cost Workbench into a SaaS workspace with a collapsible Shipments Sidebar, a Visual Cost & Profit Breakdown Bar, and 19 global/e-commerce currencies.
- **Target Files / Scope:**
  - `src/lib/currencies.ts` (new shared currency registry, grouping & formatting helper)
  - `src/lib/validation.ts` (expand `currency` Zod enum to all 19 supported codes)
  - `src/lib/calculations.ts` (expose `totalChannelAnd3plCost` & `totalBlendedCacCost` on `ShipmentCalculationResult` for single-source-of-truth stacked bar)
  - `src/components/Workbench.tsx` (collapsible desktop sidebar + mobile slide-over drawer, visual stacked breakdown bar, grouped 19-currency selector)
  - `tests/calculations.test.ts` (unit tests for expanded currency formatting, zero-decimal currencies `IDR`/`JPY`/`KRW`/`VND`, and stacked bar reconciliation)
- **Non-Goals:**
  - Do NOT alter auth, billing webhooks, DB schema columns (SQLite `currency TEXT` already stores any currency code), or `Dockerfile`.
- **Acceptance Criteria:**
  - [x] Collapsible left sidebar on desktop (`lg:`) + slide-over drawer on mobile listing saved shipments for logged-in users (PO name, updated date, green/red Profit/Loss pill), with one-click PO switching, **Duplicate PO** (unsaved clone), and **Delete PO** (with confirmation).
  - [x] Guest users see a clean sidebar empty state explaining signup benefits for saving/comparing POs, plus quick `Load Sample` and `+ New PO` actions.
  - [x] Interactive stacked horizontal **Cost & Profit Breakdown Bar** directly below KPI cards showing `FOB`, `Logistics & Duty/Shrinkage`, `Channel & 3PL Fees`, `Blended CAC`, and `Net Profit` (or crimson `Net Loss` callout when negative) with exact percentage legend and hover tooltips.
  - [x] All 19 currencies (`USD`, `EUR`, `GBP`, `CAD`, `AUD`, `NZD`, `SGD`, `IDR`, `MYR`, `THB`, `PHP`, `VND`, `CNY`, `JPY`, `KRW`, `HKD`, `INR`, `AED`, `CHF`) supported in grouped `<optgroup>` selector (`Major`, `Asia-Pacific`, `Other`), Zod validation, SQLite persistence, and dynamic `formatMoney()` (`0` decimals for `IDR`, `JPY`, `KRW`, `VND`; `2` decimals for others).
  - [x] All 4 standard checks pass (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`) with new currency formatting & reconciliation tests.
- **Edge Cases / Math Invariants:**
  - `FOB + (Logistics + Duty + Shrinkage) + Channel&3PL + BlendedCAC + NetProfit === ProjectedRevenue` (exact single source of truth from `calculateShipment`).
  - Zero-revenue shipments (`ProjectedRevenue === 0`) render safely with zero division-by-zero / NaN widths.
- **Developer Handoff Notes:**
  - Added `src/lib/currencies.ts` (19 currencies in Major/Asia-Pacific/Other groups; `formatMoney` uses 0 decimals for `IDR`/`JPY`/`KRW`/`VND`, 2 for others).
  - Updated `src/lib/validation.ts` (19-currency Zod enum + higher numeric caps for IDR/VND) and `src/lib/calculations.ts` (`totalChannelAnd3plCost`, `totalBlendedCacCost`).
  - Added `src/components/ShipmentsSidebar.tsx` (collapsible desktop sidebar + mobile drawer, PO switch, Duplicate PO, Delete confirmation, guest empty state) and `src/components/CostBreakdownBar.tsx` (interactive stacked revenue bar + legend + Net Loss badge).
  - Wired all components & grouped currency selector into `src/components/Workbench.tsx`; added 2 new Vitest tests in `tests/calculations.test.ts`.
  - Local checks: `typecheck` (0), `lint` (0), `vitest` (15/15), `build` (24/24 routes).
- **QA Verdict & Evidence:**
  - **Verdict:** `QA PASSED` (2026-12-08)
  - `npm run typecheck`: PASS (0 errors) · `npm run lint`: PASS (0 errors/warnings)
  - `npm test`: PASS (15/15 tests, incl. stacked revenue reconciliation & 19-currency / zero-decimal formatting)
  - `npm run build`: PASS (Next.js 15.5.29 standalone, 24/24 routes)
  - Diff-only audit: clean scope, no secrets/DB files, multi-user isolation & Railway `Dockerfile` intact.
- **Commit Hash:** `pending`

---

## Standard Ticket Template

```markdown
### [T-XXX] Short Imperative Ticket Title
- **Priority:** P0 | P1 | P2
- **Status:** TODO
- **Owner Request:** Concise summary of what the owner asked for.
- **Target Files / Scope:**
  - `src/...`
  - `tests/...`
- **Non-Goals:**
  - Explicitly list what must NOT be changed.
- **Acceptance Criteria:**
  - [ ] Criterion 1 (binary, verifiable)
  - [ ] Criterion 2 (binary, verifiable)
- **Edge Cases / Math Invariants (if applicable):**
  - e.g., `Total Landed Cost === FOB + Logistics + Duty + Shrinkage`
- **Developer Handoff Notes:**
  - *(Filled by Developer before setting `READY FOR QA`)*
- **QA Verdict & Evidence:**
  - *(Filled by QA with exact `typecheck`, `lint`, `test`, `build` results before setting `QA PASSED` or `REJECTED`)*
- **Commit Hash:** `pending`
```

---

## Completed Log

| Ticket ID | Title | Commit Hash | Date |
| :--- | :--- | :--- | :--- |
| `T-001` | Polish `/app` Workbench UI/UX for Above-the-Fold SKU Visibility (+ P0/P1 QA fixes & `.agents/` setup) | `9f6ff86` | 2026-12-08 |
| `T-002` | Fix Mobile Responsive Layout & KPI Overflow on `/app` Workbench | `d881b36` | 2026-12-08 |
