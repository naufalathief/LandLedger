"use client";

import { useState } from "react";
import type { ShipmentCalculationResult } from "@/lib/calculations";
import { formatMoney } from "@/lib/currencies";

interface CostBreakdownBarProps {
  result: ShipmentCalculationResult;
  currency: string;
}

interface Segment {
  id: string;
  label: string;
  amount: number;
  pctOfRevenue: number;
  barWidthPct: number;
  colorClass: string;
  dotClass: string;
}

export function CostBreakdownBar({ result, currency }: CostBreakdownBarProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const revenue = result.totalProjectedRevenue;
  const logisticsDutyShrink =
    result.totalSharedLogisticsCost +
    result.totalDutiesCost +
    result.totalShrinkageCost;
  const isLoss = result.totalProjectedNetProfit < 0;

  if (revenue <= 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 shadow-xs">
        Enter a retail price above 0 on at least one SKU to visualize the revenue-to-profit breakdown.
      </div>
    );
  }

  const totalCosts =
    result.totalFactoryCost +
    logisticsDutyShrink +
    result.totalChannelAnd3plCost +
    result.totalBlendedCacCost;

  // When profitable, bar denominator = revenue (100% of revenue).
  // When operating at a net loss, bar denominator = totalCosts so every cost segment stays proportional without overflowing.
  const barDenom = isLoss ? Math.max(totalCosts, revenue) : revenue;

  const rawSegments: Array<{
    id: string;
    label: string;
    amount: number;
    colorClass: string;
    dotClass: string;
  }> = [
    {
      id: "fob",
      label: "Factory FOB",
      amount: result.totalFactoryCost,
      colorClass: "bg-slate-700 hover:bg-slate-800",
      dotClass: "bg-slate-700",
    },
    {
      id: "logistics",
      label: "Logistics, Duty & Shrinkage",
      amount: logisticsDutyShrink,
      colorClass: "bg-teal-600 hover:bg-teal-700",
      dotClass: "bg-teal-600",
    },
    {
      id: "channel",
      label: "Channel, Returns & 3PL",
      amount: result.totalChannelAnd3plCost,
      colorClass: "bg-amber-500 hover:bg-amber-600",
      dotClass: "bg-amber-500",
    },
    {
      id: "cac",
      label: "Blended CAC",
      amount: result.totalBlendedCacCost,
      colorClass: "bg-indigo-500 hover:bg-indigo-600",
      dotClass: "bg-indigo-500",
    },
  ];

  if (!isLoss) {
    rawSegments.push({
      id: "profit",
      label: "Net Profit",
      amount: result.totalProjectedNetProfit,
      colorClass: "bg-emerald-600 hover:bg-emerald-700",
      dotClass: "bg-emerald-600",
    });
  }

  const segments: Segment[] = rawSegments.map((s) => ({
    ...s,
    pctOfRevenue: (s.amount / revenue) * 100,
    barWidthPct: barDenom > 0 ? Math.max(0, (s.amount / barDenom) * 100) : 0,
  }));

  const hovered = segments.find((s) => s.id === hoveredId) ?? null;

  return (
    <section
      aria-label="Revenue cost and profit breakdown"
      className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Where Every Dollar of Revenue Goes
          </h2>
          {isLoss && (
            <span className="inline-flex items-center rounded-md border border-red-200 bg-red-50 px-2 py-0.5 font-mono text-[11px] font-bold text-red-700 tabular-nums">
              Net Loss: {formatMoney(result.totalProjectedNetProfit, currency)} (
              {result.blendedNetMarginPct.toFixed(1)}% of Rev)
            </span>
          )}
        </div>

        <div className="text-xs text-slate-600 font-mono tabular-nums min-h-[1rem]">
          {hovered ? (
            <span>
              <strong className="font-sans text-slate-900">{hovered.label}:</strong>{" "}
              {formatMoney(hovered.amount, currency)} ({hovered.pctOfRevenue.toFixed(1)}% of Rev)
            </span>
          ) : (
            <span>
              Projected Revenue: <strong className="text-slate-900">{formatMoney(revenue, currency)}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Stacked Horizontal Bar */}
      <div
        className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200/80"
        role="img"
        aria-label={`Cost breakdown of ${formatMoney(revenue, currency)} projected revenue`}
      >
        {segments.map((seg) =>
          seg.barWidthPct > 0 ? (
            <button
              key={seg.id}
              type="button"
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(seg.id)}
              onBlur={() => setHoveredId(null)}
              style={{ width: `${seg.barWidthPct}%` }}
              title={`${seg.label}: ${formatMoney(seg.amount, currency)} (${seg.pctOfRevenue.toFixed(1)}% of revenue)`}
              aria-label={`${seg.label}: ${formatMoney(seg.amount, currency)}, ${seg.pctOfRevenue.toFixed(1)} percent of revenue`}
              className={`h-full transition-all duration-200 first:rounded-l-full last:rounded-r-full ${seg.colorClass} ${
                hoveredId && hoveredId !== seg.id ? "opacity-55" : "opacity-100"
              }`}
            />
          ) : null
        )}
      </div>

      {/* Compact Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]">
        {segments.map((seg) => (
          <div
            key={seg.id}
            onMouseEnter={() => setHoveredId(seg.id)}
            onMouseLeave={() => setHoveredId(null)}
            className={`inline-flex items-center gap-1.5 cursor-default transition-opacity ${
              hoveredId && hoveredId !== seg.id ? "opacity-50" : "opacity-100"
            }`}
          >
            <span className={`h-2.5 w-2.5 shrink-0 rounded-xs ${seg.dotClass}`} aria-hidden="true" />
            <span className="font-medium text-slate-700">{seg.label}</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {seg.pctOfRevenue.toFixed(1)}%
            </span>
            <span className="hidden sm:inline font-mono text-slate-500 tabular-nums">
              ({formatMoney(seg.amount, currency)})
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
