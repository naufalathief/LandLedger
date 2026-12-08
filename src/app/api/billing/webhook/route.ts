import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  mapPaddlePriceIdToPlan,
  verifyPaddleWebhookSignature,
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

export async function POST(request: Request) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET?.trim() || "";
  const rawBody = await request.text();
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
