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
});
