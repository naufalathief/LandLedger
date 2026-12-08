# Division 02: Publishing & Ops (`.agents/ops/`)

**Status:** Active  
**Primary Board:** `OPS_BOARD.md` (secondary: log production bugs as `TODO` tickets in `TASK_BOARD.md`)

---

## Roles
- **Release Manager (`.agents/ops/01-release-manager.md`):** Tracks Railway auto-deploys, custom domains, SSL/TLS, environment readiness, and SQLite backup hygiene.
- **Live QA & SRE (`.agents/ops/02-live-qa-sre.md`):** Runs live production URL smoke tests via Playwright MCP (Desktop `1280x800` & Mobile `375x812`) and `/api/health` checks.

## Strict Guardrails
- **NEVER** edit application source code in `src/`, `tests/`, or `Dockerfile`. If a production bug is discovered, log a concise `TODO` ticket in `TASK_BOARD.md` for `dev`.
- **NEVER** expose `.env`, API keys, or SQLite `.db` contents to Playwright MCP or any external tool.
- **Monitor Sync:** Always run `python scripts/studio_monitor.py` before committing updates to `OPS_BOARD.md` so `STUDIO_STATUS.md` and `src/data/studio-status.json` stay current.
- Follow the **Fail-Loud Max 2 Retries** rule in `.agents/README.md`.
