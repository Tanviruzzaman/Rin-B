"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LogIn, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { LanguageToggle, useLanguage } from "@/lib/i18n";

const CUSTOMER_NAV_LINKS = [
  { href: "/", bn: "হোম", en: "Home" },
  { href: "/chat", bn: "AI লোন উপদেষ্টা", en: "AI Advisor" },
  { href: "/dashboard", bn: "কিস্তি ও যোগ্যতা", en: "EMI & Eligibility" },
  { href: "/compare", bn: "তুলনা", en: "Compare" },
  { href: "/features", bn: "ব্যবহার নির্দেশিকা", en: "Guide" },
];

const ADMIN_NAV_LINKS = [
  { href: "/", bn: "হোম", en: "Home" },
  { href: "/chat", bn: "AI লোন উপদেষ্টা", en: "AI Advisor" },
  { href: "/dashboard", bn: "কিস্তি ও যোগ্যতা", en: "EMI & Eligibility" },
  { href: "/compare", bn: "তুলনা", en: "Compare" },
  { href: "/lender", bn: "ফিল্ড পোর্টাল", en: "Field Portal" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, t } = useLanguage();
  const { user, isAdmin, signOut } = useAuth();

  const navLinks = isAdmin ? ADMIN_NAV_LINKS : CUSTOMER_NAV_LINKS;

  const handleSignOut = () => {
    signOut();
    setMobileOpen(false);
    toast.success(t("সাইন আউট সম্পন্ন হয়েছে।", "Signed out."));
    if (pathname?.startsWith("/lender")) {
      router.push("/signin");
    }
  };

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
          className="hidden md:flex items-center gap-4 lg:gap-5"
          aria-label={t("প্রধান নেভিগেশন", "Main navigation")}
        >
          {navLinks.map((link) => {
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

        {/* Zone 3: Language Toggle + Single Clean Auth Button */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <LanguageToggle />

          {user ? (
            <div className="hidden sm:flex items-center gap-2.5 shrink-0">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap max-w-[170px] truncate">
                {lang === "en" ? user.name_en ?? user.name : user.name}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("লগআউট", "Sign Out")}</span>
              </button>
            </div>
          ) : (
            <Link
              href="/signin"
              className="hidden sm:inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:bg-emerald-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("সাইন ইন", "Sign In")}</span>
            </Link>
          )}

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
          {navLinks.map((link) => {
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

          {isAdmin && (
            <Link
              href="/features"
              onClick={() => setMobileOpen(false)}
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                pathname === "/features"
                  ? "bg-emerald-50 text-primary"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {t("ব্যবহার নির্দেশিকা", "Guide")}
            </Link>
          )}

          <div className="border-t border-slate-100 pt-2">
            {user ? (
              <div className="flex items-center justify-between gap-2 px-1 py-1">
                <span className="text-xs font-medium text-slate-700 truncate">
                  {lang === "en" ? user.name_en ?? user.name : user.name}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("লগআউট", "Sign Out")}</span>
                </button>
              </div>
            ) : (
              <Link
                href="/signin"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-emerald-800 transition-colors"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{t("সাইন ইন", "Sign In")}</span>
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
