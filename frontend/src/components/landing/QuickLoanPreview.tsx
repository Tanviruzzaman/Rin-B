"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  BUSINESS_TYPE_OPTIONS,
  formatDigits,
  formatPercent,
  formatTaka,
} from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { calculateEmi, LOAN_SCHEMES } from "@/lib/policy-store";
import type { BusinessType } from "@/lib/types";

const PRESET_AMOUNTS = [50000, 100000, 200000];

export function QuickLoanPreview() {
  const { lang, t } = useLanguage();
  const [business, setBusiness] = useState<BusinessType>("grocery");
  const [amount, setAmount] = useState<number>(100000);
  const [tenure, setTenure] = useState<number>(12);

  const matchingSchemes = LOAN_SCHEMES.filter(
    (s) =>
      s.eligible_business_types.includes(business) &&
      amount >= s.loan_min &&
      amount <= s.loan_max
  ).slice(0, 3);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3.5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {t("তাৎক্ষণিক কিস্তি ও স্কিম ধারণা", "Instant EMI & Scheme Preview")}
          </h2>
          <p className="text-xs text-slate-500">
            {t(
              "ধরন ও পরিমাণ বেছে সম্ভাব্য মাসিক কিস্তি দেখুন",
              "Pick your trade and amount to estimate monthly EMI"
            )}
          </p>
        </div>
        <span className="text-xs font-semibold text-primary tabular-nums whitespace-nowrap shrink-0">
          {formatDigits(tenure, lang)} {t("মাস মেয়াদ", "mo term")}
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="quick-business"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            {t("ব্যবসার ধরন", "Business Category")}
          </label>
          <select
            id="quick-business"
            value={business}
            onChange={(e) => setBusiness(e.target.value as BusinessType)}
            className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {BUSINESS_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {lang === "en" ? opt.labelEn : opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Full-width row for 3 loan amounts so Taka sign + digits never wrap */}
        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-700">
            {t("লোনের পরিমাণ", "Loan Amount")}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {PRESET_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(val)}
                className={`h-10 rounded-lg border px-2 text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
                  amount === val
                    ? "border-primary bg-emerald-50 text-primary"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {formatTaka(val, false, lang)}
              </button>
            ))}
          </div>
        </div>

        {/* Separate row for Tenure */}
        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-700">
            {t("পরিশোধের সময়কাল", "Repayment Tenure")}
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[12, 24].map((mos) => (
              <button
                key={mos}
                type="button"
                onClick={() => setTenure(mos)}
                className={`h-10 rounded-lg border px-3 text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
                  tenure === mos
                    ? "border-primary bg-emerald-50 text-primary"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {formatDigits(mos, lang)} {t("মাস", "Months")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results list */}
      <div className="divide-y divide-slate-100 border-t border-slate-100">
        {matchingSchemes.map((scheme) => {
          const emi = calculateEmi(amount, scheme.interest_rate, tenure);
          return (
            <div
              key={scheme.loan_id}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div>
                <p className="font-semibold text-slate-900">
                  {lang === "en"
                    ? `${scheme.institution} · ${scheme.product}`
                    : `${scheme.institution_bn} · ${scheme.product_bn}`}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {t("বার্ষিক সুদ", "Annual rate")} {formatPercent(scheme.interest_rate, lang)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900 tabular-nums whitespace-nowrap">
                  {formatTaka(emi, false, lang)}
                </p>
                <p className="text-xs text-slate-500">{t("মাসিক কিস্তি", "Monthly EMI")}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">
          {t(
            "সঠিক যোগ্যতা ও কাগজ যাচাই করতে ড্যাশবোর্ডে যান",
            "Check full eligibility & documents in dashboard"
          )}
        </p>
        <Link
          href={`/dashboard?business=${encodeURIComponent(business)}&amount=${amount}&tenure=${tenure}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
        >
          <span>{t("পূর্ণাঙ্গ যাচাই", "Full Check")}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
