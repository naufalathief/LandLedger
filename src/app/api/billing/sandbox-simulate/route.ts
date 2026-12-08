import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getBillingConfigStatus } from "@/lib/billing";

const sandboxSchema = z.object({
  plan: z.enum(["free", "pro", "brand", "team"]),
});

/**
 * Local-only sandbox testing endpoint.
 * Explicitly disabled in production and whenever ALLOW_BILLING_SANDBOX !== "true".
 * Allows QA verification of entitlement boundaries without faking live checkout.
 */
export async function POST(request: Request) {
  const status = getBillingConfigStatus();
  if (!status.sandboxSimulationEnabled) {
    return NextResponse.json(
      { error: "Billing sandbox simulation is disabled in this environment." },
      { status: 403 }
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = sandboxSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid plan tier." }, { status: 400 });
  }

  const db = getDb();
  const now = new Date().toISOString();
  const subStatus = parsed.data.plan === "free" ? "inactive" : "sandbox_active";

  db.prepare(
    `UPDATE users SET plan = ?, subscription_status = ?, updated_at = ? WHERE id = ?`
  ).run(parsed.data.plan, subStatus, now, user.id);

  return NextResponse.json({
    simulated: true,
    plan: parsed.data.plan,
    subscriptionStatus: subStatus,
    notice:
      "SANDBOX ONLY: Plan changed locally for testing. Production upgrades require verified Paddle webhooks.",
  });
}
