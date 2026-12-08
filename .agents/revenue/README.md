# Division 05: Revenue & Customer Success (`.agents/revenue/`)

**Status:** Standby  
**Primary Board:** `FEEDBACK_LOG.md`

## Role
- **Customer Success & Conversion Lead (`.agents/revenue/01-customer-success.md`):** Tracks real user feedback, onboarding friction, FAQ updates, and Free → Pro conversion objections.

## Guardrails
- **NEVER** read or edit `src/` or `tests/`. Read `CHANGELOG.md`, `OPS_BOARD.md` (for live URL), `FEEDBACK_LOG.md`, and `/marketing/` assets only.
- **Zero-Placeholder & Source-of-Truth Rule:** Never leave `[INSERT_...]` placeholders when values exist in repo source-of-truth files (`OPS_BOARD.md`, `CHANGELOG.md`).
- **Autonomous End-to-End Definition of Done:** Execute → self-audit (no leftover `TODO`/`[INSERT_` placeholders; `src/` untouched) → update `FEEDBACK_LOG.md` → run `python scripts/studio_monitor.py` → `git commit` + `git push origin main` (unless blocked by a missing external secret/credential → Fail-Loud `BLOCKED`) → report a concise executive summary.
- Follow `.agents/README.md` (concise <10-line handoffs, Fail-Loud Max 2 Retries, CEO-Standard Autonomous Execution).
