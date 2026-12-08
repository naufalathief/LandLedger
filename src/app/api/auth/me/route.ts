import { NextResponse } from "next/server";
import { getCurrentUser, toPublicUser } from "@/lib/auth";
import { getEntitlements } from "@/lib/entitlements";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null, entitlements: getEntitlements("free") });
  }
  return NextResponse.json({
    user: toPublicUser(user),
    entitlements: getEntitlements(user.plan),
  });
}
