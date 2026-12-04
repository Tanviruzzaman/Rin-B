"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  FileCheck2,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { Disclaimer } from "@/components/Disclaimer";
import { DocumentDashboard } from "@/components/dashboard/DocumentDashboard";
import { DocumentChecklist } from "@/components/dashboard/DocumentQuestion";
import { LoanCard } from "@/components/dashboard/LoanCard";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import {
  formatDigits,
  formatTaka,
  getBusinessTypeLabel,
} from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import {
  buildDocumentQuestions,
  computeSessionReadinessMap,
  DOCUMENTS_MASTER,
  LOAN_SCHEMES,
  matchLoansForProfile,
} from "@/lib/policy-store";
import {
  getSessionId,
  saveCompareLoanIds,
  saveSelectedLoanId,
} from "@/lib/session";
import type {
  DocumentQuestionItem,
  DocumentStatus,
  LoanMatch,
  MasterDocument,
  MissingDocumentDetail,
  UserProfileInput,
} from "@/lib/types";

type JourneyStep = "profile" | "documents" | "suggestions";

function computeMissingDetailsLocal(
  statuses: Record<string, DocumentStatus>,
  targetLoanIds: string[]
): MissingDocumentDetail[] {
  const relevantLoanIds =
    targetLoanIds.length > 0
      ? targetLoanIds
      : LOAN_SCHEMES.map((s) => s.loan_id);

  return DOCUMENTS_MASTER.filter((doc) => {
    const st = statuses[doc.id];
    return st === "no" || st === "unknown";
  }).map((doc) => ({
    id: doc.id,
    label: doc.label,
    label_en: doc.label_en,
    how_to_get: doc.how_to_get,
    how_to_get_en: doc.how_to_get_en,
    needed_by: LOAN_SCHEMES.filter(
      (s) =>
        relevantLoanIds.includes(s.loan_id) &&
        s.required_documents.includes(doc.id)
    ).map((s) => s.loan_id),
  }));
}

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useLanguage();

  const highlightLoanId = searchParams.get("highlight");
  const paramBusiness = searchParams.get("business");
  const paramIncome = searchParams.get("income");
  const paramAmount = searchParams.get("amount");
  const paramTenure = searchParams.get("tenure");

  const [sessionId, setSessionId] = useState("default-session");
  const [step, setStep] = useState<JourneyStep>("profile");
  const [loading, setLoading] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);

  const [profile, setProfile] = useState<UserProfileInput>({
    business_type: paramBusiness || "grocery",
    monthly_income: paramIncome ? Number(paramIncome) : 30000,
    loan_amount: paramAmount ? Number(paramAmount) : 100000,
    tenure_months: paramTenure ? Number(paramTenure) : 12,
  });

  const [docStatuses, setDocStatuses] = useState<Record<string, DocumentStatus>>({});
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
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [savingDoc, setSavingDoc] = useState(false);

  useEffect(() => {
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
        if (
          res.profile.business_type ||
          res.profile.monthly_income ||
          res.profile.loan_amount ||
          res.profile.tenure_months
        ) {
          setProfile((prev) => ({
            business_type: paramBusiness || res.profile.business_type || prev.business_type,
            monthly_income: paramIncome
              ? Number(paramIncome)
              : (res.profile.monthly_income ?? prev.monthly_income),
            loan_amount: paramAmount
              ? Number(paramAmount)
              : (res.profile.loan_amount ?? prev.loan_amount),
            tenure_months: paramTenure
              ? Number(paramTenure)
              : (res.profile.tenure_months ?? prev.tenure_months),
          }));
        }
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
          setDocStatuses((prev) => ({ ...hydratedStatuses, ...prev }));
        }
        setProfileLoaded(true);
      })
      .catch(() => {
        setProfileLoaded(true);
      });
  }, [paramBusiness, paramIncome, paramAmount, paramTenure]);

  const availableDocIds = useMemo(
    () =>
      Object.entries(docStatuses)
        .filter(([, st]) => st === "yes")
        .map(([id]) => id),
    [docStatuses]
  );

  const candidateMatches: LoanMatch[] = useMemo(() => {
    return matchLoansForProfile({
      business_type: String(profile.business_type || "grocery"),
      monthly_income: Number(profile.monthly_income || 30000),
      loan_amount: Number(profile.loan_amount || 100000),
      tenure_months: Number(profile.tenure_months || 12),
      available_documents: availableDocIds,
      lang,
    });
  }, [profile, availableDocIds, lang]);

  const targetLoanIds = useMemo(() => {
    const eligibleIds = candidateMatches
      .filter((m) => m.eligible)
      .map((m) => m.loan_id);
    return eligibleIds.length > 0
      ? eligibleIds
      : candidateMatches.slice(0, 3).map((m) => m.loan_id);
  }, [candidateMatches]);

  const checklistItems: DocumentQuestionItem[] = useMemo(
    () => buildDocumentQuestions(targetLoanIds, {}, lang),
    [targetLoanIds, lang]
  );

  const pendingCount = useMemo(
    () => checklistItems.filter((item) => !docStatuses[item.id]).length,
    [checklistItems, docStatuses]
  );

  const missingDetails = useMemo(
    () => computeMissingDetailsLocal(docStatuses, targetLoanIds),
    [docStatuses, targetLoanIds]
  );

  const readinessByLoan = useMemo(
    () => computeSessionReadinessMap(availableDocIds),
    [availableDocIds]
  );

  const loanLabelsById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const m of candidateMatches) {
      const scheme = LOAN_SCHEMES.find((s) => s.loan_id === m.loan_id);
      map[m.loan_id] =
        lang === "en" || !scheme
          ? `${m.institution} (${m.product})`
          : `${scheme.institution_bn} (${scheme.product_bn})`;
    }
    return map;
  }, [candidateMatches, lang]);

  const docLabelsById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const d of masterDocs) {
      map[d.id] = lang === "en" ? (d.label_en ?? d.label) : d.label;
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

  const runCandidateMatch = (
    confirmedProfile: {
      business_type: string;
      monthly_income: number;
      loan_amount: number;
      tenure_months: number;
    },
    targetStep?: JourneyStep
  ) => {
    setProfile(confirmedProfile);
    syncProfileToServer(confirmedProfile);

    const nextStep: JourneyStep =
      targetStep ?? (checklistItems.length > 0 ? "documents" : "suggestions");
    setStep(nextStep);

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStepClick = (target: JourneyStep) => {
    if (target !== "profile") {
      syncProfileToServer({
        business_type: String(profile.business_type || "grocery"),
        monthly_income: Number(profile.monthly_income || 30000),
        loan_amount: Number(profile.loan_amount || 100000),
        tenure_months: Number(profile.tenure_months || 12),
      });
    }
    setStep(target);
  };

  const handleAnswerDocument = async (docId: string, status: DocumentStatus) => {
    setDocStatuses((prev) => ({ ...prev, [docId]: status }));
    setSavingDoc(true);
    try {
      const sid = sessionId === "default-session" ? getSessionId() : sessionId;
      await api.saveProfileDocuments({
        session_id: sid,
        documents: { [docId]: status },
      });
    } catch {
      // Optimistic client state stays active even if offline
    } finally {
      setSavingDoc(false);
    }
  };

  const handleToggleCompare = (loanId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(loanId)) {
        return prev.filter((id) => id !== loanId);
      }
      if (prev.length >= 3) {
        toast.info(
          t("সর্বোচ্চ ৩টি লোন একসাথে তুলনা করা যাবে।", "Compare up to 3 loans at a time.")
        );
        return prev;
      }
      return [...prev, loanId];
    });
  };

  const handleGoCompare = () => {
    if (compareIds.length < 2) {
      toast.info(
        t("তুলনা করতে কমপক্ষে ২টি লোন নির্বাচন করুন।", "Select at least 2 loans to compare.")
      );
      return;
    }
    saveCompareLoanIds(compareIds);
    router.push(
      `/compare?loans=${encodeURIComponent(compareIds.join(","))}&amount=${profile.loan_amount ?? 100000}&tenure=${profile.tenure_months ?? 12}&income=${profile.monthly_income ?? 30000}`
    );
  };

  const handleSelectLoan = async (loanId: string) => {
    const sid = sessionId === "default-session" ? getSessionId() : sessionId;
    saveSelectedLoanId(loanId);
    await api.selectLoan({ session_id: sid, loan_id: loanId }).catch(() => {});
    router.push(
      `/apply?loan=${encodeURIComponent(loanId)}&amount=${profile.loan_amount ?? 100000}&tenure=${profile.tenure_months ?? 12}`
    );
  };

  const handleApplySaferSuggestion = async (newAmount: number, newTenure: number) => {
    const updated = {
      business_type: String(profile.business_type || "grocery"),
      monthly_income: Number(profile.monthly_income || 30000),
      loan_amount: newAmount,
      tenure_months: newTenure,
    };
    setProfile(updated);
    setLoading(true);
    try {
      syncProfileToServer(updated);
      toast.success(t("সহজ কিস্তির হিসাব প্রয়োগ করা হয়েছে।", "Safer EMI terms applied."));
    } finally {
      setLoading(false);
    }
  };

  const candidateLoanIds = candidateMatches.slice(0, 4).map((m) => m.loan_id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("কিস্তি, যোগ্যতা ও কাগজপত্র যাচাই", "EMI, Eligibility & Document Check")}
          </h1>
          <p className="text-sm text-slate-600 tabular-nums">
            {getBusinessTypeLabel(profile.business_type, lang)} · {t("আয়", "Income")}{" "}
            {formatTaka(profile.monthly_income ?? 30000, false, lang)} ·{" "}
            {t("চাহিদা", "Need")}{" "}
            {formatTaka(profile.loan_amount ?? 100000, false, lang)} (
            {formatDigits(profile.tenure_months ?? 12, lang)} {t("মাস", "mo")})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => handleStepClick("profile")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              step === "profile"
                ? "bg-primary text-white shadow-xs"
                : "text-slate-700 hover:bg-emerald-50 hover:text-primary"
            }`}
          >
            {t("১. আপনার তথ্য", "1. Profile")}
          </button>
          <button
            type="button"
            onClick={() => handleStepClick("documents")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              step === "documents"
                ? "bg-primary text-white shadow-xs"
                : "text-slate-700 hover:bg-emerald-50 hover:text-primary"
            }`}
          >
            {t("২. কাগজপত্র যাচাই", "2. Documents")}
          </button>
          <button
            type="button"
            onClick={() => handleStepClick("suggestions")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              step === "suggestions"
                ? "bg-primary text-white shadow-xs"
                : "text-slate-700 hover:bg-emerald-50 hover:text-primary"
            }`}
          >
            {t("৩. লোন পরামর্শ", "3. Matches")}
          </button>
        </div>
      </div>

      {/* Clear workflow guide + link to RAG/LLM AI Advisor */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-white px-4 py-3 text-xs text-slate-700">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-semibold text-primary">
            {t("কাজের ধাপ:", "How it works:")}
          </span>
          <span>
            {t("১) তথ্য দিন", "1) Enter details")} →{" "}
            {t("২) হ্যাঁ/না কাগজপত্র যাচাই", "2) Quick Yes/No doc check")} →{" "}
            {t("৩) কিস্তি, তুলনা ও আবেদন", "3) View EMI, Compare & Apply")}
          </span>
        </div>
        <Link
          href="/chat"
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline whitespace-nowrap"
        >
          <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          <span>{t("বাংলায় AI উপদেষ্টাকে প্রশ্ন করুন →", "Ask AI Advisor in Chat →")}</span>
        </Link>
      </div>

      {step === "profile" && (
        <ProfileForm
          key={profileLoaded ? "loaded" : "init"}
          sessionId={sessionId}
          initialProfile={profile}
          onSubmitProfile={(confirmed) => runCandidateMatch(confirmed)}
          loading={loading}
        />
      )}

      {step === "documents" && (
        <div className="space-y-6">
          <Tabs defaultValue="ask" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TabsList>
                <TabsTrigger value="ask">
                  {t("কাগজপত্র চেকলিস্ট", "Document Checklist")} (
                  {formatDigits(checklistItems.length - pendingCount, lang)}/
                  {formatDigits(checklistItems.length, lang)})
                </TabsTrigger>
                <TabsTrigger value="summary">
                  {t("প্রস্তুতি সারাংশ", "Readiness Summary")}
                </TabsTrigger>
              </TabsList>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep("profile")}
                  className="h-10 px-3 text-xs font-medium"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{t("তথ্য পরিবর্তন", "Edit Profile")}</span>
                </Button>
                <Button
                  type="button"
                  onClick={() => setStep("suggestions")}
                  className="h-10 px-4 text-xs font-semibold"
                >
                  <span>{t("লোন পরামর্শ দেখুন", "View Matched Loans")}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <TabsContent value="ask" className="space-y-6">
              <DocumentChecklist
                items={checklistItems}
                statuses={docStatuses}
                loanLabelsById={loanLabelsById}
                onAnswer={handleAnswerDocument}
                saving={savingDoc}
              />

              <DocumentDashboard
                availableIds={availableDocIds}
                missingDetails={missingDetails}
                masterDocuments={masterDocs}
                readinessByLoan={readinessByLoan}
                loanLabelsById={loanLabelsById}
                candidateLoanIds={candidateLoanIds}
                pendingCount={pendingCount}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white p-4">
                <p className="text-xs text-slate-600">
                  {t(
                    "কাগজপত্রের অবস্থা নির্বাচন শেষ হলে নিচের বাটনে ক্লিক করে আপনার জন্য সাজানো লোন তালিকা দেখুন।",
                    "When done checking your documents, continue to view your ranked loan matches."
                  )}
                </p>
                <Button
                  type="button"
                  onClick={() => {
                    setStep("suggestions");
                    if (typeof window !== "undefined") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="h-11 px-5 text-sm font-semibold"
                >
                  <span>{t("লোন পরামর্শ ও কিস্তি দেখুন", "View Matched Loans & EMI")}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="summary">
              <DocumentDashboard
                availableIds={availableDocIds}
                missingDetails={missingDetails}
                masterDocuments={masterDocs}
                readinessByLoan={readinessByLoan}
                loanLabelsById={loanLabelsById}
                candidateLoanIds={candidateLoanIds}
                pendingCount={pendingCount}
              />
            </TabsContent>
          </Tabs>
        </div>
      )}

      {step === "suggestions" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-600 tabular-nums">
              {t("মোট", "Analyzed")}{" "}
              <span className="font-semibold text-slate-900">
                {formatDigits(candidateMatches.length, lang)}
              </span>{" "}
              {t(
                "টি স্কিম বিশ্লেষণ করা হয়েছে (যোগ্যতা, কিস্তির চাপ ও কাগজ প্রস্তুতি অনুযায়ী সাজানো)।",
                "loan schemes (ranked by eligibility, affordability, and document readiness)."
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("profile")}
                className="h-9 px-3 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("তথ্য পরিবর্তন", "Edit Profile")}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("documents")}
                className="h-9 px-3 text-xs"
              >
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("কাগজপত্র যাচাই", "Documents")}</span>
              </Button>
              <Button
                type="button"
                disabled={compareIds.length < 2}
                onClick={handleGoCompare}
                className="h-9 px-4 text-xs font-semibold tabular-nums"
              >
                <span>
                  {t("তুলনা করুন", "Compare")} ({formatDigits(compareIds.length, lang)}/
                  {formatDigits(3, lang)})
                </span>
              </Button>
            </div>
          </div>

          <div className="grid gap-5">
            {candidateMatches.map((match) => (
              <LoanCard
                key={match.loan_id}
                match={match}
                docLabelsById={docLabelsById}
                selectedForCompare={compareIds.includes(match.loan_id)}
                isHighlighted={highlightLoanId === match.loan_id}
                onToggleCompare={handleToggleCompare}
                onSelectLoan={handleSelectLoan}
                onApplySuggestion={handleApplySaferSuggestion}
              />
            ))}
          </div>
        </div>
      )}

      <Disclaimer />
    </div>
  );
}

export default function DashboardPage() {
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
