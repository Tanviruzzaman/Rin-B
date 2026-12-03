"use client";

import { Check, HelpCircle, X } from "lucide-react";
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
