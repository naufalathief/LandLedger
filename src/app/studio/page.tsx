import crypto from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import studioStatusData from "@/data/studio-status.json";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Monitor",
  description: "Private 6-Division Autonomous SaaS Studio health dashboard.",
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
  { key: "Dev", label: "Engineering / Dev", tier: "Active", board: "TASK_BOARD.md" },
  { key: "Ops", label: "Publishing & Ops", tier: "Active", board: "OPS_BOARD.md" },
  { key: "Marketing", label: "Growth & Marketing", tier: "Active", board: "MARKETING_BOARD.md" },
  { key: "Product", label: "Product & Strategy", tier: "Standby", board: "ROADMAP.md" },
  { key: "Revenue", label: "Revenue & CS", tier: "Standby", board: "FEEDBACK_LOG.md" },
  { key: "Compliance", label: "Legal & Compliance", tier: "Standby", board: "COMPLIANCE_LOG.md" },
] as const;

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
      <div className="mx-auto max-w-lg px-4 py-20 sm:px-6">
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs space-y-4"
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
  const hasRedFlags = data.counts.redFlags > 0;
  const isWarning = !hasRedFlags && (data.counts.staleTickets > 0 || data.counts.missingSops > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Overall Studio Health Banner */}
      <section
        className={`rounded-2xl border p-5 shadow-xs ${
          hasRedFlags
            ? "border-red-300 bg-red-50/90"
            : isWarning
              ? "border-amber-300 bg-amber-50/80"
              : "border-emerald-200 bg-emerald-50/70"
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            {hasRedFlags ? (
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-red-700" aria-hidden="true" />
            ) : (
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
            )}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                LandedLedger · 6-Division Autonomous Studio
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                Studio Health:{" "}
                <span
                  className={
                    hasRedFlags
                      ? "text-red-700"
                      : isWarning
                        ? "text-amber-800"
                        : "text-emerald-700"
                  }
                >
                  {data.overallHealth}
                </span>
              </h1>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/90 px-3 py-1.5 font-mono text-xs text-slate-700">
            <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Snapshot: {data.generatedDisplay}</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5">
            <div className="text-[11px] font-medium uppercase text-slate-500">Tickets Tracked</div>
            <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-slate-900">
              {data.counts.totalTickets}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5">
            <div className="text-[11px] font-medium uppercase text-slate-500">Red Flags</div>
            <div
              className={`mt-0.5 font-mono text-xl font-bold tabular-nums ${
                data.counts.redFlags > 0 ? "text-red-700" : "text-emerald-700"
              }`}
            >
              {data.counts.redFlags}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5">
            <div className="text-[11px] font-medium uppercase text-slate-500">Stale (&gt;2h)</div>
            <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-slate-900">
              {data.counts.staleTickets}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5">
            <div className="text-[11px] font-medium uppercase text-slate-500">Missing SOPs</div>
            <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-slate-900">
              {data.counts.missingSops}
            </div>
          </div>
        </div>
      </section>

      {/* Red Flag Blocker Alerts (Always at Top When Present) */}
      {hasRedFlags && (
        <section
          role="alert"
          className="rounded-xl border-2 border-red-300 bg-red-50 p-4 space-y-2"
        >
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-900">
            <AlertTriangle className="h-4 w-4 text-red-700" aria-hidden="true" />
            Active Red Flag Blockers ({data.alerts.redFlags.length})
          </h2>
          <ul className="space-y-2">
            {data.alerts.redFlags.map((flag) => (
              <li
                key={`${flag.board}-${flag.id}`}
                className="rounded-lg border border-red-200 bg-white p-3 text-xs text-slate-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold text-red-800">
                    {flag.id} · {flag.status}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {flag.board} · {flag.updated}
                  </span>
                </div>
                <p className="mt-1 font-medium text-slate-900">{flag.title}</p>
                <p className="mt-0.5 text-slate-600">{flag.owner}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 6-Division Status Grid (Mobile-First Cards) */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
          6-Division Overview
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DIVISIONS.map((div) => {
            const divTickets = data.tickets.filter(
              (t) => t.division.toLowerCase() === div.key.toLowerCase()
            );
            const activeCount = divTickets.filter(
              (t) => t.status !== "DONE"
            ).length;
            const blockedCount = divTickets.filter((t) =>
              ["BLOCKED", "QA FAILED", "ERROR"].includes(t.status)
            ).length;

            return (
              <article
                key={div.key}
                className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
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
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        div.tier === "Active"
                          ? "bg-teal-50 text-teal-800 border border-teal-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      {div.tier}
                    </span>
                  </div>

                  {divTickets.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-500">
                      No active tickets logged yet.
                    </div>
                  ) : (
                    <ul className="space-y-1.5">
                      {divTickets.map((t) => (
                        <li
                          key={`${t.board}-${t.id}`}
                          className="rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2 text-xs"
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
                          <p className="mt-1 line-clamp-2 text-[11px] text-slate-700 leading-snug">
                            {t.title}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                  <span>
                    {activeCount} open · {divTickets.length - activeCount} done
                  </span>
                  {blockedCount > 0 ? (
                    <span className="font-semibold text-red-700">
                      {blockedCount} blocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Clear
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
