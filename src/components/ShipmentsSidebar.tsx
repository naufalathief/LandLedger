"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Copy,
  FolderOpen,
  PanelLeftClose,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import {
  calculateShipment,
  DEFAULT_SCENARIO,
  type ShipmentInput,
} from "@/lib/calculations";
import { formatMoney } from "@/lib/currencies";

export type SavedShipmentItem = ShipmentInput & {
  id: string;
  createdAt?: string;
  updatedAt?: string;
};

interface ShipmentsSidebarProps {
  userLoggedIn: boolean;
  loading: boolean;
  savedShipments: SavedShipmentItem[];
  activeShipmentId: string | null;
  desktopOpen: boolean;
  mobileOpen: boolean;
  onToggleDesktop: () => void;
  onCloseMobile: () => void;
  onSelectShipment: (shipment: SavedShipmentItem) => void;
  onNewShipment: () => void;
  onLoadSample: () => void;
  onDuplicateCurrent: () => void;
  onDeleteShipment: (id: string) => void;
}

function formatShortDate(iso?: string): string {
  if (!iso) return "Saved";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Saved";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function ShipmentsSidebar({
  userLoggedIn,
  loading,
  savedShipments,
  activeShipmentId,
  desktopOpen,
  mobileOpen,
  onToggleDesktop,
  onCloseMobile,
  onSelectShipment,
  onNewShipment,
  onLoadSample,
  onDuplicateCurrent,
  onDeleteShipment,
}: ShipmentsSidebarProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sidebarBody = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-4 w-4 text-teal-700" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Shipments / POs
          </h2>
        </div>
        <button
          type="button"
          onClick={mobileOpen ? onCloseMobile : onToggleDesktop}
          aria-label="Close shipments sidebar"
          className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-1.5 border-b border-slate-100 p-3">
        <button
          type="button"
          onClick={() => {
            onNewShipment();
            onCloseMobile();
          }}
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New PO
        </button>
        <button
          type="button"
          onClick={() => {
            onDuplicateCurrent();
            onCloseMobile();
          }}
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          Duplicate
        </button>
      </div>

      {/* Shipment List or Guest Empty State */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {loading ? (
          <div className="space-y-2">
            <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
          </div>
        ) : !userLoggedIn ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-3">
            <p className="text-xs font-semibold text-slate-900">
              Save &amp; compare multiple POs
            </p>
            <p className="text-[11px] leading-relaxed text-slate-600">
              Create a free account to persist shipments, switch between supplier
              quotes, and compare tariff scenarios side by side.
            </p>
            <div className="flex flex-col gap-1.5">
              <Link
                href="/signup"
                onClick={onCloseMobile}
                className="w-full rounded-lg bg-teal-700 px-3 py-1.5 text-center text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
              >
                Create Free Account
              </Link>
              <button
                type="button"
                onClick={() => {
                  onLoadSample();
                  onCloseMobile();
                }}
                className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Load Sample PO
              </button>
            </div>
          </div>
        ) : savedShipments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center space-y-2">
            <p className="text-xs font-semibold text-slate-800">
              No saved POs yet
            </p>
            <p className="text-[11px] text-slate-500">
              Edit the workbench and click <strong>Save Shipment</strong> to store your first PO here.
            </p>
            <button
              type="button"
              onClick={() => {
                onLoadSample();
                onCloseMobile();
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3 w-3" />
              Load Sample
            </button>
          </div>
        ) : (
          savedShipments.map((s) => {
            const calc = calculateShipment(s, DEFAULT_SCENARIO);
            const isActive = activeShipmentId === s.id;
            const isProfitable = calc.totalProjectedNetProfit >= 0;
            const isConfirming = confirmDeleteId === s.id;

            return (
              <div
                key={s.id}
                className={`rounded-xl border p-2.5 transition-all ${
                  isActive
                    ? "border-teal-600 bg-teal-50/50 shadow-xs"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectShipment(s);
                    setConfirmDeleteId(null);
                    onCloseMobile();
                  }}
                  className="w-full text-left space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="line-clamp-2 text-xs font-semibold text-slate-900 leading-snug">
                      {s.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-medium text-slate-500">
                      {formatShortDate(s.updatedAt)} · {s.items.length} SKU
                      {s.items.length === 1 ? "" : "s"}
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                        isProfitable
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {isProfitable ? "+" : ""}
                      {formatMoney(calc.totalProjectedNetProfit, s.currency)}
                    </span>
                  </div>
                </button>

                <div className="mt-2 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-1.5">
                  {isConfirming ? (
                    <>
                      <span className="mr-auto text-[10px] font-semibold text-red-700">
                        Delete PO?
                      </span>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDeleteShipment(s.id);
                        }}
                        className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-red-700"
                      >
                        Confirm
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(s.id)}
                      aria-label={`Delete ${s.name}`}
                      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Saved shipments workspace"
        className={`hidden lg:block shrink-0 transition-all duration-200 ease-out ${
          desktopOpen ? "w-72 opacity-100" : "w-0 overflow-hidden opacity-0"
        }`}
      >
        <div className="sticky top-20 h-[calc(100vh-6rem)] w-72 overflow-hidden rounded-xl border border-slate-200 shadow-xs">
          {sidebarBody}
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Saved shipments drawer">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="fixed inset-y-0 left-0 w-80 max-w-[85vw] shadow-xl animate-drawer-reveal">
            {sidebarBody}
          </div>
        </div>
      )}
    </>
  );
}
