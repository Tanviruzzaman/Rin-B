"use client";

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Mic,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Disclaimer } from "@/components/Disclaimer";
import { InlineComparisonTable } from "@/components/dashboard/InlineComparisonTable";
import { LoanCard } from "@/components/dashboard/LoanCard";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import {
  formatDigits,
  formatPercent,
  formatTaka,
  getBusinessTypeLabel,
} from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import {
  DOCUMENTS_MASTER,
  LOAN_SCHEMES,
  matchLoansForProfile,
} from "@/lib/policy-store";
import {
  getSessionId,
  loadChatLoanContext,
  saveSelectedLoanId,
} from "@/lib/session";
import type {
  DocumentStatus,
  LoanMatch,
  MasterDocument,
  UserProfileInput,
} from "@/lib/types";

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

function computeMatchScore(match: LoanMatch, isLlmSuggested: boolean): number {
  let score = 56;
  if (match.eligible) score += 22;
  if (match.affordability.level === "safe") score += 12;
  else if (match.affordability.level === "caution") score += 6;
  score += Math.round((match.readiness_pct / 100) * 8);
  if (isLlmSuggested) score += 4;
  return Math.min(98, Math.max(58, score));
}

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useLanguage();
  const mounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);

  const highlightLoanId = searchParams.get("highlight");
  const paramLoans = searchParams.get("loans");
  const paramBusiness = searchParams.get("business");
  const paramIncome = searchParams.get("income");
  const paramAmount = searchParams.get("amount");
  const paramTenure = searchParams.get("tenure");

  const chatContext = useMemo(
    () => (mounted ? loadChatLoanContext() : null),
    [mounted]
  );

  const llmLoanIds = useMemo(() => {
    const fromParams = paramLoans
      ? paramLoans.split(",").filter((id) => LOAN_SCHEMES.some((s) => s.loan_id === id))
      : [];
    const fromContext = chatContext?.suggestedLoanIds ?? [];
    return Array.from(new Set([...fromParams, ...fromContext]));
  }, [paramLoans, chatContext]);

  const [sessionId, setSessionId] = useState("default-session");
  const [showAllSchemes, setShowAllSchemes] = useState(false);

  const [profile, setProfile] = useState<UserProfileInput>({
    business_type: paramBusiness || "grocery",
    monthly_income: paramIncome ? Number(paramIncome) : 30000,
    loan_amount: paramAmount ? Number(paramAmount) : 100000,
    tenure_months: paramTenure ? Number(paramTenure) : 12,
  });

  const [docStatuses, setDocStatuses] = useState<Record<string, DocumentStatus>>({
    nid: "yes",
    passport_photo: "yes",
  });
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
  const [selectedLoanIdsOverride, setSelectedLoanIdsOverride] = useState<string[] | null>(
    null
  );

  useEffect(() => {
    if (!mounted) return;
    const sid = getSessionId();

    api
      .getMasterDocuments()
      .then((res) => {
        setSessionId(sid);
        if (res.documents.length > 0) {
          setMasterDocs(res.documents);
        }
      })
      .catch(() => {
        setSessionId(sid);
      });

    api
      .getProfile(sid)
      .then((res) => {
        const ctxProfile = loadChatLoanContext()?.profile;
        setProfile((prev) => ({
          business_type:
            paramBusiness ||
            ctxProfile?.business_type ||
            res.profile.business_type ||
            prev.business_type,
          monthly_income: paramIncome
            ? Number(paramIncome)
            : (ctxProfile?.monthly_income ??
              res.profile.monthly_income ??
              prev.monthly_income),
          loan_amount: paramAmount
            ? Number(paramAmount)
            : (ctxProfile?.loan_amount ??
              res.profile.loan_amount ??
              prev.loan_amount),
          tenure_months: paramTenure
            ? Number(paramTenure)
            : (ctxProfile?.tenure_months ??
              res.profile.tenure_months ??
              prev.tenure_months),
        }));

        const hydratedStatuses: Record<string, DocumentStatus> = {};
        for (const id of res.available) {
          hydratedStatuses[id] = "yes";
        }
        for (const item of res.missing) {
          if (!hydratedStatuses[item.id]) {
            hydratedStatuses[item.id] = "no";
          }
        }
        if (Object.keys(hydratedStatuses).length > 0) {
          setDocStatuses((prev) => ({ ...prev, ...hydratedStatuses }));
        }
      })
      .catch(() => {});
  }, [mounted, paramBusiness, paramIncome, paramAmount, paramTenure]);

  const availableDocIds = useMemo(
    () =>
      Object.entries(docStatuses)
        .filter(([, st]) => st === "yes")
        .map(([id]) => id),
    [docStatuses]
  );

  const loanAmountValue = Number(profile.loan_amount || 100000);
  const monthlyIncomeValue = Number(profile.monthly_income || 30000);
  const tenureMonthsValue = Number(profile.tenure_months || 12);

  const candidateMatches: LoanMatch[] = useMemo(() => {
    const raw = matchLoansForProfile({
      business_type: String(profile.business_type || "grocery"),
      monthly_income: monthlyIncomeValue,
      loan_amount: loanAmountValue,
      tenure_months: tenureMonthsValue,
      available_documents: availableDocIds,
      lang,
    });

    if (llmLoanIds.length === 0) return raw;

    const llmSet = new Set(llmLoanIds);
    return [...raw].sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      const aLlm = llmSet.has(a.loan_id) ? 1 : 0;
      const bLlm = llmSet.has(b.loan_id) ? 1 : 0;
      if (aLlm !== bLlm) return bLlm - aLlm;
      return a.total_payable - b.total_payable;
    });
  }, [
    profile.business_type,
    monthlyIncomeValue,
    loanAmountValue,
    tenureMonthsValue,
    availableDocIds,
    lang,
    llmLoanIds,
  ]);

  const eligibleMatches = candidateMatches.filter((m) => m.eligible);
  const topThreeMatches =
    eligibleMatches.length >= 1
      ? eligibleMatches.slice(0, 3)
      : candidateMatches.slice(0, 3);

  const displayedMatches = showAllSchemes ? candidateMatches : topThreeMatches;

  const selectedLoanIds =
    selectedLoanIdsOverride !== null
      ? selectedLoanIdsOverride
      : topThreeMatches[0]
        ? [topThreeMatches[0].loan_id]
        : [];

  const lowestInterestCost =
    displayedMatches.length === 0
      ? 0
      : Math.min(
          ...displayedMatches.map((m) =>
            Math.max(0, Math.round(m.total_payable - loanAmountValue))
          )
        );

  const docLabelsById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const d of masterDocs) {
      map[d.id] = (lang === "en" ? d.label_en : d.label) ?? d.label;
    }
    return map;
  }, [masterDocs, lang]);

  const syncProfileToServer = (confirmedProfile: {
    business_type: string;
    monthly_income: number;
    loan_amount: number;
    tenure_months: number;
  }) => {
    const sid = sessionId === "default-session" ? getSessionId() : sessionId;
    if (sid !== sessionId) setSessionId(sid);

    api
      .matchLoans({
        ...confirmedProfile,
        available_documents: availableDocIds,
        session_id: sid,
        lang,
      })
      .catch(() => {});
  };

  const handleToggleSelectLoan = (loanId: string) => {
    setSelectedLoanIdsOverride((prev) => {
      const current = prev ?? (topThreeMatches[0] ? [topThreeMatches[0].loan_id] : []);
      if (current.includes(loanId)) {
        return current.filter((id) => id !== loanId);
      }
      if (current.length >= 3) {
        toast.info(
          t(
            "একসাথে সর্বোচ্চ ৩টি প্রতিষ্ঠান নির্বাচন করা যাবে।",
            "You can select up to 3 institutions at a time."
          )
        );
        return current;
      }
      return [...current, loanId];
    });
  };

  const handleProceedToApply = async (explicitLoanId?: string) => {
    const primaryLoanId =
      explicitLoanId ||
      selectedLoanIds[0] ||
      topThreeMatches[0]?.loan_id ||
      candidateMatches[0]?.loan_id ||
      "brac-dabi";

    const sid = sessionId === "default-session" ? getSessionId() : sessionId;
    saveSelectedLoanId(primaryLoanId);
    await api.selectLoan({ session_id: sid, loan_id: primaryLoanId }).catch(() => {});
    router.push(
      `/apply?loan=${encodeURIComponent(primaryLoanId)}&amount=${loanAmountValue}&tenure=${tenureMonthsValue}`
    );
  };

  const handleApplySaferSuggestion = async (newAmount: number, newTenure: number) => {
    const updated = {
      business_type: String(profile.business_type || "grocery"),
      monthly_income: monthlyIncomeValue,
      loan_amount: newAmount,
      tenure_months: newTenure,
    };
    setProfile(updated);
    syncProfileToServer(updated);
    toast.success(t("সহজ কিস্তির হিসাব প্রয়োগ করা হয়েছে।", "Safer EMI terms applied."));
  };

  const bestEmiMatch =
    displayedMatches.length > 0
      ? displayedMatches.reduce((a, b) => (a.emi < b.emi ? a : b))
      : null;
  const lowestRateMatch =
    displayedMatches.length > 0
      ? displayedMatches.reduce((a, b) => (a.interest_rate < b.interest_rate ? a : b))
      : null;
  const highestPayableMatch =
    displayedMatches.length > 0
      ? displayedMatches.reduce((a, b) => (a.total_payable > b.total_payable ? a : b))
      : null;
  const lowestPayableMatch =
    displayedMatches.length > 0
      ? displayedMatches.reduce((a, b) => (a.total_payable < b.total_payable ? a : b))
      : null;
  const maxInterestSavings =
    highestPayableMatch && lowestPayableMatch
      ? Math.max(0, Math.round(highestPayableMatch.total_payable - lowestPayableMatch.total_payable))
      : 0;
  const topMatch = topThreeMatches[0] ?? null;

  const showLlmBanner = Boolean(
    chatContext &&
      (chatContext.suggestedLoanIds.length > 0 || chatContext.llmAnswer.trim().length > 0)
  );

  return (
    <div className="bg-background">
      {/* Top Integrated Dashboard Header: Left Side = Headline + 2 Action Cards; Right Side = 2x2 KPI Summary */}
      <section className="border-b border-emerald-200/70 bg-gradient-to-b from-[#e8f2ec] via-[#f0f7f3] to-[#eef5f1]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Left Side: Headline + Dual Entry Action Cards matching user's attachment */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-600">
                  {t(
                    "বাংলাদেশ ব্যাংক · ব্র্যাক · আশা · এসএমই ফাউন্ডেশন · বাংলাদেশ কৃষি ব্যাংক নীতিমালা ভিত্তিক",
                    "Grounded in Bangladesh Bank · BRAC · ASA · SME Foundation · Krishi Bank Policies"
                  )}
                </p>

                <h1
                  className="font-display font-bold tracking-tight text-slate-900 leading-[1.18]"
                  style={{
                    fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
                    textWrap: "balance",
                  }}
                >
                  {t(
                    "দালাল বা চড়া সুদ নয়—সঠিক ব্যাংক ও এনজিও লোন খুঁজে নিন সহজ বাংলায়",
                    "Skip informal middlemen—find verified bank & NGO loans clearly"
                  )}
                </h1>

                <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600">
                  {t(
                    "ক্ষুদ্র ব্যবসায়ী, কৃষক ও নারী উদ্যোক্তাদের জন্য নির্ভুল কিস্তি হিসাব, কাগজপত্রের চেকলিস্ট এবং যাচাইকৃত লোন পরামর্শ—একই জায়গায়।",
                    "Accurate monthly EMI calculations, document readiness checklists, and verified policy answers—in one dashboard."
                  )}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 items-stretch">
                <Link
                  href="/chat"
                  className="group flex flex-col justify-between rounded-2xl bg-[#046c4e] p-5 text-white shadow-xs transition-colors hover:bg-[#035a41] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                        <Mic className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h2 className="text-base font-bold leading-snug text-white">
                        {t("কথা বলে বা চ্যাট করে খুঁজুন", "Find by Voice or Chat")}
                      </h2>
                    </div>
                    <p className="text-xs leading-relaxed text-emerald-50/90">
                      {t(
                        "মাইকে চাপ দিয়ে বাংলায় বলুন, অথবা উত্তরে ক্লিক করুন",
                        "Tap the mic and speak in Bangla, or click to answer"
                      )}
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 group-hover:underline">
                    <span>{t("শুরু করুন", "Get Started")}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>

                <Link
                  href="/eligibility"
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xs transition-colors hover:border-emerald-300 hover:bg-emerald-50/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-primary">
                        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h2 className="text-base font-bold leading-snug text-slate-900">
                        {t("নিজে বেছে নিন", "Choose Yourself")}
                      </h2>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {t(
                        "টাকার পরিমাণ, সুদ, মেয়াদ আর কাগজপত্র দিয়ে ছাঁকুন",
                        "Filter by amount, interest rate, tenure, and documents"
                      )}
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary group-hover:underline">
                    <span>{t("ফিল্টার করুন", "Filter Loans")}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </div>
            </div>

            {/* Right Side: Live 2x2 Executive KPI Dashboard Panel */}
            <div className="lg:col-span-5 rounded-2xl border border-emerald-200/80 bg-white p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {t("ড্যাশবোর্ড এক নজরে", "Dashboard Overview")}
                  </h2>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {getBusinessTypeLabel(profile.business_type, lang)} ·{" "}
                    {formatTaka(loanAmountValue, false, lang)} ·{" "}
                    {formatDigits(tenureMonthsValue, lang)} {t("মাস", "mo")}
                  </p>
                </div>
                <Link
                  href="/eligibility"
                  className="text-xs font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
                >
                  {t("তথ্য বদলান →", "Edit Details →")}
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3.5 flex-1">
                <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 flex flex-col justify-between">
                  <p className="text-xs font-medium text-slate-500">
                    {t("সর্বনিম্ন মাসিক কিস্তি", "Lowest Monthly EMI")}
                  </p>
                  <div className="mt-2">
                    <p className="text-xl font-bold text-slate-900 tabular-nums">
                      {bestEmiMatch ? formatTaka(bestEmiMatch.emi, false, lang) : "—"}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-primary truncate">
                      {bestEmiMatch
                        ? LOAN_SCHEMES.find((s) => s.loan_id === bestEmiMatch.loan_id)
                            ?.institution_bn ?? bestEmiMatch.institution
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 flex flex-col justify-between">
                  <p className="text-xs font-medium text-slate-500">
                    {t("সর্বনিম্ন সুদের হার", "Lowest Annual Rate")}
                  </p>
                  <div className="mt-2">
                    <p className="text-xl font-bold text-slate-900 tabular-nums">
                      {lowestRateMatch
                        ? formatPercent(lowestRateMatch.interest_rate, lang)
                        : "—"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-600 truncate">
                      {t("বার্ষিক যাচাইকৃত হার", "Verified yearly rate")}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 flex flex-col justify-between">
                  <p className="text-xs font-medium text-slate-500">
                    {t("সঠিক ব্যাংক বাছলে সাশ্রয়", "Savings on Best Pick")}
                  </p>
                  <div className="mt-2">
                    <p className="text-xl font-bold text-primary tabular-nums">
                      {formatTaka(maxInterestSavings, false, lang)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-600 truncate">
                      {t("মোট বাড়তি সুদে সাশ্রয়", "Lower total repayment")}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 flex flex-col justify-between">
                  <p className="text-xs font-medium text-slate-500">
                    {t("যোগ্য প্রতিষ্ঠান ও প্রস্তুতি", "Eligible & Readiness")}
                  </p>
                  <div className="mt-2">
                    <p className="text-xl font-bold text-slate-900 tabular-nums">
                      {formatDigits(eligibleMatches.length, lang)} {t("টি", "")}
                      <span className="ml-1.5 text-sm font-semibold text-primary">
                        ({topMatch ? formatPercent(topMatch.readiness_pct, lang) : "0%"})
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-600 truncate">
                      {formatDigits(availableDocIds.length, lang)}/
                      {formatDigits(masterDocs.length, lang)}{" "}
                      {t("টি কাগজ প্রস্তুত", "documents ready")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Dashboard Content: Full Clean Width (No Left Filter Sidebar) */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        {/* LLM / AI Advisor Context Panel (displays all loans & data suggested by LLM from Chat) */}
        {showLlmBanner && chatContext && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                <Sparkles className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                <span>
                  {t(
                    "AI লোন উপদেষ্টা থেকে প্রাপ্ত তথ্য ও প্রস্তাবিত লোন",
                    "AI Loan Advisor Suggestions & Policy Context"
                  )}
                </span>
              </div>
              <Link
                href="/chat"
                className="text-xs font-semibold text-primary hover:underline whitespace-nowrap"
              >
                {t("চ্যাটে ফিরে যান →", "Back to AI Chat →")}
              </Link>
            </div>

            {chatContext.lastQuestion && (
              <p className="text-xs text-slate-600">
                <span className="font-semibold text-slate-800">
                  {t("আপনার প্রশ্ন:", "Your question:")}
                </span>{" "}
                {chatContext.lastQuestion}
              </p>
            )}

            {chatContext.llmAnswer && (
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                {chatContext.llmAnswer}
              </p>
            )}

            {llmLoanIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-slate-700">
                  {t("AI প্রস্তাবিত স্কিম:", "AI Recommended Schemes:")}
                </span>
                {llmLoanIds.map((id) => {
                  const scheme = LOAN_SCHEMES.find((s) => s.loan_id === id);
                  if (!scheme) return null;
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center rounded-md border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-primary"
                    >
                      {lang === "en"
                        ? `${scheme.institution} — ${scheme.product}`
                        : `${scheme.institution_bn} — ${scheme.product_bn}`}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Section Title + Segmented Toggle matching Picture 2 */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {t(
                `আপনার জন্য ${formatDigits(topThreeMatches.length, lang)}টি উপযুক্ত প্রতিষ্ঠান`,
                `${topThreeMatches.length} Suitable Institutions for You`
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
              {t("আপনার তথ্য:", "Your profile:")}{" "}
              {getBusinessTypeLabel(profile.business_type, lang)} ·{" "}
              {formatTaka(loanAmountValue, false, lang)} ·{" "}
              {formatDigits(tenureMonthsValue, lang)} {t("মাস", "mo")} ·{" "}
              {t("মাসিক আয়", "Income")} {formatTaka(monthlyIncomeValue, false, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/eligibility"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>{t("উত্তর বদলান", "Filter / Edit Answers")}</span>
            </Link>

            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setShowAllSchemes(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  !showAllSchemes
                    ? "bg-primary text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {t(
                  `সেরা ${formatDigits(topThreeMatches.length, lang)}টি`,
                  `Top ${topThreeMatches.length}`
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowAllSchemes(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  showAllSchemes
                    ? "bg-primary text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {t(
                  `সব ঋণ (${formatDigits(candidateMatches.length, lang)})`,
                  `All (${candidateMatches.length})`
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 1, 2, or 3 Bank Cards matching Picture 2 */}
        <div className="space-y-5">
          {displayedMatches.map((match, idx) => {
            const isLlmSuggested = llmLoanIds.includes(match.loan_id);
            const score = computeMatchScore(match, isLlmSuggested);
            return (
              <LoanCard
                key={match.loan_id}
                match={match}
                rank={idx}
                matchScore={score}
                loanAmount={loanAmountValue}
                lowestInterestCost={lowestInterestCost}
                availableDocIds={availableDocIds}
                masterDocs={masterDocs}
                selectedForAction={selectedLoanIds.includes(match.loan_id)}
                isHighlighted={highlightLoanId === match.loan_id}
                isLlmSuggested={isLlmSuggested}
                onToggleSelect={handleToggleSelectLoan}
                onApplySuggestion={handleApplySaferSuggestion}
              />
            );
          })}
        </div>

        {/* Full Matrix Table & Summary Box matching Picture 1 directly underneath */}
        <InlineComparisonTable
          matches={displayedMatches}
          loanAmount={loanAmountValue}
          monthlyIncome={monthlyIncomeValue}
          docLabelsById={docLabelsById}
          llmLoanIds={llmLoanIds}
          onSelectLoan={(id) => void handleProceedToApply(id)}
        />

        {/* Bottom Selection & Callback Action Bar matching Picture 2 */}
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div className="space-y-0.5">
            <p className="text-base font-bold text-slate-900 tabular-nums">
              {selectedLoanIds.length > 0
                ? t(
                    `${formatDigits(selectedLoanIds.length, lang)}টি প্রতিষ্ঠান বেছে নিয়েছেন`,
                    `${selectedLoanIds.length} Institution(s) Selected`
                  )
                : t(
                    "যেকোনো একটি প্রতিষ্ঠান বেছে নিন",
                    "Select at least one institution above"
                  )}
            </p>
            <p className="text-xs text-slate-600">
              {t(
                "আপনার অনুমতি নিয়ে নাম ও ফোন নম্বর পাঠানো হবে, অথবা নিজে শাখায় যাওয়ার সারাংশ প্রিন্ট করতে পারবেন।",
                "With your consent, an authorized officer will contact you, or you can print a branch summary."
              )}
            </p>
          </div>

          <Button
            type="button"
            onClick={() => void handleProceedToApply()}
            className="h-11 px-5 text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <span>{t("আমাকে ফোন করতে বলুন", "Request Callback")}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <Disclaimer />
      </div>
    </div>
  );
}

export function UnifiedDashboard() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500">
          Loading dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
