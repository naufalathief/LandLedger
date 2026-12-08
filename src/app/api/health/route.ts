import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getBillingConfigStatus } from "@/lib/billing";

export async function GET() {
  try {
    const db = getDb();
    db.prepare("SELECT 1").get();
    const billing = getBillingConfigStatus();
    return NextResponse.json({
      status: "ok",
      database: "connected",
      billingProvider: billing.provider,
      billingMode: billing.mode,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { status: "error", message: "Service health check failed." },
      { status: 500 }
    );
  }
}
