"use client";

import { useState } from "react";
import { AlertTriangle, Check, Star, Volume2, VolumeX, X } from "lucide-react";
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
import type { LoanMatch, MasterDocument } from "@/lib/types";

interface LoanCardProps {
  match: LoanMatch;
  rank: number;
  matchScore: number;
  loanAmount: number;
  lowestInterestCost: number;
  availableDocIds: string[];
  masterDocs: MasterDocument[];
  selectedForAction: boolean;
  isHighlighted?: boolean;
  isLlmSuggested?: boolean;
  onToggleSelect: (loanId: string) => void;
  onApplySuggestion?: (loanAmount: number, tenureMonths: number) => void;
}

const BADGE_BG_PALETTE = [
  "bg-[#046c4e] text-white",
  "bg-[#0f766e] text-white",
  "bg-[#9a5b13] text-white",
  "bg-slate-700 text-white",
  "bg-emerald-800 text-white",
];

export function LoanCard({
  match,
  rank,
  matchScore,
  loanAmount,
  lowestInterestCost,
  availableDocIds,
  masterDocs,
  selectedForAction,
  isHighlighted = false,
  isLlmSuggested = false,
  onToggleSelect,
  onApplySuggestion,
}: LoanCardProps) {
  const { lang, t } = useLanguage();
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const scheme = LOAN_SCHEMES.find((s) => s.loan_id === match.loan_id);
  const instName = lang === "en" || !scheme ? match.institution : scheme.institution_bn;
  const prodName = lang === "en" || !scheme ? match.product : scheme.product_bn;

  const monogram = instName.trim().charAt(0) || "ঋ";
  const badgeColor = BADGE_BG_PALETTE[rank % BADGE_BG_PALETTE.length];

  const extraInterest = Math.max(0, Math.round(match.total_payable - loanAmount));
  const principalPct =
    match.total_payable > 0
      ? Math.min(96, Math.max(55, Math.round((loanAmount / match.total_payable) * 100)))
      : 90;
  const extraCostDiff = extraInterest - lowestInterestCost;

  const requiredDocIds = scheme?.required_documents ?? [];
  const availableSet = new Set(availableDocIds);

  const handleToggleSpeech = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const text =
      lang === "en"
        ? `${instName}, ${prodName}. Monthly EMI ${Math.round(match.emi)} Taka, annual interest ${match.interest_rate} percent, total payable ${Math.round(match.total_payable)} Taka.`
        : `${instName}, ${prodName}। মাসিক কিস্তি ${Math.round(match.emi)} টাকা, বার্ষিক সুদের হার ${match.interest_rate} শতাংশ, মোট ফেরত দিতে হবে ${Math.round(match.total_payable)} টাকা।`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "en" ? "en-US" : "bn-BD";
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <article
      className={`rounded-2xl border bg-white p-5 sm:p-6 transition-colors space-y-5 ${
        selectedForAction || isHighlighted
          ? "border-[#046c4e] ring-1 ring-[#046c4e]/20"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      {/* Header Row: Checkbox + Monogram + Title + Match Pill & Audio */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="pt-1.5">
            <Checkbox
              checked={selectedForAction}
              onCheckedChange={() => onToggleSelect(match.loan_id)}
              aria-label={t(
                `${instName} নির্বাচন করুন`,
                `Select ${instName}`
              )}
              className="h-5 w-5"
            />
          </div>

          <span
            aria-hidden="true"
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold ${badgeColor}`}
          >
            {monogram}
          </span>

          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900">{instName}</h3>
              {isLlmSuggested && (
                <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-primary">
                  {t("AI প্রস্তাবিত", "AI Suggested")}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {prodName} · {getLoanTypeLabel(match.loan_type, lang)}
              {!match.eligible && (
                <span className="ml-2 font-medium text-amber-700">
                  · {t("আংশিক শর্ত বাকি", "Partial eligibility")}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {rank === 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <Star className="h-3 w-3 fill-amber-600 text-amber-600" aria-hidden="true" />
              <span>{t("সবচেয়ে উপযুক্ত", "Best Match")}</span>
            </span>
          )}

          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900 tabular-nums">
            {t("মিল", "Match")} {formatPercent(matchScore, lang)}
          </span>

          <AffordabilityBadge
            level={match.affordability.level}
            burdenPct={match.affordability.burden_pct}
          />

          <button
            type="button"
            onClick={handleToggleSpeech}
            aria-label={
              speaking
                ? t("পড়া বন্ধ করুন", "Stop reading")
                : t("তথ্য পড়ে শোনান", "Listen to summary")
            }
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors cursor-pointer"
          >
            {speaking ? (
              <VolumeX className="h-4 w-4 text-primary" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Split KPI Strip matching reference picture */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="md:col-span-4 rounded-xl bg-[#046c4e] px-5 py-4 text-white flex flex-col justify-center">
          <p className="text-xs font-medium text-emerald-100">
            {t("মাসিক কিস্তি", "Monthly EMI")}
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums whitespace-nowrap">
            {formatTaka(match.emi, false, lang)}
          </p>
        </div>

        <div className="md:col-span-8 rounded-xl bg-[#f3f6f4] px-5 py-4 grid grid-cols-2 gap-4 items-center">
          <div>
            <p className="text-xs text-slate-500">
              {t("সুদের হার (বছরে)", "Annual Interest Rate")}
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
              {formatPercent(match.interest_rate, lang)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">
              {t("মোট ফেরত দিতে হবে", "Total Payable")}
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
              {formatTaka(match.total_payable, false, lang)}
            </p>
          </div>
        </div>
      </div>

      {/* Principal vs. Extra Interest Horizontal Bar */}
      <div className="space-y-2">
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-amber-100">
          <div
            className="h-full bg-[#046c4e] transition-all duration-300"
            style={{ width: `${principalPct}%` }}
          />
          <div
            className="h-full bg-amber-500 transition-all duration-300"
            style={{ width: `${100 - principalPct}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#046c4e]" aria-hidden="true" />
            <span>
              {t("ঋণের টাকা", "Principal")} {formatTaka(loanAmount, false, lang)}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" aria-hidden="true" />
            <span>
              {t("বাড়তি সুদ", "Extra Interest")} {formatTaka(extraInterest, false, lang)}
            </span>
          </span>
        </div>
      </div>

      {/* 2-Column Reasons & Documents Checklist */}
      <div className="grid gap-5 border-t border-slate-100 pt-4 md:grid-cols-2">
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-900">
            {t("কেন আপনার জন্য উপযুক্ত", "Why it fits you")}
          </h4>
          <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
            {match.reasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-900">
            {t("যে কাগজ লাগবে", "Required Documents")}
          </h4>
          <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
            {requiredDocIds.map((docId) => {
              const isReady = availableSet.has(docId);
              const master = masterDocs.find((d) => d.id === docId);
              const label =
                lang === "en"
                  ? (master?.label_en ?? master?.label ?? docId)
                  : (master?.label ?? docId);
              const howToGet =
                lang === "en"
                  ? (master?.how_to_get_en ?? master?.how_to_get ?? "")
                  : (master?.how_to_get ?? "");
              const isExpanded = expandedDocId === docId;

              return (
                <li key={docId} className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isReady ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    ) : (
                      <X
                        className="h-3.5 w-3.5 shrink-0 text-rose-600"
                        aria-hidden="true"
                      />
                    )}
                    <span className={isReady ? "text-slate-800" : "text-slate-700"}>
                      {label}
                    </span>
                    {!isReady && howToGet && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDocId(isExpanded ? null : docId)
                        }
                        className="ml-1 font-semibold text-primary underline hover:text-emerald-800 cursor-pointer"
                      >
                        {isExpanded
                          ? t("বন্ধ করুন", "Hide")
                          : t("কীভাবে পাবেন?", "How to get?")}
                      </button>
                    )}
                  </div>
                  {isExpanded && howToGet && (
                    <p className="ml-5 rounded-md bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
                      {howToGet}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Cost Comparison Note for higher-interest schemes */}
      {extraCostDiff > 3000 && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-xs text-rose-900">
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <p className="tabular-nums">
            {t(
              `এই ঋণে সবচেয়ে কম সুদের স্কিমের চেয়ে প্রায় ${formatTaka(extraCostDiff, false, "bn")} বেশি সুদ দিতে হবে। তবে কাগজপত্র কম লাগে ও দ্রুত পাওয়া যায়।`,
              `This option costs about ${formatTaka(extraCostDiff, false, "en")} more in interest than the lowest-rate scheme, though it offers faster approval with fewer documents.`
            )}
          </p>
        </div>
      )}

      {/* Safer EMI Adjustment Note if burdened */}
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
              className="font-semibold text-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t("এই হিসাব প্রয়োগ করুন", "Apply suggestion")}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
