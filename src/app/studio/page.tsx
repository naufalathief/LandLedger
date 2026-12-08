import crypto from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  Anchor,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Database,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "lucide-react";
import studioStatusData from "@/data/studio-status.json";
import { getDb } from "@/lib/db";
import { getBillingConfigStatus } from "@/lib/billing";
import {
  countPendingEntitlements,
  getRecentBillingAlerts,
  type BillingAlert,
} from "@/lib/billing-ledger";
import { CopyPromptButton } from "@/components/CopyPromptButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mission Control · Studio Monitor",
  description: "Private 6-Division Autonomous SaaS Studio mission control.",
  robots: { index: false, follow: false },
};

interface StudioTicket {
  division: string;
  board: string;
  id: string;
  title: string;
  status: string;
  updated: string;
  owner: string;
}

interface StudioStatusSnapshot {
  generatedAt: string;
  generatedDisplay: string;
  overallHealth: string;
  pausedDivisions?: string[];
  counts: {
    totalTickets: number;
    boardsScanned: number;
    redFlags: number;
    staleTickets: number;
    missingSops: number;
    dirtyGitPaths: number;
  };
  alerts: {
    redFlags: StudioTicket[];
    staleTickets: Array<StudioTicket & { ageHours: number }>;
    missingAssets: string[];
    dirtyGitCount: number;
  };
  tickets: StudioTicket[];
}

const DIVISIONS = [
  { key: "Dev", sop: ".agents/dev/README.md", label: "Engineering / Dev", tier: "Active", board: "TASK_BOARD.md" },
  { key: "Ops", sop: ".agents/ops/README.md", label: "Publishing & Ops", tier: "Active", board: "OPS_BOARD.md" },
  { key: "Marketing", sop: ".agents/marketing/README.md", label: "Growth & Marketing", tier: "Paused", board: "MARKETING_BOARD.md" },
  { key: "Product", sop: ".agents/product/README.md", label: "Product & Strategy", tier: "Standby", board: "ROADMAP.md" },
  { key: "Revenue", sop: ".agents/revenue/README.md", label: "Revenue & CS", tier: "Standby", board: "FEEDBACK_LOG.md" },
  { key: "Compliance", sop: ".agents/compliance/README.md", label: "Legal & Compliance", tier: "Standby", board: "COMPLIANCE_LOG.md" },
] as const;

const RED_FLAG_STATUSES = new Set(["BLOCKED", "QA FAILED", "ERROR", "REJECTED"]);

function isAuthorizedKey(provided: string | string[] | undefined): boolean {
  const expected = process.env.STUDIO_MONITOR_KEY?.trim() || "";
  if (!expected) return false;
  const candidate = Array.isArray(provided) ? provided[0] : provided;
  if (!candidate) return false;

  const expectedBuf = Buffer.from(expected, "utf8");
  const candidateBuf = Buffer.from(candidate, "utf8");
  if (expectedBuf.length !== candidateBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, candidateBuf);
}

function getRuntimeHealth(): {
  dbOk: boolean;
  billingProvider: "whop" | "paddle";
  billingMode: "live" | "sandbox" | "unconfigured";
  billingAlerts: BillingAlert[];
  pendingEntitlements: number;
} {
  let dbOk = false;
  let billingAlerts: BillingAlert[] = [];
  let pendingEntitlements = 0;
  try {
    const db = getDb();
    db.prepare("SELECT 1").get();
    dbOk = true;
    billingAlerts = getRecentBillingAlerts(db);
    pendingEntitlements = countPendingEntitlements(db);
  } catch {
    dbOk = false;
  }
  const billing = getBillingConfigStatus();
  return {
    dbOk,
    billingProvider: billing.provider,
    billingMode: billing.mode,
    billingAlerts,
    pendingEntitlements,
  };
}

const BILLING_ALERT_LABELS: Record<string, string> = {
  revoked: "Revoked (refund / dispute / cancel)",
  pending_unclaimed: "Unclaimed purchase (no matching account)",
  ignored_out_of_order: "Ignored out-of-order event",
  ignored_stale_membership: "Ignored stale membership event",
  ignored_unmapped_plan: "Unmapped Whop plan ID",
};

const AUTONOMOUS_DOD_FOOTER =
  "Autonomous Definition of Done: resolve all placeholders from repo source-of-truth files (OPS_BOARD.md, CHANGELOG.md, src/lib/legal.ts), self-audit for leftover TODO/[INSERT_ placeholders, update the board, run `python scripts/studio_monitor.py`, and `git commit` + `git push origin main` before reporting a concise executive summary.";

function buildAgentPrompt(ticket: StudioTicket): string {
  const div = DIVISIONS.find(
    (d) => d.key.toLowerCase() === ticket.division.toLowerCase()
  );
  const sop = div?.sop ?? ".agents/README.md";
  if (ticket.division.toLowerCase() === "product") {
    return `Read ${sop}. Review ${ticket.id} from ${ticket.board} ("${ticket.title}") and draft a focused TODO ticket in TASK_BOARD.md if ready. ${AUTONOMOUS_DOD_FOOTER}`;
  }
  return `Read ${sop}. Execute ${ticket.id} from ${ticket.board} ("${ticket.title}"). ${AUTONOMOUS_DOD_FOOTER}`;
}

function statusBadgeClass(status: string): string {
  switch (status.toUpperCase()) {
    case "DONE":
    case "QA PASSED":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "BLOCKED":
    case "QA FAILED":
    case "ERROR":
    case "REJECTED":
      return "bg-red-100 text-red-800 border-red-200";
    case "IN PROGRESS":
    case "READY FOR QA":
      return "bg-amber-100 text-amber-900 border-amber-200";
    case "PAUSED":
      return "bg-violet-100 text-violet-800 border-violet-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export default async function StudioDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string | string[] }>;
}) {
  const params = await searchParams;
  const authorized = isAuthorizedKey(params.key);

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] px-4 py-16">
        <div
          role="alert"
          className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs space-y-4"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-red-700">
              HTTP 403 · Access Denied
            </p>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Studio Monitor Key Required
            </h1>
            <p className="text-sm text-slate-600">
              This private operations dashboard requires a valid{" "}
              <code>?key=...</code> token matching{" "}
              <code>STUDIO_MONITOR_KEY</code>.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Return to LandedLedger
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const data = studioStatusData as unknown as StudioStatusSnapshot;
  const runtime = getRuntimeHealth();
  const hasRedFlags = data.counts.redFlags > 0;
  const isWarning =
    !hasRedFlags &&
    (data.counts.staleTickets > 0 || data.counts.missingSops > 0);

  const pausedDivisionKeys = new Set(
    [
      ...(data.pausedDivisions ?? []),
      ...DIVISIONS.filter((d) => d.tier === "Paused").map((d) => d.key),
    ].map((k) => k.toLowerCase())
  );
  const isPausedTicket = (t: StudioTicket) =>
    t.status.toUpperCase() === "PAUSED" ||
    pausedDivisionKeys.has(t.division.toLowerCase());

  const openTickets = data.tickets.filter(
    (t) => t.status.toUpperCase() !== "DONE"
  );
  const blockedTickets = openTickets.filter(
    (t) => !isPausedTicket(t) && RED_FLAG_STATUSES.has(t.status.toUpperCase())
  );
  // PAUSED divisions/tickets are skipped by autonomous runs → never queued for action.
  const actionQueue = [
    ...blockedTickets,
    ...openTickets.filter(
      (t) => !isPausedTicket(t) && !RED_FLAG_STATUSES.has(t.status.toUpperCase())
    ),
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      {/* Dedicated Standalone Studio Header (No Public Marketing Navbar Overlap) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Anchor className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900">
                  LandedLedger Studio
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    hasRedFlags
                      ? "border-red-300 bg-red-50 text-red-800"
                      : isWarning
                        ? "border-amber-300 bg-amber-50 text-amber-900"
                        : "border-emerald-300 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {hasRedFlags ? (
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  )}
                  {hasRedFlags ? "Red Flags" : isWarning ? "Warning" : "Healthy"}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-mono">
                Snapshot: {data.generatedDisplay} · {openTickets.length} open /{" "}
                {data.counts.totalTickets} total
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Runtime DB & Billing Indicators (Safe: no secret values exposed) */}
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                runtime.dbOk
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              <Database className="h-3 w-3" aria-hidden="true" />
              DB: {runtime.dbOk ? "SQLite OK" : "Error"}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                runtime.billingMode === "live"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              <CreditCard className="h-3 w-3" aria-hidden="true" />
              {runtime.billingProvider === "whop" ? "Whop" : "Paddle"}: {runtime.billingMode}
            </span>

            <Link
              href="/app"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              /app
              <ExternalLink className="h-3 w-3 text-slate-400" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              /pricing
              <ExternalLink className="h-3 w-3 text-slate-400" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Top "Needs Your Action" Owner Queue & Live Blocker Spotlight */}
        <section
          aria-label="Needs Your Action"
          className={`rounded-2xl border p-4 sm:p-5 shadow-xs space-y-3 ${
            blockedTickets.length > 0
              ? "border-red-300 bg-red-50/70"
              : "border-teal-200 bg-white"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {blockedTickets.length > 0 ? (
                <AlertTriangle className="h-4 w-4 text-red-700" aria-hidden="true" />
              ) : (
                <Zap className="h-4 w-4 text-teal-700" aria-hidden="true" />
              )}
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Needs Your Action ({actionQueue.length})
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {blockedTickets.length} blocked · {actionQueue.length - blockedTickets.length} queued
            </span>
          </div>

          {actionQueue.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs font-medium text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              All divisions are clear—zero blockers or pending items.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {actionQueue.map((ticket) => {
                const isBlocked = RED_FLAG_STATUSES.has(
                  ticket.status.toUpperCase()
                );
                return (
                  <div
                    key={`action-${ticket.board}-${ticket.id}`}
                    className={`min-w-0 rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${
                      isBlocked
                        ? "border-red-300 bg-white shadow-xs"
                        : "border-slate-200 bg-slate-50/70"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {ticket.id}
                          </span>
                          <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                            {ticket.division}
                          </span>
                        </div>
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${statusBadgeClass(
                            ticket.status
                          )}`}
                        >
                          {ticket.status}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-900 leading-snug break-words">
                        {ticket.title}
                      </p>
                      <p className="text-[11px] text-slate-600 break-words">
                        {ticket.owner}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                      <span className="font-mono text-[10px] text-slate-500">
                        {ticket.board}
                      </span>
                      <CopyPromptButton prompt={buildAgentPrompt(ticket)} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Billing Alerts: refunds/disputes/cancellations, unclaimed purchases, ignored stale events */}
        <section
          aria-label="Billing Alerts"
          className={`rounded-2xl border p-4 sm:p-5 shadow-xs space-y-3 ${
            runtime.billingAlerts.length > 0
              ? "border-amber-300 bg-amber-50/60"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-slate-700" aria-hidden="true" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Billing Alerts ({runtime.billingAlerts.length})
              </h2>
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              {runtime.pendingEntitlements} unclaimed purchase(s)
            </span>
          </div>
          {runtime.billingAlerts.length === 0 ? (
            <p className="text-xs text-slate-600">
              No refunds, disputes, cancellations, or ignored stale webhook events.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {runtime.billingAlerts.map((a) => (
                <li
                  key={a.eventId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-slate-900">
                    {BILLING_ALERT_LABELS[a.outcome] ?? a.outcome}
                  </span>
                  <span className="font-mono text-[11px] text-slate-600">{a.eventType}</span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {a.processedAt.replace("T", " ").slice(0, 16)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 6-Division Mission Control Grid (Active Expanded, DONE Collapsed) */}
        <section className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            6-Division Boards
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {DIVISIONS.map((div) => {
              const divTickets = data.tickets.filter(
                (t) => t.division.toLowerCase() === div.key.toLowerCase()
              );
              const activeTickets = divTickets.filter(
                (t) => t.status.toUpperCase() !== "DONE"
              );
              const doneTickets = divTickets.filter(
                (t) => t.status.toUpperCase() === "DONE"
              );
              const isDivisionPaused = pausedDivisionKeys.has(div.key.toLowerCase());
              const tierLabel = isDivisionPaused ? "PAUSED" : div.tier;

              return (
                <article
                  key={div.key}
                  className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-900">
                          {div.label}
                        </h3>
                        <p className="font-mono text-[11px] text-slate-500">
                          {div.board}
                        </p>
                      </div>
                      <span
                        data-testid={`division-tier-${div.key.toLowerCase()}`}
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          isDivisionPaused
                            ? "border border-violet-300 bg-violet-50 text-violet-800"
                            : div.tier === "Active"
                              ? "border border-teal-200 bg-teal-50 text-teal-800"
                              : "border border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        {tierLabel}
                      </span>
                    </div>

                    {/* Active Tickets Expanded at Top */}
                    {activeTickets.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-500 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                        No open tickets
                      </div>
                    ) : (
                      <ul className="space-y-2">
                        {activeTickets.map((t) => (
                          <li
                            key={`${t.board}-${t.id}`}
                            className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 text-xs space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono font-bold text-slate-900">
                                {t.id}
                              </span>
                              <span
                                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${statusBadgeClass(
                                  t.status
                                )}`}
                              >
                                {t.status}
                              </span>
                            </div>
                            <p className="text-[11px] font-medium text-slate-800 leading-snug break-words">
                              {t.title}
                            </p>
                            <div className="flex justify-end pt-0.5">
                              {isDivisionPaused || isPausedTicket(t) ? (
                                <span className="rounded border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-800">
                                  PAUSED · Copy Prompt disabled
                                </span>
                              ) : (
                                <CopyPromptButton prompt={buildAgentPrompt(t)} />
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Collapsed DONE Tickets by Default */}
                    {doneTickets.length > 0 && (
                      <details className="group rounded-lg border border-slate-100 bg-slate-50/50">
                        <summary className="flex cursor-pointer list-none items-center justify-between px-2.5 py-2 text-[11px] font-semibold text-slate-600 hover:text-slate-900 select-none">
                          <span className="inline-flex items-center gap-1">
                            <ChevronRight
                              className="h-3.5 w-3.5 transition-transform duration-150 group-open:rotate-90"
                              aria-hidden="true"
                            />
                            Show {doneTickets.length} completed
                          </span>
                          <span className="font-mono text-[10px] text-emerald-700">
                            DONE
                          </span>
                        </summary>
                        <ul className="space-y-1.5 border-t border-slate-100 p-2">
                          {doneTickets.map((t) => (
                            <li
                              key={`done-${t.board}-${t.id}`}
                              className="rounded border border-slate-100 bg-white px-2 py-1.5 text-[11px]"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono font-semibold text-slate-700">
                                  {t.id}
                                </span>
                                <span className="font-mono text-[10px] text-slate-400">
                                  {t.updated}
                                </span>
                              </div>
                              <p className="mt-0.5 line-clamp-2 text-slate-600">
                                {t.title}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                    <span>
                      {activeTickets.length} active · {doneTickets.length} done
                    </span>
                    <span className="font-mono text-[10px]">{div.sop}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
