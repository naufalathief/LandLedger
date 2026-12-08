import { NextResponse } from "next/server";
import { getDb, type DbUser } from "@/lib/db";
import { loginSchema } from "@/lib/validation";
import {
  buildSessionCookie,
  createSession,
  toPublicUser,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit({
    key: `auth:login:${ip}`,
    limit: 20,
    windowMs: 15 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait before trying again." },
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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const db = getDb();
  const user = db
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .get(email) as unknown as DbUser | undefined;

  if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const session = createSession(user.id);
  const response = NextResponse.json({ user: toPublicUser(user) });
  response.cookies.set(buildSessionCookie(session.token, session.expiresAt));
  return response;
}
