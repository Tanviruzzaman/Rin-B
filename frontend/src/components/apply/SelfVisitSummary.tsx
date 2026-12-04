"use client";

import { useState } from "react";
import { CheckCircle2, Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { BD_DISTRICTS, formatDigits, formatPercent, formatTaka } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import type { LoanSchemeRecord } from "@/lib/policy-store";
import { saveSubmittedLead } from "@/lib/session";
import type { MasterDocument } from "@/lib/types";

interface SelfVisitSummaryProps {
  sessionId: string;
  scheme: LoanSchemeRecord;
  loanAmount: number;
  tenureMonths: number;
  emi: number;
  readyDocIds: string[];
  masterDocuments: MasterDocument[];
  initialDistrict?: string;
}

export function SelfVisitSummary({
  sessionId,
  scheme,
  loanAmount,
  tenureMonths,
  emi,
  readyDocIds,
  masterDocuments,
  initialDistrict,
}: SelfVisitSummaryProps) {
  const { lang, t } = useLanguage();
  const [district, setDistrict] = useState(initialDistrict || "ঢাকা");
  const [leadId, setLeadId] = useState<string | null>(null);
  const [logging, setLogging] = useState(false);

  const readySet = new Set(readyDocIds);
  const requiredDetails = scheme.required_documents.map((id) => {
    const master = masterDocuments.find((d) => d.id === id);
    return {
      id,
      label:
        lang === "en"
          ? (master?.label_en ?? master?.label ?? id)
          : (master?.label ?? id),
      how_to_get:
        lang === "en"
          ? (master?.how_to_get_en ?? master?.how_to_get ?? "")
          : (master?.how_to_get ?? ""),
      isReady: readySet.has(id),
    };
  });

  const ensureLogged = async (): Promise<string | null> => {
    if (leadId) return leadId;
    setLogging(true);
    try {
      const res = await api.createLead({
        contact_mode: "self_visit",
        session_id: sessionId,
        district,
        loan_id: scheme.loan_id,
        loan_amount: loanAmount,
        documents_ready: readyDocIds,
      });
      const readiness =
        scheme.required_documents.length > 0
          ? Math.min(100, Math.round((readyDocIds.length / scheme.required_documents.length) * 100))
          : 100;
      saveSubmittedLead({
        id: res.id,
        name: "স্ব-ভিজিট (বেনামী)",
        district,
        loan_id: scheme.loan_id,
        institution: scheme.institution,
        product: scheme.product,
        loan_amount: loanAmount,
        eligibility_score: 90,
        document_readiness: readiness,
        contact_mode: "self_visit",
        status: res.status,
        created_at: new Date().toISOString(),
      });
      setLeadId(res.id);
      return res.id;
    } catch {
      return null;
    } finally {
      setLogging(false);
    }
  };

  const handlePrint = async () => {
    await ensureLogged();
    window.print();
  };

  const handleDownloadSummary = async () => {
    const id = await ensureLogged();
    if (!id) return;
    window.location.assign(api.getSummaryPdfUrl(id));
  };

  const steps = lang === "en" ? scheme.application_steps_en : scheme.application_steps;
  const branchContact = lang === "en" ? scheme.branch_contact_en : scheme.branch_contact;

  return (
    <div className="space-y-5">
      <div className="print-hidden flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <label htmlFor="self-visit-district" className="text-xs font-medium text-slate-700">
            {t("আপনার জেলা (ঐচ্ছিক):", "Your District (Optional):")}
          </label>
          <select
            id="self-visit-district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="h-9 rounded-lg border border-input bg-white px-2.5 text-xs text-slate-900"
          >
            {BD_DISTRICTS.map((d) => (
              <option key={d.bn} value={d.bn}>
                {lang === "en" ? d.en : d.bn}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={logging}
            onClick={handleDownloadSummary}
            className="h-10 px-4 text-xs font-semibold"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{t("সারাংশ ডাউনলোড", "Download Summary")}</span>
          </Button>
          <Button
            type="button"
            disabled={logging}
            onClick={handlePrint}
            className="h-10 px-4 text-xs font-semibold"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{t("প্রিন্ট করুন", "Print Sheet")}</span>
          </Button>
        </div>
      </div>

      {/* Printable summary sheet */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {t(
                "স্ব-ভিজিট লোন প্রস্তুতি সারাংশ · কোনো মোবাইল নম্বর সংরক্ষিত হয়নি",
                "Self-Visit Loan Readiness Summary · No phone number stored"
              )}
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              {lang === "en"
                ? `${scheme.institution} — ${scheme.product}`
                : `${scheme.institution_bn} — ${scheme.product_bn}`}
            </h3>
          </div>
          {leadId && (
            <span className="text-xs text-slate-600 tabular-nums">
              {t("রেফারেন্স:", "Ref:")}{" "}
              <span className="font-mono font-medium">{leadId}</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">{t("লোনের পরিমাণ", "Loan Amount")}</p>
            <p className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
              {formatTaka(loanAmount, false, lang)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t("সম্ভাব্য কিস্তি (EMI)", "Estimated EMI")}</p>
            <p className="mt-0.5 text-base font-bold text-primary tabular-nums">
              {formatTaka(emi, false, lang)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t("সুদের হার", "Interest Rate")}</p>
            <p className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
              {formatPercent(scheme.interest_rate, lang)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t("সময়কাল", "Tenure")}</p>
            <p className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
              {formatDigits(tenureMonths, lang)} {t("মাস", "mo")}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900">
            {t("সাথে নেওয়ার কাগজপত্রের চেকলিস্ট", "Document Checklist to Bring")}
          </h4>
          <ul className="divide-y divide-slate-100">
            {requiredDetails.map((doc) => (
              <li key={doc.id} className="py-2.5 flex items-start justify-between gap-4 text-sm">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 font-medium text-slate-900">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        doc.isReady ? "text-primary" : "text-slate-300"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{doc.label}</span>
                  </div>
                  {!doc.isReady && doc.how_to_get && (
                    <p className="pl-6 text-xs text-slate-600">
                      {t("সংগ্রহ পদ্ধতি:", "How to get:")} {doc.how_to_get}
                    </p>
                  )}
                </div>
                <span
                  className={`text-xs font-medium whitespace-nowrap ${
                    doc.isReady ? "text-primary" : "text-amber-700"
                  }`}
                >
                  {doc.isReady ? t("প্রস্তুত", "Ready") : t("সংগ্রহ বাকি", "Pending")}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5 border-t border-slate-100 pt-4">
          <h4 className="text-sm font-semibold text-slate-900">
            {t("আবেদন প্রক্রিয়া", "Application Steps")}
          </h4>
          <ol className="space-y-1.5 text-sm text-slate-700">
            {steps.map((step, idx) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="text-xs font-semibold text-primary mt-0.5 tabular-nums">
                  {formatDigits(idx + 1, lang)}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-700 space-y-1">
          <p className="font-semibold text-slate-900">
            {t("শাখা ও যোগাযোগের তথ্য", "Branch & Contact Info")}
          </p>
          <p>{branchContact}</p>
        </div>
      </div>
    </div>
  );
}
