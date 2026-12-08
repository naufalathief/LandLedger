"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, CheckCircle2, ShieldCheck } from "lucide-react";

interface WhopCheckoutUrls {
  proMonthly: string | null;
  proAnnual: string | null;
  teamMonthly: string | null;
  teamAnnual: string | null;
}

interface BillingStatusResponse {
  billing: {
    provider: "whop" | "paddle";
    mode: "live" | "sandbox" | "unconfigured";
    webhookConfigured: boolean;
    sandboxSimulationEnabled: boolean;
    missingEnvVars: string[];
    checkoutUrls?: WhopCheckoutUrls;
  };
  currentPlan: "free" | "pro" | "brand" | "team";
  subscriptionStatus: string;
}

function appendEmailPrefill(baseUrl: string | null, email: string | null): string | null {
  if (!baseUrl) return null;
  const trimmed = baseUrl.trim();
  if (!trimmed) return null;
  if (!email) return trimmed;
  try {
    const parsed = new URL(trimmed);
    parsed.searchParams.set("email", email.trim().toLowerCase());
    return parsed.toString();
  } catch {
    const sep = trimmed.includes("?") ? "&" : "?";
    return `${trimmed}${sep}email=${encodeURIComponent(email.trim().toLowerCase())}`;
  }
}

export function PricingClient() {
  const [interval, setInterval] = useState<"month" | "year">("month");
  const [statusData, setStatusData] = useState<BillingStatusResponse | null>(null);
  const [userLoggedIn, setUserLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  // Double-click / double-buy lock: set synchronously on the first checkout click.
  const checkoutLockRef = useRef(false);
  const [checkoutLocked, setCheckoutLocked] = useState(false);
  const [notice, setNotice] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);

  async function refreshStatus() {
    try {
      const [bRes, mRes] = await Promise.all([
        fetch("/api/billing/status", { cache: "no-store" }),
        fetch("/api/auth/me", { cache: "no-store" }),
      ]);
      if (bRes.ok) {
        setStatusData(await bRes.json());
      }
      if (mRes.ok) {
        const me = await mRes.json();
        setUserLoggedIn(Boolean(me.user));
        setUserEmail(typeof me.user?.email === "string" ? me.user.email : null);
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    refreshStatus();
  }, []);

  async function handleCheckout(plan: "pro" | "brand") {
    if (checkoutLockRef.current) return;
    if (!userLoggedIn) {
      setNotice({
        type: "info",
        text: "Please sign in or create a free account first so your subscription links to your workspace.",
      });
      return;
    }

    checkoutLockRef.current = true;
    setCheckoutLocked(true);
    setLoadingPlan(plan);
    setNotice(null);
    let redirecting = false;
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, interval }),
      });
      const data = await res.json();

      if (res.ok && data.checkoutUrl) {
        redirecting = true;
        window.location.href = data.checkoutUrl;
        return;
      }

      if (data.status === "unconfigured") {
        setNotice({
          type: "info",
          text: `${data.message} (Status: CONFIGURATION REQUIRED — Missing: ${(data.missingEnvVars || []).join(", ")})`,
        });
        return;
      }

      setNotice({
        type: "error",
        text: data.message || data.error || "Unable to start checkout.",
      });
    } catch {
      setNotice({
        type: "error",
        text: "Network error while contacting billing endpoint.",
      });
    } finally {
      setLoadingPlan(null);
      if (!redirecting) {
        checkoutLockRef.current = false;
        setCheckoutLocked(false);
      }
    }
  }

  /** Whop hosted-checkout anchors: lock all checkout buttons on the first click. */
  function handleWhopLinkClick(e: React.MouseEvent<HTMLAnchorElement>, plan: string) {
    if (checkoutLockRef.current) {
      e.preventDefault();
      return;
    }
    checkoutLockRef.current = true;
    setCheckoutLocked(true);
    setLoadingPlan(plan);
  }

  async function handleSandboxSwitch(plan: "free" | "pro" | "brand") {
    setLoadingPlan(`sandbox-${plan}`);
    setNotice(null);
    try {
      const res = await fetch("/api/billing/sandbox-simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Sandbox switch failed." });
        return;
      }
      setNotice({ type: "success", text: data.notice });
      await refreshStatus();
    } catch {
      setNotice({ type: "error", text: "Network error in sandbox switcher." });
    } finally {
      setLoadingPlan(null);
    }
  }

  const currentPlan = statusData?.currentPlan ?? "free";
  const billingProvider = statusData?.billing.provider ?? "paddle";
  const billingMode = statusData?.billing.mode ?? "unconfigured";
  const isLiveBilling = billingMode === "live";
  const isWhopLive = billingProvider === "whop" && isLiveBilling;

  const whopProBaseUrl =
    interval === "month"
      ? statusData?.billing.checkoutUrls?.proMonthly ||
        process.env.NEXT_PUBLIC_WHOP_CHECKOUT_PRO_MONTHLY ||
        null
      : statusData?.billing.checkoutUrls?.proAnnual ||
        process.env.NEXT_PUBLIC_WHOP_CHECKOUT_PRO_ANNUAL ||
        null;

  const whopTeamBaseUrl =
    interval === "month"
      ? statusData?.billing.checkoutUrls?.teamMonthly ||
        process.env.NEXT_PUBLIC_WHOP_CHECKOUT_TEAM_MONTHLY ||
        null
      : statusData?.billing.checkoutUrls?.teamAnnual ||
        process.env.NEXT_PUBLIC_WHOP_CHECKOUT_TEAM_ANNUAL ||
        null;

  const proCheckoutHref = appendEmailPrefill(whopProBaseUrl, userEmail);
  const teamCheckoutHref = appendEmailPrefill(whopTeamBaseUrl, userEmail);
  const isTeamOrBrandActive = currentPlan === "brand" || currentPlan === "team";
  // Double-buy block: active paid users cannot re-purchase their tier (or a lower one).
  const isProBlocked = currentPlan === "pro" || isTeamOrBrandActive;
  const lockedLinkClass = checkoutLocked ? " pointer-events-none opacity-60" : "";

  // Reset the lock when returning via the browser back/forward cache.
  useEffect(() => {
    function onPageShow(e: PageTransitionEvent) {
      if (e.persisted) {
        checkoutLockRef.current = false;
        setCheckoutLocked(false);
        setLoadingPlan(null);
      }
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Flat, predictable pricing for physical-product brands
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
          No order-volume tiers. No revenue tax. Keep your entire multi-SKU landed cost
          ledger and Shopify CSV export workflow for one flat rate.
        </p>

        {/* Billing Interval Toggle */}
        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setInterval("month")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
              interval === "month"
                ? "bg-teal-700 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setInterval("year")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
              interval === "year"
                ? "bg-teal-700 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Annual (Save ~21%)
          </button>
        </div>
      </div>

      {/* Honest Payment Configuration Status Banner */}
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" />
          <span>
            Payment Provider:{" "}
            <strong>
              {billingProvider === "whop"
                ? "Whop (Merchant of Record)"
                : "Paddle (Merchant of Record)"}
            </strong>{" "}
            · Mode:{" "}
            <strong className="uppercase">
              {billingMode === "live"
                ? "Live"
                : billingMode === "sandbox"
                  ? "Paddle Sandbox"
                  : "Configuration Required (Not Live Yet)"}
            </strong>
          </span>
        </div>
        {userLoggedIn ? (
          <span>
            Current Plan: <strong className="uppercase text-teal-800">{currentPlan}</strong>
          </span>
        ) : (
          <Link href="/signup" className="font-semibold text-teal-800 underline">
            Sign up to link a plan
          </Link>
        )}
      </div>

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "error"
              ? "border-red-200 bg-red-50 text-red-900"
              : notice.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-amber-200 bg-amber-50 text-amber-950"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <div className="space-y-1">
            <p>{notice.text}</p>
            {!userLoggedIn && (
              <div className="flex gap-3 pt-1 text-xs font-semibold">
                <Link href="/signup" className="underline">
                  Create Free Account
                </Link>
                <Link href="/login" className="underline">
                  Sign in
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Free */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Free Starter</h2>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-mono text-4xl font-extrabold text-slate-900">$0</span>
              <span className="text-xs text-slate-500">/month</span>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              Test multi-SKU landed cost allocation and tariff shocks with zero commitment.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
              {[
                "1 saved shipment (up to 3 SKUs)",
                "Weight, CBM, Value & Unit allocation",
                "Interactive Tariff & Freight Shock simulator",
                "Reverse retail pricing solver",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/app"
            className="mt-8 block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {currentPlan === "free" && userLoggedIn ? "Current Plan — Open App" : "Use Free Workbench"}
          </Link>
        </div>

        {/* Pro */}
        <div className="rounded-2xl border-2 border-teal-700 bg-teal-50/25 p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Pro Merchant</h2>
              <span className="rounded-full bg-teal-700 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                Recommended
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-mono text-4xl font-extrabold text-slate-900">
                {interval === "month" ? "$19" : "$15"}
              </span>
              <span className="text-xs text-slate-500">
                /month {interval === "year" ? "($180 billed annually)" : ""}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              Unlimited purchase orders, unlimited SKUs, and direct Shopify Cost-per-Item CSV exports.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
              {[
                "Unlimited saved shipments",
                "Unlimited SKUs per shipment",
                "1-click Shopify Cost-per-Item CSV export",
                "Full LandedLedger Financial Report CSV export",
                "Zero order-volume overages",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          {isWhopLive && proCheckoutHref && !isProBlocked ? (
            <a
              href={proCheckoutHref}
              onClick={(e) => handleWhopLinkClick(e, "pro")}
              aria-disabled={checkoutLocked}
              className={`mt-8 block w-full rounded-xl bg-teal-700 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-teal-800 transition-colors${lockedLinkClass}`}
            >
              {loadingPlan === "pro" ? "Opening Checkout..." : "Upgrade to Pro"}
            </a>
          ) : (
            <button
              type="button"
              disabled={!isLiveBilling || checkoutLocked || isProBlocked}
              onClick={() => handleCheckout("pro")}
              title={
                !isLiveBilling
                  ? "Paid checkout is disabled while live billing setup is in progress."
                  : undefined
              }
              className="mt-8 w-full rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              {currentPlan === "pro"
                ? "Current Active Plan"
                : isTeamOrBrandActive
                  ? "Included in Your Plan"
                  : !isLiveBilling
                    ? "Billing Setup in Progress"
                    : loadingPlan === "pro"
                      ? "Starting Checkout..."
                      : "Upgrade to Pro"}
            </button>
          )}
          {!isLiveBilling && !isProBlocked && (
            <p className="mt-2 text-center text-[11px] text-slate-500">
              Live checkout is disabled until billing activation completes.
            </p>
          )}
        </div>

        {/* Brand */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Brand Operations</h2>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-mono text-4xl font-extrabold text-slate-900">
                {interval === "month" ? "$49" : "$39"}
              </span>
              <span className="text-xs text-slate-500">
                /month {interval === "year" ? "($468 billed annually)" : ""}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              For multi-channel physical brands importing containers across multiple suppliers.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
              {[
                "Everything in Pro Merchant",
                "Multi-currency shipment modeling",
                "All selling channel fee presets",
                "Priority onboarding & email support",
                "14-day no-hassle refund window",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          {isWhopLive && teamCheckoutHref && !isTeamOrBrandActive ? (
            <a
              href={teamCheckoutHref}
              onClick={(e) => handleWhopLinkClick(e, "brand")}
              aria-disabled={checkoutLocked}
              className={`mt-8 block w-full rounded-xl bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-slate-800 transition-colors${lockedLinkClass}`}
            >
              {loadingPlan === "brand" ? "Opening Checkout..." : "Upgrade to Team"}
            </a>
          ) : (
            <button
              type="button"
              disabled={!isLiveBilling || checkoutLocked || isTeamOrBrandActive}
              onClick={() => handleCheckout("brand")}
              title={
                !isLiveBilling
                  ? "Paid checkout is disabled while live billing setup is in progress."
                  : undefined
              }
              className="mt-8 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              {isTeamOrBrandActive
                ? "Current Active Plan"
                : !isLiveBilling
                  ? "Billing Setup in Progress"
                  : loadingPlan === "brand"
                    ? "Starting Checkout..."
                    : "Upgrade to Team"}
            </button>
          )}
          {!isLiveBilling && !isTeamOrBrandActive && (
            <p className="mt-2 text-center text-[11px] text-slate-500">
              Live checkout is disabled until billing activation completes.
            </p>
          )}
        </div>
      </div>

      {/* Explicit Local-Only Sandbox Switcher (Only visible when ALLOW_BILLING_SANDBOX=true in non-prod) */}
      {statusData?.billing.sandboxSimulationEnabled && userLoggedIn && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-900">
            Local Developer Sandbox Mode (Disabled in Production)
          </div>
          <p className="text-xs text-amber-900">
            Because <code>ALLOW_BILLING_SANDBOX=true</code> is active locally, you can simulate
            plan entitlement transitions below to verify server-side limits and CSV exports.
            Production upgrades are granted strictly via HMAC-verified Paddle webhooks.
          </p>
          <div className="flex flex-wrap gap-2">
            {(["free", "pro", "brand"] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                disabled={loadingPlan !== null}
                onClick={() => handleSandboxSwitch(tier)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase ${
                  currentPlan === tier
                    ? "bg-amber-800 text-white"
                    : "border border-amber-400 bg-white text-amber-900 hover:bg-amber-100"
                }`}
              >
                Simulate {tier}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
