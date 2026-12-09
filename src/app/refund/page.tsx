import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_CONFIG } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "14-day refund guarantee, subscription cancellation rules, and billing policy for LandedLedger.",
};

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6 text-sm leading-relaxed text-slate-700">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Refund Policy
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Effective Date: {LEGAL_CONFIG.effectiveDate} · Operated by{" "}
            {LEGAL_CONFIG.entityName} ({LEGAL_CONFIG.productName})
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            1. Payment Processing ({LEGAL_CONFIG.billingProviderDomain})
          </h2>
          <p>
            Checkout, payment processing, and receipts for all paid{" "}
            {LEGAL_CONFIG.productName} orders are handled by our billing
            platform <strong>{LEGAL_CONFIG.billingProviderName}</strong> (
            {LEGAL_CONFIG.billingProviderDomain}). All approved refunds are
            issued through {LEGAL_CONFIG.billingProviderName} back to your
            original payment method.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            2. {LEGAL_CONFIG.refundWindowDays}-Day Refund Guarantee
          </h2>
          <p>
            If you are not satisfied with your <strong>Pro Merchant</strong> or{" "}
            <strong>Brand Operations</strong> subscription for any reason, you
            may request a{" "}
            <strong>
              full refund within {LEGAL_CONFIG.refundWindowDays} calendar days
            </strong>{" "}
            of your initial purchase—no hassle.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            3. Subscription Cancellations &amp; Renewals
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              You may cancel your subscription at any time before your next
              billing date from your {LEGAL_CONFIG.billingProviderName} account
              (Memberships) or by emailing{" "}
              <a
                href={`mailto:${LEGAL_CONFIG.supportEmail}`}
                className="text-teal-800 underline"
              >
                {LEGAL_CONFIG.supportEmail}
              </a>
              .
            </li>
            <li>
              After cancellation, you will not be billed again and you retain
              paid access through the end of your current paid billing period.
            </li>
            <li>
              If you were charged unexpectedly for a renewal or experienced a
              duplicate charge, contact us within {LEGAL_CONFIG.refundWindowDays}{" "}
              days of the charge and we will review and issue a prompt refund via{" "}
              {LEGAL_CONFIG.billingProviderName}.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            4. How to Request a Refund
          </h2>
          <p>
            Email{" "}
            <a
              href={`mailto:${LEGAL_CONFIG.supportEmail}`}
              className="font-semibold text-teal-800 underline"
            >
              {LEGAL_CONFIG.supportEmail}
            </a>{" "}
            with:
          </p>
          <ol className="list-decimal pl-5 space-y-1">
            <li>The email address registered to your {LEGAL_CONFIG.productName} account; and</li>
            <li>Your {LEGAL_CONFIG.billingProviderName} receipt or order number (from your receipt email).</li>
          </ol>
          <p>
            We respond to refund requests within <strong>2 business days</strong>.
            Once approved, {LEGAL_CONFIG.billingProviderName} processes the refund to your original payment
            method (typically appearing within 5–10 business days depending on
            your bank or card issuer).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            5. {LEGAL_CONFIG.billingProviderName} Buyer Terms &amp; Related Policies
          </h2>
          <p>
            Refunds are also subject to{" "}
            <a
              href={LEGAL_CONFIG.billingProviderBuyerTermsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-800 underline"
            >
              {LEGAL_CONFIG.billingProviderName}&apos;s Buyer Terms
            </a>
            , which protect your statutory consumer rights. See also our{" "}
            <Link href="/terms" className="text-teal-800 underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-teal-800 underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
