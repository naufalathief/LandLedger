"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Gift } from "lucide-react";

type BannerState = "loading" | "active" | "needs-claim" | "claimed" | "hidden";

/**
 * Shown on `/app?checkout=success`. If the webhook already upgraded the account we
 * confirm it; otherwise we offer a Claim Purchase form for email mismatches.
 */
export function ClaimPurchaseBanner() {
  const [state, setState] = useState<BannerState>("loading");
  const [email, setEmail] = useState("");
  const [membershipId, setMembershipId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tier, setTier] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/billing/status", { cache: "no-store" });
        if (!res.ok) {
          if (!cancelled) setState("needs-claim");
          return;
        }
        const data = (await res.json()) as { currentPlan?: string };
        if (cancelled) return;
        if (data.currentPlan && data.currentPlan !== "free") {
          setTier(data.currentPlan);
          setState("active");
        } else {
          setState("needs-claim");
        }
      } catch {
        if (!cancelled) setState("needs-claim");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleClaim(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, membershipId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to claim purchase.");
        return;
      }
      setTier(data.tier);
      setState("claimed");
    } catch {
      setError("Network error while claiming purchase.");
    } finally {
      setSubmitting(false);
    }
  }

  if (state === "loading" || state === "hidden") return null;

  if (state === "active" || state === "claimed") {
    return (
      <div
        role="status"
        className="mx-auto mt-4 max-w-7xl rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        Payment confirmed — your <strong className="uppercase">{tier}</strong> plan is active.
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Claim Purchase"
      className="mx-auto mt-4 max-w-7xl rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 space-y-2"
    >
      <div className="flex items-center gap-2 font-semibold">
        <Gift className="h-4 w-4 shrink-0" aria-hidden="true" />
        Claim Purchase
      </div>
      <p className="text-xs">
        Thanks for your purchase! If your plan has not activated yet, you may have paid with a
        different email. Enter the email used at Whop checkout and your Whop membership ID
        (from your Whop receipt) to link it to this account.
      </p>
      <form onSubmit={handleClaim} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Purchase email"
          aria-label="Purchase email"
          className="flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
        />
        <input
          type="text"
          required
          value={membershipId}
          onChange={(e) => setMembershipId(e.target.value)}
          placeholder="Whop membership ID (mem_...)"
          aria-label="Whop membership ID"
          className="flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-mono"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-amber-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Claiming..." : "Claim Purchase"}
        </button>
      </form>
      {error && <p className="text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
}
