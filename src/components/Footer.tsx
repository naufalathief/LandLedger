import Link from "next/link";
import { Anchor } from "lucide-react";
import { LEGAL_CONFIG } from "@/lib/legal";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2 text-slate-900 font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-teal-700 text-white">
                <Anchor className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>
                Landed<span className="text-teal-700">Ledger</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              Deterministic multi-SKU landed cost allocation, tariff shock modeling, and
              reverse retail pricing for independent e-commerce brands. Built for
              managerial unit-economics planning—not legal or customs brokerage advice.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Product
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/app" className="hover:text-teal-700 transition-colors">
                  Interactive Workbench
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-teal-700 transition-colors">
                  Flat Pricing
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-teal-700 transition-colors">
                  Create Free Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Legal & Contact
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/terms" className="hover:text-teal-700 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-teal-700 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund" className="hover:text-teal-700 transition-colors">
                  Refund Policy
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${LEGAL_CONFIG.supportEmail}`}
                  className="hover:text-teal-700 transition-colors"
                >
                  {LEGAL_CONFIG.supportEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {LEGAL_CONFIG.entityName} (
            {LEGAL_CONFIG.productName}). All rights reserved.
          </p>
          <p>
            Calculations are financial estimates for internal planning. Verify official
            HTS classifications and duty assessments with a licensed customs broker.
          </p>
        </div>
      </div>
    </footer>
  );
}
