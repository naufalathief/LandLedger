import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy explaining what data LandedLedger collects and stores.",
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
            Last updated: December 7, 2026 · Reflects actual LandedLedger V1 data practices.
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Data We Collect</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Account Information:</strong> Your name, email address, and a
              one-way salted cryptographic hash (scrypt) of your password when you
              register. We never store plaintext passwords.
            </li>
            <li>
              <strong>Workspace Data:</strong> Shipment details, SKU cost/dimension
              inputs, and logistics figures that you explicitly choose to save. Guest
              calculations in the workbench are not saved to our server.
            </li>
            <li>
              <strong>Session Cookies:</strong> A single strictly necessary HttpOnly
              session cookie (<code>ll_session</code>) used solely to keep you signed in.
              We do not use third-party advertising trackers.
            </li>
            <li>
              <strong>Billing Metadata:</strong> When live billing is enabled via Paddle,
              Paddle processes payment cards directly. We store only your Paddle customer
              ID, subscription ID, plan tier, and subscription status.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. How We Use Data</h2>
          <p>
            We use your data exclusively to operate the LandedLedger workbench, persist
            your saved purchase orders, enforce subscription entitlements, and respond to
            support inquiries. We never sell your product cost or supplier data to third
            parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            3. Retention &amp; Deletion
          </h2>
          <p>
            You can delete any saved shipment immediately inside the workbench. To request
            complete account and data deletion, email{" "}
            <a
              href="mailto:landledgercorp@gmail.com"
              className="text-teal-800 underline"
            >
              landledgercorp@gmail.com
            </a>{" "}
            from your registered email address.
          </p>
        </section>
      </div>
    </div>
  );
}
