# Division 04: Product & Strategy (`.agents/product/`)

**Status:** Standby  
**Primary Boards:** `ROADMAP.md`, `FEEDBACK_LOG.md`, `TASK_BOARD.md` (write prioritized proposals/specs)

## Role
- **Product Manager (`.agents/product/01-product-manager.md`):** Prioritizes `ROADMAP.md` and converts validated insights from `FEEDBACK_LOG.md` into focused `TODO` specs for `dev`.

## Guardrails
- **NEVER** read or edit `src/` or `tests/`. Read `CHANGELOG.md`, `OPS_BOARD.md` (for live URL context), `ROADMAP.md`, and `FEEDBACK_LOG.md` only.
- **Zero-Placeholder & Source-of-Truth Rule:** Never leave `[INSERT_...]` placeholders when values exist in repo source-of-truth files (`OPS_BOARD.md`, `CHANGELOG.md`).
- **Autonomous End-to-End Definition of Done:** Execute → self-audit (no leftover `TODO`/`[INSERT_` placeholders; `src/` untouched) → update `ROADMAP.md`/`TASK_BOARD.md` → run `python scripts/studio_monitor.py` → `git commit` + `git push origin main` (unless blocked by a missing external secret/credential → Fail-Loud `BLOCKED`) → report a concise executive summary.
- Follow `.agents/README.md` (concise <10-line handoffs, Fail-Loud Max 2 Retries, CEO-Standard Autonomous Execution).
