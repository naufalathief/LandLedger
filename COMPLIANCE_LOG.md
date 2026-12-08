# LandedLedger — Compliance & FinOps Log

Managed by Division 06: Legal, Finance & Compliance (`.agents/compliance/`). Tracks Paddle Merchant-of-Record approval readiness and monthly operating costs.

## Active Compliance & FinOps Queue

| ID | Title | Status | Last Updated | Owner/Blocker |
| :--- | :--- | :--- | :--- | :--- |
| `CMP-001` | Paddle verification checklist — ToS, Privacy, Refund Policy, Live Domain & Support Email | TODO | 2026-12-08 22:34 | Owner / Awaiting live domain + Paddle application |

---

## Paddle Approval Checklist (`CMP-001`)
- [x] Operator name (`LandLedger Corp`) and real support email (`landledgercorp@gmail.com`) published in Footer, `/terms`, and `/privacy`.
- [x] Non-live paid upgrade buttons gated (`Billing Setup in Progress`) so no broken checkout is exposed.
- [x] 14-day refund window documented clearly in `/terms` and `/pricing`.
- [ ] Live HTTPS custom domain verified on Railway.
- [ ] Paddle Billing merchant application submitted & approved; 4 Price IDs + Webhook Secret configured in Railway env vars.
