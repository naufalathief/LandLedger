import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for using LandedLedger.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6 text-sm leading-relaxed text-slate-700">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Terms of Service
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Last updated: December 7, 2026 · Replace placeholder operator details before public commercial launch.
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Service Scope</h2>
          <p>
            LandedLedger provides a software workbench for estimating multi-SKU landed
            costs, shared logistics allocation, unit economics, tariff scenarios, and
            reverse retail pricing. You retain ownership of all shipment and SKU data
            you enter into the application.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            2. Not Customs, Tax, Legal, or Accounting Advice
          </h2>
          <p>
            All outputs produced by LandedLedger are mathematical estimates derived
            solely from the numbers you supply. LandedLedger is not a licensed customs
            broker, freight forwarder, law firm, or CPA. You are solely responsible for
            verifying official HTS classifications, import duties, taxes, and pricing
            decisions with qualified professionals.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            3. Subscriptions, Billing &amp; Refunds
          </h2>
          <p>
            Paid subscriptions (Pro Merchant and Brand Operations) are billed on a
            recurring monthly or annual basis through our Merchant of Record payment
            provider (Paddle) once live billing is enabled. You may cancel at any time
            to stop future renewals. Refund requests within 14 days of initial purchase
            can be submitted to{" "}
            <a
              href="mailto:landledgercorp@gmail.com"
              className="text-teal-800 underline"
            >
              landledgercorp@gmail.com
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            4. Acceptable Use &amp; Availability
          </h2>
          <p>
            You agree not to abuse API endpoints, attempt unauthorized access to other
            users&apos; accounts, or reverse-engineer security controls. The service is
            provided &ldquo;as is&rdquo; without warranty of uninterrupted availability,
            and our aggregate liability is limited to the fees paid by you in the
            preceding 12 months.
          </p>
        </section>
      </div>
    </div>
  );
}
