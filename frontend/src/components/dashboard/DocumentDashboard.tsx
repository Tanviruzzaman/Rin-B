"use client";

import { CheckCircle2, FileWarning } from "lucide-react";
import { formatDigits } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { ReadinessBar } from "./ReadinessBar";
import type { MasterDocument, MissingDocumentDetail } from "@/lib/types";

interface DocumentDashboardProps {
  availableIds: string[];
  missingDetails: MissingDocumentDetail[];
  masterDocuments: MasterDocument[];
  readinessByLoan: Record<string, number>;
  loanLabelsById: Record<string, string>;
  candidateLoanIds: string[];
  pendingCount?: number;
}

export function DocumentDashboard({
  availableIds,
  missingDetails,
  masterDocuments,
  readinessByLoan,
  loanLabelsById,
  candidateLoanIds,
  pendingCount = 0,
}: DocumentDashboardProps) {
  const { lang, t } = useLanguage();

  const availableDocs = availableIds.map((id) => {
    const master = masterDocuments.find((d) => d.id === id);
    return {
      id,
      label: lang === "en" ? (master?.label_en ?? master?.label ?? id) : (master?.label ?? id),
    };
  });

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">
            {t(
              "সম্ভাব্য লোন অনুযায়ী আপনার কাগজপত্রের প্রস্তুতি",
              "Document Readiness Across Candidate Loans"
            )}
          </h3>
          <span className="text-xs text-slate-500">
            {t("কোনো কাগজ আপলোড করতে হবে না", "No file uploads needed")}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {candidateLoanIds.map((loanId) => (
            <div key={loanId} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
              <ReadinessBar
                label={loanLabelsById[loanId] ?? loanId}
                percent={readinessByLoan[loanId] ?? 0}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>
              {t("প্রস্তুত আছে", "Available")} ({formatDigits(availableDocs.length, lang)}
              {t("টি", "")})
            </span>
          </div>
          {availableDocs.length === 0 ? (
            <p className="text-xs text-slate-500">
              {t(
                "উপরের তালিকা থেকে যেসব কাগজ আপনার কাছে আছে তা \"আছে\" চাপুন।",
                "Mark \"Yes\" on documents you already have in the checklist above."
              )}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm text-slate-800">
              {availableDocs.map((doc) => (
                <li key={doc.id} className="py-2.5 flex items-center justify-between">
                  <span>{doc.label}</span>
                  <span className="text-xs font-medium text-primary">{t("আছে", "Ready")}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <FileWarning className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>
              {t("সংগ্রহ করতে হবে", "Missing / Needed")} ({formatDigits(missingDetails.length, lang)}
              {t("টি", "")})
            </span>
          </div>
          {missingDetails.length === 0 ? (
            <p className="text-xs text-slate-600">
              {pendingCount > 0
                ? t(
                    `বাকি ${formatDigits(pendingCount, lang)}টি কাগজের অবস্থা নির্বাচন করলে কী কী সংগ্রহ করতে হবে ও কীভাবে পাবেন তা এখানে দেখাবে।`,
                    `Select availability for the remaining ${pendingCount} document(s) above to see what you need and how to get it.`
                  )
                : t(
                    "দারুণ! নির্বাচিত লোনগুলোর জন্য প্রয়োজনীয় সব কাগজ প্রস্তুত আছে।",
                    "Great! All documents for candidate loans are covered."
                  )}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 space-y-2">
              {missingDetails.map((item) => (
                <li key={item.id} className="pt-2.5 first:pt-0 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-sm font-medium text-slate-900">
                    <span>{lang === "en" ? (item.label_en ?? item.label) : item.label}</span>
                    <span className="text-xs text-red-700">{t("নেই / অজানা", "Missing")}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {t("কীভাবে পাবেন:", "How to get:")}{" "}
                    {lang === "en" ? (item.how_to_get_en ?? item.how_to_get) : item.how_to_get}
                  </p>
                  {item.needed_by.length > 0 && (
                    <p className="text-xs text-slate-500">
                      {t("প্রয়োজন:", "Needed by:")}{" "}
                      {item.needed_by.map((id) => loanLabelsById[id] ?? id).join(" · ")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
