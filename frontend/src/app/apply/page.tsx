"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building2, PhoneCall, RotateCcw } from "lucide-react";
import { Disclaimer } from "@/components/Disclaimer";
import { LeadForm } from "@/components/apply/LeadForm";
import { SelfVisitSummary } from "@/components/apply/SelfVisitSummary";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDigits, formatTaka } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { calculateEmi, LOAN_SCHEMES } from "@/lib/policy-store";
import { getSavedSelectedLoanId, getSessionId } from "@/lib/session";
import type { MasterDocument } from "@/lib/types";

function ApplyContent() {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const reapplyId = searchParams.get("reapply");
  const initialDistrict = searchParams.get("district") || "ঢাকা";
  const defaultApplicantName = user
    ? lang === "en"
      ? user.name_en ?? user.name
      : user.name
    : "";

  const [sessionId, setSessionId] = useState("default-session");
  const [loanId, setLoanId] = useState<string>(
    searchParams.get("loan") || "brac-dabi"
  );
  const [loanAmount, setLoanAmount] = useState<number>(
    Number(searchParams.get("amount")) || 100000
  );
  const [tenureMonths, setTenureMonths] = useState<number>(
    Number(searchParams.get("tenure")) || 12
  );
  const [readyDocs, setReadyDocs] = useState<string[]>([]);
  const [masterDocs, setMasterDocs] = useState<MasterDocument[]>([]);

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
        setReadyDocs(res.available);
        if (!searchParams.get("loan")) {
          const saved = res.selected_loan_id || getSavedSelectedLoanId();
          if (saved) setLoanId(saved);
        }
        if (res.profile.loan_amount && !searchParams.get("amount")) {
          setLoanAmount(res.profile.loan_amount);
        }
        if (res.profile.tenure_months && !searchParams.get("tenure")) {
          setTenureMonths(res.profile.tenure_months);
        }
      })
      .catch(() => {});
  }, [searchParams]);

  const scheme =
    LOAN_SCHEMES.find((s) => s.loan_id === loanId) ?? LOAN_SCHEMES[0];
  const emi = calculateEmi(loanAmount, scheme.interest_rate, tenureMonths);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div className="print-hidden flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
        <div className="space-y-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("ড্যাশবোর্ডে ফিরে যান", "Back to Dashboard")}</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("আবেদন ও পরবর্তী ধাপ বেছে নিন", "Apply & Choose Your Next Step")}
          </h1>
          <p className="text-sm text-slate-600 tabular-nums">
            {lang === "en"
              ? `${scheme.institution} (${scheme.product})`
              : `${scheme.institution_bn} (${scheme.product_bn})`}{" "}
            · {t("পরিমাণ", "Amount")}{" "}
            <span className="font-medium text-slate-900">
              {formatTaka(loanAmount, false, lang)}
            </span>{" "}
            · {t("মাসিক কিস্তি", "Monthly EMI")}{" "}
            <span className="font-semibold text-primary">
              {formatTaka(emi, false, lang)}
            </span>{" "}
            ({formatDigits(tenureMonths, lang)} {t("মাস", "mo")})
          </p>
        </div>

        <select
          aria-label={t("লোন স্কিম পরিবর্তন করুন", "Change loan scheme")}
          value={scheme.loan_id}
          onChange={(e) => setLoanId(e.target.value)}
          className="h-10 rounded-lg border border-input bg-white px-3 text-xs font-medium text-slate-800"
        >
          {LOAN_SCHEMES.map((s) => (
            <option key={s.loan_id} value={s.loan_id}>
              {lang === "en"
                ? `${s.institution} — ${s.product}`
                : `${s.institution_bn} — ${s.product_bn}`}
            </option>
          ))}
        </select>
      </div>

      {reapplyId && (
        <div className="print-hidden flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950">
          <div className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            <span>
              {t(
                `আগের লোন রিপোর্ট (${reapplyId}) থেকে পুনরায় ফর্ম পূরণ করছেন — প্রতিষ্ঠান, টাকার পরিমাণ ও জেলা আগে থেকেই বসানো হয়েছে।`,
                `Re-filling application from Loan Report (${reapplyId}) — scheme, amount, and district have been pre-filled.`
              )}
            </span>
          </div>
          <Link href="/reports" className="font-semibold text-primary hover:underline whitespace-nowrap">
            {t("লোন রিপোর্টে ফিরুন →", "Back to Loan Report →")}
          </Link>
        </div>
      )}

      <Tabs defaultValue="bank_contact" className="space-y-5">
        <TabsList className="print-hidden grid w-full grid-cols-2 h-auto p-1">
          <TabsTrigger value="bank_contact" className="h-10 gap-2 text-xs sm:text-sm">
            <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {t("ব্যাংক আমার সাথে যোগাযোগ করুক", "Have the Bank Contact Me")}
            </span>
          </TabsTrigger>
          <TabsTrigger value="self_visit" className="h-10 gap-2 text-xs sm:text-sm">
            <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t("আমি নিজে ব্যাংকে যাব", "I Will Visit the Branch")}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bank_contact">
          <LeadForm
            key={`${scheme.loan_id}-${reapplyId ?? "new"}`}
            sessionId={sessionId}
            loanId={scheme.loan_id}
            institution={lang === "en" ? scheme.institution : scheme.institution_bn}
            product={lang === "en" ? scheme.product : scheme.product_bn}
            loanAmount={loanAmount}
            readyDocuments={readyDocs}
            initialDistrict={initialDistrict}
            initialName={defaultApplicantName}
          />
        </TabsContent>

        <TabsContent value="self_visit">
          <SelfVisitSummary
            key={`${scheme.loan_id}-${reapplyId ?? "new"}-sv`}
            sessionId={sessionId}
            scheme={scheme}
            loanAmount={loanAmount}
            tenureMonths={tenureMonths}
            emi={emi}
            readyDocIds={readyDocs}
            masterDocuments={masterDocs}
            initialDistrict={initialDistrict}
          />
        </TabsContent>
      </Tabs>

      <div className="print-hidden flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs">
        <span className="text-slate-600">
          {t(
            "আপনার সব লোন আবেদনের রিপোর্ট দেখতে এবং একই লোনে আবার ফর্ম পূরণ করতে লোন রিপোর্ট পাতা দেখুন।",
            "View all your loan application records and re-apply anytime in My Loan Report."
          )}
        </span>
        <Link
          href="/reports"
          className="font-semibold text-primary hover:underline whitespace-nowrap"
        >
          {t("আমার লোন রিপোর্ট দেখুন →", "Go to My Loan Report →")}
        </Link>
      </div>

      <Disclaimer />
    </div>
  );
}

function ApplyFallback() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 text-sm text-slate-500">
      {t("আবেদন পাতা লোড হচ্ছে...", "Loading application page...")}
    </div>
  );
}

export default function ApplyPage() {
  return (
    <Suspense fallback={<ApplyFallback />}>
      <ApplyContent />
    </Suspense>
  );
}
