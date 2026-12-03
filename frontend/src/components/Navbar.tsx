"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { LanguageToggle, useLanguage } from "@/lib/i18n";

const NAV_LINKS = [
  { href: "/", bn: "হোম", en: "Home" },
  { href: "/chat", bn: "চ্যাট ও ভয়েস", en: "Chat & Voice" },
  { href: "/dashboard", bn: "লোন খুঁজুন", en: "Find Loans" },
  { href: "/compare", bn: "তুলনা", en: "Compare" },
  { href: "/lender", bn: "ফিল্ড পোর্টাল", en: "Lender Portal" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <header className="print-hidden sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Single clean brand wordmark */}
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          {t("ঋণবন্ধু", "RinBondhu")}
        </Link>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          className="hidden md:flex items-center gap-6 lg:gap-7"
          aria-label={t("প্রধান নেভিগেশন", "Main navigation")}
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-1 border-b-2 ${
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                }`}
              >
                {t(link.bn, link.en)}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Language Toggle + Single primary action */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <LanguageToggle />

          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:bg-emerald-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {t("লোন যাচাই করুন", "Check Eligibility")}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-slate-700 hover:bg-slate-50"
            aria-label={mobileOpen ? t("মেনু বন্ধ করুন", "Close menu") : t("মেনু খুলুন", "Open menu")}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="md:hidden border-t border-border bg-white px-4 py-3 space-y-2"
          aria-label={t("মোবাইল নেভিগেশন", "Mobile navigation")}
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active
                    ? "bg-emerald-50 text-primary"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {t(link.bn, link.en)}
              </Link>
            );
          })}
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="block w-full rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-semibold text-white"
          >
            {t("লোন যাচাই করুন", "Check Eligibility")}
          </Link>
        </nav>
      )}
    </header>
  );
}
