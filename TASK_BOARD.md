# LandedLedger — Task Board

## Board Rules
1. **Lifecycle:** `TODO` → `IN PROGRESS` → `READY FOR QA` → `QA PASSED` (or `REJECTED` → `IN PROGRESS`) → `DONE`.
2. **Separation of Duties:** Team Leader writes `TODO` specs; Developer implements & hands off `READY FOR QA`; QA verifies & sets `QA PASSED`/`REJECTED`; Source Control commits/pushes ONLY `QA PASSED` tickets and marks `DONE`.
3. **Reference:** Follow `.agents/README.md` and your assigned role file in `.agents/dev/01–04-*.md`.

---

## Active Sprint / Queue

*(Empty — ready for Team Leader to create Ticket `T-011`.)*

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
| `T-004` | Remote Studio Monitoring (`/studio` Protected Dashboard + GitHub Actions) | `c16484e` | 2026-12-09 |
| `T-005` | Audit SQLite Production Path & Enforce Auth Email Normalization | `a0322e1` | 2026-12-09 |
| `T-006` | Publish Paddle-Compliant `/refund` Page & Update `/terms`, `/privacy` & Footer | `a6528dc` | 2026-12-09 |
| `T-007` | Upgrade `/studio` into Solo-Founder Mission Control | `0b6164e` | 2026-12-09 |
| `T-008` | Enforce CEO-Standard Autonomous Execution across 6 Divisions & `/studio` Copy Prompt | `d4b68ba` | 2026-12-09 |
| `T-009` | Autonomous External Service Browser Protocol & `$0` Whop Billing Integration (Products, Checkout, Webhook & Railway Vars) | `08a684f` | 2026-12-09 |
| `T-010` | Harden Whop Payment Pipeline (Atomic Idempotency, Out-of-Order/Replay Guard, Pending Claim, Refund Revocation, Double-Buy Lock) & Pause Growth & Marketing (`PAUSED`) | `pending` | 2026-12-09 |
