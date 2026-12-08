# Division 01: Engineering / Dev (`.agents/dev/`)

**Status:** Active  
**Primary Boards:** `TASK_BOARD.md`, `CHANGELOG.md`

---

## Roles & Pipeline

```text
TODO ──► IN PROGRESS ──► READY FOR QA ──► QA PASSED ──► DONE (+ CHANGELOG.md + Graphify refresh)
              ▲                 │
              └─── REJECTED ◄───┘
              (Max 2 retries → BLOCKED)
```

| Order | Role | SOP File | Responsibility |
| :--- | :--- | :--- | :--- |
| 1 | Team Leader / PM | `.agents/dev/01-team-leader.md` | Scope `TODO` tickets in `TASK_BOARD.md` (Graphify-first) |
| 2 | Principal Developer | `.agents/dev/02-developer.md` | Implement code/tests, Context7 docs lookup, run 4 checks |
| 3 | Ruthless QA | `.agents/dev/03-qa.md` | Run 4 checks, Playwright MCP live browser QA, diff-only audit |
| 4 | Source Control | `.agents/dev/04-source-control.md` | Commit & push `QA PASSED` only, append `CHANGELOG.md`, refresh Graphify |

Follow all global rules in `.agents/README.md` (Token Management, Fail-Loud Max 2 Retries, MCP Security Guardrails, and **CEO-Standard Autonomous Execution**).

## CEO-Standard Autonomous Definition of Done
- **Zero-Placeholder Rule:** Resolve all `[INSERT_...]` placeholders automatically from repo source-of-truth files (`OPS_BOARD.md`, `src/lib/legal.ts`, `CHANGELOG.md`).
- **End-to-End Completion:** Execute → self-audit (`TODO` / `[INSERT_` check + 4 verification commands + Playwright MCP QA) → update `TASK_BOARD.md` & `CHANGELOG.md` → run `python -m graphify update .` & `python scripts/studio_monitor.py` → `git commit` + `git push origin main` (unless blocked by a missing external secret/credential → Fail-Loud `BLOCKED`) → report a concise executive summary of what is pushed.
