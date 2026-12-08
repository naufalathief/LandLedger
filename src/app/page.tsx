import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  Check,
  FileSpreadsheet,
  Layers,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { HeroInteractivePreview } from "@/components/HeroInteractivePreview";

const FAQS = [
  {
    q: "How is LandedLedger different from Shopify profit-tracking apps like TrueProfit or BeProfit?",
    a: "Order-volume analytics apps charge $29–$249+/month for post-hoc ad attribution—yet they still expect you to calculate and paste your Cost per Item into Shopify manually. LandedLedger solves the pre-shipment & freight-invoice side: allocating shared ocean/air freight, brokerage, and duties across multi-SKU shipments, simulating tariff hikes, reverse-calculating retail prices, and exporting a clean Shopify Cost-per-Item CSV for one flat monthly price.",
  },
  {
    q: "Can I try LandedLedger on my real numbers before creating an account?",
    a: "Yes. Open the interactive workbench directly—no credit card or signup wall. You can modify the clearly labeled sample shipment or start a blank purchase order immediately. Create a free account only when you want to save shipments.",
  },
  {
    q: "Does LandedLedger charge more as my monthly Shopify order volume grows?",
    a: "No. Pricing is 100% flat ($0 Free, $19/mo Pro, $49/mo Brand). Whether you ship 200 orders or 20,000 orders a month, your subscription never jumps because of order overages.",
  },
  {
    q: "Which freight allocation methods are supported?",
    a: "You can allocate shared freight, insurance, customs brokerage, port/drayage, and other logistics costs across SKUs by Weight (kg), Volume (CBM), Customs Value ($), or Equal Units—and switch methods in one click to see how each impacts per-SKU margin.",
  },
  {
    q: "Is LandedLedger legal customs or tax advice?",
    a: "No. LandedLedger is a deterministic managerial unit-economics workbench. Always verify official HTS codes, tariff assessments, and customs declarations with a licensed customs broker or accountant.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200/80 bg-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900">
                Built for Shopify, DTC &amp; Amazon Physical-Product Brands
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.1]">
                Know your true landed cost per SKU—
                <span className="text-teal-700">before you wire the deposit.</span>
              </h1>

              <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
                Stop guessing margins from factory FOB quotes or fighting broken spreadsheets.
                Allocate shared freight, duties, and brokerage across multi-SKU shipments by
                weight, CBM, or value—then stack payment fees, 3PL, returns, and CAC in 60 seconds.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center pt-1">
                <Link
                  href="/app"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition-colors"
                >
                  Open Interactive Workbench
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  Flat Pricing — From $0
                </Link>
              </div>

              <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs font-medium text-slate-600">
                <li className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-teal-700" />
                  No signup required to test
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-teal-700" />
                  Zero order-volume surcharges
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-teal-700" />
                  100% deterministic math
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6">
              <HeroInteractivePreview />
            </div>
          </div>
        </div>
      </section>

      {/* Pain Point Section: The Landed Cost Illusion */}
      <section className="border-b border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-xs font-bold uppercase tracking-wider text-teal-700">
              The Landed Cost Illusion
            </h2>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              A &ldquo;$10 factory cost sold for $35&rdquo; rarely leaves a 70% margin.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              When ocean freight, customs brokerage, port drayage, shifting import tariffs,
              payment gateway fixed fees ($0.30/order), 3PL pick-and-pack, return rates, and
              blended CAC stack up, heavy or bulky SKUs quietly bleed cash while your
              spreadsheets still look green.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700/10 text-teal-800">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                1. Multi-SKU Shared Cost Allocation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Split container freight, cargo insurance, brokerage, and drayage across every
                SKU by <strong>Weight (kg)</strong>, <strong>Volume (CBM)</strong>,{" "}
                <strong>Customs Value</strong>, or <strong>Equal Units</strong>—with zero
                broken spreadsheet cell references.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-600/10 text-amber-800">
                <Sliders className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                2. Tariff &amp; Freight Shock Simulator
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Drag live sliders for +15% or +25% tariff increases, 1.8x freight spikes, or
                higher return rates. Instantly see which SKUs flip into negative net margin
                and the exact dollar impact on the entire PO.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-700/10 text-emerald-800">
                <Calculator className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                3. Reverse Pricing &amp; Shopify CSV Export
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Enter your target net profit ($) or net margin (%) and solve the exact retail
                price required after percentage gateway fees and returns. Export a clean{" "}
                <strong>Shopify Cost per item CSV</strong> in one click.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-b border-slate-200/80 bg-[#FAF9F6] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-xs font-bold uppercase tracking-wider text-teal-700">
              How It Works
            </h2>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              From supplier quote to Shopify unit costs in three steps.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Enter PO & Freight Invoices",
                desc: "Add your SKUs (FOB cost, qty, weight, CBM, duty %) and shared freight, insurance, brokerage, and drayage totals.",
              },
              {
                step: "02",
                title: "Stress-Test & Reverse-Price",
                desc: "Pick your selling channel preset (Shopify Payments, Amazon FBA, Wholesale), simulate tariff hikes, and solve profitable retail prices.",
              },
              {
                step: "03",
                title: "Save & Export to Shopify",
                desc: "Persist your POs in your ledger and export a Shopify-ready Cost per item CSV or full per-SKU financial breakdown.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <span className="font-mono text-xs font-bold text-teal-700">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparent Flat Pricing Summary */}
      <section className="border-b border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Transparent Flat Pricing
              </h2>
              <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Pay for the workbench—never a tax on your order volume.
              </p>
            </div>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-800 hover:text-teal-950"
            >
              Compare all plans &amp; annual savings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                name: "Free Starter",
                price: "$0",
                period: "/month",
                desc: "Validate landed costs on your next purchase order.",
                features: [
                  "1 saved shipment (up to 3 SKUs)",
                  "All 4 freight allocation methods",
                  "Tariff & freight shock simulator",
                  "Reverse retail pricing solver",
                ],
                cta: "Start Free in Workbench",
                href: "/app",
                highlight: false,
              },
              {
                name: "Pro Merchant",
                price: "$19",
                period: "/month",
                desc: "For growing Shopify & DTC brands managing active POs.",
                features: [
                  "Unlimited saved shipments & SKUs",
                  "1-click Shopify Cost-per-Item CSV export",
                  "Full per-SKU Financial Ledger CSV export",
                  "Flat rate — zero order-volume surcharges",
                ],
                cta: "Upgrade to Pro",
                href: "/pricing",
                highlight: true,
              },
              {
                name: "Brand Operations",
                price: "$49",
                period: "/month",
                desc: "For multi-channel brands and ops teams.",
                features: [
                  "Everything in Pro Merchant",
                  "Multi-currency & channel presets",
                  "Priority onboarding & email support",
                  "Cancel anytime — no annual lock-in",
                ],
                cta: "View Brand Plan",
                href: "/pricing",
                highlight: false,
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`rounded-2xl border p-6 flex flex-col justify-between ${
                  tier.highlight
                    ? "border-teal-700 bg-teal-50/30 shadow-sm"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">
                      {tier.name}
                    </h3>
                    {tier.highlight && (
                      <span className="rounded-full bg-teal-700 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Most Practical
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-mono text-3xl font-extrabold text-slate-900">
                      {tier.price}
                    </span>
                    <span className="text-xs text-slate-500">{tier.period}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">{tier.desc}</p>
                  <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={tier.href}
                  className={`mt-6 block w-full rounded-xl px-4 py-2.5 text-center text-sm font-semibold transition-colors ${
                    tier.highlight
                      ? "bg-teal-700 text-white hover:bg-teal-800"
                      : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="bg-[#FAF9F6] py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-10 space-y-4">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <h3 className="text-sm font-bold text-slate-900">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-teal-200 bg-teal-900 px-6 py-10 text-center text-white sm:px-10">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-teal-800 text-teal-200">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight">
              Audit your next shipment in 60 seconds.
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-teal-100">
              Open the interactive workbench with pre-loaded sample data or enter your own PO.
              Zero credit card required.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/app"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-teal-900 hover:bg-teal-50 transition-colors"
              >
                Open Interactive Workbench
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-600 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
              >
                <ShieldCheck className="h-4 w-4" />
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
