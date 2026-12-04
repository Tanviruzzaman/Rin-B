"use client";

import { Check, CheckCircle2, HelpCircle, X } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { formatDigits } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import type { DocumentQuestionItem, DocumentStatus } from "@/lib/types";

interface DocumentQuestionProps {
  question: DocumentQuestionItem;
  currentIndex: number;
  totalQuestions: number;
  loanLabelsById: Record<string, string>;
  onAnswer: (docId: string, status: DocumentStatus) => void;
  saving?: boolean;
}

export function DocumentQuestion({
  question,
  currentIndex,
  totalQuestions,
  loanLabelsById,
  onAnswer,
  saving = false,
}: DocumentQuestionProps) {
  const { lang, t } = useLanguage();
  const neededLabels = question.needed_by
    .map((id) => loanLabelsById[id] ?? id)
    .join(" · ");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span className="font-medium text-slate-700 tabular-nums">
          {t("কাগজপত্র যাচাই · প্রশ্ন", "Document Check · Question")}{" "}
          {formatDigits(currentIndex + 1, lang)} / {formatDigits(totalQuestions, lang)}
        </span>
        <span>{t("মূল কাগজ ব্যাংক যাচাই করবে", "Banks verify original documents")}</span>
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-slate-900 leading-snug">
          {question.question}
        </h3>
        <p className="text-xs text-slate-600">
          {t("প্রয়োজনীয়তা:", "Required by:")}{" "}
          <span className="font-medium text-slate-800">{neededLabels}</span>
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => onAnswer(question.id, "yes")}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 disabled:opacity-50"
        >
          <Check className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>{t("আছে", "Yes, I have it")}</span>
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => onAnswer(question.id, "no")}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          <X className="h-4 w-4 text-red-600" aria-hidden="true" />
          <span>{t("নেই", "No")}</span>
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => onAnswer(question.id, "unknown")}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
        >
          <HelpCircle className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span>{t("জানি না", "Not sure")}</span>
        </button>
      </div>
    </div>
  );
}

interface DocumentChecklistProps {
  items: DocumentQuestionItem[];
  statuses: Record<string, DocumentStatus>;
  loanLabelsById: Record<string, string>;
  onAnswer: (docId: string, status: DocumentStatus) => void;
  saving?: boolean;
}

export function DocumentChecklist({
  items,
  statuses,
  loanLabelsById,
  onAnswer,
  saving = false,
}: DocumentChecklistProps) {
  const { lang, t } = useLanguage();

  const answeredCount = items.filter((item) => Boolean(statuses[item.id])).length;
  const progressPct = items.length > 0 ? Math.round((answeredCount / items.length) * 100) : 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7 space-y-6">
      <div className="space-y-3.5 border-b border-slate-100 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {t(
                "কাগজপত্রের অবস্থা নির্বাচন করুন",
                "Select Your Document Availability"
              )}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {t(
                "প্রতিটি কাগজের পাশে \"আছে\", \"নেই\" বা \"জানি না\" চাপুন — নিচের প্রস্তুতি (%) ও তালিকা সাথে সাথে আপডেট হবে।",
                "Tap Yes, No, or Not sure for each item — your readiness % and missing-doc guide below update instantly."
              )}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-primary tabular-nums whitespace-nowrap">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("সম্পন্ন:", "Checked:")} {formatDigits(answeredCount, lang)} /{" "}
              {formatDigits(items.length, lang)}
            </span>
          </span>
        </div>

        <Progress value={progressPct} className="h-2 bg-slate-100" />
      </div>

      <div className="space-y-4">
        {items.map((item, idx) => {
          const current = statuses[item.id];
          const neededLabels = item.needed_by
            .map((id) => loanLabelsById[id] ?? id)
            .join(" · ");

          return (
            <div
              key={item.id}
              className={`rounded-xl border p-5 transition-colors ${
                current === "yes"
                  ? "border-emerald-200 bg-emerald-50/40"
                  : current === "no"
                    ? "border-red-200/80 bg-red-50/30"
                    : current === "unknown"
                      ? "border-amber-200 bg-amber-50/30"
                      : "border-slate-200 bg-[#f9fcfa]"
              }`}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 tabular-nums">
                      {formatDigits(idx + 1, lang)}.
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      {item.label}
                    </h3>
                    {current === "yes" && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        {t("যোগ হয়েছে (আছে)", "Added (Ready)")}
                      </span>
                    )}
                    {current === "no" && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">
                        <X className="h-3 w-3" aria-hidden="true" />
                        {t("সংগ্রহ করতে হবে", "Missing")}
                      </span>
                    )}
                    {current === "unknown" && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                        <HelpCircle className="h-3 w-3" aria-hidden="true" />
                        {t("জানি না", "Not sure")}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600">{item.question}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {t("প্রয়োজন:", "Needed by:")} {neededLabels}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 shrink-0 lg:w-[320px]">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => onAnswer(item.id, "yes")}
                    className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                      current === "yes"
                        ? "border-primary bg-primary text-white shadow-xs"
                        : "border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t("আছে", "Yes")}</span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => onAnswer(item.id, "no")}
                    className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                      current === "no"
                        ? "border-red-600 bg-red-600 text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-800 hover:bg-red-50 hover:border-red-200"
                    }`}
                  >
                    <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t("নেই", "No")}</span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => onAnswer(item.id, "unknown")}
                    className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                      current === "unknown"
                        ? "border-amber-600 bg-amber-600 text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-amber-50 hover:border-amber-200"
                    }`}
                  >
                    <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t("জানি না", "Unsure")}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
