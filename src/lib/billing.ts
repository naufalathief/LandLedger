import crypto from "node:crypto";
import type { PlanTier } from "./entitlements";

export interface BillingConfigStatus {
  provider: "paddle";
  mode: "live" | "sandbox" | "unconfigured";
  webhookConfigured: boolean;
  sandboxSimulationEnabled: boolean;
  missingEnvVars: string[];
}

export function getBillingConfigStatus(): BillingConfigStatus {
  const apiKey = process.env.PADDLE_API_KEY?.trim() || "";
  const webhookSecret = process.env.PADDLE_WEBHOOK_SECRET?.trim() || "";
  const proMonthly = process.env.PADDLE_PRICE_ID_PRO_MONTHLY?.trim() || "";
  const envMode = (process.env.PADDLE_ENV || "sandbox").toLowerCase();

  const missing: string[] = [];
  if (!apiKey) missing.push("PADDLE_API_KEY");
  if (!webhookSecret) missing.push("PADDLE_WEBHOOK_SECRET");
  if (!proMonthly) missing.push("PADDLE_PRICE_ID_PRO_MONTHLY");

  const isConfigured = Boolean(apiKey && proMonthly);
  const mode: BillingConfigStatus["mode"] = !isConfigured
    ? "unconfigured"
    : envMode === "live"
      ? "live"
      : "sandbox";

  const sandboxSimulationEnabled =
    process.env.ALLOW_BILLING_SANDBOX === "true" &&
    process.env.NODE_ENV !== "production";

  return {
    provider: "paddle",
    mode,
    webhookConfigured: Boolean(webhookSecret),
    sandboxSimulationEnabled,
    missingEnvVars: missing,
  };
}

export function getPriceIdForPlan(
  plan: "pro" | "brand",
  interval: "month" | "year"
): string | null {
  if (plan === "pro" && interval === "month") {
    return process.env.PADDLE_PRICE_ID_PRO_MONTHLY?.trim() || null;
  }
  if (plan === "pro" && interval === "year") {
    return process.env.PADDLE_PRICE_ID_PRO_ANNUAL?.trim() || null;
  }
  if (plan === "brand" && interval === "month") {
    return process.env.PADDLE_PRICE_ID_BRAND_MONTHLY?.trim() || null;
  }
  if (plan === "brand" && interval === "year") {
    return process.env.PADDLE_PRICE_ID_BRAND_ANNUAL?.trim() || null;
  }
  return null;
}

export function mapPaddlePriceIdToPlan(priceId: string | undefined | null): PlanTier {
  if (!priceId) return "free";
  const brandIds = [
    process.env.PADDLE_PRICE_ID_BRAND_MONTHLY?.trim(),
    process.env.PADDLE_PRICE_ID_BRAND_ANNUAL?.trim(),
  ].filter(Boolean);
  if (brandIds.includes(priceId)) return "brand";

  const proIds = [
    process.env.PADDLE_PRICE_ID_PRO_MONTHLY?.trim(),
    process.env.PADDLE_PRICE_ID_PRO_ANNUAL?.trim(),
  ].filter(Boolean);
  if (proIds.includes(priceId)) return "pro";

  return "free";
}

/**
 * Verifies Paddle Billing webhook signature header (`ts=...;h1=...`)
 * using HMAC-SHA256 and timing-safe comparison.
 */
export function verifyPaddleWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  nowUnixSeconds: number = Math.floor(Date.now() / 1000),
  maxAgeSeconds: number = 300
): { valid: boolean; reason?: string } {
  if (!secret) {
    return { valid: false, reason: "Webhook secret is not configured." };
  }
  if (!signatureHeader) {
    return { valid: false, reason: "Missing Paddle-Signature header." };
  }

  const parts = signatureHeader.split(";").map((p) => p.trim());
  let ts = "";
  const hashes: string[] = [];

  for (const part of parts) {
    const [key, val] = part.split("=");
    if (key === "ts" && val) ts = val;
    if (key === "h1" && val) hashes.push(val);
  }

  if (!ts || hashes.length === 0) {
    return { valid: false, reason: "Malformed Paddle-Signature header." };
  }

  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum) || Math.abs(nowUnixSeconds - tsNum) > maxAgeSeconds) {
    return { valid: false, reason: "Webhook timestamp outside allowed window." };
  }

  const signedPayload = `${ts}:${rawBody}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(signedPayload)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "hex");

  for (const candidate of hashes) {
    if (candidate.length !== expected.length) continue;
    try {
      const candidateBuf = Buffer.from(candidate, "hex");
      if (
        candidateBuf.length === expectedBuf.length &&
        crypto.timingSafeEqual(candidateBuf, expectedBuf)
      ) {
        return { valid: true };
      }
    } catch {
      continue;
    }
  }

  return { valid: false, reason: "Signature mismatch." };
}

export async function createPaddleCheckoutTransaction(params: {
  userId: string;
  userEmail: string;
  plan: "pro" | "brand";
  interval: "month" | "year";
}): Promise<
  | { status: "ready"; checkoutUrl: string; transactionId: string; mode: "live" | "sandbox" }
  | { status: "unconfigured"; message: string; missingEnvVars: string[] }
  | { status: "error"; message: string }
> {
  const config = getBillingConfigStatus();
  const priceId = getPriceIdForPlan(params.plan, params.interval);

  if (config.mode === "unconfigured" || !priceId) {
    return {
      status: "unconfigured",
      message:
        "Live Paddle payment credentials are not configured in this environment. Configure PADDLE_API_KEY, PADDLE_WEBHOOK_SECRET, and Paddle Price IDs in your environment variables to enable live checkout.",
      missingEnvVars: priceId
        ? config.missingEnvVars
        : [...new Set([...config.missingEnvVars, `PADDLE_PRICE_ID_${params.plan.toUpperCase()}_${params.interval === "year" ? "ANNUAL" : "MONTHLY"}`])],
    };
  }

  const apiBase =
    config.mode === "live"
      ? "https://api.paddle.com"
      : "https://sandbox-api.paddle.com";

  try {
    const response = await fetch(`${apiBase}/transactions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PADDLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items: [{ price_id: priceId, quantity: 1 }],
        custom_data: {
          user_id: params.userId,
          requested_plan: params.plan,
          billing_interval: params.interval,
        },
      }),
    });

    if (!response.ok) {
      return {
        status: "error",
        message: "Payment provider declined to create a checkout session. Please verify your Paddle configuration.",
      };
    }

    const data = (await response.json()) as {
      data?: { id?: string; checkout?: { url?: string } };
    };

    const checkoutUrl = data?.data?.checkout?.url;
    const transactionId = data?.data?.id;
    if (!checkoutUrl || !transactionId) {
      return {
        status: "error",
        message: "Paddle returned an incomplete checkout response.",
      };
    }

    return {
      status: "ready",
      checkoutUrl,
      transactionId,
      mode: config.mode,
    };
  } catch {
    return {
      status: "error",
      message: "Unable to reach Paddle checkout API right now.",
    };
  }
}
