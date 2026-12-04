"use client";

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, MessageSquareText } from "lucide-react";
import { Disclaimer } from "@/components/Disclaimer";
import { DocumentDashboard } from "@/components/dashboard/DocumentDashboard";
import { DocumentChecklist } from "@/components/dashboard/DocumentQuestion";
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
import { getSessionId, loadChatLoanContext } from "@/lib/session";
import type {
  DocumentQuestionItem,
  DocumentStatus,
  LoanMatch,
  MasterDocument,
  MissingDocumentDetail,
  UserProfileInput,
} from "@/lib/types";

type FilterStep = "profile" | "documents";

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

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

function EligibilityContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useLanguage();
  const mounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);

  const paramStep = searchParams.get("step");
  const initialStep: FilterStep = paramStep === "documents" ? "documents" : "profile";

  const [sessionId, setSessionId] = useState("default-session");
  const [step, setStep] = useState<FilterStep>(initialStep);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [savingDoc, setSavingDoc] = useState(false);

  const [profile, setProfile] = useState<UserProfileInput>({
    business_type: "grocery",
    monthly_income: 30000,
    loan_amount: 100000,
    tenure_months: 12,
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
            ctxProfile?.business_type ||
            res.profile.business_type ||
            prev.business_type,
          monthly_income:
            ctxProfile?.monthly_income ??
            res.profile.monthly_income ??
            prev.monthly_income,
          loan_amount:
            ctxProfile?.loan_amount ??
            res.profile.loan_amount ??
            prev.loan_amount,
          tenure_months:
            ctxProfile?.tenure_months ??
            res.profile.tenure_months ??
            prev.tenure_months,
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
          setDocStatuses((prev) => ({ ...hydratedStatuses, ...prev }));
        }
        setProfileLoaded(true);
      })
      .catch(() => {
        setProfileLoaded(true);
      });
  }, [mounted]);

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

  const candidateMatches: LoanMatch[] = useMemo(
    () =>
      matchLoansForProfile({
        business_type: String(profile.business_type || "grocery"),
        monthly_income: monthlyIncomeValue,
        loan_amount: loanAmountValue,
        tenure_months: tenureMonthsValue,
        available_documents: availableDocIds,
        lang,
      }),
    [
      profile.business_type,
      monthlyIncomeValue,
      loanAmountValue,
      tenureMonthsValue,
      availableDocIds,
      lang,
    ]
  );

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

  const handleConfirmProfile = (confirmedProfile: {
    business_type: string;
    monthly_income: number;
    loan_amount: number;
    tenure_months: number;
  }) => {
    setProfile(confirmedProfile);
    syncProfileToServer(confirmedProfile);
    setStep("documents");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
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

  const handleGoToDashboard = () => {
    syncProfileToServer({
      business_type: String(profile.business_type || "grocery"),
      monthly_income: monthlyIncomeValue,
      loan_amount: loanAmountValue,
      tenure_months: tenureMonthsValue,
    });
    const params = new URLSearchParams();
    params.set("source", "filter");
    params.set("business", String(profile.business_type || "grocery"));
    params.set("income", String(monthlyIncomeValue));
    params.set("amount", String(loanAmountValue));
    params.set("tenure", String(tenureMonthsValue));
    router.push(`/?${params.toString()}`);
  };

  const candidateLoanIds = candidateMatches.slice(0, 4).map((m) => m.loan_id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {t("কিস্তি, যোগ্যতা ও কাগজপত্র যাচাই", "EMI, Eligibility & Document Check")}
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-600 tabular-nums">
            {getBusinessTypeLabel(profile.business_type, lang)} · {t("আয়", "Income")}{" "}
            {formatTaka(monthlyIncomeValue, false, lang)} · {t("চাহিদা", "Need")}{" "}
            {formatTaka(loanAmountValue, false, lang)} (
            {formatDigits(tenureMonthsValue, lang)} {t("মাস", "mo")})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setStep("profile")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              step === "profile"
                ? "bg-primary text-white shadow-xs"
                : "text-slate-700 hover:bg-emerald-50 hover:text-primary"
            }`}
          >
            {t("১. আপনার তথ্য", "1. Your Profile")}
          </button>
          <button
            type="button"
            onClick={() => {
              syncProfileToServer({
                business_type: String(profile.business_type || "grocery"),
                monthly_income: monthlyIncomeValue,
                loan_amount: loanAmountValue,
                tenure_months: tenureMonthsValue,
              });
              setStep("documents");
            }}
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
            onClick={handleGoToDashboard}
            className="rounded-lg px-3.5 py-2 text-xs font-semibold text-primary hover:bg-emerald-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            {t("৩. ড্যাশবোর্ড ফলাফল →", "3. Dashboard Results →")}
          </button>
        </div>
      </div>

      {step === "profile" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-white px-4 py-3 text-xs text-slate-700">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-semibold text-primary">
                {t("কাজের ধাপ:", "How it works:")}
              </span>
              <span>
                {t("১) তথ্য দিন", "1) Enter details")} →{" "}
                {t("২) কাগজপত্র যাচাই", "2) Document check")} →{" "}
                {t("৩) ড্যাশবোর্ডে ১–৩টি প্রতিষ্ঠান ও এক নজরে হিসাব", "3) Top 1–3 Banks on Dashboard")}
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

          <ProfileForm
            key={profileLoaded ? "loaded" : "init"}
            sessionId={sessionId}
            initialProfile={profile}
            onSubmitProfile={handleConfirmProfile}
            loading={false}
          />
        </div>
      )}

      {step === "documents" && (
        <div className="space-y-8">
          <Tabs defaultValue="ask" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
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

              <div className="flex flex-wrap items-center gap-2.5">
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
                  onClick={handleGoToDashboard}
                  className="h-10 px-4 text-xs font-semibold"
                >
                  <span>{t("ড্যাশবোর্ডে ফলাফল দেখুন", "View Results on Dashboard")}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <TabsContent value="ask" className="space-y-8">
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
                    "ফিল্টার সম্পন্ন হলে ড্যাশবোর্ডে গিয়ে আপনার জন্য ১–৩টি উপযুক্ত প্রতিষ্ঠান ও পাশাপাশি হিসাব দেখুন।",
                    "Proceed to Dashboard to view your top 1–3 matching institutions and full comparison table."
                  )}
                </p>
                <Button
                  type="button"
                  onClick={handleGoToDashboard}
                  className="h-11 px-5 text-sm font-semibold"
                >
                  <span>{t("ড্যাশবোর্ডে উপযুক্ত প্রতিষ্ঠান দেখুন", "Go to Dashboard Results")}</span>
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

      <Disclaimer />
    </div>
  );
}

export default function EligibilityPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-10 text-sm text-slate-500">
          Loading...
        </div>
      }
    >
      <EligibilityContent />
    </Suspense>
  );
}
