import { NextResponse } from "next/server";
import { getBillingConfigStatus } from "@/lib/billing";
import { getCurrentUser } from "@/lib/auth";
import { getEntitlements, PLAN_ENTITLEMENTS } from "@/lib/entitlements";

export async function GET() {
  const user = await getCurrentUser();
  const config = getBillingConfigStatus();

  return NextResponse.json({
    billing: config,
    currentPlan: user?.plan ?? "free",
    subscriptionStatus: user?.subscription_status ?? "inactive",
    entitlements: getEntitlements(user?.plan),
    plans: PLAN_ENTITLEMENTS,
  });
}
