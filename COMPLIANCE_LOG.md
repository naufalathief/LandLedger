# LandedLedger — Compliance & FinOps Log

Managed by Division 06: Legal, Finance & Compliance (`.agents/compliance/`). Tracks Paddle Merchant-of-Record approval readiness and monthly operating costs.

## Active Compliance & FinOps Queue

| ID | Title | Status | Last Updated | Owner/Blocker |
| :--- | :--- | :--- | :--- | :--- |
| `CMP-001` | Paddle verification checklist — ToS, Privacy, Refund Policy, Live Domain & Support Email | IN PROGRESS | 2026-12-09 00:40 | Owner / `T-006` published; remaining blocker: Custom Domain + Paddle account application |

---

## Live Legal Audit Findings (2026-12-09)
- `/terms`, `/privacy`, and `/refund` now published with full Paddle.com Merchant of Record disclosures, 14-day refund guarantee, 30-day GDPR/CCPA deletion SLA, Footer links, and centralized `src/lib/legal.ts` config (`LandLedger` / `landledgercorp@gmail.com`).

## Paddle Approval Checklist (`CMP-001`)
- [x] Operator name (`LandLedger`) and real support email (`landledgercorp@gmail.com`) centralized in `src/lib/legal.ts` and published across Footer, `/terms`, `/privacy`, and `/refund`.
- [x] Non-live paid upgrade buttons gated (`Billing Setup in Progress`) so no broken checkout is exposed.
- [x] Paddle-compliant ToS, Privacy, and Refund Policy drafted (`docs/legal-paddle-copy.md`).
- [x] Dev published `/refund` + updated `/terms`, `/privacy`, Footer, `sitemap.ts`, `robots.ts` (`T-006`).
- [ ] Live HTTPS custom domain verified on Railway (owner action).
- [ ] Paddle Billing merchant application submitted & approved; 4 Price IDs + Webhook Secret configured in Railway env vars (owner action).
