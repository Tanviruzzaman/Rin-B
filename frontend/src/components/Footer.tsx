"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n";

export function Footer() {
  const { t } = useLanguage();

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
          <Link href="/chat" className="hover:text-slate-900 transition-colors">
            {t("চ্যাট ও ভয়েস", "Chat & Voice")}
          </Link>
          <Link href="/dashboard" className="hover:text-slate-900 transition-colors">
            {t("লোন যাচাই", "Find Loans")}
          </Link>
          <Link href="/compare" className="hover:text-slate-900 transition-colors">
            {t("তুলনা", "Compare")}
          </Link>
          <Link href="/lender" className="hover:text-slate-900 transition-colors">
            {t("এনজিও/ব্যাংক পোর্টাল", "Lender Portal")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
