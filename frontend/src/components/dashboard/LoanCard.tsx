"use client";

import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  formatDigits,
  formatPercent,
  formatTaka,
  getLoanTypeLabel,
} from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { LOAN_SCHEMES } from "@/lib/policy-store";
import { AffordabilityBadge } from "./AffordabilityBadge";
import { ReadinessBar } from "./ReadinessBar";
import type { LoanMatch } from "@/lib/types";

interface LoanCardProps {
  match: LoanMatch;
  docLabelsById: Record<string, string>;
  selectedForCompare: boolean;
  isHighlighted?: boolean;
  onToggleCompare: (loanId: string) => void;
  onSelectLoan: (loanId: string) => void;
  onApplySuggestion?: (loanAmount: number, tenureMonths: number) => void;
}

export function LoanCard({
  match,
  docLabelsById,
  selectedForCompare,
  isHighlighted = false,
  onToggleCompare,
  onSelectLoan,
  onApplySuggestion,
}: LoanCardProps) {
  const { lang, t } = useLanguage();
  const scheme = LOAN_SCHEMES.find((s) => s.loan_id === match.loan_id);
  const instName = lang === "en" || !scheme ? match.institution : scheme.institution_bn;
  const prodName = lang === "en" || !scheme ? match.product : scheme.product_bn;

  return (
    <article
      className={`rounded-xl border bg-white p-5 sm:p-6 transition-colors space-y-4 ${
        isHighlighted
          ? "border-primary ring-1 ring-primary/25"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{getLoanTypeLabel(match.loan_type, lang)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {match.eligible
                ? t("যোগ্যতা পূরণ", "Eligible")
                : t("আংশিক শর্ত বাকি", "Partial match")}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {t("বার্ষিক সুদ", "Annual rate")} {formatPercent(match.interest_rate, lang)}
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            {instName} — {prodName}
          </h3>
        </div>

        <AffordabilityBadge
          level={match.affordability.level}
          burdenPct={match.affordability.burden_pct}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50/80 p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs text-slate-500">{t("মাসিক কিস্তি (EMI)", "Monthly EMI")}</p>
          <p className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums whitespace-nowrap">
            {formatTaka(match.emi, false, lang)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">{t("মোট পরিশোধ", "Total Payable")}</p>
          <p className="mt-0.5 text-lg font-semibold text-slate-800 tabular-nums whitespace-nowrap">
            {formatTaka(match.total_payable, false, lang)}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <ReadinessBar percent={match.readiness_pct} />
        </div>
      </div>

      <p className="text-sm leading-relaxed text-slate-700">{match.explanation}</p>

      <ul className="space-y-1 text-xs text-slate-600">
        {match.reasons.map((reason) => (
          <li key={reason} className="flex items-start gap-2">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>{reason}</span>
          </li>
        ))}
      </ul>

      {match.missing_documents.length > 0 && (
        <p className="text-xs text-amber-800">
          {t("বাকি কাগজ:", "Missing documents:")}{" "}
          <span className="font-medium">
            {match.missing_documents.map((id) => docLabelsById[id] ?? id).join(", ")}
          </span>
        </p>
      )}

      {match.affordability.suggestion && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950">
          <p>
            {t("সহজ কিস্তির পরামর্শ:", "Safer EMI suggestion:")}{" "}
            <span className="font-semibold tabular-nums">
              {formatTaka(match.affordability.suggestion.loan_amount, false, lang)}
            </span>{" "}
            {t("লোনে", "over")}{" "}
            <span className="tabular-nums">
              {formatDigits(match.affordability.suggestion.tenure_months, lang)}{" "}
              {t("মাসে কিস্তি হবে", "months → EMI")}
            </span>{" "}
            <span className="font-semibold tabular-nums">
              {formatTaka(match.affordability.suggestion.emi, false, lang)}
            </span>
          </p>
          {onApplySuggestion && (
            <button
              type="button"
              onClick={() =>
                onApplySuggestion(
                  match.affordability.suggestion!.loan_amount,
                  match.affordability.suggestion!.tenure_months
                )
              }
              className="font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
            >
              {t("এই হিসাব প্রয়োগ করুন", "Apply suggestion")}
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700 select-none">
          <Checkbox
            checked={selectedForCompare}
            onCheckedChange={() => onToggleCompare(match.loan_id)}
          />
          <span>{t("তুলনায় যোগ করুন", "Add to compare")}</span>
        </label>

        <Button
          type="button"
          onClick={() => onSelectLoan(match.loan_id)}
          className="h-10 px-4 text-sm font-semibold"
        >
          <span>{t("এই লোনটি বেছে নিন", "Select This Loan")}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </article>
  );
}
