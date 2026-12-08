# LandedLedger — Operations & Publishing Board

Managed by Division 02: Publishing & Ops (`.agents/ops/`). Never edit `src/` from Ops—log any production bug as a `TODO` ticket in `TASK_BOARD.md`.

## Environment / Production URL
- **Live Railway Production URL:** `https://landledger-production-b5fab0f0.up.railway.app`
- **Health Endpoint:** `https://landledger-production-b5fab0f0.up.railway.app/api/health`
- **Workbench URL:** `https://landledger-production-b5fab0f0.up.railway.app/app`

## Active Operations Queue

| ID | Title | Status | Last Updated | Owner/Blocker |
| :--- | :--- | :--- | :--- | :--- |
| `OPS-001` | Verify Railway auto-deploy & live mobile smoke test (`/`, `/app`, `/pricing`, `/api/health`) | DONE | 2026-12-09 00:00 | Ops (`LIVE VERIFIED`) |

---

## Ticket Notes

### [OPS-001] Verify Railway Auto-Deploy & Live Mobile Smoke Test — `LIVE VERIFIED`
- `GET /api/health`: HTTP 200 (`{"status":"ok","database":"connected","billingMode":"unconfigured"}`).
- **Desktop (`1280x800`, `/app`):** 0 console/network errors, `scrollWidth 1265 <= 1280`, Shipments Sidebar + Visual Cost Breakdown Bar + 19 grouped currencies live, `$14,058.15` landed cost reconciled, live `IDR` switch verified (`Rp14,058`).
- **Mobile (`375x812`, `/app`, `/pricing`, `/`):** 0 console/network errors, `scrollWidth 360 <= 375` (0 horizontal overflow), mobile POs drawer opens/closes cleanly, `/pricing` paid buttons properly disabled (`Billing Setup in Progress`).
