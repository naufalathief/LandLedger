import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  mapPaddlePriceIdToPlan,
  mapWhopPlanIdToTier,
  normalizeBillingEmail,
  verifyPaddleWebhookSignature,
  verifyWhopWebhookSignature,
} from "@/lib/billing";

interface PaddleWebhookPayload {
  event_id?: string;
  event_type?: string;
  data?: {
    id?: string;
    customer_id?: string;
    status?: string;
    custom_data?: {
      user_id?: string;
    };
    items?: Array<{
      price?: { id?: string };
    }>;
  };
}

interface WhopWebhookPayload {
  id?: string;
  type?: string;
  action?: string;
  data?: {
    id?: string;
    status?: string;
    plan_id?: string;
    variant_id?: string;
    email?: string;
    plan?: { id?: string };
    user?: { id?: string; email?: string };
    customer?: { id?: string; email?: string };
    member?: { id?: string; email?: string };
    line_items?: Array<{ plan_id?: string }>;
  };
}

const WHOP_UPGRADE_EVENTS = new Set([
  "payment.succeeded",
  "membership.went_valid",
  "membership.activated",
]);

const WHOP_DOWNGRADE_EVENTS = new Set([
  "membership.went_invalid",
  "membership.deactivated",
]);

async function handleWhopWebhook(request: Request, rawBody: string) {
  const secret = process.env.WHOP_WEBHOOK_SECRET?.trim() || "";
  const verification = verifyWhopWebhookSignature(
    rawBody,
    {
      webhookId: request.headers.get("webhook-id"),
      webhookTimestamp: request.headers.get("webhook-timestamp"),
      webhookSignature: request.headers.get("webhook-signature"),
    },
    secret
  );

  if (!verification.valid) {
    return NextResponse.json(
      { error: verification.reason || "Invalid Whop webhook signature." },
      { status: 401 }
    );
  }

  let payload: WhopWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as WhopWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload." }, { status: 400 });
  }

  const eventId =
    payload.id || request.headers.get("webhook-id") || crypto.randomUUID();
  const eventType = (payload.type || payload.action || "unknown").trim();
  const db = getDb();

  // Idempotency guard
  const alreadyProcessed = db
    .prepare(`SELECT id FROM billing_events WHERE provider_event_id = ?`)
    .get(eventId);
  if (alreadyProcessed) {
    return NextResponse.json({ received: true, provider: "whop", duplicate: true });
  }

  const normalizedEmail = normalizeBillingEmail(
    payload.data?.user?.email ||
      payload.data?.email ||
      payload.data?.customer?.email ||
      payload.data?.member?.email
  );
  const planId =
    payload.data?.plan_id ||
    payload.data?.plan?.id ||
    payload.data?.variant_id ||
    payload.data?.line_items?.[0]?.plan_id ||
    null;
  const now = new Date().toISOString();

  let matchedUserId: string | null = null;
  let updatedPlan: string | null = null;

  if (normalizedEmail) {
    const existingUser = db
      .prepare(`SELECT id FROM users WHERE LOWER(TRIM(email)) = ?`)
      .get(normalizedEmail) as { id: string } | undefined;

    if (existingUser) {
      matchedUserId = existingUser.id;
      if (WHOP_UPGRADE_EVENTS.has(eventType)) {
        const targetPlan = mapWhopPlanIdToTier(planId);
        if (targetPlan !== "free") {
          updatedPlan = targetPlan;
          db.prepare(
            `UPDATE users
             SET plan = ?, subscription_status = 'active', updated_at = ?
             WHERE id = ?`
          ).run(targetPlan, now, existingUser.id);
        }
      } else if (WHOP_DOWNGRADE_EVENTS.has(eventType)) {
        updatedPlan = "free";
        db.prepare(
          `UPDATE users
           SET plan = 'free', subscription_status = 'inactive', updated_at = ?
           WHERE id = ?`
        ).run(now, existingUser.id);
      }
    }
  }

  db.prepare(
    `INSERT INTO billing_events (id, provider_event_id, event_type, user_id, payload_summary, processed_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    eventId,
    `whop:${eventType}`,
    matchedUserId,
    JSON.stringify({ planId, updatedPlan, emailMatched: Boolean(matchedUserId) }),
    now
  );

  return NextResponse.json({
    received: true,
    provider: "whop",
    eventType,
    updatedPlan,
  });
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const isWhop =
    (process.env.BILLING_PROVIDER || "").trim().toLowerCase() === "whop" ||
    Boolean(request.headers.get("webhook-signature"));

  if (isWhop) {
    return handleWhopWebhook(request, rawBody);
  }

  const secret = process.env.PADDLE_WEBHOOK_SECRET?.trim() || "";
  const sigHeader = request.headers.get("paddle-signature");

  const verification = verifyPaddleWebhookSignature(rawBody, sigHeader, secret);
  if (!verification.valid) {
    return NextResponse.json(
      { error: verification.reason || "Invalid webhook signature." },
      { status: 401 }
    );
  }

  let payload: PaddleWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as PaddleWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload." }, { status: 400 });
  }

  const eventId = payload.event_id || crypto.randomUUID();
  const eventType = payload.event_type || "unknown";
  const db = getDb();

  // Idempotency guard
  const alreadyProcessed = db
    .prepare(`SELECT id FROM billing_events WHERE provider_event_id = ?`)
    .get(eventId);
  if (alreadyProcessed) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  const userId = payload.data?.custom_data?.user_id;
  const subscriptionId = payload.data?.id ?? null;
  const customerId = payload.data?.customer_id ?? null;
  const priceId = payload.data?.items?.[0]?.price?.id ?? null;
  const status = payload.data?.status ?? "unknown";
  const now = new Date().toISOString();

  if (userId) {
    if (
      eventType === "subscription.activated" ||
      eventType === "subscription.updated"
    ) {
      const targetPlan =
        status === "active" || status === "trialing"
          ? mapPaddlePriceIdToPlan(priceId)
          : "free";
      db.prepare(
        `UPDATE users
         SET plan = ?, paddle_customer_id = COALESCE(?, paddle_customer_id),
             paddle_subscription_id = COALESCE(?, paddle_subscription_id),
             subscription_status = ?, updated_at = ?
         WHERE id = ?`
      ).run(targetPlan, customerId, subscriptionId, status, now, userId);
    } else if (
      eventType === "subscription.canceled" ||
      eventType === "subscription.past_due"
    ) {
      const nextPlan = eventType === "subscription.canceled" ? "free" : undefined;
      if (nextPlan) {
        db.prepare(
          `UPDATE users SET plan = ?, subscription_status = ?, updated_at = ? WHERE id = ?`
        ).run(nextPlan, status, now, userId);
      } else {
        db.prepare(
          `UPDATE users SET subscription_status = ?, updated_at = ? WHERE id = ?`
        ).run(status, now, userId);
      }
    }
  }

  db.prepare(
    `INSERT INTO billing_events (id, provider_event_id, event_type, user_id, payload_summary, processed_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    eventId,
    eventType,
    userId ?? null,
    JSON.stringify({ status, priceId }),
    now
  );

  return NextResponse.json({ received: true, eventType });
}
