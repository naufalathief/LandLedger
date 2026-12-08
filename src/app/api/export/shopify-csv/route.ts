import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getEntitlements } from "@/lib/entitlements";
import { exportCsvSchema } from "@/lib/validation";
import {
  calculateShipment,
  DEFAULT_SCENARIO,
  generateFullLedgerCsv,
  generateShopifyCostCsv,
} from "@/lib/calculations";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to export Shopify and Ledger CSV reports." },
      { status: 401 }
    );
  }

  const entitlements = getEntitlements(user.plan);
  if (!entitlements.canExportCsv) {
    return NextResponse.json(
      {
        error:
          "CSV export requires a Pro ($19/mo) or Brand ($49/mo) subscription.",
        code: "CSV_EXPORT_REQUIRES_PRO",
      },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = exportCsvSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid export payload." },
      { status: 400 }
    );
  }

  const { shipment, format, scenario } = parsed.data;
  const calc = calculateShipment(shipment, scenario ?? DEFAULT_SCENARIO);
  const csv =
    format === "ledger"
      ? generateFullLedgerCsv(shipment, calc)
      : generateShopifyCostCsv(shipment, calc);

  const safeSlug =
    shipment.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48) || "shipment";

  const filename =
    format === "ledger"
      ? `landedledger-report-${safeSlug}.csv`
      : `shopify-cost-per-item-${safeSlug}.csv`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
