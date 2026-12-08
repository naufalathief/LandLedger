import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, runInTransaction } from "@/lib/db";
import {
  mapPaddlePriceIdToPlan,
  verifyPaddleWebhookSignature,
  verifyWhopWebhookSignature,
} from "@/lib/billing";
import {
  hashPayload,
  processWhopEvent,
  type WhopWebhookPayload,
} from "@/lib/billing-ledger";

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

function deduplicatedResponse(provider: "whop" | "paddle") {
  return NextResponse.json({
    ok: true,
    deduplicated: true,
    duplicate: true,
    received: true,
    provider,
  });
}

async function handleWhopWebhook(request: Request, rawBody: string) {
  const secret = process.env.WHOP_WEBHOOK_SECRET?.trim() || "";
  const headerTimestamp = request.headers.get("webhook-timestamp");
  // Signature + replay window (> 300s stale timestamps rejected) — HTTP 401 on failure.
  const verification = verifyWhopWebhookSignature(
    rawBody,
    {
      webhookId: request.headers.get("webhook-id"),
      webhookTimestamp: headerTimestamp,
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

  const result = processWhopEvent(getDb(), {
    eventId,
    rawBody,
    payload,
    headerTimestamp,
  });

  if (result.deduplicated) {
    return deduplicatedResponse("whop");
  }

  return NextResponse.json({
    ok: true,
    received: true,
    provider: "whop",
    eventType: result.eventType,
    outcome: result.outcome,
    updatedPlan: result.updatedPlan,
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

  const userId = payload.data?.custom_data?.user_id;
  const subscriptionId = payload.data?.id ?? null;
  const customerId = payload.data?.customer_id ?? null;
  const priceId = payload.data?.items?.[0]?.price?.id ?? null;
  const status = payload.data?.status ?? "unknown";
  const now = new Date().toISOString();

  const deduplicated = runInTransaction(db, () => {
    const inserted = db
      .prepare(
        `INSERT OR IGNORE INTO billing_events (event_id, provider, event_type, payload_hash, processed_at, user_id, outcome)
         VALUES (?, 'paddle', ?, ?, ?, ?, NULL)`
      )
      .run(eventId, eventType, hashPayload(rawBody), now, userId ?? null);
    if (Number(inserted.changes) === 0) return true;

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
               subscription_status = ?, billing_updated_at = ?, updated_at = ?
           WHERE id = ?`
        ).run(targetPlan, customerId, subscriptionId, status, now, now, userId);
      } else if (eventType === "subscription.canceled") {
        db.prepare(
          `UPDATE users SET plan = 'free', subscription_status = ?, billing_updated_at = ?, updated_at = ? WHERE id = ?`
        ).run(status, now, now, userId);
        db.prepare(`UPDATE billing_events SET outcome = 'revoked' WHERE event_id = ?`).run(eventId);
      } else if (eventType === "subscription.past_due") {
        db.prepare(
          `UPDATE users SET subscription_status = ?, updated_at = ? WHERE id = ?`
        ).run(status, now, userId);
      }
    }
    return false;
  });

  if (deduplicated) {
    return deduplicatedResponse("paddle");
  }

  return NextResponse.json({ ok: true, received: true, eventType });
}
