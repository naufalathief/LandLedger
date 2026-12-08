# LandedLedger — Task Board

## Board Rules
1. **Lifecycle:** `TODO` → `IN PROGRESS` → `READY FOR QA` → `QA PASSED` (or `REJECTED` → `IN PROGRESS`) → `DONE`.
2. **Separation of Duties:** Team Leader writes `TODO` specs; Developer implements & hands off `READY FOR QA`; QA verifies & sets `QA PASSED`/`REJECTED`; Source Control commits/pushes ONLY `QA PASSED` tickets and marks `DONE`.
3. **Reference:** Follow `.agents/README.md` and your assigned role file in `.agents/dev/01–04-*.md`.

---

## Active Sprint / Queue

### [T-004] Remote Studio Monitoring (`/studio` Protected Dashboard + GitHub Actions)
- **Priority:** P1
- **Status:** QA PASSED
- **Owner Request:** Make the 6-Division Studio monitor accessible from any phone or laptop via a key-protected `/studio` dashboard and GitHub Actions push alerts.
- **Target Files / Scope:**
  - `scripts/studio_monitor.py` (also emit `src/data/studio-status.json`)
  - `src/data/studio-status.json` (generated JSON snapshot bundled in standalone build)
  - `src/app/studio/page.tsx` (protected Server Component dashboard)
  - `src/app/robots.ts` (disallow `/studio`)
  - `.env.example` (add `STUDIO_MONITOR_KEY=`)
  - `.github/workflows/studio-monitor.yml` (push/manual workflow running Python 3.12 monitor)
  - `.agents/README.md`, `.agents/dev/04-source-control.md`, `.agents/ops/README.md`, `.agents/marketing/README.md`, `.agents/compliance/README.md`
- **Non-Goals:**
  - Do NOT modify `src/lib/calculations.ts`, `Workbench.tsx`, auth/billing routes, or `Dockerfile`.
- **Acceptance Criteria:**
  - [x] `python scripts/studio_monitor.py` remains stdlib-only and generates both `STUDIO_STATUS.md` and `src/data/studio-status.json` (`generatedAt`, `overallHealth`, `counts`, `alerts`, `tickets`).
  - [x] `/studio` validates `searchParams.key` timing-safely against `process.env.STUDIO_MONITOR_KEY`; missing/empty env var or mismatched key renders a clean `403 Access Denied` screen; valid key renders health banner, Red Flag alerts at top, and mobile-friendly 6-division cards/table.
  - [x] `.env.example` documents `STUDIO_MONITOR_KEY=` with no real secret; `/studio` has `noindex` metadata and is disallowed in `robots.ts`.
  - [x] `.github/workflows/studio-monitor.yml` runs `python scripts/studio_monitor.py` on `push` to `main` and `workflow_dispatch`, failing (exit `1`) on `BLOCKED`/`QA FAILED`/`ERROR`.
  - [x] `.agents/` SOPs instruct agents to run `python scripts/studio_monitor.py` before committing board updates.
  - [x] All 4 static checks pass (`typecheck`, `lint`, `test`, `build`) + Playwright MCP verifies `/studio` (`403` without key & `200` with key on Desktop `1280x800` & Mobile `375x812`).
- **Developer Handoff Notes:**
  - Upgraded `scripts/studio_monitor.py` (stdlib-only) to emit `src/data/studio-status.json` alongside `STUDIO_STATUS.md`.
  - Created protected Server Component `src/app/studio/page.tsx` (`force-dynamic`, `noindex`, timing-safe `STUDIO_MONITOR_KEY` check → `403 Access Denied` when unset/mismatched, 6-division mobile-friendly health dashboard when authorized); disallowed `/studio` in `src/app/robots.ts` and added `STUDIO_MONITOR_KEY=` to `.env.example`.
  - Added `.github/workflows/studio-monitor.yml` (Python 3.12 on `push` to `main` & `workflow_dispatch`) and updated 5 `.agents/` SOPs to run `studio_monitor.py` before committing board updates.
  - Checks: `typecheck` (0), `lint` (0), `vitest` (15/15), `build` (25 routes, `ƒ /studio`).
- **QA Verdict & Evidence:**
  - **Verdict:** `QA PASSED` (2026-12-09)
  - Static checks: `typecheck` (0), `lint` (0), `vitest` (15/15), `next build` (25 routes incl. `ƒ /studio`).
  - Playwright MCP (`/studio`, no key): `shows403: true`, `leaksTickets: false`, 0 console errors.
  - Playwright MCP (`/studio?key=...`): Desktop `1280x800` (`scrollWidth 1265 <= 1280`, 6 division cards), Mobile `375x812` (`scrollWidth 360 <= 375`, 0 overflow), 0 console errors.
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
| `T-003` | SaaS Shipments Sidebar, Visual Cost/Profit Breakdown Bar & 19 Global Currencies | `b2f9513` | 2026-12-08 |
