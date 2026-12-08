import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, runInTransaction, type DbUser } from "@/lib/db";
import { claimPendingEntitlementByEmail } from "@/lib/billing-ledger";
import { signupSchema } from "@/lib/validation";
import {
  buildSessionCookie,
  createSession,
  hashPassword,
  toPublicUser,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit({
    key: `auth:signup:${ip}`,
    limit: 15,
    windowMs: 15 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid registration details.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const db = getDb();
  const existing = db
    .prepare(`SELECT id FROM users WHERE email = ?`)
    .get(email) as { id: string } | undefined;

  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const passwordHash = hashPassword(parsed.data.password);

  // T-010: auto-provision any paid Whop purchase made with this email before signup.
  const claimedTier = runInTransaction(db, () => {
    db.prepare(
      `INSERT INTO users (id, email, password_hash, name, plan, subscription_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'free', 'inactive', ?, ?)`
    ).run(id, email, passwordHash, parsed.data.name, now, now);
    return claimPendingEntitlementByEmail(db, id, email);
  });

  const created = db
    .prepare(`SELECT * FROM users WHERE id = ?`)
    .get(id) as unknown as DbUser;

  const session = createSession(id);
  const response = NextResponse.json(
    { user: toPublicUser(created), claimedTier },
    { status: 201 }
  );
  response.cookies.set(buildSessionCookie(session.token, session.expiresAt));
  return response;
}
