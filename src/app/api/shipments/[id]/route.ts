import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, rowToShipment, type DbShipmentRow } from "@/lib/db";
import { shipmentSchema } from "@/lib/validation";
import { checkShipmentSaveLimit } from "@/lib/entitlements";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM shipments WHERE id = ? AND user_id = ?`)
    .get(id, user.id) as unknown as DbShipmentRow | undefined;

  if (!row) {
    return NextResponse.json({ error: "Shipment not found." }, { status: 404 });
  }

  return NextResponse.json({ shipment: rowToShipment(row) });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();
  const existing = db
    .prepare(`SELECT id FROM shipments WHERE id = ? AND user_id = ?`)
    .get(id, user.id) as { id: string } | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Shipment not found." }, { status: 404 });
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

  const limitCheck = checkShipmentSaveLimit({
    plan: user.plan,
    existingShipmentCount: 1,
    isUpdatingExisting: true,
    skuCount: parsed.data.items.length,
  });

  if (!limitCheck.allowed) {
    return NextResponse.json(
      { error: limitCheck.message, code: limitCheck.code },
      { status: 403 }
    );
  }

  const s = parsed.data;
  const now = new Date().toISOString();

  db.prepare(
    `UPDATE shipments SET
      name = ?, supplier_name = ?, origin_country = ?, destination_country = ?, currency = ?,
      allocation_method = ?, freight_cost = ?, insurance_cost = ?, brokerage_cost = ?,
      port_drayage_cost = ?, other_shared_cost = ?, channel_preset = ?, payment_fee_pct = ?,
      payment_fee_fixed = ?, fulfillment_fee = ?, shipping_subsidy = ?, return_rate_pct = ?,
      blended_cac = ?, items_json = ?, updated_at = ?
     WHERE id = ? AND user_id = ?`
  ).run(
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
    id,
    user.id
  );

  const updated = db
    .prepare(`SELECT * FROM shipments WHERE id = ? AND user_id = ?`)
    .get(id, user.id) as unknown as DbShipmentRow;

  return NextResponse.json({ shipment: rowToShipment(updated) });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();
  const result = db
    .prepare(`DELETE FROM shipments WHERE id = ? AND user_id = ?`)
    .run(id, user.id);

  if (result.changes === 0) {
    return NextResponse.json({ error: "Shipment not found." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id });
}
