"use client";

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Disclaimer } from "@/components/Disclaimer";
import { CompareTable } from "@/components/compare/CompareTable";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { compareLoanSchemes, DOCUMENTS_MASTER } from "@/lib/policy-store";
import { getSessionId, saveSelectedLoanId } from "@/lib/session";
import type { CompareLoanItem, MasterDocument } from "@/lib/types";

const DEFAULT_COMPARE_LOAN_IDS = ["brac-dabi", "asa-sme", "bb-refinance-cmsme"];
const COMPARE_LOANS_STORAGE_KEY = "rinbondhu_compare_loan_ids";

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getCompareIdsSnapshot(): string | null {
  try {
    return window.localStorage.getItem(COMPARE_LOANS_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getCompareIdsServerSnapshot(): string | null {
  return null;
}

function CompareContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useLanguage();

  const paramLoans = searchParams.get("loans");
  const paramAmount = Number(searchParams.get("amount"));
  const paramTenure = Number(searchParams.get("tenure"));
  const paramIncome = Number(searchParams.get("income"));

  const urlLoanIds = useMemo(() => {
    if (paramLoans) {
      const parsed = paramLoans.split(",").filter(Boolean).slice(0, 3);
      if (parsed.length >= 2) return parsed;
    }
    return null;
  }, [paramLoans]);

  const rawSavedLoans = useSyncExternalStore(
    subscribeStorage,
    getCompareIdsSnapshot,
    getCompareIdsServerSnapshot
  );

  const savedLoanIds = useMemo(() => {
    if (!rawSavedLoans) return null;
    try {
      const parsed = JSON.parse(rawSavedLoans);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter((id): id is string => typeof id === "string").slice(0, 3);
        return valid.length >= 2 ? valid : null;
      }
    } catch {
      // Ignore malformed storage values
    }
    return null;
  }, [rawSavedLoans]);

  const selectedIds = urlLoanIds ?? savedLoanIds ?? DEFAULT_COMPARE_LOAN_IDS;
  const loanAmount = paramAmount > 0 ? paramAmount : 100000;
  const tenureMonths = paramTenure > 0 ? paramTenure : 12;
  const monthlyIncome = paramIncome > 0 ? paramIncome : 30000;

  const [masterDocs, setMasterDocs] = useState<MasterDocument[]>(() =>
    DOCUMENTS_MASTER.map((d) => ({
      id: d.id,
      label: d.label,
      label_en: d.label_en,
      question: d.question,
      question_en: d.question_en,
      how_to_get: d.how_to_get,
      how_to_get_en: d.how_to_get_en,
    }))
  );
  const [availableDocs, setAvailableDocs] = useState<string[]>([]);
  const [apiComparison, setApiComparison] = useState<{
    key: string;
    items: CompareLoanItem[];
    summary: string;
  } | null>(null);

  useEffect(() => {
    const sid = getSessionId();
    api
      .getMasterDocuments()
      .then((res) => {
        if (res.documents.length > 0) {
          setMasterDocs(res.documents);
        }
      })
      .catch(() => {});
    api
      .getProfile(sid)
      .then((res) => {
        if (Array.isArray(res.available)) {
          setAvailableDocs(res.available);
        }
      })
      .catch(() => {});
  }, []);

  const requestKey = useMemo(
    () =>
      JSON.stringify({
        selectedIds,
        loanAmount,
        tenureMonths,
        monthlyIncome,
        availableDocs,
        lang,
      }),
    [selectedIds, loanAmount, tenureMonths, monthlyIncome, availableDocs, lang]
  );

  const localComparison = useMemo(
    () =>
      compareLoanSchemes({
        loan_ids: selectedIds,
        loan_amount: loanAmount,
        tenure_months: tenureMonths,
        monthly_income: monthlyIncome,
        available_documents: availableDocs,
        lang,
      }),
    [selectedIds, loanAmount, tenureMonths, monthlyIncome, availableDocs, lang]
  );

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
        if (!active || !Array.isArray(res.items) || res.items.length === 0) return;
        setApiComparison({
          key: requestKey,
          items: res.items,
          summary: res.summary,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [requestKey, selectedIds, loanAmount, tenureMonths, monthlyIncome, availableDocs, lang]);

  const activeComparison =
    apiComparison && apiComparison.key === requestKey ? apiComparison : localComparison;

  const docLabelsById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const d of masterDocs) {
      map[d.id] = lang === "en" ? (d.label_en ?? d.label) : d.label;
    }
    return map;
  }, [masterDocs, lang]);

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
            "২ থেকে ৩টি লোন স্কিমের মাসিক কিস্তি, মোট সুদ এবং প্রয়োজনীয় কাগজপত্রের পার্থক্য দেখুন।",
            "Compare monthly EMI, total interest, and missing documents across 2 to 3 loan schemes."
          )}
        </p>
      </div>

      <CompareTable
        items={activeComparison.items}
        summary={activeComparison.summary}
        docLabelsById={docLabelsById}
        onSelectLoan={handleSelectLoan}
      />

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
