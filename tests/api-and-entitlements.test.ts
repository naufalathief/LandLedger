import crypto from "node:crypto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getDb, resetDbForTests } from "@/lib/db";
import {
  createSession,
  deleteSessionByToken,
  getUserBySessionToken,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { checkShipmentSaveLimit } from "@/lib/entitlements";
import { verifyPaddleWebhookSignature } from "@/lib/billing";
import { shipmentSchema } from "@/lib/validation";
import { SAMPLE_SHIPMENT } from "@/lib/sample-data";

describe("Auth, DB Persistence, Entitlements & Billing Security", () => {
  beforeEach(() => {
    process.env.DATABASE_PATH = ":memory:";
    resetDbForTests();
  });

  afterEach(() => {
    resetDbForTests();
  });

  it("hashes passwords with scrypt and verifies timing-safely", () => {
    const hash = hashPassword("StrongPass!2026");
    expect(hash).not.toContain("StrongPass!2026");
    expect(verifyPassword("StrongPass!2026", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);
  });

  it("creates, looks up, and revokes database sessions", () => {
    const db = getDb();
    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO users (id, email, password_hash, name, plan, subscription_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'free', 'inactive', ?, ?)`
    ).run(userId, "test@brand.co", hashPassword("password123"), "Test User", now, now);

    const session = createSession(userId);
    const found = getUserBySessionToken(session.token);
    expect(found?.id).toBe(userId);
    expect(found?.plan).toBe("free");

    deleteSessionByToken(session.token);
    expect(getUserBySessionToken(session.token)).toBeNull();
  });

  it("enforces Free vs Pro shipment and SKU limits server-side", () => {
    expect(
      checkShipmentSaveLimit({
        plan: "free",
        existingShipmentCount: 0,
        isUpdatingExisting: false,
        skuCount: 3,
      }).allowed
    ).toBe(true);

    const blockedShipment = checkShipmentSaveLimit({
      plan: "free",
      existingShipmentCount: 1,
      isUpdatingExisting: false,
      skuCount: 2,
    });
    expect(blockedShipment.allowed).toBe(false);

    const blockedSkus = checkShipmentSaveLimit({
      plan: "free",
      existingShipmentCount: 0,
      isUpdatingExisting: false,
      skuCount: 4,
    });
    expect(blockedSkus.allowed).toBe(false);

    expect(
      checkShipmentSaveLimit({
        plan: "pro",
        existingShipmentCount: 25,
        isUpdatingExisting: false,
        skuCount: 50,
      }).allowed
    ).toBe(true);
  });

  it("verifies valid Paddle HMAC-SHA256 webhook signatures and rejects forged or stale ones", () => {
    const secret = "pdl_ntfset_test_secret_12345";
    const body = JSON.stringify({ event_id: "evt_1", event_type: "subscription.activated" });
    const now = 1_750_000_000;
    const sig = crypto
      .createHmac("sha256", secret)
      .update(`${now}:${body}`)
      .digest("hex");

    const validResult = verifyPaddleWebhookSignature(
      body,
      `ts=${now};h1=${sig}`,
      secret,
      now + 10
    );
    expect(validResult.valid).toBe(true);

    const tamperedResult = verifyPaddleWebhookSignature(
      body + " ",
      `ts=${now};h1=${sig}`,
      secret,
      now + 10
    );
    expect(tamperedResult.valid).toBe(false);

    const staleResult = verifyPaddleWebhookSignature(
      body,
      `ts=${now - 600};h1=${sig}`,
      secret,
      now
    );
    expect(staleResult.valid).toBe(false);
  });

  it("rejects invalid shipment payloads via Zod schema", () => {
    const valid = shipmentSchema.safeParse(SAMPLE_SHIPMENT);
    expect(valid.success).toBe(true);

    const negativeFreight = shipmentSchema.safeParse({
      ...SAMPLE_SHIPMENT,
      freightCost: -500,
    });
    expect(negativeFreight.success).toBe(false);

    const emptyItems = shipmentSchema.safeParse({
      ...SAMPLE_SHIPMENT,
      items: [],
    });
    expect(emptyItems.success).toBe(false);
  });
});
