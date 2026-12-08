import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { claimPendingEntitlementWithProof } from "@/lib/billing-ledger";

const claimSchema = z.object({
  email: z.string().trim().email().max(254),
  membershipId: z.string().trim().min(3).max(128),
});

/**
 * Claim Purchase (email mismatch): a signed-in user links a Whop purchase made with a
 * different email by proving BOTH the purchase email and the Whop membership ID.
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit({
    key: `billing:claim:${ip}`,
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many claim attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to claim your purchase." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = claimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter the purchase email and your Whop membership ID." },
      { status: 400 }
    );
  }

  const result = claimPendingEntitlementWithProof(
    getDb(),
    user.id,
    parsed.data.email,
    parsed.data.membershipId
  );
  if (!result.ok) {
    return NextResponse.json({ error: result.reason }, { status: 404 });
  }
  return NextResponse.json({ ok: true, tier: result.tier });
}
