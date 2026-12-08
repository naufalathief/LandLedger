import crypto from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { runInTransaction, type DbPendingEntitlement } from "./db";
import type { PlanTier } from "./entitlements";
import { mapWhopPlanIdToTier, normalizeBillingEmail } from "./billing";

/** Whop events that grant / renew a paid tier. */
export const WHOP_GRANT_EVENTS = new Set([
  "payment.succeeded",
  "membership.went_valid",
  "membership.activated",
]);

/** Natural membership expiry — subject to out-of-order protection. */
export const WHOP_INVALIDATE_EVENTS = new Set([
  "membership.went_invalid",
  "membership.deactivated",
]);

/** Refund, dispute/chargeback & cancellation — immediate revocation to `free`. */
export const WHOP_REVOKE_EVENTS = new Set([
  "refund.created",
  "refund.updated",
  "payment.refunded",
  "dispute.created",
  "dispute.updated",
  "payment.disputed",
  "payment.chargeback",
  "chargeback.created",
  "membership.cancelled",
  "membership.canceled",
]);

export type BillingOutcome =
  | "granted"
  | "revoked"
  | "expired"
  | "pending_unclaimed"
  | "pending_cleared"
  | "ignored_out_of_order"
  | "ignored_stale_membership"
  | "ignored_unmapped_plan"
  | "ignored_no_email"
  | "ignored_unknown_event";

/** Outcomes surfaced as billing alerts in `/studio`. */
export const ALERT_OUTCOMES: BillingOutcome[] = [
  "revoked",
  "pending_unclaimed",
  "ignored_out_of_order",
  "ignored_stale_membership",
  "ignored_unmapped_plan",
];

export interface WhopWebhookPayload {
  id?: string;
  type?: string;
  action?: string;
  timestamp?: string | number;
  created_at?: string | number;
  data?: {
    id?: string;
    status?: string;
    plan_id?: string;
    variant_id?: string;
    email?: string;
    membership_id?: string;
    created_at?: string | number;
    updated_at?: string | number;
    plan?: { id?: string };
    membership?: { id?: string };
    user?: { id?: string; email?: string };
    customer?: { id?: string; email?: string };
    member?: { id?: string; email?: string };
    line_items?: Array<{ plan_id?: string }>;
  };
}

export interface ProcessResult {
  deduplicated: boolean;
  outcome: BillingOutcome | null;
  updatedPlan: PlanTier | null;
  eventType: string;
}

export function hashPayload(rawBody: string): string {
  return crypto.createHash("sha256").update(rawBody).digest("hex");
}

function toEpochMs(value: string | number | undefined | null): number | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "number" || /^\d+$/.test(String(value))) {
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return n < 1e12 ? n * 1000 : n; // seconds vs milliseconds
  }
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : null;
}

/** Event occurrence time: payload timestamps first, then `webhook-timestamp`, then now. */
export function resolveEventTimeMs(
  payload: WhopWebhookPayload,
  headerTimestamp: string | null
): number {
  return (
    toEpochMs(payload.timestamp) ??
    toEpochMs(payload.created_at) ??
    toEpochMs(payload.data?.updated_at) ??
    toEpochMs(payload.data?.created_at) ??
    toEpochMs(headerTimestamp) ??
    Date.now()
  );
}

export function extractMembershipId(payload: WhopWebhookPayload, eventType: string): string | null {
  const explicit = payload.data?.membership_id || payload.data?.membership?.id;
  if (explicit) return explicit;
  // For membership.* events the data object IS the membership.
  if (eventType.startsWith("membership.") && payload.data?.id) return payload.data.id;
  return null;
}

/**
 * Atomically records + applies a verified Whop webhook event.
 * Dedupe (`INSERT OR IGNORE` on `billing_events.event_id`) and the user/pending mutation
 * happen inside ONE `BEGIN IMMEDIATE` transaction, so retries never mutate state twice.
 */
export function processWhopEvent(
  db: DatabaseSync,
  params: {
    eventId: string;
    rawBody: string;
    payload: WhopWebhookPayload;
    headerTimestamp: string | null;
  }
): ProcessResult {
  const { eventId, rawBody, payload, headerTimestamp } = params;
  const eventType = (payload.type || payload.action || "unknown").trim();
  const nowIso = new Date().toISOString();
  const eventTimeMs = resolveEventTimeMs(payload, headerTimestamp);
  const eventTimeIso = new Date(eventTimeMs).toISOString();
  const email = normalizeBillingEmail(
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
  const membershipId = extractMembershipId(payload, eventType);

  return runInTransaction(db, () => {
    const inserted = db
      .prepare(
        `INSERT OR IGNORE INTO billing_events (event_id, provider, event_type, payload_hash, processed_at)
         VALUES (?, 'whop', ?, ?, ?)`
      )
      .run(eventId, eventType, hashPayload(rawBody), nowIso);

    if (Number(inserted.changes) === 0) {
      return { deduplicated: true, outcome: null, updatedPlan: null, eventType };
    }

    let outcome: BillingOutcome;
    let updatedPlan: PlanTier | null = null;
    let userId: string | null = null;

    const isGrant = WHOP_GRANT_EVENTS.has(eventType);
    const isInvalidate = WHOP_INVALIDATE_EVENTS.has(eventType);
    const isRevoke = WHOP_REVOKE_EVENTS.has(eventType);

    if (!isGrant && !isInvalidate && !isRevoke) {
      outcome = "ignored_unknown_event";
    } else if (!email) {
      outcome = "ignored_no_email";
    } else {
      const user = db
        .prepare(
          `SELECT id, plan, billing_updated_at, whop_membership_id
           FROM users WHERE LOWER(TRIM(email)) = ?`
        )
        .get(email) as
        | {
            id: string;
            plan: PlanTier;
            billing_updated_at: string | null;
            whop_membership_id: string | null;
          }
        | undefined;

      if (!user) {
        outcome = applyToPendingEntitlement(db, {
          email,
          eventId,
          planId,
          membershipId,
          isGrant,
          nowIso,
        });
      } else {
        userId = user.id;
        const lastMs = user.billing_updated_at ? Date.parse(user.billing_updated_at) : NaN;
        const isOlderThanState = Number.isFinite(lastMs) && eventTimeMs < lastMs;
        const isOtherMembership =
          user.plan !== "free" &&
          Boolean(user.whop_membership_id) &&
          Boolean(membershipId) &&
          membershipId !== user.whop_membership_id;

        if (isGrant) {
          const targetPlan = mapWhopPlanIdToTier(planId);
          if (targetPlan === "free") {
            outcome = "ignored_unmapped_plan";
          } else if (isOlderThanState) {
            outcome = "ignored_out_of_order";
          } else {
            db.prepare(
              `UPDATE users
               SET plan = ?, subscription_status = 'active',
                   whop_membership_id = COALESCE(?, whop_membership_id),
                   billing_updated_at = ?, updated_at = ?
               WHERE id = ?`
            ).run(targetPlan, membershipId, eventTimeIso, nowIso, user.id);
            updatedPlan = targetPlan;
            outcome = "granted";
          }
        } else if (isInvalidate && (isOlderThanState || isOtherMembership)) {
          outcome = isOtherMembership ? "ignored_stale_membership" : "ignored_out_of_order";
        } else if (isRevoke && isOtherMembership) {
          outcome = "ignored_stale_membership";
        } else {
          const status = isRevoke ? "revoked" : "inactive";
          db.prepare(
            `UPDATE users
             SET plan = 'free', subscription_status = ?,
                 billing_updated_at = ?, updated_at = ?
             WHERE id = ?`
          ).run(status, isRevoke ? maxIso(eventTimeIso, user.billing_updated_at) : eventTimeIso, nowIso, user.id);
          updatedPlan = "free";
          outcome = isRevoke ? "revoked" : "expired";
        }
      }
    }

    db.prepare(`UPDATE billing_events SET user_id = ?, outcome = ? WHERE event_id = ?`).run(
      userId,
      outcome,
      eventId
    );

    return { deduplicated: false, outcome, updatedPlan, eventType };
  });
}

function maxIso(a: string, b: string | null): string {
  if (!b) return a;
  return Date.parse(b) > Date.parse(a) ? b : a;
}

function applyToPendingEntitlement(
  db: DatabaseSync,
  params: {
    email: string;
    eventId: string;
    planId: string | null;
    membershipId: string | null;
    isGrant: boolean;
    nowIso: string;
  }
): BillingOutcome {
  if (params.isGrant) {
    const tier = mapWhopPlanIdToTier(params.planId);
    if (tier === "free") return "ignored_unmapped_plan";
    db.prepare(
      `INSERT INTO pending_entitlements (email, tier, membership_id, event_id, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET
         tier = excluded.tier,
         membership_id = COALESCE(excluded.membership_id, pending_entitlements.membership_id),
         event_id = excluded.event_id,
         created_at = excluded.created_at`
    ).run(params.email, tier, params.membershipId, params.eventId, params.nowIso);
    return "pending_unclaimed";
  }

  // Refund / dispute / expiry before the buyer ever registered → drop the unclaimed grant.
  const pending = db
    .prepare(`SELECT membership_id FROM pending_entitlements WHERE email = ?`)
    .get(params.email) as { membership_id: string | null } | undefined;
  if (!pending) return "pending_cleared";
  if (
    params.membershipId &&
    pending.membership_id &&
    params.membershipId !== pending.membership_id
  ) {
    return "ignored_stale_membership";
  }
  db.prepare(`DELETE FROM pending_entitlements WHERE email = ?`).run(params.email);
  return "pending_cleared";
}

/** Applies an unclaimed paid entitlement to a user (caller controls the transaction). */
function applyPendingRow(db: DatabaseSync, userId: string, row: DbPendingEntitlement): PlanTier {
  const nowIso = new Date().toISOString();
  db.prepare(
    `UPDATE users
     SET plan = ?, subscription_status = 'active',
         whop_membership_id = COALESCE(?, whop_membership_id),
         billing_updated_at = ?, updated_at = ?
     WHERE id = ?`
  ).run(row.tier, row.membership_id, row.created_at, nowIso, userId);
  db.prepare(`DELETE FROM pending_entitlements WHERE email = ?`).run(row.email);
  return row.tier;
}

/**
 * Auto-provisions a pending paid entitlement whose email matches the (new) user.
 * Must be called inside an open transaction (e.g. alongside the signup INSERT).
 */
export function claimPendingEntitlementByEmail(
  db: DatabaseSync,
  userId: string,
  email: string
): PlanTier | null {
  const normalized = normalizeBillingEmail(email);
  if (!normalized) return null;
  const row = db
    .prepare(`SELECT * FROM pending_entitlements WHERE email = ?`)
    .get(normalized) as DbPendingEntitlement | undefined;
  if (!row) return null;
  return applyPendingRow(db, userId, row);
}

/**
 * Email-mismatch claim: the signed-in user proves ownership of a purchase made with a
 * different email by supplying BOTH the purchase email and its Whop membership ID.
 */
export function claimPendingEntitlementWithProof(
  db: DatabaseSync,
  userId: string,
  purchaseEmail: string,
  membershipId: string
): { ok: true; tier: PlanTier } | { ok: false; reason: string } {
  const normalized = normalizeBillingEmail(purchaseEmail);
  const proof = membershipId.trim();
  if (!normalized || !proof) {
    return { ok: false, reason: "Purchase email and Whop membership ID are required." };
  }
  return runInTransaction(db, () => {
    const row = db
      .prepare(`SELECT * FROM pending_entitlements WHERE email = ?`)
      .get(normalized) as DbPendingEntitlement | undefined;
    if (!row || !row.membership_id) {
      return { ok: false as const, reason: "No unclaimed purchase matches these details." };
    }
    const a = Buffer.from(row.membership_id, "utf8");
    const b = Buffer.from(proof, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { ok: false as const, reason: "No unclaimed purchase matches these details." };
    }
    return { ok: true as const, tier: applyPendingRow(db, userId, row) };
  });
}

export interface BillingAlert {
  eventId: string;
  eventType: string;
  outcome: string;
  processedAt: string;
}

/** Recent revocations / ignored stale events / unclaimed purchases for `/studio` (no PII). */
export function getRecentBillingAlerts(db: DatabaseSync, limit = 8): BillingAlert[] {
  const placeholders = ALERT_OUTCOMES.map(() => "?").join(", ");
  const rows = db
    .prepare(
      `SELECT event_id, event_type, outcome, processed_at FROM billing_events
       WHERE outcome IN (${placeholders})
       ORDER BY processed_at DESC LIMIT ?`
    )
    .all(...ALERT_OUTCOMES, limit) as Array<{
    event_id: string;
    event_type: string;
    outcome: string;
    processed_at: string;
  }>;
  return rows.map((r) => ({
    eventId: r.event_id,
    eventType: r.event_type,
    outcome: r.outcome,
    processedAt: r.processed_at,
  }));
}

export function countPendingEntitlements(db: DatabaseSync): number {
  const row = db.prepare(`SELECT COUNT(*) AS n FROM pending_entitlements`).get() as
    | { n: number }
    | undefined;
  return Number(row?.n ?? 0);
}
