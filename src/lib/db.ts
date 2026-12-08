import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import type { PlanTier } from "./entitlements";
import type { ShipmentInput } from "./calculations";

export interface DbUser {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  plan: PlanTier;
  paddle_customer_id: string | null;
  paddle_subscription_id: string | null;
  subscription_status: string;
  created_at: string;
  updated_at: string;
}

export interface DbShipmentRow {
  id: string;
  user_id: string;
  name: string;
  supplier_name: string;
  origin_country: string;
  destination_country: string;
  currency: string;
  allocation_method: string;
  freight_cost: number;
  insurance_cost: number;
  brokerage_cost: number;
  port_drayage_cost: number;
  other_shared_cost: number;
  channel_preset: string;
  payment_fee_pct: number;
  payment_fee_fixed: number;
  fulfillment_fee: number;
  shipping_subsidy: number;
  return_rate_pct: number;
  blended_cac: number;
  items_json: string;
  created_at: string;
  updated_at: string;
}

let dbInstance: DatabaseSync | null = null;
let currentDbPath: string | null = null;

function resolveDbPath(): string {
  const configured = process.env.DATABASE_PATH?.trim();
  if (configured) return configured;
  return path.join(process.cwd(), "data", "landedledger.db");
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'brand', 'team')),
      paddle_customer_id TEXT,
      paddle_subscription_id TEXT,
      subscription_status TEXT NOT NULL DEFAULT 'inactive',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);
    CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS shipments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      supplier_name TEXT NOT NULL DEFAULT '',
      origin_country TEXT NOT NULL DEFAULT 'China',
      destination_country TEXT NOT NULL DEFAULT 'United States',
      currency TEXT NOT NULL DEFAULT 'USD',
      allocation_method TEXT NOT NULL DEFAULT 'weight',
      freight_cost REAL NOT NULL DEFAULT 0,
      insurance_cost REAL NOT NULL DEFAULT 0,
      brokerage_cost REAL NOT NULL DEFAULT 0,
      port_drayage_cost REAL NOT NULL DEFAULT 0,
      other_shared_cost REAL NOT NULL DEFAULT 0,
      channel_preset TEXT NOT NULL DEFAULT 'shopify_payments',
      payment_fee_pct REAL NOT NULL DEFAULT 2.9,
      payment_fee_fixed REAL NOT NULL DEFAULT 0.3,
      fulfillment_fee REAL NOT NULL DEFAULT 3.75,
      shipping_subsidy REAL NOT NULL DEFAULT 2.5,
      return_rate_pct REAL NOT NULL DEFAULT 6.0,
      blended_cac REAL NOT NULL DEFAULT 14.0,
      items_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_shipments_user_id ON shipments(user_id);

    CREATE TABLE IF NOT EXISTS billing_events (
      id TEXT PRIMARY KEY,
      provider_event_id TEXT NOT NULL UNIQUE,
      event_type TEXT NOT NULL,
      user_id TEXT,
      payload_summary TEXT,
      processed_at TEXT NOT NULL
    );
  `);

  // Idempotent migration: widen legacy users.plan CHECK constraint to include 'team'
  const usersTable = db
    .prepare(`SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'`)
    .get() as { sql?: string } | undefined;
  if (usersTable?.sql && !usersTable.sql.includes("'team'")) {
    db.exec(`
      PRAGMA foreign_keys = OFF;
      BEGIN TRANSACTION;
      CREATE TABLE users_new (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'brand', 'team')),
        paddle_customer_id TEXT,
        paddle_subscription_id TEXT,
        subscription_status TEXT NOT NULL DEFAULT 'inactive',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      INSERT INTO users_new (
        id, email, password_hash, name, plan,
        paddle_customer_id, paddle_subscription_id, subscription_status,
        created_at, updated_at
      )
      SELECT
        id, email, password_hash, name, plan,
        paddle_customer_id, paddle_subscription_id, subscription_status,
        created_at, updated_at
      FROM users;
      DROP TABLE users;
      ALTER TABLE users_new RENAME TO users;
      COMMIT;
      PRAGMA foreign_keys = ON;
    `);
  }
}

export function getDb(): DatabaseSync {
  const targetPath = resolveDbPath();
  if (dbInstance && currentDbPath === targetPath) {
    return dbInstance;
  }
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore close errors during test path switch
    }
  }
  if (targetPath !== ":memory:") {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
  const db = new DatabaseSync(targetPath);
  initSchema(db);
  dbInstance = db;
  currentDbPath = targetPath;
  return db;
}

export function resetDbForTests(): void {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore
    }
  }
  dbInstance = null;
  currentDbPath = null;
}

export function rowToShipment(
  row: DbShipmentRow
): ShipmentInput & { id: string; createdAt: string; updatedAt: string } {
  let items = [];
  try {
    items = JSON.parse(row.items_json);
  } catch {
    items = [];
  }
  return {
    id: row.id,
    name: row.name,
    supplierName: row.supplier_name,
    originCountry: row.origin_country,
    destinationCountry: row.destination_country,
    currency: row.currency,
    allocationMethod: row.allocation_method as ShipmentInput["allocationMethod"],
    freightCost: row.freight_cost,
    insuranceCost: row.insurance_cost,
    brokerageCost: row.brokerage_cost,
    portDrayageCost: row.port_drayage_cost,
    otherSharedCost: row.other_shared_cost,
    channelPreset: row.channel_preset,
    paymentFeePct: row.payment_fee_pct,
    paymentFeeFixed: row.payment_fee_fixed,
    fulfillmentFee: row.fulfillment_fee,
    shippingSubsidy: row.shipping_subsidy,
    returnRatePct: row.return_rate_pct,
    blendedCac: row.blended_cac,
    items,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
