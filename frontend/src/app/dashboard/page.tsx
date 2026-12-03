"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Disclaimer } from "@/components/Disclaimer";
import { DocumentDashboard } from "@/components/dashboard/DocumentDashboard";
import { DocumentQuestion } from "@/components/dashboard/DocumentQuestion";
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
import { LOAN_SCHEMES } from "@/lib/policy-store";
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

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useLanguage();

  const highlightLoanId = searchParams.get("highlight");
  const paramBusiness = searchParams.get("business");
  const paramAmount = searchParams.get("amount");
  const paramTenure = searchParams.get("tenure");

  const [sessionId, setSessionId] = useState("default-session");
  const [step, setStep] = useState<JourneyStep>("profile");
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState<UserProfileInput>({
    business_type: paramBusiness || "grocery",
    monthly_income: 30000,
    loan_amount: paramAmount ? Number(paramAmount) : 100000,
    tenure_months: paramTenure ? Number(paramTenure) : 12,
  });

  const [candidateMatches, setCandidateMatches] = useState<LoanMatch[]>([]);
  const [questions, setQuestions] = useState<DocumentQuestionItem[]>([]);
  const [masterDocs, setMasterDocs] = useState<MasterDocument[]>([]);
  const [availableDocIds, setAvailableDocIds] = useState<string[]>([]);
  const [missingDetails, setMissingDetails] = useState<MissingDocumentDetail[]>([]);
  const [readinessByLoan, setReadinessByLoan] = useState<Record<string, number>>({});
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [savingDoc, setSavingDoc] = useState(false);

  useEffect(() => {
    const sid = getSessionId();

    api
      .getMasterDocuments()
      .then((res) => {
        setSessionId(sid);
        setMasterDocs(res.documents);
      })
      .catch(() => {});

    api
      .getProfile(sid)
      .then((res) => {
        if (res.profile.business_type || res.profile.loan_amount) {
          setProfile((prev) => ({
            business_type: res.profile.business_type ?? prev.business_type,
            monthly_income: res.profile.monthly_income ?? prev.monthly_income,
            loan_amount: res.profile.loan_amount ?? prev.loan_amount,
            tenure_months: res.profile.tenure_months ?? prev.tenure_months,
          }));
        }
        setAvailableDocIds(res.available);
        setMissingDetails(res.missing);
        setReadinessByLoan(res.readiness_by_loan);
      })
      .catch(() => {});
  }, []);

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

  useEffect(() => {
    if (step === "profile" || candidateMatches.length === 0) return;
    let active = true;
    const confirmed = {
      business_type: String(profile.business_type || "grocery"),
      monthly_income: Number(profile.monthly_income || 30000),
      loan_amount: Number(profile.loan_amount || 100000),
      tenure_months: Number(profile.tenure_months || 12),
    };
    api
      .matchLoans({
        ...confirmed,
        available_documents: availableDocIds,
        session_id: sessionId,
        lang,
      })
      .then((res) => {
        if (!active) return;
        setCandidateMatches(res.matches);
        if (step === "documents" && questions.length > 0) {
          const candidateIds = res.matches
            .filter((m) => m.eligible)
            .map((m) => m.loan_id);
          const targetLoanIds =
            candidateIds.length > 0
              ? candidateIds
              : res.matches.slice(0, 3).map((m) => m.loan_id);
          return api
            .getDocumentQuestions({
              session_id: sessionId,
              loan_ids: targetLoanIds,
              lang,
            })
            .then((qRes) => {
              if (!active) return;
              setQuestions(qRes.questions);
            });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // Re-localize dynamic API results only when user toggles lang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const docLabelsById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const d of masterDocs) {
      map[d.id] = lang === "en" ? (d.label_en ?? d.label) : d.label;
    }
    return map;
  }, [masterDocs, lang]);

  const runCandidateMatch = async (confirmedProfile: {
    business_type: string;
    monthly_income: number;
    loan_amount: number;
    tenure_months: number;
  }) => {
    setLoading(true);
    setProfile(confirmedProfile);
    try {
      const matchRes = await api.matchLoans({
        ...confirmedProfile,
        session_id: sessionId,
        lang,
      });
      setCandidateMatches(matchRes.matches);

      const candidateIds = matchRes.matches
        .filter((m) => m.eligible)
        .map((m) => m.loan_id);
      const targetLoanIds =
        candidateIds.length > 0
          ? candidateIds
          : matchRes.matches.slice(0, 3).map((m) => m.loan_id);

      const qRes = await api.getDocumentQuestions({
        session_id: sessionId,
        loan_ids: targetLoanIds,
        lang,
      });
      setQuestions(qRes.questions);

      if (qRes.questions.length > 0) {
        setStep("documents");
      } else {
        const finalRes = await api.matchLoans({
          ...confirmedProfile,
          available_documents: availableDocIds,
          session_id: sessionId,
          lang,
        });
        setCandidateMatches(finalRes.matches);
        setStep("suggestions");
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : t("তথ্য যাচাই করা যায়নি।", "Could not verify profile.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerDocument = async (docId: string, status: DocumentStatus) => {
    setSavingDoc(true);
    try {
      const profRes = await api.saveProfileDocuments({
        session_id: sessionId,
        documents: { [docId]: status },
      });
      setAvailableDocIds(profRes.available);
      setMissingDetails(profRes.missing);
      setReadinessByLoan(profRes.readiness_by_loan);

      const remaining = questions.filter((q) => q.id !== docId);
      setQuestions(remaining);

      if (remaining.length === 0) {
        await refreshRankedSuggestions(profRes.available);
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : t("কাগজপত্রের উত্তর সংরক্ষণ করা যায়নি।", "Could not save document response.")
      );
    } finally {
      setSavingDoc(false);
    }
  };

  const refreshRankedSuggestions = async (availOverride?: string[]) => {
    setLoading(true);
    try {
      const res = await api.matchLoans({
        business_type: String(profile.business_type || "grocery"),
        monthly_income: Number(profile.monthly_income || 30000),
        loan_amount: Number(profile.loan_amount || 100000),
        tenure_months: Number(profile.tenure_months || 12),
        available_documents: availOverride ?? availableDocIds,
        session_id: sessionId,
        lang,
      });
      setCandidateMatches(res.matches);
      setStep("suggestions");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : t("লোন তালিকা হালনাগাদ করা যায়নি।", "Could not update matches.")
      );
    } finally {
      setLoading(false);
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
    try {
      await api.selectLoan({ session_id: sessionId, loan_id: loanId });
      saveSelectedLoanId(loanId);
      router.push(
        `/apply?loan=${encodeURIComponent(loanId)}&amount=${profile.loan_amount ?? 100000}&tenure=${profile.tenure_months ?? 12}`
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : t("লোন নির্বাচন করা যায়নি।", "Could not select loan.")
      );
    }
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
      const res = await api.matchLoans({
        ...updated,
        available_documents: availableDocIds,
        session_id: sessionId,
        lang,
      });
      setCandidateMatches(res.matches);
      toast.success(t("সহজ কিস্তির হিসাব প্রয়োগ করা হয়েছে।", "Safer EMI terms applied."));
    } finally {
      setLoading(false);
    }
  };

  const candidateLoanIds = candidateMatches.slice(0, 4).map((m) => m.loan_id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("ধাপে ধাপে আপনার উপযুক্ত লোন খুঁজুন", "Find Your Eligible Loan Step by Step")}
          </h1>
          <p className="text-sm text-slate-600 tabular-nums">
            {getBusinessTypeLabel(profile.business_type, lang)} · {t("আয়", "Income")}{" "}
            {formatTaka(profile.monthly_income ?? 30000, false, lang)} ·{" "}
            {t("চাহিদা", "Need")}{" "}
            {formatTaka(profile.loan_amount ?? 100000, false, lang)} (
            {formatDigits(profile.tenure_months ?? 12, lang)} {t("মাস", "mo")})
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setStep("profile")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              step === "profile"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("১. আপনার তথ্য", "1. Profile")}
          </button>
          <button
            type="button"
            disabled={candidateMatches.length === 0}
            onClick={() => setStep("documents")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-40 ${
              step === "documents"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("২. কাগজপত্র যাচাই", "2. Documents")}
          </button>
          <button
            type="button"
            disabled={candidateMatches.length === 0}
            onClick={() => setStep("suggestions")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-40 ${
              step === "suggestions"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("৩. লোন পরামর্শ", "3. Matches")}
          </button>
        </div>
      </div>

      {step === "profile" && (
        <ProfileForm
          sessionId={sessionId}
          initialProfile={profile}
          onSubmitProfile={runCandidateMatch}
          loading={loading}
        />
      )}

      {step === "documents" && (
        <div className="space-y-6">
          <Tabs defaultValue={questions.length > 0 ? "ask" : "summary"} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TabsList>
                <TabsTrigger value="ask">
                  {t("প্রশ্নোত্তর", "Questions")} ({formatDigits(questions.length, lang)}{" "}
                  {t("বাকি", "left")})
                </TabsTrigger>
                <TabsTrigger value="summary">
                  {t("ডকুমেন্ট ড্যাশবোর্ড", "Document Dashboard")}
                </TabsTrigger>
              </TabsList>

              <Button
                type="button"
                onClick={() => refreshRankedSuggestions()}
                className="h-10 px-4 text-xs font-semibold"
              >
                <span>{t("লোন পরামর্শ দেখুন", "View Matched Loans")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <TabsContent value="ask" className="space-y-6">
              {questions.length > 0 ? (
                <DocumentQuestion
                  question={questions[0]}
                  currentIndex={0}
                  totalQuestions={questions.length}
                  loanLabelsById={loanLabelsById}
                  onAnswer={handleAnswerDocument}
                  saving={savingDoc}
                />
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900">
                      {t("প্রয়োজনীয় কাগজপত্রের যাচাই সম্পন্ন হয়েছে", "Document Check Complete")}
                    </h3>
                    <p className="text-sm text-slate-700">
                      {t(
                        "এখন আপনার প্রস্তুতি অনুযায়ী র‍্যাংক করা লোনগুলো দেখুন।",
                        "View your ranked loan matches based on your document readiness."
                      )}
                    </p>
                  </div>
                  <Button onClick={() => refreshRankedSuggestions()} className="h-11 px-5">
                    {t("ফলাফল দেখুন", "See Results")}
                  </Button>
                </div>
              )}

              <DocumentDashboard
                availableIds={availableDocIds}
                missingDetails={missingDetails}
                masterDocuments={masterDocs}
                readinessByLoan={readinessByLoan}
                loanLabelsById={loanLabelsById}
                candidateLoanIds={candidateLoanIds}
              />
            </TabsContent>

            <TabsContent value="summary">
              <DocumentDashboard
                availableIds={availableDocIds}
                missingDetails={missingDetails}
                masterDocuments={masterDocs}
                readinessByLoan={readinessByLoan}
                loanLabelsById={loanLabelsById}
                candidateLoanIds={candidateLoanIds}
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
