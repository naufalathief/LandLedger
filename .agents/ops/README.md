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
- **Zero-Placeholder & Source-of-Truth Rule:** Never leave `[INSERT_...]` placeholders when values exist in `OPS_BOARD.md` or `CHANGELOG.md`.
- **Autonomous End-to-End Definition of Done:** Execute → self-audit (no leftover `TODO`/`[INSERT_` placeholders; `src/` untouched) → update `OPS_BOARD.md` → run `python scripts/studio_monitor.py` → `git commit` + `git push origin main` (unless blocked by a missing external secret/credential → Fail-Loud `BLOCKED`) → report a concise executive summary of what is live/pushed.
- **External Service Browser Protocol (Playwright MCP):** Whenever an Ops or deployment task requires configuring an external SaaS/dashboard (e.g., Whop, Railway, analytics, auth providers), execute it directly via **Playwright MCP** rather than handing manual steps to the CEO. Pause for the CEO **only** at hard authentication/compliance walls (initial login/sign-up credentials, email OTP/2FA, CAPTCHA, or personal KYC/payout details), then immediately resume autonomously. Never write live API keys, webhook secrets, or passwords into tracked Git files—inject them strictly into `.env.local` (gitignored) and production Railway Variables.
- Follow the **Fail-Loud Max 2 Retries** and **CEO-Standard Autonomous Execution** rules in `.agents/README.md`.
