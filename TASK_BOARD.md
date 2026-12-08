# LandedLedger — Task Board

## Board Rules
1. **Lifecycle:** `TODO` → `IN PROGRESS` → `READY FOR QA` → `QA PASSED` (or `REJECTED` → `IN PROGRESS`) → `DONE`.
2. **Separation of Duties:** Team Leader writes `TODO` specs; Developer implements & hands off `READY FOR QA`; QA verifies & sets `QA PASSED`/`REJECTED`; Source Control commits/pushes ONLY `QA PASSED` tickets and marks `DONE`.
3. **Reference:** Follow `.agents/README.md` and your assigned role file in `.agents/01–04-*.md`.

---

## Active Sprint / Queue

### [T-002] Fix Mobile Responsive Layout & KPI Overflow on `/app` Workbench
- **Priority:** P1
- **Status:** QA PASSED
- **Owner Request:** Fix mobile responsive layout & text overflow issues on `/app` Landed Cost Workbench (375px–430px viewports) while preserving desktop sticky behavior and all financial math.
- **Target Files / Scope:**
  - `src/components/Workbench.tsx`
- **Non-Goals:**
  - Do NOT modify `src/lib/calculations.ts`, API routes, auth, billing, or database schema.
  - Do NOT alter desktop (`md:`/`lg:`) sticky KPI bar behavior or financial reconciliation formulas.
- **Acceptance Criteria:**
  - [x] All 4 KPI cards use `min-w-0 overflow-hidden`, responsive grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`), responsive typography (`text-xl sm:text-2xl tabular-nums`), and `flex-wrap` / stacked secondary metrics so `-15.5%`, `Rev $45,000.00`, `(1,650 units)`, and `FOB + Log + Duty + Shrink` never overflow card borders at 375px–430px.
  - [x] KPI summary bar is sticky ONLY on `md:` and wider (`md:sticky md:top-16 md:z-30`) so it scrolls naturally on mobile without blocking the SKU table.
  - [x] Top workbench header (`Currency`, `New PO`, `Load Sample`, `Save Shipment`, and saved PO selector) wraps cleanly on mobile (`min-w-0`, clean wrapping, proper vertical spacing) with zero clipping under the navbar.
  - [x] Control bar tabs (`1. Logistics & Allocation`, `2. Channel & Fees`, `3. Tariff & Freight Shock`) sit on a clean single horizontally scrollable strip (`overflow-x-auto flex-nowrap whitespace-nowrap`) on narrow mobile viewports alongside a clean `Edit Controls` / `Hide Controls` toggle.
  - [x] All 4 standard checks pass (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`).
- **Edge Cases / Math Invariants:**
  - `Total Landed Cost === FOB + Logistics + Duty + Shrinkage` remains visibly reconciled inside the Total Landed Cost KPI card on both mobile and desktop.
  - Existing 13/13 Vitest tests continue to pass without modification.
- **Developer Handoff Notes:**
  - Updated `src/components/Workbench.tsx` only (no changes to `calculations.ts`, APIs, or tests).
  - KPI Summary Bar: changed from mobile `sticky` to `md:sticky md:top-16 md:z-30` so mobile scrolls naturally; switched grid to `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`; added `min-w-0 overflow-hidden`, `text-xl sm:text-2xl tabular-nums`, `flex-wrap` secondary metrics, and `break-words` breakdown text.
  - Header Toolbar: added `min-w-0`, clean wrapping, `shrink-0` on action buttons/currency select, and `truncate` on saved-PO dropdown.
  - Control Bar Tabs: single horizontally scrollable strip (`flex-nowrap overflow-x-auto`) with concise mobile labels (`1. Logistics`, `2. Channel`, `3. Tariff Shock`) and `shrink-0` right-aligned Edit/Hide toggle.
  - Local checks passed: `typecheck` (0), `lint` (0), `vitest` (13/13), `build` (24/24 routes).
- **QA Verdict & Evidence:**
  - **Verdict:** `QA PASSED` (2026-12-08)
  - `npm run typecheck`: PASS (0 errors)
  - `npm run lint`: PASS (0 errors, 0 warnings)
  - `npm test`: PASS (13/13 tests passed)
  - `npm run build`: PASS (Next.js 15.5.29 standalone build, 24/24 routes)
  - Diff strictly scoped to `src/components/Workbench.tsx` + `TASK_BOARD.md`; zero secrets or financial logic regressions.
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
