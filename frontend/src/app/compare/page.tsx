"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Disclaimer } from "@/components/Disclaimer";
import { CompareTable } from "@/components/compare/CompareTable";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { formatDigits, formatTaka } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { LOAN_SCHEMES } from "@/lib/policy-store";
import {
  getSavedCompareLoanIds,
  getSessionId,
  saveSelectedLoanId,
} from "@/lib/session";
import type { CompareLoanItem, MasterDocument } from "@/lib/types";

function CompareContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useLanguage();

  const initialLoanIds = useMemo(() => {
    const param = searchParams.get("loans");
    if (param) {
      const parsed = param.split(",").filter(Boolean).slice(0, 3);
      if (parsed.length >= 2) return parsed;
    }
    const saved = getSavedCompareLoanIds();
    if (saved.length >= 2) return saved.slice(0, 3);
    return ["brac-dabi", "asa-sme", "bb-refinance-cmsme"];
  }, [searchParams]);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialLoanIds);
  const [loanAmount, setLoanAmount] = useState<number>(
    Number(searchParams.get("amount")) || 100000
  );
  const [tenureMonths, setTenureMonths] = useState<number>(
    Number(searchParams.get("tenure")) || 12
  );
  const [monthlyIncome, setMonthlyIncome] = useState<number>(
    Number(searchParams.get("income")) || 30000
  );

  const [items, setItems] = useState<CompareLoanItem[]>([]);
  const [summary, setSummary] = useState<string>("");
  const [masterDocs, setMasterDocs] = useState<MasterDocument[]>([]);
  const [availableDocs, setAvailableDocs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sid = getSessionId();
    api
      .getMasterDocuments()
      .then((res) => setMasterDocs(res.documents))
      .catch(() => {});
    api
      .getProfile(sid)
      .then((res) => setAvailableDocs(res.available))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedIds.length < 2) return;
    let active = true;
    api
      .compareLoans({
        loan_ids: selectedIds,
        loan_amount: loanAmount,
        tenure_months: tenureMonths,
        monthly_income: monthlyIncome,
        available_documents: availableDocs,
        lang,
      })
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setSummary(res.summary);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedIds, loanAmount, tenureMonths, monthlyIncome, availableDocs, lang]);

  const docLabelsById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const d of masterDocs) {
      map[d.id] = lang === "en" ? (d.label_en ?? d.label) : d.label;
    }
    return map;
  }, [masterDocs, lang]);

  const toggleScheme = (loanId: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(loanId)) {
        if (prev.length <= 2) return prev;
        return prev.filter((id) => id !== loanId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), loanId];
      }
      return [...prev, loanId];
    });
  };

  const handleSelectLoan = async (loanId: string) => {
    const sid = getSessionId();
    await api.selectLoan({ session_id: sid, loan_id: loanId }).catch(() => {});
    saveSelectedLoanId(loanId);
    router.push(
      `/apply?loan=${encodeURIComponent(loanId)}&amount=${loanAmount}&tenure=${tenureMonths}`
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="space-y-1 border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t("পাশাপাশি লোন তুলনা করুন", "Compare Loan Schemes Side by Side")}
        </h1>
        <p className="text-sm text-slate-600">
          {t(
            "২ থেকে ৩টি লোন স্কিম বেছে মাসিক কিস্তি, মোট সুদ এবং প্রয়োজনীয় কাগজপত্রের পার্থক্য দেখুন।",
            "Select 2 to 3 loan schemes to compare monthly EMI, total interest, and missing documents."
          )}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-slate-700">
            {t("তুলনার জন্য ২–৩টি স্কিম নির্বাচন করুন:", "Select 2–3 schemes to compare:")}
          </span>
          <div className="flex flex-wrap gap-2">
            {LOAN_SCHEMES.map((scheme) => {
              const active = selectedIds.includes(scheme.loan_id);
              return (
                <button
                  key={scheme.loan_id}
                  type="button"
                  onClick={() => toggleScheme(scheme.loan_id)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "border-primary bg-emerald-50 text-primary"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {lang === "en"
                    ? `${scheme.institution} · ${scheme.product}`
                    : `${scheme.institution_bn} · ${scheme.product_bn}`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label htmlFor="cmp-amount" className="block text-xs font-medium text-slate-700 tabular-nums">
              {t("লোনের পরিমাণ", "Loan Amount")} ({formatTaka(loanAmount, false, lang)})
            </label>
            <Input
              id="cmp-amount"
              type="number"
              min={10000}
              step={10000}
              value={loanAmount}
              onChange={(e) => setLoanAmount(Math.max(10000, Number(e.target.value) || 10000))}
              className="h-10 tabular-nums"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="cmp-income" className="block text-xs font-medium text-slate-700 tabular-nums">
              {t("মাসিক আয়", "Monthly Income")} ({formatTaka(monthlyIncome, false, lang)})
            </label>
            <Input
              id="cmp-income"
              type="number"
              min={5000}
              step={5000}
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(Math.max(5000, Number(e.target.value) || 5000))}
              className="h-10 tabular-nums"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="cmp-tenure" className="block text-xs font-medium text-slate-700 tabular-nums">
              {t("সময়কাল", "Tenure")} ({formatDigits(tenureMonths, lang)} {t("মাস", "mo")})
            </label>
            <select
              id="cmp-tenure"
              value={tenureMonths}
              onChange={(e) => setTenureMonths(Number(e.target.value))}
              className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900"
            >
              {[6, 12, 18, 24, 36].map((m) => (
                <option key={m} value={m}>
                  {formatDigits(m, lang)} {t("মাস", "Months")}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          {t("তুলনামূলক হিসাব তৈরি হচ্ছে...", "Computing comparison...")}
        </div>
      ) : (
        <CompareTable
          items={items}
          summary={summary}
          docLabelsById={docLabelsById}
          onSelectLoan={handleSelectLoan}
        />
      )}

      <Disclaimer />
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500">
          Loading comparison...
        </div>
      }
    >
      <CompareContent />
    </Suspense>
  );
}
