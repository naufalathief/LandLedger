"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FolderOpen,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Trash2,
} from "lucide-react";
import {
  calculateShipment,
  DEFAULT_SCENARIO,
  solveReversePrice,
  type AllocationMethod,
  type ScenarioOverrides,
  type ShipmentInput,
  type SkuItemInput,
} from "@/lib/calculations";
import { CHANNEL_PRESETS, SAMPLE_SHIPMENT } from "@/lib/sample-data";
import type { PlanEntitlements } from "@/lib/entitlements";

interface AuthUser {
  id: string;
  email: string;
  name: string;
  plan: "free" | "pro" | "brand";
  subscriptionStatus: string;
}

type SavedShipment = ShipmentInput & {
  id: string;
  createdAt?: string;
  updatedAt?: string;
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  CAD: "C$",
  AUD: "A$",
};

function fmtMoney(amount: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] ?? "$";
  const sign = amount < 0 ? "-" : "";
  return `${sign}${sym}${Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtPct(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function Workbench() {
  const [shipment, setShipment] = useState<ShipmentInput>(() =>
    structuredClone(SAMPLE_SHIPMENT)
  );
  const [activeShipmentId, setActiveShipmentId] = useState<string | null>(null);
  const [isSampleMode, setIsSampleMode] = useState(true);
  const [scenario, setScenario] = useState<ScenarioOverrides>({
    ...DEFAULT_SCENARIO,
  });

  // Auth & persistence state
  const [user, setUser] = useState<AuthUser | null>(null);
  const [entitlements, setEntitlements] = useState<PlanEntitlements | null>(null);
  const [savedShipments, setSavedShipments] = useState<SavedShipment[]>([]);
  const [loadingAccount, setLoadingAccount] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState<"shopify" | "ledger" | null>(null);

  // Feedback & interactive UI state
  const [banner, setBanner] = useState<{
    type: "success" | "error" | "info";
    text: string;
    upgradeCta?: boolean;
  } | null>(null);
  const [expandedSkuId, setExpandedSkuId] = useState<string | null>(
    SAMPLE_SHIPMENT.items[1]?.id ?? null
  );
  const [reverseTargetMode, setReverseTargetMode] = useState<
    "margin_pct" | "profit_dollars"
  >("margin_pct");
  const [reverseTargetValue, setReverseTargetValue] = useState<number>(25);

  const loadAccountAndShipments = useCallback(async () => {
    setLoadingAccount(true);
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      if (!meRes.ok) return;
      const meData = await meRes.json();
      setUser(meData.user ?? null);
      setEntitlements(meData.entitlements ?? null);

      if (meData.user) {
        const listRes = await fetch("/api/shipments", { cache: "no-store" });
        if (listRes.ok) {
          const listData = await listRes.json();
          const list: SavedShipment[] = listData.shipments ?? [];
          setSavedShipments(list);
          if (list.length > 0 && !activeShipmentId) {
            setShipment(list[0]);
            setActiveShipmentId(list[0].id);
            setIsSampleMode(false);
            setExpandedSkuId(list[0].items[0]?.id ?? null);
          }
        }
      }
    } catch {
      // Keep interactive workbench usable even if account fetch fails
    } finally {
      setLoadingAccount(false);
    }
  }, [activeShipmentId]);

  useEffect(() => {
    loadAccountAndShipments();
  }, [loadAccountAndShipments]);

  const baselineResult = useMemo(
    () => calculateShipment(shipment, DEFAULT_SCENARIO),
    [shipment]
  );

  const result = useMemo(
    () => calculateShipment(shipment, scenario),
    [shipment, scenario]
  );

  const scenarioActive =
    scenario.tariffDeltaPct !== 0 ||
    scenario.freightMultiplier !== 1 ||
    scenario.returnRateDeltaPct !== 0;

  const profitDeltaVsBaseline =
    result.totalProjectedNetProfit - baselineResult.totalProjectedNetProfit;

  function updateField<K extends keyof ShipmentInput>(
    field: K,
    value: ShipmentInput[K]
  ) {
    setShipment((prev) => ({ ...prev, [field]: value }));
  }

  function updateSku(id: string, patch: Partial<SkuItemInput>) {
    setShipment((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  }

  function addSku() {
    const newId = `sku-${Date.now()}`;
    const nextIdx = shipment.items.length + 1;
    const newItem: SkuItemInput = {
      id: newId,
      sku: `SKU-00${nextIdx}`,
      name: `New Product ${nextIdx}`,
      quantity: 200,
      factoryUnitCost: 5.0,
      unitWeightKg: 0.4,
      unitVolumeCbm: 0.002,
      dutyRatePct: 10,
      shrinkagePct: 1.5,
      retailPrice: 29.0,
    };
    setShipment((prev) => ({ ...prev, items: [...prev.items, newItem] }));
    setExpandedSkuId(newId);
  }

  function removeSku(id: string) {
    if (shipment.items.length <= 1) {
      setBanner({
        type: "info",
        text: "A shipment must contain at least one SKU.",
      });
      return;
    }
    setShipment((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== id),
    }));
    if (expandedSkuId === id) {
      setExpandedSkuId(null);
    }
  }

  function applyChannelPreset(presetId: string) {
    const preset = CHANNEL_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setShipment((prev) => ({
      ...prev,
      channelPreset: preset.id,
      paymentFeePct: preset.paymentFeePct,
      paymentFeeFixed: preset.paymentFeeFixed,
      fulfillmentFee: preset.fulfillmentFee,
      shippingSubsidy: preset.shippingSubsidy,
      returnRatePct: preset.returnRatePct,
      blendedCac: preset.blendedCac,
    }));
  }

  function startNewShipment() {
    setActiveShipmentId(null);
    setIsSampleMode(false);
    setScenario({ ...DEFAULT_SCENARIO });
    setShipment({
      ...structuredClone(SAMPLE_SHIPMENT),
      name: `PO-${new Date().getFullYear()}-${String(savedShipments.length + 1).padStart(2, "0")} New Shipment`,
      supplierName: "",
      items: [
        {
          id: `sku-${Date.now()}`,
          sku: "SKU-001",
          name: "Primary Product",
          quantity: 500,
          factoryUnitCost: 8.0,
          unitWeightKg: 0.5,
          unitVolumeCbm: 0.003,
          dutyRatePct: 10,
          shrinkagePct: 1.5,
          retailPrice: 36.0,
        },
      ],
    });
    setBanner({
      type: "info",
      text: "Started a blank purchase order. Edit values and click Save Shipment to persist.",
    });
  }

  function loadSampleShipment() {
    setActiveShipmentId(null);
    setIsSampleMode(true);
    setScenario({ ...DEFAULT_SCENARIO });
    const clone = structuredClone(SAMPLE_SHIPMENT);
    setShipment(clone);
    setExpandedSkuId(clone.items[1]?.id ?? null);
    setBanner(null);
  }

  async function handleSaveShipment() {
    if (!user) {
      setBanner({
        type: "info",
        text: "Create a free account or sign in to save your shipments to the cloud ledger.",
      });
      return;
    }

    setSaving(true);
    setBanner(null);
    try {
      const endpoint = activeShipmentId
        ? `/api/shipments/${activeShipmentId}`
        : "/api/shipments";
      const method = activeShipmentId ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shipment),
      });
      const data = await res.json();

      if (!res.ok) {
        setBanner({
          type: "error",
          text: data.error || "Failed to save shipment.",
          upgradeCta: res.status === 403,
        });
        return;
      }

      const saved: SavedShipment = data.shipment;
      setActiveShipmentId(saved.id);
      setIsSampleMode(false);
      setSavedShipments((prev) => {
        const exists = prev.some((s) => s.id === saved.id);
        return exists
          ? prev.map((s) => (s.id === saved.id ? saved : s))
          : [saved, ...prev];
      });
      setBanner({
        type: "success",
        text: activeShipmentId
          ? `Updated "${saved.name}".`
          : `Saved "${saved.name}" to your account.`,
      });
    } catch {
      setBanner({
        type: "error",
        text: "Network error while saving shipment. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteShipment(id: string) {
    if (!user) return;
    try {
      const res = await fetch(`/api/shipments/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        setBanner({ type: "error", text: data.error || "Could not delete shipment." });
        return;
      }
      const nextList = savedShipments.filter((s) => s.id !== id);
      setSavedShipments(nextList);
      if (activeShipmentId === id) {
        if (nextList.length > 0) {
          setShipment(nextList[0]);
          setActiveShipmentId(nextList[0].id);
        } else {
          loadSampleShipment();
        }
      }
      setBanner({ type: "success", text: "Shipment deleted." });
    } catch {
      setBanner({ type: "error", text: "Network error while deleting shipment." });
    }
  }

  async function handleExportCsv(format: "shopify" | "ledger") {
    if (!user) {
      setBanner({
        type: "info",
        text: "Sign in with a Pro or Brand plan to export Shopify Cost-per-Item and Ledger CSVs.",
        upgradeCta: true,
      });
      return;
    }

    setExporting(format);
    setBanner(null);
    try {
      const res = await fetch("/api/export/shopify-csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format, shipment, scenario }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setBanner({
          type: "error",
          text: err.error || "Export failed.",
          upgradeCta: res.status === 403,
        });
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        format === "shopify"
          ? "shopify-cost-per-item.csv"
          : "landedledger-report.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setBanner({
        type: "success",
        text:
          format === "shopify"
            ? "Downloaded Shopify Cost-per-Item CSV."
            : "Downloaded Full LandedLedger Financial Report CSV.",
      });
    } catch {
      setBanner({ type: "error", text: "Network error during CSV export." });
    } finally {
      setExporting(null);
    }
  }

  const cur = shipment.currency;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Toolbar & Account Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Landed Cost Workbench
            </h1>
            {isSampleMode && (
              <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                Sample Data (Demo)
              </span>
            )}
            {user && entitlements && (
              <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                {entitlements.displayName}
                {entitlements.maxSavedShipments !== null
                  ? ` · ${savedShipments.length}/${entitlements.maxSavedShipments} saved`
                  : " · Unlimited"}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600">
            Allocate shared freight & duties across SKUs, stress-test tariffs, and solve target retail prices in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!loadingAccount && user && savedShipments.length > 0 && (
            <div className="flex items-center gap-1.5">
              <FolderOpen className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <label htmlFor="saved-shipment-select" className="sr-only">
                Load saved shipment
              </label>
              <select
                id="saved-shipment-select"
                value={activeShipmentId ?? ""}
                onChange={(e) => {
                  const found = savedShipments.find((s) => s.id === e.target.value);
                  if (found) {
                    setShipment(found);
                    setActiveShipmentId(found.id);
                    setIsSampleMode(false);
                    setScenario({ ...DEFAULT_SCENARIO });
                    setBanner(null);
                  }
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
              >
                <option value="" disabled>
                  Select saved PO...
                </option>
                {savedShipments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              {activeShipmentId && (
                <button
                  type="button"
                  onClick={() => handleDeleteShipment(activeShipmentId)}
                  title="Delete current saved shipment"
                  aria-label="Delete current saved shipment"
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={startNewShipment}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New PO
          </button>

          <button
            type="button"
            onClick={loadSampleShipment}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Load Sample
          </button>

          <button
            type="button"
            onClick={handleSaveShipment}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            {saving
              ? "Saving..."
              : activeShipmentId
                ? "Save Changes"
                : "Save Shipment"}
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          role={banner.type === "error" ? "alert" : "status"}
          className={`flex flex-col gap-2 rounded-xl border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between ${
            banner.type === "error"
              ? "border-red-200 bg-red-50 text-red-900"
              : banner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-teal-200 bg-teal-50 text-teal-900"
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === "error" ? (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <div className="flex items-center gap-2">
            {!user && (
              <Link
                href="/signup"
                className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-800"
              >
                Create Free Account
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
            {banner.upgradeCta && (
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800"
              >
                View Pro Plans ($19/mo)
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Top KPI Ledger Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Total Landed Cost
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {fmtMoney(result.totalLandedCost, cur)}
          </div>
          <div className="mt-1 text-xs text-slate-600 tabular-nums">
            FOB {fmtMoney(result.totalFactoryCost, cur)} + Logistics{" "}
            {fmtMoney(result.totalSharedLogisticsCost, cur)} + Duty{" "}
            {fmtMoney(result.totalDutiesCost, cur)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Blended Gross Margin
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {fmtPct(result.blendedGrossMarginPct)}
          </div>
          <div className="mt-1 text-xs text-slate-600 tabular-nums">
            Projected Revenue: {fmtMoney(result.totalProjectedRevenue, cur)} (
            {result.totalUnits.toLocaleString()} units)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Projected Net Profit (After CAC)
          </div>
          <div
            className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${
              result.totalProjectedNetProfit >= 0
                ? "text-emerald-700"
                : "text-red-700"
            }`}
          >
            {fmtMoney(result.totalProjectedNetProfit, cur)}
          </div>
          <div className="mt-1 text-xs text-slate-600 tabular-nums">
            Net Margin: {fmtPct(result.blendedNetMarginPct)}
            {scenarioActive && (
              <span
                className={`ml-1.5 font-semibold ${
                  profitDeltaVsBaseline >= 0 ? "text-emerald-700" : "text-red-700"
                }`}
              >
                ({profitDeltaVsBaseline >= 0 ? "+" : ""}
                {fmtMoney(profitDeltaVsBaseline, cur)} vs base)
              </span>
            )}
          </div>
        </div>

        <div
          className={`rounded-xl border p-4 shadow-xs ${
            result.unprofitableSkuCount > 0
              ? "border-red-200 bg-red-50/70"
              : "border-emerald-200 bg-emerald-50/60"
          }`}
        >
          <div className="text-xs font-medium uppercase tracking-wider text-slate-600">
            SKU Profitability Health
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span
              className={`font-mono text-2xl font-bold tabular-nums ${
                result.unprofitableSkuCount > 0
                  ? "text-red-800"
                  : "text-emerald-800"
              }`}
            >
              {result.unprofitableSkuCount > 0
                ? `${result.unprofitableSkuCount} At Risk`
                : "All Profitable"}
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-700">
            {result.unprofitableSkuCount > 0
              ? "Expand flagged SKUs below to run Reverse Pricing."
              : `All ${result.skus.length} SKUs clear positive net profit after fees & CAC.`}
          </div>
        </div>
      </div>

      {/* Main Split Configuration Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Panel 1: Shipment & Shared Logistics */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-900">
              1. Shipment & Shared Logistics
            </h2>
            <select
              aria-label="Currency"
              value={shipment.currency}
              onChange={(e) => updateField("currency", e.target.value)}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs font-semibold text-slate-700"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="CAD">CAD (C$)</option>
              <option value="AUD">AUD (A$)</option>
            </select>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="shipment-name"
                className="block text-xs font-medium text-slate-700"
              >
                Shipment / PO Name
              </label>
              <input
                id="shipment-name"
                type="text"
                value={shipment.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Shared Cost Allocation Method
              </span>
              <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Allocation method">
                {(
                  [
                    { id: "weight", label: "By Weight (kg)" },
                    { id: "cbm", label: "By Volume (CBM)" },
                    { id: "value", label: "By Value ($)" },
                    { id: "units", label: "Equal Units" },
                  ] as Array<{ id: AllocationMethod; label: string }>
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateField("allocationMethod", m.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      shipment.allocationMethod === m.id
                        ? "border-teal-700 bg-teal-700 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {result.allocationFallbackUsed && (
                <p className="mt-1 text-[11px] text-amber-700">
                  Fallback to Equal Units used because total selected basis is 0.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              {[
                { key: "freightCost", label: "Ocean / Air Freight" },
                { key: "insuranceCost", label: "Cargo Insurance" },
                { key: "brokerageCost", label: "Customs Brokerage" },
                { key: "portDrayageCost", label: "Port & Drayage" },
                { key: "otherSharedCost", label: "Other Shared Fees" },
              ].map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={field.key}
                    className="block text-xs font-medium text-slate-600"
                  >
                    {field.label} ({CURRENCY_SYMBOLS[cur] ?? "$"})
                  </label>
                  <input
                    id={field.key}
                    type="number"
                    min={0}
                    step="0.01"
                    value={shipment[field.key as keyof ShipmentInput] as number}
                    onChange={(e) =>
                      updateField(
                        field.key as keyof ShipmentInput,
                        Math.max(0, Number(e.target.value) || 0) as never
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-sm tabular-nums text-slate-900"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Panel 2: Selling Channel Economics */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-900">
            2. Channel Fees & Fulfillment
          </h2>

          <div>
            <label
              htmlFor="channel-preset"
              className="block text-xs font-medium text-slate-700"
            >
              Selling Channel Preset
            </label>
            <select
              id="channel-preset"
              value={shipment.channelPreset}
              onChange={(e) => applyChannelPreset(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900"
            >
              {CHANNEL_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { key: "paymentFeePct", label: "Gateway / Referral %" },
              { key: "paymentFeeFixed", label: `Fixed Fee (${CURRENCY_SYMBOLS[cur] ?? "$"})` },
              { key: "fulfillmentFee", label: `3PL Pick & Pack (${CURRENCY_SYMBOLS[cur] ?? "$"})` },
              { key: "shippingSubsidy", label: `Shipping Subsidy (${CURRENCY_SYMBOLS[cur] ?? "$"})` },
              { key: "returnRatePct", label: "Return / Refund %" },
              { key: "blendedCac", label: `Blended CAC / Ad (${CURRENCY_SYMBOLS[cur] ?? "$"})` },
            ].map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={field.key}
                  className="block text-xs font-medium text-slate-600"
                >
                  {field.label}
                </label>
                <input
                  id={field.key}
                  type="number"
                  min={0}
                  step="0.01"
                  value={shipment[field.key as keyof ShipmentInput] as number}
                  onChange={(e) =>
                    updateField(
                      field.key as keyof ShipmentInput,
                      Math.max(0, Number(e.target.value) || 0) as never
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-sm tabular-nums text-slate-900"
                />
              </div>
            ))}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            Fixed payment fees (e.g., $0.30/order) and return rates disproportionately compress margins on low-AOV accessories.
          </p>
        </section>

        {/* Panel 3: Tariff & Freight Shock Simulator */}
        <section className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-slate-900">
              <Sliders className="h-4 w-4 text-amber-700" aria-hidden="true" />
              3. Tariff & Freight Shock
            </h2>
            {scenarioActive && (
              <button
                type="button"
                onClick={() => setScenario({ ...DEFAULT_SCENARIO })}
                className="text-xs font-semibold text-amber-800 underline hover:text-amber-950"
              >
                Reset
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "Baseline", s: DEFAULT_SCENARIO },
              {
                label: "+15% Tariff",
                s: { tariffDeltaPct: 15, freightMultiplier: 1, returnRateDeltaPct: 0 },
              },
              {
                label: "+25% Tariff",
                s: { tariffDeltaPct: 25, freightMultiplier: 1, returnRateDeltaPct: 0 },
              },
              {
                label: "1.8x Freight",
                s: { tariffDeltaPct: 0, freightMultiplier: 1.8, returnRateDeltaPct: 0 },
              },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => setScenario(chip.s)}
                className="rounded-md border border-amber-300/80 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="space-y-3 pt-1">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <label htmlFor="tariff-slider">Tariff / Duty Shock</label>
                <span className="font-mono font-bold tabular-nums text-amber-900">
                  {scenario.tariffDeltaPct >= 0 ? "+" : ""}
                  {scenario.tariffDeltaPct}% pts
                </span>
              </div>
              <input
                id="tariff-slider"
                type="range"
                min={-10}
                max={50}
                step={1}
                value={scenario.tariffDeltaPct}
                onChange={(e) =>
                  setScenario((prev) => ({
                    ...prev,
                    tariffDeltaPct: Number(e.target.value),
                  }))
                }
                className="mt-1.5 w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <label htmlFor="freight-slider">Freight & Port Multiplier</label>
                <span className="font-mono font-bold tabular-nums text-amber-900">
                  {scenario.freightMultiplier.toFixed(2)}x
                </span>
              </div>
              <input
                id="freight-slider"
                type="range"
                min={0.5}
                max={2.5}
                step={0.05}
                value={scenario.freightMultiplier}
                onChange={(e) =>
                  setScenario((prev) => ({
                    ...prev,
                    freightMultiplier: Number(e.target.value),
                  }))
                }
                className="mt-1.5 w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <label htmlFor="return-slider">Return Rate Shock</label>
                <span className="font-mono font-bold tabular-nums text-amber-900">
                  {scenario.returnRateDeltaPct >= 0 ? "+" : ""}
                  {scenario.returnRateDeltaPct}% pts
                </span>
              </div>
              <input
                id="return-slider"
                type="range"
                min={-5}
                max={15}
                step={0.5}
                value={scenario.returnRateDeltaPct}
                onChange={(e) =>
                  setScenario((prev) => ({
                    ...prev,
                    returnRateDeltaPct: Number(e.target.value),
                  }))
                }
                className="mt-1.5 w-full"
              />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-slate-700">
            <strong>Scenario Impact:</strong>{" "}
            <span
              className={`font-mono font-bold tabular-nums ${
                profitDeltaVsBaseline < 0
                  ? "text-red-700"
                  : profitDeltaVsBaseline > 0
                    ? "text-emerald-700"
                    : "text-slate-700"
              }`}
            >
              {profitDeltaVsBaseline >= 0 ? "+" : ""}
              {fmtMoney(profitDeltaVsBaseline, cur)}
            </span>{" "}
            net profit vs. baseline shipment.
          </div>
        </section>
      </div>

      {/* Multi-SKU Ledger Table & Per-SKU Reverse Pricing */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              SKU Landed Cost & Unit Economics Ledger
            </h2>
            <p className="text-xs text-slate-600">
              Click any row&apos;s <strong>Waterfall &amp; Price Solver</strong> button to inspect allocated freight, duties, and reverse-calculate retail price.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={addSku}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add SKU
            </button>
            <button
              type="button"
              onClick={() => handleExportCsv("shopify")}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {entitlements?.canExportCsv ? (
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {exporting === "shopify" ? "Exporting..." : "Shopify Cost CSV"}
            </button>
            <button
              type="button"
              onClick={() => handleExportCsv("ledger")}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              {entitlements?.canExportCsv ? (
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {exporting === "ledger" ? "Exporting..." : "Full Ledger CSV"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <th className="px-4 py-3">SKU &amp; Product</th>
                <th className="px-2 py-3 text-right">Qty</th>
                <th className="px-2 py-3 text-right">Factory ({CURRENCY_SYMBOLS[cur] ?? "$"})</th>
                <th className="px-2 py-3 text-right">Wt (kg)</th>
                <th className="px-2 py-3 text-right">CBM</th>
                <th className="px-2 py-3 text-right">Duty %</th>
                <th className="px-3 py-3 text-right bg-teal-50/50 text-teal-900">
                  True Landed
                </th>
                <th className="px-2 py-3 text-right">Retail ({CURRENCY_SYMBOLS[cur] ?? "$"})</th>
                <th className="px-3 py-3 text-right">Net Profit / Unit</th>
                <th className="px-3 py-3 text-right">BE ROAS</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {shipment.items.map((item, idx) => {
                const calc = result.skus[idx];
                if (!calc) return null;
                const isExpanded = expandedSkuId === item.id;
                const effectiveReturnPct = Math.min(
                  95,
                  Math.max(0, shipment.returnRatePct + scenario.returnRateDeltaPct)
                );
                const reverseSolution = solveReversePrice({
                  trueLandedCostPerUnit: calc.trueLandedCostPerUnit,
                  paymentFeePct: shipment.paymentFeePct,
                  paymentFeeFixed: shipment.paymentFeeFixed,
                  fulfillmentFee: shipment.fulfillmentFee,
                  shippingSubsidy: shipment.shippingSubsidy,
                  returnRatePct: effectiveReturnPct,
                  blendedCac: shipment.blendedCac,
                  mode: reverseTargetMode,
                  targetValue: reverseTargetValue,
                });

                return (
                  <FragmentRow
                    key={item.id}
                    item={item}
                    calc={calc}
                    currency={cur}
                    isExpanded={isExpanded}
                    onToggleExpand={() =>
                      setExpandedSkuId(isExpanded ? null : item.id)
                    }
                    onChange={(patch) => updateSku(item.id, patch)}
                    onRemove={() => removeSku(item.id)}
                    reverseTargetMode={reverseTargetMode}
                    setReverseTargetMode={setReverseTargetMode}
                    reverseTargetValue={reverseTargetValue}
                    setReverseTargetValue={setReverseTargetValue}
                    reverseSolution={reverseSolution}
                    blendedCac={shipment.blendedCac}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

interface FragmentRowProps {
  item: SkuItemInput;
  calc: ReturnType<typeof calculateShipment>["skus"][number];
  currency: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onChange: (patch: Partial<SkuItemInput>) => void;
  onRemove: () => void;
  reverseTargetMode: "margin_pct" | "profit_dollars";
  setReverseTargetMode: (m: "margin_pct" | "profit_dollars") => void;
  reverseTargetValue: number;
  setReverseTargetValue: (v: number) => void;
  reverseSolution: ReturnType<typeof solveReversePrice>;
  blendedCac: number;
}

function FragmentRow({
  item,
  calc,
  currency,
  isExpanded,
  onToggleExpand,
  onChange,
  onRemove,
  reverseTargetMode,
  setReverseTargetMode,
  reverseTargetValue,
  setReverseTargetValue,
  reverseSolution,
  blendedCac,
}: FragmentRowProps) {
  return (
    <>
      <tr className={calc.isUnprofitable ? "bg-red-50/40" : "hover:bg-slate-50/60"}>
        <td className="px-4 py-3">
          <div className="space-y-1">
            <input
              aria-label={`SKU code for ${item.name}`}
              type="text"
              value={item.sku}
              onChange={(e) => onChange({ sku: e.target.value })}
              className="w-32 rounded border border-slate-200 px-2 py-0.5 font-mono text-xs font-semibold text-slate-900"
            />
            <input
              aria-label={`Product name for ${item.sku}`}
              type="text"
              value={item.name}
              onChange={(e) => onChange({ name: e.target.value })}
              className="block w-48 rounded border border-transparent bg-transparent px-1 py-0.5 text-xs text-slate-700 hover:border-slate-200 focus:border-slate-300 focus:bg-white"
            />
          </div>
        </td>
        <td className="px-2 py-3 text-right">
          <input
            aria-label={`Quantity for ${item.sku}`}
            type="number"
            min={1}
            value={item.quantity}
            onChange={(e) =>
              onChange({ quantity: Math.max(1, parseInt(e.target.value, 10) || 1) })
            }
            className="w-20 rounded border border-slate-200 px-2 py-1 text-right font-mono tabular-nums"
          />
        </td>
        <td className="px-2 py-3 text-right">
          <input
            aria-label={`Factory unit cost for ${item.sku}`}
            type="number"
            min={0}
            step="0.01"
            value={item.factoryUnitCost}
            onChange={(e) =>
              onChange({ factoryUnitCost: Math.max(0, Number(e.target.value) || 0) })
            }
            className="w-20 rounded border border-slate-200 px-2 py-1 text-right font-mono tabular-nums"
          />
        </td>
        <td className="px-2 py-3 text-right">
          <input
            aria-label={`Unit weight kg for ${item.sku}`}
            type="number"
            min={0}
            step="0.01"
            value={item.unitWeightKg}
            onChange={(e) =>
              onChange({ unitWeightKg: Math.max(0, Number(e.target.value) || 0) })
            }
            className="w-16 rounded border border-slate-200 px-2 py-1 text-right font-mono tabular-nums"
          />
        </td>
        <td className="px-2 py-3 text-right">
          <input
            aria-label={`Unit volume CBM for ${item.sku}`}
            type="number"
            min={0}
            step="0.0001"
            value={item.unitVolumeCbm}
            onChange={(e) =>
              onChange({ unitVolumeCbm: Math.max(0, Number(e.target.value) || 0) })
            }
            className="w-20 rounded border border-slate-200 px-2 py-1 text-right font-mono tabular-nums"
          />
        </td>
        <td className="px-2 py-3 text-right">
          <input
            aria-label={`Duty rate percent for ${item.sku}`}
            type="number"
            min={0}
            step="0.1"
            value={item.dutyRatePct}
            onChange={(e) =>
              onChange({ dutyRatePct: Math.max(0, Number(e.target.value) || 0) })
            }
            className="w-16 rounded border border-slate-200 px-2 py-1 text-right font-mono tabular-nums"
          />
        </td>
        <td className="px-3 py-3 text-right bg-teal-50/40">
          <div className="font-mono text-sm font-bold tabular-nums text-teal-900">
            {fmtMoney(calc.trueLandedCostPerUnit, currency)}
          </div>
          <div className="text-[11px] font-mono text-slate-500 tabular-nums">
            {calc.landedMultiplier.toFixed(2)}x FOB · {calc.allocationSharePct.toFixed(1)}% share
          </div>
        </td>
        <td className="px-2 py-3 text-right">
          <input
            aria-label={`Retail price for ${item.sku}`}
            type="number"
            min={0}
            step="0.01"
            value={item.retailPrice}
            onChange={(e) =>
              onChange({ retailPrice: Math.max(0, Number(e.target.value) || 0) })
            }
            className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono font-semibold tabular-nums text-slate-900"
          />
        </td>
        <td className="px-3 py-3 text-right">
          <div
            className={`font-mono text-sm font-bold tabular-nums ${
              calc.isUnprofitable ? "text-red-700" : "text-emerald-700"
            }`}
          >
            {fmtMoney(calc.netProfitPerUnit, currency)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-600">
            {fmtPct(calc.netMarginPct)} net
          </div>
        </td>
        <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-slate-800">
          {calc.breakEvenRoas !== null ? `${calc.breakEvenRoas.toFixed(2)}x` : "N/A"}
        </td>
        <td className="px-4 py-3 text-right">
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleExpand}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Calculator className="h-3 w-3 text-teal-700" aria-hidden="true" />
              Solver
              {isExpanded ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${item.sku}`}
              className="rounded-md border border-slate-200 p-1 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </td>
      </tr>

      {isExpanded && (
        <tr className="bg-slate-50/90">
          <td colSpan={11} className="px-5 py-4">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Cost Waterfall */}
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Per-Unit Landed &amp; Margin Waterfall — {item.sku}
                </h3>
                <dl className="grid grid-cols-2 gap-y-1.5 text-xs">
                  <dt className="text-slate-600">Factory FOB Unit Cost</dt>
                  <dd className="text-right font-mono tabular-nums text-slate-900">
                    {fmtMoney(calc.factoryUnitCost, currency)}
                  </dd>
                  <dt className="text-slate-600">
                    Allocated Freight ({calc.effectiveAllocationMethod})
                  </dt>
                  <dd className="text-right font-mono tabular-nums text-slate-900">
                    +{fmtMoney(calc.allocatedFreightPerUnit, currency)}
                  </dd>
                  <dt className="text-slate-600">Allocated Insurance</dt>
                  <dd className="text-right font-mono tabular-nums text-slate-900">
                    +{fmtMoney(calc.allocatedInsurancePerUnit, currency)}
                  </dd>
                  <dt className="text-slate-600">Allocated Brokerage, Port &amp; Other</dt>
                  <dd className="text-right font-mono tabular-nums text-slate-900">
                    +{fmtMoney(calc.allocatedBrokerageAndPortPerUnit, currency)}
                  </dd>
                  <dt className="text-slate-600">
                    Import Duty / Tariff ({calc.effectiveDutyRatePct.toFixed(1)}%)
                  </dt>
                  <dd className="text-right font-mono tabular-nums text-slate-900">
                    +{fmtMoney(calc.dutyPerUnit, currency)}
                  </dd>
                  <dt className="text-slate-600">
                    Shrinkage / Defect Buffer ({item.shrinkagePct}%)
                  </dt>
                  <dd className="text-right font-mono tabular-nums text-slate-900">
                    +{fmtMoney(calc.shrinkagePerUnit, currency)}
                  </dd>
                  <dt className="border-t border-slate-200 pt-1.5 font-bold text-teal-900">
                    True Landed Cost / Unit
                  </dt>
                  <dd className="border-t border-slate-200 pt-1.5 text-right font-mono font-bold tabular-nums text-teal-900">
                    {fmtMoney(calc.trueLandedCostPerUnit, currency)}
                  </dd>
                  <dt className="text-slate-600">Payment Gateway + Return Loss</dt>
                  <dd className="text-right font-mono tabular-nums text-slate-700">
                    -{fmtMoney(calc.paymentFeePerUnit + calc.returnLossPerUnit, currency)}
                  </dd>
                  <dt className="text-slate-600">3PL Fulfillment + Shipping Subsidy</dt>
                  <dd className="text-right font-mono tabular-nums text-slate-700">
                    -{fmtMoney(calc.fulfillmentAndShippingPerUnit, currency)}
                  </dd>
                  <dt className="text-slate-600">Blended CAC / Ad Spend</dt>
                  <dd className="text-right font-mono tabular-nums text-slate-700">
                    -{fmtMoney(blendedCac, currency)}
                  </dd>
                  <dt className="border-t border-slate-200 pt-1.5 font-bold text-slate-900">
                    Net Profit / Unit ({fmtPct(calc.netMarginPct)})
                  </dt>
                  <dd
                    className={`border-t border-slate-200 pt-1.5 text-right font-mono font-bold tabular-nums ${
                      calc.isUnprofitable ? "text-red-700" : "text-emerald-700"
                    }`}
                  >
                    {fmtMoney(calc.netProfitPerUnit, currency)}
                  </dd>
                </dl>
              </div>

              {/* Reverse Pricing Solver */}
              <div className="rounded-lg border border-teal-200 bg-teal-50/40 p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-teal-950">
                    Reverse Retail Pricing Solver — {item.sku}
                  </h3>
                  <p className="text-xs text-slate-700">
                    Set your target net profit or net margin after landed cost, gateway fees, returns, 3PL, and CAC.
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setReverseTargetMode("margin_pct");
                          setReverseTargetValue(25);
                        }}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          reverseTargetMode === "margin_pct"
                            ? "bg-teal-700 text-white"
                            : "text-slate-600"
                        }`}
                      >
                        Target Margin %
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReverseTargetMode("profit_dollars");
                          setReverseTargetValue(12);
                        }}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          reverseTargetMode === "profit_dollars"
                            ? "bg-teal-700 text-white"
                            : "text-slate-600"
                        }`}
                      >
                        Target Profit ({CURRENCY_SYMBOLS[currency] ?? "$"})
                      </button>
                    </div>

                    <input
                      aria-label="Target value for reverse pricing"
                      type="number"
                      step="0.5"
                      value={reverseTargetValue}
                      onChange={(e) =>
                        setReverseTargetValue(Number(e.target.value) || 0)
                      }
                      className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-sm font-semibold tabular-nums text-slate-900"
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-teal-200 bg-white p-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  {reverseSolution.feasible &&
                  reverseSolution.requiredRetailPrice !== null ? (
                    <>
                      <div>
                        <div className="text-[11px] font-medium uppercase text-slate-500">
                          Required Retail Price
                        </div>
                        <div className="font-mono text-xl font-bold tabular-nums text-teal-900">
                          {fmtMoney(reverseSolution.requiredRetailPrice, currency)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            retailPrice: reverseSolution.requiredRetailPrice!,
                          })
                        }
                        className="rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                      >
                        Apply {fmtMoney(reverseSolution.requiredRetailPrice, currency)} Price
                      </button>
                    </>
                  ) : (
                    <p className="text-xs font-medium text-red-700">
                      {reverseSolution.reason ||
                        "Target is not mathematically feasible with current fee rates."}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
