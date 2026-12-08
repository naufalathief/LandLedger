#!/usr/bin/env python3
"""
LandedLedger — Zero-Token 6-Division SaaS Studio Health Monitor
Uses Python 3.12 standard library only (zero external dependencies).
"""

from __future__ import annotations

import datetime as dt
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

BOARDS = [
    ("Dev", "TASK_BOARD.md"),
    ("Ops", "OPS_BOARD.md"),
    ("Marketing", "MARKETING_BOARD.md"),
    ("Compliance", "COMPLIANCE_LOG.md"),
    ("Product", "ROADMAP.md"),
]

REQUIRED_DIVISIONS = [
    "dev",
    "ops",
    "marketing",
    "product",
    "revenue",
    "compliance",
]

RED_FLAG_STATUSES = {"BLOCKED", "QA FAILED", "ERROR"}
PAUSED_STATUS = "PAUSED"
STALE_THRESHOLD_HOURS = 2.0

# Board division label -> .agents/<folder>/README.md
DIVISION_FOLDERS = {
    "Dev": "dev",
    "Ops": "ops",
    "Marketing": "marketing",
    "Product": "product",
    "Revenue": "revenue",
    "Compliance": "compliance",
}


def detect_paused_divisions() -> list[str]:
    """A division is PAUSED when its SOP README declares `**Status:** PAUSED`."""
    paused: list[str] = []
    for label, folder in DIVISION_FOLDERS.items():
        readme = ROOT / ".agents" / folder / "README.md"
        if not readme.exists():
            continue
        text = readme.read_text(encoding="utf-8", errors="replace")
        if re.search(r"\*\*Status:\*\*\s*`?PAUSED", text, re.IGNORECASE):
            paused.append(label)
    return paused


def strip_code_blocks(text: str) -> str:
    """Remove fenced ```...``` blocks so templates are not parsed as active tickets."""
    return re.sub(r"```.*?```", "", text, flags=re.DOTALL)


def parse_timestamp(raw: str) -> dt.datetime | None:
    val = raw.strip().strip("`")
    for fmt in ("%Y-%m-%d %H:%M", "%Y-%m-%dT%H:%M", "%Y-%m-%d %H:%M:%S", "%Y-%m-%d"):
        try:
            return dt.datetime.strptime(val, fmt)
        except ValueError:
            continue
    return None


def parse_board(division: str, filename: str) -> tuple[list[dict[str, str]], bool]:
    path = ROOT / filename
    if not path.exists():
        return [], False

    raw = strip_code_blocks(path.read_text(encoding="utf-8", errors="replace"))
    tickets: list[dict[str, str]] = []

    # 1. Parse standardized Markdown tables: | ID | Title | Status | Last Updated | Owner/Blocker |
    in_completed_section = False
    for line in raw.splitlines():
        stripped = line.strip()
        if re.match(r"^##\s+Completed Log", stripped, re.IGNORECASE):
            in_completed_section = True
            continue
        if stripped.startswith("## ") and not re.match(r"^##\s+Completed Log", stripped, re.IGNORECASE):
            in_completed_section = False

        if not stripped.startswith("|") or not stripped.endswith("|"):
            continue
        cells = [c.strip() for c in stripped.strip("|").split("|")]
        if len(cells) < 4:
            continue
        # Skip header & separator rows
        if cells[0].lower() in {"id", "ticket id"} or set(cells[0].replace(":", "").replace("-", "")) == set():
            continue

        ticket_id = cells[0].strip("`").strip()
        if not ticket_id or ticket_id in {"—", "-"}:
            continue

        if in_completed_section and len(cells) == 4:
            # TASK_BOARD Completed Log: | Ticket ID | Title | Commit Hash | Date |
            tickets.append(
                {
                    "division": division,
                    "board": filename,
                    "id": ticket_id,
                    "title": cells[1],
                    "status": "DONE",
                    "updated": cells[3].strip("`"),
                    "owner": f"Commit {cells[2].strip('`')}",
                }
            )
            continue

        if len(cells) >= 5:
            tickets.append(
                {
                    "division": division,
                    "board": filename,
                    "id": ticket_id,
                    "title": cells[1],
                    "status": cells[2].strip("`").upper(),
                    "updated": cells[3].strip("`"),
                    "owner": cells[4],
                }
            )

    # 2. Parse active ticket blocks in TASK_BOARD.md (### [T-XXX] Title)
    block_pattern = re.compile(r"^###\s+\[(?P<id>[A-Z]+-\d+)\]\s+(?P<title>.+)$", re.MULTILINE)
    matches = list(block_pattern.finditer(raw))
    seen_ids = {t["id"] for t in tickets}
    for idx, match in enumerate(matches):
        tid = match.group("id").strip()
        if tid in seen_ids:
            continue
        start = match.end()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(raw)
        section = raw[start:end]

        status_m = re.search(r"-\s+\*\*Status:\*\*\s*`?([A-Za-z0-9 _-]+)`?", section)
        updated_m = re.search(r"-\s+\*\*Last Updated:\*\*\s*`?([^\n`]+)`?", section)
        status = status_m.group(1).strip().upper() if status_m else "UNKNOWN"
        updated = updated_m.group(1).strip() if updated_m else "—"

        tickets.append(
            {
                "division": division,
                "board": filename,
                "id": tid,
                "title": match.group("title").strip(),
                "status": status,
                "updated": updated,
                "owner": division,
            }
        )
        seen_ids.add(tid)

    return tickets, True


def check_git_dirty() -> list[str]:
    try:
        proc = subprocess.run(
            ["git", "status", "--porcelain"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode != 0:
            return ["<git status failed>"]
        return [line for line in proc.stdout.splitlines() if line.strip()]
    except OSError:
        return ["<git executable unavailable>"]


def main() -> int:
    now = dt.datetime.now()
    now_str = now.strftime("%Y-%m-%d %H:%M")

    all_tickets: list[dict[str, str]] = []
    missing_assets: list[str] = []

    # Check boards
    for division, filename in BOARDS:
        tickets, exists = parse_board(division, filename)
        if not exists:
            missing_assets.append(f"Missing board: `{filename}`")
        all_tickets.extend(tickets)

    # Check 6 division SOP READMEs
    for div in REQUIRED_DIVISIONS:
        readme = ROOT / ".agents" / div / "README.md"
        if not readme.exists():
            missing_assets.append(f"Missing division SOP: `.agents/{div}/README.md`")

    # PAUSED divisions: every non-DONE ticket is forced to PAUSED and skipped by autonomous runs
    paused_divisions = detect_paused_divisions()
    for t in all_tickets:
        if t["division"] in paused_divisions and t["status"] != "DONE":
            t["status"] = PAUSED_STATUS

    # Detect health issues
    red_flags: list[dict[str, str]] = []
    stale_tickets: list[tuple[dict[str, str], float]] = []

    for t in all_tickets:
        if t["status"] == PAUSED_STATUS:
            continue
        if t["status"] in RED_FLAG_STATUSES:
            red_flags.append(t)
        if t["status"] == "IN PROGRESS":
            parsed_dt = parse_timestamp(t["updated"])
            if parsed_dt is not None:
                age_hours = (now - parsed_dt).total_seconds() / 3600.0
                if age_hours > STALE_THRESHOLD_HOURS:
                    stale_tickets.append((t, age_hours))

    dirty_files = check_git_dirty()

    # Build STUDIO_STATUS.md
    overall_health = "CRITICAL (RED FLAGS)" if red_flags else (
        "WARNING (ATTENTION NEEDED)" if (stale_tickets or missing_assets or dirty_files) else "HEALTHY"
    )

    lines: list[str] = [
        "# LandedLedger — Studio Status Dashboard",
        "",
        f"**Generated:** `{now_str}` by `python scripts/studio_monitor.py` (Zero-Token Local Monitor)  ",
        f"**Overall Health:** **{overall_health}**",
        "",
        "---",
        "",
        "## 1. Active & Latest Tickets Across Divisions",
        "",
        "| Division | Board | ID | Title | Status | Last Updated | Owner/Blocker |",
        "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
    ]

    if all_tickets:
        for t in all_tickets:
            lines.append(
                f"| {t['division']} | `{t['board']}` | `{t['id']}` | {t['title']} | **{t['status']}** | `{t['updated']}` | {t['owner']} |"
            )
    else:
        lines.append("| — | — | — | *(No tickets found across boards)* | — | — | — |")

    lines.extend(["", "## 2. Health Alerts & Diagnostics", ""])

    if red_flags:
        lines.append("### [RED FLAGS] Blocked / Failed Tickets")
        for t in red_flags:
            lines.append(f"- **{t['id']}** (`{t['board']}`): status is **{t['status']}** — {t['title']} ({t['owner']})")
        lines.append("")
    else:
        lines.append("- **Red Flags (`BLOCKED` / `QA FAILED` / `ERROR`):** None")

    if stale_tickets:
        lines.append("- **Stale `IN PROGRESS` Tickets (>2h):**")
        for t, hrs in stale_tickets:
            lines.append(f"  - `{t['id']}` (`{t['board']}`): stuck for {hrs:.1f}h (since `{t['updated']}`)")
    else:
        lines.append("- **Stale `IN PROGRESS` Tickets (>2h):** None")

    if missing_assets:
        lines.append("- **Missing Boards / Division SOPs:**")
        for m in missing_assets:
            lines.append(f"  - {m}")
    else:
        lines.append("- **All 6 Division SOPs & 5 Root Boards:** Present")

    if paused_divisions:
        lines.append(
            f"- **PAUSED Divisions (skipped by autonomous runs, Copy Prompt disabled):** {', '.join(paused_divisions)}"
        )
    else:
        lines.append("- **PAUSED Divisions:** None")

    if dirty_files:
        lines.append(
            f"- **Git Working Tree:** DIRTY ({len(dirty_files)} uncommitted path(s) — review before starting a new agent run)"
        )
    else:
        lines.append("- **Git Working Tree:** Clean")

    status_path = ROOT / "STUDIO_STATUS.md"
    status_path.write_text("\n".join(lines) + "\n", encoding="utf-8")

    # Write structured JSON snapshot for Next.js standalone `/studio` dashboard
    json_path = ROOT / "src" / "data" / "studio-status.json"
    json_path.parent.mkdir(parents=True, exist_ok=True)
    status_payload = {
        "generatedAt": now.isoformat(timespec="seconds"),
        "generatedDisplay": now_str,
        "overallHealth": overall_health,
        "pausedDivisions": paused_divisions,
        "counts": {
            "totalTickets": len(all_tickets),
            "boardsScanned": len(BOARDS),
            "redFlags": len(red_flags),
            "staleTickets": len(stale_tickets),
            "missingSops": len(missing_assets),
            "dirtyGitPaths": len(dirty_files),
        },
        "alerts": {
            "redFlags": red_flags,
            "staleTickets": [
                {**t, "ageHours": round(hrs, 1)} for t, hrs in stale_tickets
            ],
            "missingAssets": missing_assets,
            "dirtyGitCount": len(dirty_files),
        },
        "tickets": all_tickets,
    }
    json_path.write_text(
        json.dumps(status_payload, indent=2) + "\n", encoding="utf-8"
    )

    # Print concise ASCII terminal report
    print("=" * 64)
    print(f"LANDEDLEDGER STUDIO MONITOR  |  {now_str}")
    print("=" * 64)
    print(f"Overall Health : {overall_health}")
    print(f"Tickets Parsed : {len(all_tickets)} across {len(BOARDS)} boards")
    print(f"Red Flags      : {len(red_flags)}")
    print(f"Stale (>2h)    : {len(stale_tickets)}")
    print(f"Missing SOPs   : {len(missing_assets)}")
    print(f"Git Dirty Paths: {len(dirty_files)}")
    print(f"Paused Divs    : {', '.join(paused_divisions) or 'None'}")
    print("-" * 64)
    for t in all_tickets:
        print(f"  [{t['status']:<11}] {t['id']:<8} ({t['division']:<10}) {t['title'][:46]}")
    if red_flags:
        print("-" * 64)
        print("RED FLAG ALERTS:")
        for t in red_flags:
            print(f"  ! {t['id']} [{t['status']}] in {t['board']}: {t['title']}")
    if missing_assets:
        print("-" * 64)
        print("MISSING ASSETS:")
        for m in missing_assets:
            print(f"  ! {m}")
    print("=" * 64)
    print(f"Updated: {status_path.name} & src/data/studio-status.json")

    return 1 if red_flags else 0


if __name__ == "__main__":
    sys.exit(main())
