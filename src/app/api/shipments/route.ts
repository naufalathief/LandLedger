import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, rowToShipment, type DbShipmentRow } from "@/lib/db";
import { shipmentSchema } from "@/lib/validation";
import { checkShipmentSaveLimit } from "@/lib/entitlements";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM shipments WHERE user_id = ? ORDER BY updated_at DESC`
    )
    .all(user.id) as unknown as DbShipmentRow[];

  return NextResponse.json({
    shipments: rows.map(rowToShipment),
  });
}

export async function POST(request: Request) {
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

  const parsed = shipmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid shipment data.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const db = getDb();
  const countRow = db
    .prepare(`SELECT COUNT(*) AS cnt FROM shipments WHERE user_id = ?`)
    .get(user.id) as { cnt: number };

  const limitCheck = checkShipmentSaveLimit({
    plan: user.plan,
    existingShipmentCount: Number(countRow?.cnt ?? 0),
    isUpdatingExisting: false,
    skuCount: parsed.data.items.length,
  });

  if (!limitCheck.allowed) {
    return NextResponse.json(
      { error: limitCheck.message, code: limitCheck.code },
      { status: 403 }
    );
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const s = parsed.data;

  db.prepare(
    `INSERT INTO shipments (
      id, user_id, name, supplier_name, origin_country, destination_country, currency,
      allocation_method, freight_cost, insurance_cost, brokerage_cost, port_drayage_cost,
      other_shared_cost, channel_preset, payment_fee_pct, payment_fee_fixed, fulfillment_fee,
      shipping_subsidy, return_rate_pct, blended_cac, items_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    user.id,
    s.name,
    s.supplierName,
    s.originCountry,
    s.destinationCountry,
    s.currency,
    s.allocationMethod,
    s.freightCost,
    s.insuranceCost,
    s.brokerageCost,
    s.portDrayageCost,
    s.otherSharedCost,
    s.channelPreset,
    s.paymentFeePct,
    s.paymentFeeFixed,
    s.fulfillmentFee,
    s.shippingSubsidy,
    s.returnRatePct,
    s.blendedCac,
    JSON.stringify(s.items),
    now,
    now
  );

  const created = db
    .prepare(`SELECT * FROM shipments WHERE id = ? AND user_id = ?`)
    .get(id, user.id) as unknown as DbShipmentRow;

  return NextResponse.json({ shipment: rowToShipment(created) }, { status: 201 });
}
