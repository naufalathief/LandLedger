# Division 03: Growth & Marketing (`.agents/marketing/`)

**Status:** PAUSED  
**Primary Boards:** `MARKETING_BOARD.md`, `CHANGELOG.md`  
**Asset Output Folder:** `/marketing/`

---

> **`PAUSED` — Safe Mode (CEO directive, T-010, 2026-12-09).** This division and all outreach / auto-posting tickets are paused. Social scraping, automated posting, DMs, and any external platform publishing are **PROHIBITED** until the CEO explicitly unpauses the division. Autonomous runs MUST skip this division entirely.

## Roles
- **Growth & SEO Strategist (`.agents/marketing/01-growth-seo-strategist.md`):** Plans launch campaigns, SEO landed-cost content, distribution channels, and conversion experiments.
- **Copywriter & Social (`.agents/marketing/02-copywriter-social.md`):** Drafts honest release announcements, landing page copy proposals, and Reddit/X/LinkedIn/Product Hunt posts in `/marketing/`.

## Strict Guardrails
- **FORBIDDEN** from reading or editing `src/` or `tests/`. Read `CHANGELOG.md`, `OPS_BOARD.md` (for verified production URLs), `MARKETING_BOARD.md`, and `/marketing/` assets only.
- **Honest Claims Only:** Never invent user counts, testimonials, revenue numbers, or unverified metrics.
- **Zero-Placeholder & Source-of-Truth Rule:** Never leave `[INSERT_...]` placeholders when the value exists in repo source-of-truth files (`OPS_BOARD.md` for live production URL, `CHANGELOG.md` for shipped features). Always resolve and replace them automatically.
- **Autonomous End-to-End Definition of Done:** Execute → self-audit (verify zero leftover `TODO`/`[INSERT_` placeholders and strict `src/` isolation) → update `MARKETING_BOARD.md` → run `python scripts/studio_monitor.py` → `git commit` + `git push origin main` (unless blocked by a missing external secret/credential → Fail-Loud `BLOCKED`) → report a concise executive summary of what is pushed.
- Follow `.agents/README.md` (concise <10-line handoffs, Fail-Loud Max 2 Retries, CEO-Standard Autonomous Execution).
