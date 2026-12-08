# LandedLedger — Task Board

## Board Rules
1. **Lifecycle:** `TODO` → `IN PROGRESS` → `READY FOR QA` → `QA PASSED` (or `REJECTED` → `IN PROGRESS`) → `DONE`.
2. **Separation of Duties:** Team Leader writes `TODO` specs; Developer implements & hands off `READY FOR QA`; QA verifies & sets `QA PASSED`/`REJECTED`; Source Control commits/pushes ONLY `QA PASSED` tickets and marks `DONE`.
3. **Reference:** Follow `.agents/README.md` and your assigned role file in `.agents/01–04-*.md`.

---

## Active Sprint / Queue

### [T-001] Polish `/app` Workbench UI/UX for Above-the-Fold SKU Visibility
- **Priority:** P1
- **Status:** QA PASSED
- **Owner Request:** Polish the `/app` Landed Cost Workbench UI/UX so it feels smooth, modern, and keeps the SKU table visible without excessive scrolling.
- **Target Files / Scope:**
  - `src/components/Workbench.tsx`
  - `src/app/globals.css` (only if helper transition utilities are needed)
- **Non-Goals:**
  - Do NOT modify `src/lib/calculations.ts`, API routes, auth, billing, or database schema.
  - Do NOT change any financial formulas or remove existing breakdown/reconciliation items.
- **Acceptance Criteria:**
  - [x] Top KPI Summary Bar is sticky on scroll (`sticky top-16 z-30`) and compact so users always see Net Profit, Total Landed Cost (including Shrinkage), Gross Margin, and SKU Health while editing SKUs.
  - [x] The 3 top configuration panels (*Shipment & Shared Logistics*, *Channel Fees & Fulfillment*, *Tariff & Freight Shock*) are consolidated into a clean tabbed + collapsible control bar (collapsed or compact single-tab view by default so the SKU table sits immediately above the fold, with live summary badges on each tab).
  - [x] Currency selector (`USD ($)`) is moved to the top workbench header bar, and the PO Name input has generous width / full-width layout so it never truncates awkwardly.
  - [x] Numeric inputs display crisp inline currency (`$`, `€`, `£`, `C$`, `A$`) and `%` adornments (`pointer-events-none`) without overlapping values, and the Allocation Method selector is refined into a compact 4-option segmented control.
  - [x] Smooth CSS transitions (`transition-all duration-200`) are applied to panel collapse/expand, tab switching, and SKU drawer open/close.
  - [x] All 4 standard checks pass (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`).
- **Edge Cases / Math Invariants:**
  - `Total Landed Cost === FOB + Logistics + Duty + Shrinkage` remains visibly reconciled in the sticky KPI bar.
  - `Retail Price - Sum(All Itemized Costs) === Net Profit / Unit` remains intact in the expanded SKU waterfall.
  - Responsive layout remains usable on mobile (`<768px`) without horizontal overflow outside the SKU table.
- **Developer Handoff Notes:**
  - Modified `src/components/Workbench.tsx` and `src/app/globals.css`.
  - Made top KPI Summary Bar sticky (`sticky top-16 z-30`) & compact with Net Profit prioritized first and full FOB + Log + Duty + Shrink reconciliation visible.
  - Replaced 3 stacked input panels with a collapsible, 3-tab control bar (default collapsed so SKU table sits immediately above the fold) with live summary pills and smooth `grid-rows` collapse/expand transitions.
  - Moved Currency selector (`USD ($)`) to top workbench header and placed PO Name in a dedicated full-width input row.
  - Added `<AdornedNumberInput>` with inline `$`/`%` adornments across control bar and SKU table inputs, refined Allocation Method into a 4-option segmented control, and added `animate-drawer-reveal` transitions on tabs and SKU drawers.
  - Local checks passed: `typecheck` (0), `lint` (0), `vitest` (13/13), `build` (24/24 routes).
- **QA Verdict & Evidence:**
  - **Verdict:** `QA PASSED` (2026-12-08)
  - `npm run typecheck`: PASS (0 errors)
  - `npm run lint`: PASS (0 errors, 0 warnings)
  - `npm test`: PASS (13/13 tests across `tests/calculations.test.ts` & `tests/api-and-entitlements.test.ts`, verifying `$14,058.15` landed cost reconciliation, `HC-CARAFE-64` unit profit waterfall, and multi-user isolation)
  - `npm run build`: PASS (Next.js 15.5.29 standalone build, 24/24 routes)
  - `git diff` & security hygiene: Clean; no leaked secrets, no `.env`/`.db` files, `Dockerfile` Railway-safe.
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
| — | *(No completed tickets yet)* | — | — |
