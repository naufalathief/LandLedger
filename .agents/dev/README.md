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

Follow all global rules in `.agents/README.md` (Token Management, Fail-Loud Max 2 Retries, and MCP Security Guardrails).
