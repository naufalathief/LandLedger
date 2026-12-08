import crypto from "node:crypto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getDb, resetDbForTests } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import {
  buildWhopCheckoutUrl,
  getBillingConfigStatus,
  mapWhopPlanIdToTier,
  normalizeBillingEmail,
  verifyWhopWebhookSignature,
} from "@/lib/billing";
import { POST as webhookPost } from "@/app/api/billing/webhook/route";
import { POST as signupPost } from "@/app/api/auth/signup/route";
import { claimPendingEntitlementWithProof } from "@/lib/billing-ledger";

function signWhopPayload(
  rawBody: string,
  secret: string,
  webhookId: string,
  timestampSeconds: number
): string {
  const sig = crypto
    .createHmac("sha256", secret)
    .update(`${webhookId}.${timestampSeconds}.${rawBody}`)
    .digest("base64");
  return `v1,${sig}`;
}

const TEST_SECRET = "ws_test_secret_abc123";

function sendWhopEvent(
  payload: Record<string, unknown>,
  opts: { webhookId?: string; timestamp?: number; signature?: string } = {}
) {
  const body = JSON.stringify(payload);
  const webhookId = opts.webhookId ?? String(payload.id);
  const ts = opts.timestamp ?? Math.floor(Date.now() / 1000);
  return webhookPost(
    new Request("http://localhost:3000/api/billing/webhook", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "webhook-id": webhookId,
        "webhook-timestamp": String(ts),
        "webhook-signature":
          opts.signature ?? signWhopPayload(body, TEST_SECRET, webhookId, ts),
      },
      body,
    })
  );
}

function insertUser(email: string, plan = "free"): string {
  const id = crypto.randomUUID();
  const nowIso = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO users (id, email, password_hash, name, plan, subscription_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'inactive', ?, ?)`
    )
    .run(id, email, hashPassword("StrongPass!2026"), "Buyer", plan, nowIso, nowIso);
  return id;
}

function getUser(id: string) {
  return getDb()
    .prepare(
      `SELECT plan, subscription_status, billing_updated_at, whop_membership_id FROM users WHERE id = ?`
    )
    .get(id) as {
    plan: string;
    subscription_status: string;
    billing_updated_at: string | null;
    whop_membership_id: string | null;
  };
}

describe("Whop Billing Integration (Signature, Tier Mapping, Normalization & Webhook Sync)", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.DATABASE_PATH = ":memory:";
    process.env.BILLING_PROVIDER = "whop";
    process.env.WHOP_API_KEY = "apik_test_123";
    process.env.WHOP_WEBHOOK_SECRET = "ws_test_secret_abc123";
    process.env.WHOP_PLAN_PRO_MONTHLY = "plan_pro_m";
    process.env.WHOP_PLAN_PRO_ANNUAL = "plan_pro_y";
    process.env.WHOP_PLAN_TEAM_MONTHLY = "plan_team_m";
    process.env.WHOP_PLAN_TEAM_ANNUAL = "plan_team_y";
    process.env.NEXT_PUBLIC_WHOP_CHECKOUT_PRO_MONTHLY =
      "https://whop.com/checkout/plan_pro_m";
    process.env.NEXT_PUBLIC_WHOP_CHECKOUT_PRO_ANNUAL =
      "https://whop.com/checkout/plan_pro_y";
    process.env.NEXT_PUBLIC_WHOP_CHECKOUT_TEAM_MONTHLY =
      "https://whop.com/checkout/plan_team_m";
    process.env.NEXT_PUBLIC_WHOP_CHECKOUT_TEAM_ANNUAL =
      "https://whop.com/checkout/plan_team_y";
    resetDbForTests();
  });

  afterEach(() => {
    resetDbForTests();
    process.env = { ...originalEnv };
  });

  it("reports provider='whop' and mode='live' in getBillingConfigStatus when configured", () => {
    const status = getBillingConfigStatus();
    expect(status.provider).toBe("whop");
    expect(status.mode).toBe("live");
    expect(status.webhookConfigured).toBe(true);
    expect(status.checkoutUrls?.proMonthly).toBe("https://whop.com/checkout/plan_pro_m");
    expect(status.checkoutUrls?.teamAnnual).toBe("https://whop.com/checkout/plan_team_y");
  });

  it("normalizes billing emails and appends ?email= prefill to checkout URLs", () => {
    expect(normalizeBillingEmail("  CEO@LandedLedger.COM  ")).toBe(
      "ceo@landedledger.com"
    );
    expect(normalizeBillingEmail("not-an-email")).toBeNull();
    expect(
      buildWhopCheckoutUrl(
        "https://whop.com/checkout/plan_pro_m",
        "  Founder@Brand.IO "
      )
    ).toBe("https://whop.com/checkout/plan_pro_m?email=founder%40brand.io");
    expect(buildWhopCheckoutUrl("https://whop.com/checkout/plan_pro_m", null)).toBe(
      "https://whop.com/checkout/plan_pro_m"
    );
  });

  it("maps Whop Plan IDs to pro, team, and free tiers accurately", () => {
    expect(mapWhopPlanIdToTier("plan_pro_m")).toBe("pro");
    expect(mapWhopPlanIdToTier("plan_pro_y")).toBe("pro");
    expect(mapWhopPlanIdToTier("plan_team_m")).toBe("team");
    expect(mapWhopPlanIdToTier("plan_team_y")).toBe("team");
    expect(mapWhopPlanIdToTier("plan_unknown")).toBe("free");
    expect(mapWhopPlanIdToTier(null)).toBe("free");
  });

  it("verifies valid Whop HMAC-SHA256 signatures and rejects forged, missing, or stale signatures", () => {
    const secret = "ws_test_secret_abc123";
    const now = 1_760_000_000;
    const msgId = "msg_test_001";
    const body = JSON.stringify({ id: msgId, type: "payment.succeeded" });
    const validSig = signWhopPayload(body, secret, msgId, now);

    expect(
      verifyWhopWebhookSignature(
        body,
        {
          webhookId: msgId,
          webhookTimestamp: String(now),
          webhookSignature: validSig,
        },
        secret,
        now + 15
      ).valid
    ).toBe(true);

    // Supports rotated space-delimited signatures
    expect(
      verifyWhopWebhookSignature(
        body,
        {
          webhookId: msgId,
          webhookTimestamp: String(now),
          webhookSignature: `v1,invalidbase64== ${validSig}`,
        },
        secret,
        now + 15
      ).valid
    ).toBe(true);

    // Rejects tampered payload
    expect(
      verifyWhopWebhookSignature(
        body + " ",
        {
          webhookId: msgId,
          webhookTimestamp: String(now),
          webhookSignature: validSig,
        },
        secret,
        now + 15
      ).valid
    ).toBe(false);

    // Rejects stale timestamp (> 300s)
    expect(
      verifyWhopWebhookSignature(
        body,
        {
          webhookId: msgId,
          webhookTimestamp: String(now - 600),
          webhookSignature: validSig,
        },
        secret,
        now
      ).valid
    ).toBe(false);
  });

  it("rejects invalid webhook signatures with HTTP 401", async () => {
    const body = JSON.stringify({
      id: "msg_invalid",
      type: "payment.succeeded",
      data: { user: { email: "buyer@brand.co" }, plan_id: "plan_pro_m" },
    });
    const req = new Request("http://localhost:3000/api/billing/webhook", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "webhook-id": "msg_invalid",
        "webhook-timestamp": String(Math.floor(Date.now() / 1000)),
        "webhook-signature": "v1,Zm9yZ2Vk",
      },
      body,
    });

    const res = await webhookPost(req);
    expect(res.status).toBe(401);
  });

  it("syncs SQLite user plan across payment.succeeded (pro), membership.went_valid (team), and membership.went_invalid (free)", async () => {
    const db = getDb();
    const userId = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    db.prepare(
      `INSERT INTO users (id, email, password_hash, name, plan, subscription_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'free', 'inactive', ?, ?)`
    ).run(
      userId,
      "founder@brand.co",
      hashPassword("StrongPass!2026"),
      "Founder",
      nowIso,
      nowIso
    );

    const secret = process.env.WHOP_WEBHOOK_SECRET!;
    const ts = Math.floor(Date.now() / 1000);

    // 1. payment.succeeded with unnormalized email -> upgrade to pro
    const proPayload = JSON.stringify({
      id: "msg_pro_1",
      type: "payment.succeeded",
      data: {
        plan_id: "plan_pro_m",
        user: { email: "  FOUNDER@Brand.CO  " },
      },
    });
    const proRes = await webhookPost(
      new Request("http://localhost:3000/api/billing/webhook", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "webhook-id": "msg_pro_1",
          "webhook-timestamp": String(ts),
          "webhook-signature": signWhopPayload(proPayload, secret, "msg_pro_1", ts),
        },
        body: proPayload,
      })
    );
    expect(proRes.status).toBe(200);
    const afterPro = db
      .prepare(`SELECT plan, subscription_status FROM users WHERE id = ?`)
      .get(userId) as { plan: string; subscription_status: string };
    expect(afterPro.plan).toBe("pro");
    expect(afterPro.subscription_status).toBe("active");

    // 2. Duplicate delivery -> idempotent
    const dupRes = await webhookPost(
      new Request("http://localhost:3000/api/billing/webhook", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "webhook-id": "msg_pro_1",
          "webhook-timestamp": String(ts),
          "webhook-signature": signWhopPayload(proPayload, secret, "msg_pro_1", ts),
        },
        body: proPayload,
      })
    );
    expect(dupRes.status).toBe(200);
    expect((await dupRes.json()).duplicate).toBe(true);

    // 3. membership.went_valid with Team plan -> upgrade to team
    const teamPayload = JSON.stringify({
      id: "msg_team_1",
      type: "membership.went_valid",
      data: {
        plan_id: "plan_team_y",
        user: { email: "founder@brand.co" },
      },
    });
    const teamRes = await webhookPost(
      new Request("http://localhost:3000/api/billing/webhook", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "webhook-id": "msg_team_1",
          "webhook-timestamp": String(ts),
          "webhook-signature": signWhopPayload(teamPayload, secret, "msg_team_1", ts),
        },
        body: teamPayload,
      })
    );
    expect(teamRes.status).toBe(200);
    const afterTeam = db
      .prepare(`SELECT plan, subscription_status FROM users WHERE id = ?`)
      .get(userId) as { plan: string; subscription_status: string };
    expect(afterTeam.plan).toBe("team");
    expect(afterTeam.subscription_status).toBe("active");

    // 4. membership.went_invalid -> downgrade to free
    const downgradePayload = JSON.stringify({
      id: "msg_down_1",
      type: "membership.went_invalid",
      data: {
        plan_id: "plan_team_y",
        user: { email: "Founder@brand.co" },
      },
    });
    const downRes = await webhookPost(
      new Request("http://localhost:3000/api/billing/webhook", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "webhook-id": "msg_down_1",
          "webhook-timestamp": String(ts),
          "webhook-signature": signWhopPayload(
            downgradePayload,
            secret,
            "msg_down_1",
            ts
          ),
        },
        body: downgradePayload,
      })
    );
    expect(downRes.status).toBe(200);
    const afterDown = db
      .prepare(`SELECT plan, subscription_status FROM users WHERE id = ?`)
      .get(userId) as { plan: string; subscription_status: string };
    expect(afterDown.plan).toBe("free");
    expect(afterDown.subscription_status).toBe("inactive");
  });

  describe("T-010 hardening", () => {
    it("atomic idempotency ledger: duplicate webhook returns { ok: true, deduplicated: true } without mutating twice", async () => {
      const userId = insertUser("dup@brand.co");
      const payload = {
        id: "evt_dup_1",
        type: "payment.succeeded",
        data: { plan_id: "plan_pro_m", membership_id: "mem_A", user: { email: "dup@brand.co" } },
      };
      const first = await sendWhopEvent(payload);
      expect(first.status).toBe(200);
      expect(getUser(userId).plan).toBe("pro");

      // Manually downgrade; a replayed duplicate must NOT re-apply the upgrade.
      getDb().prepare(`UPDATE users SET plan = 'free' WHERE id = ?`).run(userId);
      const retry = await sendWhopEvent(payload);
      expect(retry.status).toBe(200);
      const body = await retry.json();
      expect(body.ok).toBe(true);
      expect(body.deduplicated).toBe(true);
      expect(getUser(userId).plan).toBe("free");

      const ledger = getDb()
        .prepare(`SELECT event_id, provider, event_type, payload_hash, processed_at FROM billing_events WHERE event_id = ?`)
        .all("evt_dup_1") as Array<{ provider: string; payload_hash: string; event_type: string }>;
      expect(ledger).toHaveLength(1);
      expect(ledger[0].provider).toBe("whop");
      expect(ledger[0].event_type).toBe("payment.succeeded");
      expect(ledger[0].payload_hash).toMatch(/^[a-f0-9]{64}$/);
    });

    it("rejects out-of-order downgrades that would revoke a newer active membership", async () => {
      const userId = insertUser("order@brand.co");
      const t0 = Date.now();
      // New team membership B activated at t0
      await sendWhopEvent({
        id: "evt_order_valid_B",
        type: "membership.went_valid",
        timestamp: new Date(t0).toISOString(),
        data: { id: "mem_B", plan_id: "plan_team_m", user: { email: "order@brand.co" } },
      });
      expect(getUser(userId).plan).toBe("team");
      expect(getUser(userId).whop_membership_id).toBe("mem_B");

      // Delayed invalidation for OLD membership A arrives later
      const staleMembership = await sendWhopEvent({
        id: "evt_order_invalid_A",
        type: "membership.went_invalid",
        timestamp: new Date(t0 + 1000).toISOString(),
        data: { id: "mem_A", plan_id: "plan_pro_m", user: { email: "order@brand.co" } },
      });
      expect((await staleMembership.json()).outcome).toBe("ignored_stale_membership");
      expect(getUser(userId).plan).toBe("team");

      // Delayed deactivation of the SAME membership but timestamped BEFORE the activation
      const outOfOrder = await sendWhopEvent({
        id: "evt_order_deactivated_old",
        type: "membership.deactivated",
        timestamp: new Date(t0 - 60_000).toISOString(),
        data: { id: "mem_B", plan_id: "plan_team_m", user: { email: "order@brand.co" } },
      });
      expect((await outOfOrder.json()).outcome).toBe("ignored_out_of_order");
      expect(getUser(userId).plan).toBe("team");
      expect(getUser(userId).subscription_status).toBe("active");

      // A genuinely newer invalidation of the current membership still downgrades
      await sendWhopEvent({
        id: "evt_order_invalid_B",
        type: "membership.went_invalid",
        timestamp: new Date(t0 + 5000).toISOString(),
        data: { id: "mem_B", plan_id: "plan_team_m", user: { email: "order@brand.co" } },
      });
      expect(getUser(userId).plan).toBe("free");
    });

    it("persists unclaimed payments in pending_entitlements and auto-provisions the tier on signup", async () => {
      const res = await sendWhopEvent({
        id: "evt_pending_1",
        type: "payment.succeeded",
        data: { plan_id: "plan_team_y", membership_id: "mem_P", user: { email: " Late@Buyer.io " } },
      });
      expect((await res.json()).outcome).toBe("pending_unclaimed");
      const pending = getDb()
        .prepare(`SELECT email, tier, membership_id, event_id FROM pending_entitlements WHERE email = ?`)
        .get("late@buyer.io") as { tier: string; membership_id: string; event_id: string };
      expect(pending.tier).toBe("team");
      expect(pending.membership_id).toBe("mem_P");
      expect(pending.event_id).toBe("evt_pending_1");

      const signupRes = await signupPost(
        new Request("http://localhost:3000/api/auth/signup", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.77" },
          body: JSON.stringify({ email: "LATE@buyer.io", password: "StrongPass!2026", name: "Late" }),
        })
      );
      expect(signupRes.status).toBe(201);
      const signupBody = await signupRes.json();
      expect(signupBody.claimedTier).toBe("team");

      const user = getDb()
        .prepare(`SELECT plan, subscription_status, whop_membership_id FROM users WHERE email = ?`)
        .get("late@buyer.io") as { plan: string; subscription_status: string; whop_membership_id: string };
      expect(user.plan).toBe("team");
      expect(user.subscription_status).toBe("active");
      expect(user.whop_membership_id).toBe("mem_P");
      const remaining = getDb()
        .prepare(`SELECT COUNT(*) AS n FROM pending_entitlements`)
        .get() as { n: number };
      expect(Number(remaining.n)).toBe(0);
    });

    it("Claim Purchase requires matching email + membership ID proof for email mismatches", async () => {
      await sendWhopEvent({
        id: "evt_claim_1",
        type: "payment.succeeded",
        data: { plan_id: "plan_pro_m", membership_id: "mem_CLAIM", user: { email: "other@inbox.io" } },
      });
      const userId = insertUser("signedin@brand.co");
      const db = getDb();
      expect(claimPendingEntitlementWithProof(db, userId, "other@inbox.io", "mem_WRONG").ok).toBe(false);
      expect(getUser(userId).plan).toBe("free");
      const ok = claimPendingEntitlementWithProof(db, userId, "OTHER@inbox.io", "mem_CLAIM");
      expect(ok).toEqual({ ok: true, tier: "pro" });
      expect(getUser(userId).plan).toBe("pro");
    });

    it.each(["refund.created", "dispute.created", "payment.chargeback", "membership.cancelled"])(
      "revokes paid tier to free immediately on %s",
      async (eventType) => {
        const userId = insertUser(`revoke-${eventType}@brand.co`);
        await sendWhopEvent({
          id: `evt_grant_${eventType}`,
          type: "payment.succeeded",
          data: { plan_id: "plan_pro_y", membership_id: "mem_R", user: { email: `revoke-${eventType}@brand.co` } },
        });
        expect(getUser(userId).plan).toBe("pro");

        const res = await sendWhopEvent({
          id: `evt_revoke_${eventType}`,
          type: eventType,
          data: { membership_id: "mem_R", user: { email: `revoke-${eventType}@brand.co` } },
        });
        expect(res.status).toBe(200);
        expect((await res.json()).outcome).toBe("revoked");
        const after = getUser(userId);
        expect(after.plan).toBe("free");
        expect(after.subscription_status).toBe("revoked");

        const outcome = getDb()
          .prepare(`SELECT outcome FROM billing_events WHERE event_id = ?`)
          .get(`evt_revoke_${eventType}`) as { outcome: string };
        expect(outcome.outcome).toBe("revoked");
      }
    );

    it("rejects invalid signatures and stale (> 300s) webhook timestamps with HTTP 401 without touching the ledger", async () => {
      const userId = insertUser("replay@brand.co");
      const payload = {
        id: "evt_replay_1",
        type: "payment.succeeded",
        data: { plan_id: "plan_pro_m", user: { email: "replay@brand.co" } },
      };
      const forged = await sendWhopEvent(payload, { signature: "v1,Zm9yZ2VkLXNpZ25hdHVyZQ==" });
      expect(forged.status).toBe(401);

      const stale = await sendWhopEvent(payload, {
        timestamp: Math.floor(Date.now() / 1000) - 301 - 5,
      });
      expect(stale.status).toBe(401);

      expect(getUser(userId).plan).toBe("free");
      const count = getDb()
        .prepare(`SELECT COUNT(*) AS n FROM billing_events WHERE event_id = ?`)
        .get("evt_replay_1") as { n: number };
      expect(Number(count.n)).toBe(0);
    });
  });
});
