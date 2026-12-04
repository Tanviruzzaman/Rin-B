"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";

export function Footer() {
  const { t } = useLanguage();
  const { user, isAdmin } = useAuth();

  return (
    <footer className="print-hidden border-t border-border bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="font-semibold text-slate-900">
            {t(
              "ঋণবন্ধু (RinBondhu) · এসডিজি ৮.৩ ও ৮.১০ — অন্তর্ভুক্তিমূলক অর্থায়ন উদ্যোগ",
              "RinBondhu · SDG 8.3 & 8.10 — Financial Inclusion Initiative"
            )}
          </p>
          <p>
            {t(
              "তথ্যটি শুধু জানার জন্য, আর্থিক পরামর্শ নয়। মূল কাগজপত্র ব্যাংক বা এনজিও যাচাই করবে।",
              "Information only, not financial advice. Original documents are verified by partner banks & NGOs."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-slate-600">
          <Link href="/" className="hover:text-slate-900 transition-colors">
            {t("ড্যাশবোর্ড", "Dashboard")}
          </Link>
          <Link href="/chat" className="hover:text-slate-900 transition-colors">
            {t("AI লোন উপদেষ্টা", "AI Advisor")}
          </Link>
          <Link href="/eligibility" className="hover:text-slate-900 transition-colors">
            {t("কিস্তি ও যোগ্যতা", "EMI & Eligibility")}
          </Link>
          <Link href="/reports" className="hover:text-slate-900 transition-colors">
            {t("আমার রিপোর্ট", "My Reports")}
          </Link>
          <Link href="/features" className="hover:text-slate-900 transition-colors">
            {t("ব্যবহার নির্দেশিকা", "Feature Guide")}
          </Link>
          {isAdmin && (
            <Link href="/lender" className="hover:text-slate-900 transition-colors font-semibold text-primary">
              {t("ফিল্ড পোর্টাল", "Field Portal")}
            </Link>
          )}
          {!user && (
            <Link href="/signin" className="hover:text-slate-900 transition-colors">
              {t("সাইন ইন", "Sign In")}
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
