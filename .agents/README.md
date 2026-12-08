# LandedLedger — Multi-Agent Engineering Workflow

This directory defines a lightweight, file-based **4-Role Engineering System** with strict separation of duties and an auditable handoff trail in `TASK_BOARD.md`.

---

## 1. Roles & Strict Separation of Duties

| Role | Instruction File | Allowed Scope | Hard Prohibitions |
| :--- | :--- | :--- | :--- |
| **Team Leader / PM** | `.agents/01-team-leader.md` | Scope tickets & Acceptance Criteria in `TASK_BOARD.md` | NEVER edit `src/`, `tests/`, `Dockerfile`; NEVER run `git commit`/`push` |
| **Developer** | `.agents/02-developer.md` | Implement code/tests, run local checks, hand off in `TASK_BOARD.md` | NEVER mark `QA PASSED`/`DONE`; NEVER run `git commit`/`push` |
| **Quality Assurance** | `.agents/03-qa.md` | Independently verify build/tests/`git diff`, set `QA PASSED` or `REJECTED` | NEVER edit `src/`; NEVER run `git commit`/`push` |
| **Source Control** | `.agents/04-source-control.md` | Audit staged files, commit, push, record hash, mark `DONE` | HARD STOP unless ticket is `QA PASSED`; NEVER `git push --force` to `main` |

---

## 2. Ticket Lifecycle

```text
TODO ──► IN PROGRESS ──► READY FOR QA ──► QA PASSED ──► DONE
              ▲                 │
              └─── REJECTED ◄───┘
```

- Only **Team Leader** creates `TODO` tickets.
- Only **Developer** moves `TODO`/`REJECTED` → `IN PROGRESS` → `READY FOR QA`.
- Only **QA** moves `READY FOR QA` → `QA PASSED` or `REJECTED`.
- Only **Source Control** moves `QA PASSED` → `DONE` (after verified commit & push).

---

## 3. Project Technical Context (LandedLedger)

- **Stack:** Next.js 15 (`output: "standalone"`), React 19, TypeScript (strict), Tailwind CSS v4, Zod.
- **Database:** Embedded Node.js SQLite (`node:sqlite`, `DatabaseSync`) stored at `DATABASE_PATH` (`/app/data/landedledger.db` in Docker).
- **Testing:** Vitest (`tests/`).
- **Deployment:** Railway via root `Dockerfile`.
  - **Railway Guardrail:** NEVER use `VOLUME` directives in `Dockerfile` (Railway mounts persistent volumes via service settings and rejects `VOLUME` instructions).
  - **Docker Guardrail:** Never `COPY` optional/non-existent directories (e.g., `public/` if absent).

---

## 4. Token Management & Graphify Rules (MANDATORY)

All 4 roles MUST minimize context bloat and token usage:
1. **Graphify-First Exploration (Team Leader & Developer):** Before opening any file in `src/`, ALWAYS inspect `graphify-out/GRAPH_REPORT.md` or run `python -m graphify query "<question>"` / `python -m graphify explain "<symbol>"` to locate exact files, dependencies, and line ranges. Never read entire files >200 lines when a targeted line range suffices.
2. **Diff-Only Audit (QA & Source Control):** Audit strictly via `git diff`, `git status`, and verification command outputs. Do NOT re-read unchanged files.
3. **Graph Refresh (Source Control):** After committing a completed ticket, refresh the local knowledge graph via `python -m graphify update .` (AST-only, zero LLM tokens) so the next ticket starts with an up-to-date map.
4. **Concise Handoffs:** Keep `TASK_BOARD.md` handoff notes bulleted and **under 10 lines per role**.

---

## 5. Standard Verification Commands

Every code change must pass all four checks before `QA PASSED`:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## 6. How to Invoke

### Mode A: Single-Chat Relay (Sequential)
Prompt one chat sequentially, explicitly naming the role file to follow:
1. `"Act as Team Leader (.agents/01-team-leader.md). Create ticket T-001 in TASK_BOARD.md for: <owner request>."`
2. `"Act as Developer (.agents/02-developer.md). Implement T-001 from TASK_BOARD.md."`
3. `"Act as QA (.agents/03-qa.md). Audit T-001 in TASK_BOARD.md."`
4. `"Act as Source Control (.agents/04-source-control.md). Release T-001 from TASK_BOARD.md."`

### Mode B: Multi-Tab Parallel Sessions
Open 4 separate chat tabs—one per role—each instructed to read its `.agents/0X-*.md` file and poll `TASK_BOARD.md` whenever you switch tabs to hand off the baton.
