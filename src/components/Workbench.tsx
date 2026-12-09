"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Download,
  FolderOpen,
  Lock,
  PanelLeft,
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
import {
  CURRENCIES,
  CURRENCY_GROUPS,
  formatMoney,
  getCurrencySymbol,
} from "@/lib/currencies";
import { CHANNEL_PRESETS, SAMPLE_SHIPMENT } from "@/lib/sample-data";
import type { PlanEntitlements } from "@/lib/entitlements";
import { CostBreakdownBar } from "@/components/CostBreakdownBar";
import {
  ShipmentsSidebar,
  type SavedShipmentItem,
} from "@/components/ShipmentsSidebar";

interface AuthUser {
  id: string;
  email: string;
  name: string;
  plan: "free" | "pro" | "brand" | "team";
  subscriptionStatus: string;
}

type SavedShipment = SavedShipmentItem;

function fmtMoney(amount: number, currency: string): string {
  return formatMoney(amount, currency);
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
  const [expandedSkuId, setExpandedSkuId] = useState<string | null>(null);
  const [activeControlTab, setActiveControlTab] = useState<
    "logistics" | "channel" | "shock"
  >("logistics");
  const [controlsExpanded, setControlsExpanded] = useState<boolean>(false);
  const [sidebarDesktopOpen, setSidebarDesktopOpen] = useState<boolean>(true);
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState<boolean>(false);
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

  function duplicateCurrentShipment() {
    const cloned = structuredClone(shipment);
    const baseName = cloned.name.replace(/^Copy of\s+/i, "");
    cloned.name = `Copy of ${baseName}`;
    cloned.items = cloned.items.map((item, idx) => ({
      ...item,
      id: `sku-dup-${Date.now()}-${idx}`,
    }));
    setActiveShipmentId(null);
    setIsSampleMode(false);
    setShipment(cloned);
    setBanner({
      type: "info",
      text: `Duplicated into unsaved draft "${cloned.name}". Edit values and click Save Shipment to persist.`,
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
  const curSym = getCurrencySymbol(cur);

  function handleSelectControlTab(tab: "logistics" | "channel" | "shock") {
    if (controlsExpanded && activeControlTab === tab) {
      setControlsExpanded(false);
    } else {
      setActiveControlTab(tab);
      setControlsExpanded(true);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex items-start gap-5">
        <ShipmentsSidebar
          userLoggedIn={Boolean(user)}
          loading={loadingAccount}
          savedShipments={savedShipments}
          activeShipmentId={activeShipmentId}
          desktopOpen={sidebarDesktopOpen}
          mobileOpen={sidebarMobileOpen}
          onToggleDesktop={() => setSidebarDesktopOpen((v) => !v)}
          onCloseMobile={() => setSidebarMobileOpen(false)}
          onSelectShipment={(found) => {
            setShipment(found);
            setActiveShipmentId(found.id);
            setIsSampleMode(false);
            setScenario({ ...DEFAULT_SCENARIO });
            setBanner(null);
          }}
          onNewShipment={startNewShipment}
          onLoadSample={loadSampleShipment}
          onDuplicateCurrent={duplicateCurrentShipment}
          onDeleteShipment={handleDeleteShipment}
        />

        <div className="min-w-0 flex-1 space-y-5">
          {/* Top Toolbar, Currency & Full-Width PO Name */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs space-y-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarDesktopOpen((v) => !v)}
                  aria-label="Toggle shipments sidebar"
                  title={sidebarDesktopOpen ? "Collapse PO sidebar" : "Expand PO sidebar"}
                  className="hidden lg:inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                >
                  <PanelLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarMobileOpen(true)}
                  aria-label="Open shipments drawer"
                  className="inline-flex lg:hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <PanelLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  POs
                </button>
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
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

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {!loadingAccount && user && savedShipments.length > 0 && (
              <div className="flex w-full sm:w-auto items-center gap-1.5 min-w-0">
                <FolderOpen className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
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
                  className="min-w-0 flex-1 sm:flex-none sm:max-w-[200px] truncate rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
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
                    className="shrink-0 rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            <label htmlFor="workbench-currency" className="sr-only">
              Currency
            </label>
            <select
              id="workbench-currency"
              aria-label="Currency"
              value={shipment.currency}
              onChange={(e) => updateField("currency", e.target.value)}
              className="shrink-0 max-w-[165px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
            >
              {CURRENCY_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {CURRENCIES.filter((c) => c.group === group).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <button
              type="button"
              onClick={startNewShipment}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New PO
            </button>

            <button
              type="button"
              onClick={loadSampleShipment}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Load Sample
            </button>

            <button
              type="button"
              onClick={handleSaveShipment}
              disabled={saving}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-teal-700 px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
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

        {/* Full-Width Shipment / PO Name Bar (never truncates awkwardly) */}
        <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:gap-3">
          <label
            htmlFor="shipment-name"
            className="shrink-0 text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Shipment / PO Name
          </label>
          <input
            id="shipment-name"
            type="text"
            value={shipment.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="e.g., PO-2026-04 — Shenzhen to Los Angeles"
            className="w-full min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:bg-white transition-colors"
          />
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

      {/* KPI Summary Bar — sticky only on wide screens, where all 4 cards fit in one row */}
      <div className="@container 2xl:sticky 2xl:top-16 2xl:z-30 2xl:-mt-2 2xl:bg-[#FAF9F6]/95 2xl:py-2 2xl:backdrop-blur-md">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 @[60rem]:grid-cols-4">
          <div
            className={`flex min-w-0 flex-col rounded-xl border px-4 py-3 shadow-xs transition-colors ${
              result.totalProjectedNetProfit < 0
                ? "border-red-300 bg-red-50"
                : "border-emerald-200 bg-emerald-50"
            }`}
          >
            <div className="flex h-5 items-center justify-between gap-2">
              <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Projected Net Profit
              </span>
              {result.totalProjectedNetProfit < 0 && (
                <span className="shrink-0 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none text-red-800">
                  Net Loss
                </span>
              )}
            </div>
            <div className="mt-1.5 flex min-w-0 items-baseline gap-2">
              <span
                className={`truncate font-mono text-2xl font-bold leading-tight tabular-nums ${
                  result.totalProjectedNetProfit >= 0
                    ? "text-emerald-700"
                    : "text-red-700"
                }`}
              >
                {fmtMoney(result.totalProjectedNetProfit, cur)}
              </span>
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                  result.blendedNetMarginPct >= 0
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {fmtPct(result.blendedNetMarginPct)}
              </span>
            </div>
            <div className="mt-auto pt-1.5 text-[11px] leading-snug text-slate-600">
              After CAC &amp; all fees
              {scenarioActive && (
                <span
                  className={`ml-1.5 font-semibold tabular-nums ${
                    profitDeltaVsBaseline >= 0 ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  ({profitDeltaVsBaseline >= 0 ? "+" : ""}
                  {fmtMoney(profitDeltaVsBaseline, cur)} vs base)
                </span>
              )}
            </div>
          </div>

          <div className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <div className="flex h-5 items-center truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Total Landed Cost
            </div>
            <div className="mt-1.5 truncate font-mono text-2xl font-bold leading-tight tabular-nums text-slate-900">
              {fmtMoney(result.totalLandedCost, cur)}
            </div>
            <dl className="mt-auto grid grid-cols-2 gap-x-3 pt-1.5 text-[11px] leading-snug">
              {[
                ["FOB", result.totalFactoryCost],
                ["Log", result.totalSharedLogisticsCost],
                ["Duty", result.totalDutiesCost],
                ["Shrink", result.totalShrinkageCost],
              ].map(([label, value]) => (
                <div key={label as string} className="flex min-w-0 justify-between gap-1">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="truncate font-mono tabular-nums text-slate-700">
                    {fmtMoney(value as number, cur)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <div
              className="flex h-5 items-center truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              title="Gross margin equals (Revenue - Total Landed Cost) / Revenue. Excludes payment gateway fees, return loss, 3PL fulfillment, shipping subsidy, and CAC."
            >
              Blended Gross Margin
            </div>
            <div className="mt-1.5 truncate font-mono text-2xl font-bold leading-tight tabular-nums text-slate-900">
              {fmtPct(result.blendedGrossMarginPct)}
            </div>
            <div className="mt-auto pt-1.5 text-[11px] leading-snug text-slate-600">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Revenue</span>
                <span className="truncate font-mono tabular-nums text-slate-700">
                  {fmtMoney(result.totalProjectedRevenue, cur)}
                </span>
              </div>
              <div className="truncate text-slate-500">
                Excl. CAC, 3PL, shipping &amp; gateway fees
              </div>
            </div>
          </div>

          <div
            className={`flex min-w-0 flex-col rounded-xl border px-4 py-3 shadow-xs transition-colors ${
              result.unprofitableSkuCount > 0
                ? "border-red-200 bg-red-50"
                : "border-emerald-200 bg-emerald-50"
            }`}
          >
            <div className="flex h-5 items-center truncate text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              SKU Profitability Health
            </div>
            <div className="mt-1.5 flex min-w-0 items-baseline gap-2">
              <span
                className={`truncate font-mono text-2xl font-bold leading-tight tabular-nums ${
                  result.unprofitableSkuCount > 0
                    ? "text-red-800"
                    : "text-emerald-800"
                }`}
              >
                {result.unprofitableSkuCount > 0
                  ? `${result.unprofitableSkuCount}/${result.skus.length} At Risk`
                  : "All Profitable"}
              </span>
            </div>
            <div className="mt-auto pt-1.5 text-[11px] leading-snug text-slate-600">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Units in PO</span>
                <span className="font-mono tabular-nums text-slate-700">
                  {result.totalUnits.toLocaleString()}
                </span>
              </div>
              <div className="truncate text-slate-700">
                {result.unprofitableSkuCount > 0
                  ? "Open Solver on flagged SKUs to reprice"
                  : `All ${result.skus.length} SKUs clear positive net profit`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Cost & Profit Breakdown Bar */}
      <CostBreakdownBar result={result} currency={cur} />

      {/* Collapsible Tabbed Control Bar — Horizontally scrollable tabs on mobile */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/70 px-3 py-2">
          <div
            role="tablist"
            aria-label="Shipment configuration tabs"
            className="flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {(
              [
                {
                  id: "logistics",
                  label: "1. Logistics",
                  desktopLabel: "1. Logistics & Allocation",
                  badge: `${fmtMoney(result.totalSharedLogisticsCost, cur)} · ${shipment.allocationMethod.toUpperCase()}`,
                  alert: false,
                },
                {
                  id: "channel",
                  label: "2. Channel",
                  desktopLabel: "2. Channel & Fees",
                  badge: `${shipment.paymentFeePct}%+${curSym}${shipment.paymentFeeFixed.toFixed(2)} · CAC ${curSym}${shipment.blendedCac}`,
                  alert: false,
                },
                {
                  id: "shock",
                  label: "3. Tariff Shock",
                  desktopLabel: "3. Tariff & Freight Shock",
                  badge: scenarioActive
                    ? `Active (${profitDeltaVsBaseline >= 0 ? "+" : ""}${fmtMoney(profitDeltaVsBaseline, cur)})`
                    : "Baseline",
                  alert: scenarioActive,
                },
              ] as const
            ).map((tab) => {
              const isSelected = controlsExpanded && activeControlTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectControlTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
                    isSelected
                      ? tab.id === "shock"
                        ? "bg-amber-600 text-white shadow-xs"
                        : "bg-teal-700 text-white shadow-xs"
                      : tab.alert
                        ? "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {tab.id === "shock" && (
                    <Sliders className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="sm:hidden">{tab.label}</span>
                  <span className="hidden sm:inline">{tab.desktopLabel}</span>
                  <span
                    className={`hidden md:inline-flex rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : tab.alert
                          ? "bg-amber-200/70 text-amber-950"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setControlsExpanded((v) => !v)}
            aria-expanded={controlsExpanded}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <span className="hidden sm:inline">
              {controlsExpanded ? "Hide Controls" : "Edit Controls"}
            </span>
            <span className="sm:hidden">{controlsExpanded ? "Hide" : "Edit"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                controlsExpanded ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Smooth Collapsible Body */}
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
            controlsExpanded
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="p-4 sm:p-5">
              {activeControlTab === "logistics" && (
                <div
                  key="tab-logistics"
                  className="animate-drawer-reveal space-y-4"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                        Shared Cost Allocation Method
                      </h2>
                      {result.allocationFallbackUsed && (
                        <p className="text-[11px] text-amber-700">
                          Fallback to Equal Units used because total selected basis is 0.
                        </p>
                      )}
                    </div>
                    <div
                      className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-100/90 p-0.5"
                      role="group"
                      aria-label="Allocation method"
                    >
                      {(
                        [
                          { id: "weight", label: "Weight (kg)" },
                          { id: "cbm", label: "Volume (CBM)" },
                          { id: "value", label: `Value (${curSym})` },
                          { id: "units", label: "Equal Units" },
                        ] as Array<{ id: AllocationMethod; label: string }>
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateField("allocationMethod", m.id)}
                          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
                            shipment.allocationMethod === m.id
                              ? "bg-teal-700 text-white shadow-xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {[
                      { key: "freightCost", label: "Ocean / Air Freight" },
                      { key: "insuranceCost", label: "Cargo Insurance" },
                      { key: "brokerageCost", label: "Customs Brokerage" },
                      { key: "portDrayageCost", label: "Port & Drayage" },
                      { key: "otherSharedCost", label: "Other Shared Fees" },
                    ].map((field) => (
                      <AdornedNumberInput
                        key={field.key}
                        id={field.key}
                        label={field.label}
                        prefix={curSym}
                        value={shipment[field.key as keyof ShipmentInput] as number}
                        onChange={(val) =>
                          updateField(
                            field.key as keyof ShipmentInput,
                            val as never
                          )
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {activeControlTab === "channel" && (
                <div
                  key="tab-channel"
                  className="animate-drawer-reveal space-y-4"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <label
                      htmlFor="channel-preset"
                      className="text-xs font-bold uppercase tracking-wider text-slate-900"
                    >
                      Selling Channel Preset
                    </label>
                    <select
                      id="channel-preset"
                      value={shipment.channelPreset}
                      onChange={(e) => applyChannelPreset(e.target.value)}
                      className="w-full sm:w-80 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900"
                    >
                      {CHANNEL_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    <AdornedNumberInput
                      id="paymentFeePct"
                      label="Gateway / Referral"
                      suffix="%"
                      value={shipment.paymentFeePct}
                      onChange={(val) => updateField("paymentFeePct", val)}
                    />
                    <AdornedNumberInput
                      id="paymentFeeFixed"
                      label="Fixed Fee"
                      prefix={curSym}
                      value={shipment.paymentFeeFixed}
                      onChange={(val) => updateField("paymentFeeFixed", val)}
                    />
                    <AdornedNumberInput
                      id="fulfillmentFee"
                      label="3PL Pick & Pack"
                      prefix={curSym}
                      value={shipment.fulfillmentFee}
                      onChange={(val) => updateField("fulfillmentFee", val)}
                    />
                    <AdornedNumberInput
                      id="shippingSubsidy"
                      label="Shipping Subsidy"
                      prefix={curSym}
                      value={shipment.shippingSubsidy}
                      onChange={(val) => updateField("shippingSubsidy", val)}
                    />
                    <AdornedNumberInput
                      id="returnRatePct"
                      label="Return / Refund"
                      suffix="%"
                      value={shipment.returnRatePct}
                      onChange={(val) => updateField("returnRatePct", val)}
                    />
                    <AdornedNumberInput
                      id="blendedCac"
                      label="Blended CAC / Ad"
                      prefix={curSym}
                      value={shipment.blendedCac}
                      onChange={(val) => updateField("blendedCac", val)}
                    />
                  </div>
                </div>
              )}

              {activeControlTab === "shock" && (
                <div
                  key="tab-shock"
                  className="animate-drawer-reveal space-y-4 rounded-xl border border-amber-200/80 bg-amber-50/40 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { label: "Baseline", s: DEFAULT_SCENARIO },
                        {
                          label: "+15% Tariff",
                          s: {
                            tariffDeltaPct: 15,
                            freightMultiplier: 1,
                            returnRateDeltaPct: 0,
                          },
                        },
                        {
                          label: "+25% Tariff",
                          s: {
                            tariffDeltaPct: 25,
                            freightMultiplier: 1,
                            returnRateDeltaPct: 0,
                          },
                        },
                        {
                          label: "1.8x Freight",
                          s: {
                            tariffDeltaPct: 0,
                            freightMultiplier: 1.8,
                            returnRateDeltaPct: 0,
                          },
                        },
                      ].map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          onClick={() => setScenario(chip.s)}
                          className="rounded-md border border-amber-300/80 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-700">
                        Impact:{" "}
                        <strong
                          className={`font-mono tabular-nums ${
                            profitDeltaVsBaseline < 0
                              ? "text-red-700"
                              : profitDeltaVsBaseline > 0
                                ? "text-emerald-700"
                                : "text-slate-700"
                          }`}
                        >
                          {profitDeltaVsBaseline >= 0 ? "+" : ""}
                          {fmtMoney(profitDeltaVsBaseline, cur)}
                        </strong>
                      </span>
                      {scenarioActive && (
                        <button
                          type="button"
                          onClick={() => setScenario({ ...DEFAULT_SCENARIO })}
                          className="font-semibold text-amber-800 underline hover:text-amber-950"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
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
                        <label htmlFor="freight-slider">Freight &amp; Port Multiplier</label>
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
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Multi-SKU Ledger Table & Per-SKU Reverse Pricing */}
      <section className="@container rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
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

        <div className="overflow-x-auto lg:overflow-x-visible">
          <table className="w-full min-w-[760px] lg:min-w-0 border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-600 [&>th]:whitespace-nowrap">
                <th className="pl-4 pr-2 py-2.5">SKU &amp; Product</th>
                <th className="px-1.5 py-2.5 text-right">Qty</th>
                <th className="px-1.5 py-2.5 text-right">Factory</th>
                <th className="px-1.5 py-2.5 text-right" title="Unit weight (kg) and unit volume (CBM)">
                  Kg / CBM
                </th>
                <th className="px-1.5 py-2.5 text-right">Duty</th>
                <th className="px-2 py-2.5 text-right bg-teal-50/50 text-teal-900">
                  True Landed
                </th>
                <th className="px-1.5 py-2.5 text-right">Retail ({curSym})</th>
                <th className="px-2 py-2.5 text-right" title="Net profit per unit after CAC and all fees">
                  Net / Unit
                </th>
                <th className="px-2 py-2.5 text-right" title="Break-even ROAS">BE ROAS</th>
                <th className="pl-1.5 pr-4 py-2.5 text-right">
                  <span className="sr-only">Actions</span>
                </th>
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
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
        </div>
      </div>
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
}: FragmentRowProps) {
  return (
    <>
      <tr className={calc.isUnprofitable ? "bg-red-50/40" : "hover:bg-slate-50/60"}>
        <td className="pl-4 pr-2 py-2.5 align-middle">
          <div className="min-w-0 space-y-1">
            <input
              aria-label={`SKU code for ${item.name}`}
              type="text"
              value={item.sku}
              onChange={(e) => onChange({ sku: e.target.value })}
              className="w-full min-w-[5.5rem] max-w-[10rem] rounded border border-slate-200 px-2 py-0.5 font-mono text-xs font-semibold text-slate-900"
            />
            <input
              aria-label={`Product name for ${item.sku}`}
              type="text"
              value={item.name}
              title={item.name}
              onChange={(e) => onChange({ name: e.target.value })}
              className="block w-full min-w-[5.5rem] max-w-[12rem] truncate rounded border border-transparent bg-transparent px-1 py-0.5 text-[11px] text-slate-600 hover:border-slate-200 focus:border-slate-300 focus:bg-white"
            />
          </div>
        </td>
        <td className="px-1.5 py-2.5 text-right">
          <input
            aria-label={`Quantity for ${item.sku}`}
            type="number"
            min={1}
            value={item.quantity}
            onChange={(e) =>
              onChange({ quantity: Math.max(1, parseInt(e.target.value, 10) || 1) })
            }
            className="w-16 rounded border border-slate-200 px-1.5 py-1 text-right font-mono tabular-nums"
          />
        </td>
        <td className="px-1.5 py-2.5 text-right">
          <div className="relative inline-flex items-center">
            <span className="pointer-events-none absolute left-1.5 select-none font-mono text-[10px] text-slate-400">
              {getCurrencySymbol(currency)}
            </span>
            <input
              aria-label={`Factory unit cost for ${item.sku}`}
              type="number"
              min={0}
              step="0.01"
              value={item.factoryUnitCost}
              onChange={(e) =>
                onChange({ factoryUnitCost: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-20 rounded border border-slate-200 bg-white pl-5 pr-1.5 py-1 text-right font-mono tabular-nums focus:border-teal-600 transition-colors"
            />
          </div>
        </td>
        <td className="px-1.5 py-2.5 text-right">
          <div className="inline-flex flex-col items-end gap-1">
            <div className="relative inline-flex items-center">
              <input
                aria-label={`Unit weight kg for ${item.sku}`}
                type="number"
                min={0}
                step="0.01"
                value={item.unitWeightKg}
                onChange={(e) =>
                  onChange({ unitWeightKg: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-[5.75rem] rounded border border-slate-200 bg-white pl-1.5 pr-6 py-0.5 text-right font-mono tabular-nums focus:border-teal-600 transition-colors"
              />
              <span className="pointer-events-none absolute right-1.5 select-none font-mono text-[9px] text-slate-400">
                kg
              </span>
            </div>
            <div className="relative inline-flex items-center">
              <input
                aria-label={`Unit volume CBM for ${item.sku}`}
                type="number"
                min={0}
                step="0.0001"
                value={item.unitVolumeCbm}
                onChange={(e) =>
                  onChange({ unitVolumeCbm: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-[5.75rem] rounded border border-slate-200 bg-white pl-1.5 pr-6 py-0.5 text-right font-mono tabular-nums focus:border-teal-600 transition-colors"
              />
              <span className="pointer-events-none absolute right-1.5 select-none font-mono text-[9px] text-slate-400">
                m³
              </span>
            </div>
          </div>
        </td>
        <td className="px-1.5 py-2.5 text-right">
          <div className="relative inline-flex items-center">
            <input
              aria-label={`Duty rate percent for ${item.sku}`}
              type="number"
              min={0}
              step="0.1"
              value={item.dutyRatePct}
              onChange={(e) =>
                onChange({ dutyRatePct: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-[4.5rem] rounded border border-slate-200 bg-white pl-1.5 pr-5 py-1 text-right font-mono tabular-nums focus:border-teal-600 transition-colors"
            />
            <span className="pointer-events-none absolute right-1.5 select-none font-mono text-[10px] text-slate-400">
              %
            </span>
          </div>
        </td>
        <td className="whitespace-nowrap px-2 py-2.5 text-right bg-teal-50/40">
          <div className="font-mono text-sm font-bold tabular-nums text-teal-900">
            {fmtMoney(calc.trueLandedCostPerUnit, currency)}
          </div>
          <div
            className="text-[10px] font-mono text-slate-500 tabular-nums"
            title={`${calc.landedMultiplier.toFixed(2)}x FOB · ${calc.allocationSharePct.toFixed(1)}% of shared logistics`}
          >
            {calc.landedMultiplier.toFixed(2)}x · {calc.allocationSharePct.toFixed(1)}%
          </div>
        </td>
        <td className="px-1.5 py-2.5 text-right">
          <div className="relative inline-flex items-center">
            <span className="pointer-events-none absolute left-1.5 select-none font-mono text-[10px] text-slate-400">
              {getCurrencySymbol(currency)}
            </span>
            <input
              aria-label={`Retail price for ${item.sku}`}
              type="number"
              min={0}
              step="0.01"
              value={item.retailPrice}
              onChange={(e) =>
                onChange({ retailPrice: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-20 rounded border border-slate-300 bg-white pl-5 pr-1.5 py-1 text-right font-mono font-semibold tabular-nums text-slate-900 focus:border-teal-600 transition-colors"
            />
          </div>
        </td>
        <td className="whitespace-nowrap px-2 py-2.5 text-right">
          <div
            className={`font-mono text-sm font-bold tabular-nums ${
              calc.isUnprofitable ? "text-red-700" : "text-emerald-700"
            }`}
          >
            {fmtMoney(calc.netProfitPerUnit, currency)}
          </div>
          <div className="text-[10px] font-mono tabular-nums text-slate-600">
            {fmtPct(calc.netMarginPct)} net
          </div>
        </td>
        <td className="whitespace-nowrap px-2 py-2.5 text-right font-mono font-semibold tabular-nums text-slate-800">
          {calc.breakEvenRoas !== null ? `${calc.breakEvenRoas.toFixed(2)}x` : "N/A"}
        </td>
        <td className="pl-1.5 pr-4 py-2.5 text-right">
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleExpand}
              aria-expanded={isExpanded}
              title="Waterfall & Price Solver"
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-1 text-[11px] font-semibold transition-colors ${
                isExpanded
                  ? "border-teal-700 bg-teal-50 text-teal-900"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Calculator className="h-3 w-3 text-teal-700" aria-hidden="true" />
              <span className="sr-only @[60rem]:not-sr-only">Solver</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform duration-200 ${
                  isExpanded ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${item.sku}`}
              className="rounded-md border border-slate-200 p-1 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </td>
      </tr>

      {isExpanded && (
        <tr className="bg-slate-50/90">
          <td colSpan={10} className="px-5 py-4">
            <div className="animate-drawer-reveal grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Cost Waterfall — Full Line-by-Line Reconciliation */}
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    A. Per-Unit Landed Cost Buildup — {item.sku}
                  </h3>
                  <dl className="grid grid-cols-2 gap-y-1 text-xs">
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
                  </dl>
                </div>

                <div className="border-t border-slate-200 pt-3 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    B. Per-Unit Profit Waterfall (Revenue − Costs)
                  </h3>
                  <dl className="grid grid-cols-2 gap-y-1 text-xs">
                    <dt className="font-semibold text-slate-900">Retail Price / Unit</dt>
                    <dd className="text-right font-mono font-semibold tabular-nums text-slate-900">
                      {fmtMoney(calc.retailPrice, currency)}
                    </dd>
                    <dt className="text-slate-600">True Landed Cost / Unit</dt>
                    <dd className="text-right font-mono tabular-nums text-slate-700">
                      -{fmtMoney(calc.trueLandedCostPerUnit, currency)}
                    </dd>
                    <dt className="text-slate-600">Payment Gateway Fee</dt>
                    <dd className="text-right font-mono tabular-nums text-slate-700">
                      -{fmtMoney(calc.paymentFeePerUnit, currency)}
                    </dd>
                    <dt className="text-slate-600">
                      Return / Refund Loss ({calc.effectiveReturnRatePct.toFixed(1)}%)
                    </dt>
                    <dd className="text-right font-mono tabular-nums text-slate-700">
                      -{fmtMoney(calc.returnLossPerUnit, currency)}
                    </dd>
                    <dt className="text-slate-600">3PL Pick &amp; Pack</dt>
                    <dd className="text-right font-mono tabular-nums text-slate-700">
                      -{fmtMoney(calc.fulfillmentFeePerUnit, currency)}
                    </dd>
                    <dt className="text-slate-600">Outbound Shipping Subsidy</dt>
                    <dd className="text-right font-mono tabular-nums text-slate-700">
                      -{fmtMoney(calc.shippingSubsidyPerUnit, currency)}
                    </dd>
                    <dt className="text-slate-600">Blended CAC / Ad Spend</dt>
                    <dd className="text-right font-mono tabular-nums text-slate-700">
                      -{fmtMoney(calc.blendedCacPerUnit, currency)}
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
                        Target Profit ({getCurrencySymbol(currency)})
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

interface AdornedNumberInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  step?: string;
}

function AdornedNumberInput({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = "0.01",
}: AdornedNumberInputProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600">
        {label}
      </label>
      <div className="relative mt-1 flex items-center">
        {prefix && (
          <span className="pointer-events-none absolute left-2.5 select-none font-mono text-xs text-slate-400">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          min={0}
          step={step}
          value={value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className={`w-full rounded-lg border border-slate-200 bg-white py-1.5 font-mono text-sm tabular-nums text-slate-900 focus:border-teal-600 transition-colors ${
            prefix ? "pl-7" : "pl-2.5"
          } ${suffix ? "pr-7" : "pr-2.5"}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-2.5 select-none font-mono text-xs text-slate-400">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
