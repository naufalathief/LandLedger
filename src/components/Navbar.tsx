"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Anchor, Menu, X, LogOut } from "lucide-react";

interface NavUser {
  id: string;
  name: string;
  email: string;
  plan: "free" | "pro" | "brand" | "team";
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) {
          setUser(data.user ?? null);
        }
      })
      .catch(() => {
        // ignore network hiccup
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition-colors ${
      pathname === href
        ? "text-teal-800"
        : "text-slate-600 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-slate-900 font-semibold tracking-tight"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white shadow-xs">
              <Anchor className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight">
              Landed<span className="text-teal-700">Ledger</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            <Link href="/app" className={navLinkClass("/app")}>
              Workbench
            </Link>
            <Link href="/pricing" className={navLinkClass("/pricing")}>
              Pricing
            </Link>
            <Link href="/#how-it-works" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              How It Works
            </Link>
            <Link href="/#faq" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              FAQ
            </Link>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                <span className="h-2 w-2 rounded-full bg-teal-600" aria-hidden="true" />
                {user.name}
                <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-teal-800">
                  {user.plan}
                </span>
              </span>
              <Link
                href="/app"
                className="rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
              >
                Open Workbench
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/app"
                className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-teal-800 transition-colors"
              >
                Launch Workbench
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2">
            <Link
              href="/app"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Workbench
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Pricing
            </Link>
            <Link
              href="/#faq"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              FAQ
            </Link>
          </div>
          <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-3 text-xs text-slate-600">
                  Signed in as <strong>{user.email}</strong> ({user.plan.toUpperCase()})
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-lg bg-teal-700 px-3 py-2 text-center text-sm font-semibold text-white"
                >
                  Create Free Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
