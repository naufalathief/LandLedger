"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, AlertTriangle, CheckCircle2 } from "lucide-react";
import {
  calculateShipment,
  type AllocationMethod,
} from "@/lib/calculations";
import { SAMPLE_SHIPMENT } from "@/lib/sample-data";

export function HeroInteractivePreview() {
  const [allocationMethod, setAllocationMethod] =
    useState<AllocationMethod>("weight");
  const [tariffShock, setTariffShock] = useState<number>(0);

  const calc = useMemo(
    () =>
      calculateShipment(
        { ...SAMPLE_SHIPMENT, allocationMethod },
        { tariffDeltaPct: tariffShock, freightMultiplier: 1, returnRateDeltaPct: 0 }
      ),
    [allocationMethod, tariffShock]
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-teal-600" aria-hidden="true" />
          <span className="text-xs font-semibold text-slate-800">
            Live Preview — Sample 3-SKU Shipment (Demo Data)
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(["weight", "cbm", "value"] as AllocationMethod[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setAllocationMethod(m)}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
                allocationMethod === m
                  ? "bg-teal-700 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {m === "cbm" ? "By CBM" : `By ${m}`}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTariffShock((v) => (v === 0 ? 25 : 0))}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              tariffShock > 0
                ? "bg-amber-600 text-white"
                : "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
            }`}
          >
            {tariffShock > 0 ? "Tariff +25% Active" : "Simulate +25% Tariff"}
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="pb-2">SKU</th>
                <th className="pb-2 text-right">Factory</th>
                <th className="pb-2 text-right text-teal-800">True Landed</th>
                <th className="pb-2 text-right">Retail</th>
                <th className="pb-2 text-right">Net Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {calc.skus.map((s) => (
                <tr key={s.id} className={s.isUnprofitable ? "bg-red-50/60" : ""}>
                  <td className="py-2.5 font-sans">
                    <div className="font-semibold text-slate-900">{s.name}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {s.sku} · {s.allocationSharePct.toFixed(0)}% freight share
                    </div>
                  </td>
                  <td className="py-2.5 text-right text-slate-600">
                    ${s.factoryUnitCost.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right font-bold text-teal-900">
                    ${s.trueLandedCostPerUnit.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right text-slate-700">
                    ${s.retailPrice.toFixed(2)}
                  </td>
                  <td
                    className={`py-2.5 text-right font-bold ${
                      s.isUnprofitable ? "text-red-700" : "text-emerald-700"
                    }`}
                  >
                    {s.netProfitPerUnit < 0 ? "-" : ""}$
                    {Math.abs(s.netProfitPerUnit).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            {calc.unprofitableSkuCount > 0 ? (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                <span>
                  <strong className="text-red-700">
                    {calc.unprofitableSkuCount} SKU flips negative
                  </strong>{" "}
                  under current allocation &amp; tariff settings.
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Total shipment net profit:{" "}
                  <strong className="font-mono text-emerald-700">
                    ${calc.totalProjectedNetProfit.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </strong>
                </span>
              </>
            )}
          </div>
          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:text-teal-950"
          >
            Edit all inputs in full workbench
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
