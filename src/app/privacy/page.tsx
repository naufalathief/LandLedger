import type { Metadata } from "next";
import { LEGAL_CONFIG } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy explaining what data LandedLedger collects, how our billing platform (Whop) processes payments, and your GDPR/CCPA data rights.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6 text-sm leading-relaxed text-slate-700">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Effective Date: {LEGAL_CONFIG.effectiveDate} · Data Controller:{" "}
            {LEGAL_CONFIG.entityName} ({LEGAL_CONFIG.productName})
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            1. Information We Collect
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Account Information:</strong> Your name, normalized email
              address, and a one-way salted cryptographic hash (
              <code>scrypt</code>) of your password when you register. We never
              store plaintext passwords.
            </li>
            <li>
              <strong>Workspace &amp; Shipment Data:</strong> Shipment details,
              SKU cost/dimension inputs, logistics figures, and currency
              preferences that you explicitly save while signed in.{" "}
              <strong>
                Guest calculations on <code>/app</code> run locally in your
                browser and are not saved to our server.
              </strong>
            </li>
            <li>
              <strong>Strictly Necessary Session Cookie:</strong> A single{" "}
              <code>HttpOnly</code>, <code>SameSite=Lax</code> (and{" "}
              <code>Secure</code> over HTTPS) session cookie (
              <code>ll_session</code>) used solely to keep signed-in users
              authenticated. We do not use third-party advertising trackers.
            </li>
            <li>
              <strong>Billing &amp; Payment Data ({LEGAL_CONFIG.billingProviderDomain}):</strong>{" "}
              Paid transactions are processed by{" "}
              <strong>{LEGAL_CONFIG.billingProviderName}</strong>, our billing
              platform. Payment card details are handled directly by{" "}
              {LEGAL_CONFIG.billingProviderName} under{" "}
              <a
                href={LEGAL_CONFIG.billingProviderPrivacyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-800 underline"
              >
                {LEGAL_CONFIG.billingProviderName}&apos;s Privacy Policy
              </a>
              . {LEGAL_CONFIG.productName} stores only your{" "}
              {LEGAL_CONFIG.billingProviderName} membership ID, plan tier, and
              subscription status.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            2. How We Use Your Information
          </h2>
          <p>
            We use your information exclusively to operate the{" "}
            {LEGAL_CONFIG.productName} workbench, persist your saved purchase
            orders, authenticate sessions, enforce plan entitlements, process
            subscriptions and refunds via {LEGAL_CONFIG.billingProviderName}, and respond to support
            inquiries. We <strong>never sell or rent</strong> your supplier costs,
            SKU margins, or account data to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            3. Security &amp; Multi-User Isolation
          </h2>
          <p>
            Account and saved shipment records are stored in an access-controlled
            SQLite database with strict per-user query isolation (
            <code>user_id</code> scoping on all read, update, and delete
            operations), rate-limited authentication endpoints, and HTTPS
            encryption in transit.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            4. Data Retention &amp; Your Rights (GDPR / CCPA)
          </h2>
          <p>
            You can delete any saved shipment immediately inside the{" "}
            <code>/app</code> workbench. You also have the right to request
            access to, correction of, export of, or complete deletion of your
            account and workspace data at any time by emailing{" "}
            <a
              href={`mailto:${LEGAL_CONFIG.supportEmail}`}
              className="text-teal-800 underline"
            >
              {LEGAL_CONFIG.supportEmail}
            </a>{" "}
            from your registered email address. We fulfill verified deletion
            requests within <strong>{LEGAL_CONFIG.deletionSlaDays} days</strong>{" "}
            (subject to statutory billing records retained by our billing platform,{" "}
            {LEGAL_CONFIG.billingProviderName}).
          </p>
        </section>
      </div>
    </div>
  );
}
