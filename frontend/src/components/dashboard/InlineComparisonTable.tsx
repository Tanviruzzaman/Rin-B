"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDigits, formatPercent, formatTaka } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { LOAN_SCHEMES } from "@/lib/policy-store";
import type { LoanMatch } from "@/lib/types";

interface InlineComparisonTableProps {
  matches: LoanMatch[];
  loanAmount: number;
  monthlyIncome: number;
  docLabelsById: Record<string, string>;
  llmLoanIds?: string[];
  onSelectLoan: (loanId: string) => void;
}

export function InlineComparisonTable({
  matches,
  loanAmount,
  monthlyIncome,
  docLabelsById,
  llmLoanIds = [],
  onSelectLoan,
}: InlineComparisonTableProps) {
  const { lang, t } = useLanguage();
  if (matches.length === 0) return null;

  const llmSet = new Set(llmLoanIds);

  const enriched = matches.map((match) => {
    const scheme = LOAN_SCHEMES.find((s) => s.loan_id === match.loan_id);
    const totalInterest = Math.max(0, Math.round(match.total_payable - loanAmount));
    const burdenPct =
      monthlyIncome > 0
        ? Math.round((match.emi / monthlyIncome) * 1000) / 10
        : match.affordability.burden_pct;
    const requiredDocsCount = scheme
      ? scheme.required_documents.length
      : match.missing_documents.length;

    return {
      match,
      scheme,
      instName: lang === "en" || !scheme ? match.institution : scheme.institution_bn,
      prodName: lang === "en" || !scheme ? match.product : scheme.product_bn,
      totalInterest,
      burdenPct,
      requiredDocsCount,
      isLlm: llmSet.has(match.loan_id),
    };
  });

  const lowestTotal = Math.min(...enriched.map((item) => item.match.total_payable));
  const lowestItem = enriched.reduce((best, cur) =>
    cur.match.total_payable < best.match.total_payable ? cur : best
  );
  const easiestItem = enriched.reduce((best, cur) =>
    cur.match.missing_documents.length < best.match.missing_documents.length ? cur : best
  );

  const summaryText =
    lang === "en"
      ? `Lowest total repayment is with ${lowestItem.instName} (${formatTaka(
          lowestItem.match.total_payable,
          false,
          "en"
        )} total, monthly EMI ${formatTaka(
          lowestItem.match.emi,
          false,
          "en"
        )}). Easiest document preparation is ${easiestItem.instName} (${
          easiestItem.match.missing_documents.length
        } missing). Information only, not financial advice.`
      : `সবচেয়ে কম মোট খরচ হবে ${lowestItem.instName}-এ (মোট পরিশোধ ${formatTaka(
          lowestItem.match.total_payable,
          false,
          "bn"
        )}, মাসিক কিস্তি ${formatTaka(
          lowestItem.match.emi,
          false,
          "bn"
        )})। কাগজপত্রের প্রস্তুতির দিক থেকে ${easiestItem.instName} সবচেয়ে সহজ (${
          easiestItem.match.missing_documents.length === 0
            ? "সব কাগজ প্রস্তুত"
            : `বাকি ${formatDigits(easiestItem.match.missing_documents.length, "bn")}টি কাগজ`
        })। তথ্যটি শুধু জানার জন্য, আর্থিক পরামর্শ নয়।`;

  return (
    <section className="space-y-4">
      {/* Summary Box (from previous matrix view, without banned label) */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-1.5">
        <h2 className="text-sm font-bold text-emerald-950">
          {t("এক নজরে সারাংশ", "Scheme Summary at a Glance")}
        </h2>
        <p className="text-sm leading-relaxed text-slate-800">{summaryText}</p>
      </div>

      {/* Full Side-by-Side Matrix Table directly underneath the 1-3 bank cards */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {t("এক নজরে সবগুলো প্রতিষ্ঠান", "All Suggested Institutions Side by Side")}
            </h3>
            <p className="text-xs text-slate-500">
              {t(
                "উপরের প্রস্তাবিত প্রতিষ্ঠানগুলোর সুদের হার, মাসিক কিস্তি, মোট পরিশোধ, আয়ের চাপ ও কাগজপত্রের বিস্তারিত।",
                "Detailed breakdown of interest rate, monthly EMI, total repayment, income burden, and documents."
              )}
            </p>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/90 hover:bg-slate-50/90">
              <TableHead className="w-48 px-4 sm:px-6 py-3.5 text-xs font-semibold text-slate-600">
                {t("বিবরণ", "Metric")}
              </TableHead>
              {enriched.map((item) => (
                <TableHead
                  key={item.match.loan_id}
                  className="px-4 py-3.5 text-sm font-bold text-slate-900 min-w-[180px]"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span>{item.instName}</span>
                    {item.isLlm && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                        <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>{t("AI", "AI")}</span>
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-normal text-slate-500 mt-0.5">
                    {item.prodName}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            <TableRow>
              <TableCell className="px-4 sm:px-6 py-3.5 text-xs font-medium text-slate-600">
                {t("বার্ষিক সুদের হার", "Annual Interest Rate")}
              </TableCell>
              {enriched.map((item) => (
                <TableCell
                  key={item.match.loan_id}
                  className="px-4 py-3.5 text-sm font-semibold text-slate-900 tabular-nums"
                >
                  {formatPercent(item.match.interest_rate, lang)}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 sm:px-6 py-3.5 text-xs font-medium text-slate-600">
                {t("মাসিক কিস্তি (EMI)", "Monthly EMI")}
              </TableCell>
              {enriched.map((item) => (
                <TableCell
                  key={item.match.loan_id}
                  className="px-4 py-3.5 text-base font-bold text-slate-900 tabular-nums"
                >
                  {formatTaka(item.match.emi, false, lang)}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 sm:px-6 py-3.5 text-xs font-medium text-slate-600">
                {t("মোট পরিশোধ", "Total Payable")}
              </TableCell>
              {enriched.map((item) => {
                const isLowest = item.match.total_payable === lowestTotal;
                return (
                  <TableCell
                    key={item.match.loan_id}
                    className={`px-4 py-3.5 text-sm tabular-nums ${
                      isLowest ? "font-bold text-primary" : "font-medium text-slate-800"
                    }`}
                  >
                    {formatTaka(item.match.total_payable, false, lang)}
                    {isLowest && (
                      <span className="ml-2 text-xs font-semibold text-primary">
                        ({t("সবচেয়ে কম", "Lowest")})
                      </span>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 sm:px-6 py-3.5 text-xs font-medium text-slate-600">
                {t("মোট সুদ", "Total Interest")}
              </TableCell>
              {enriched.map((item) => (
                <TableCell
                  key={item.match.loan_id}
                  className="px-4 py-3.5 text-sm text-slate-700 tabular-nums"
                >
                  {formatTaka(item.totalInterest, false, lang)}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 sm:px-6 py-3.5 text-xs font-medium text-slate-600">
                {t("মাসিক আয়ের চাপ", "Income Burden")}
              </TableCell>
              {enriched.map((item) => (
                <TableCell
                  key={item.match.loan_id}
                  className="px-4 py-3.5 text-sm text-slate-800 tabular-nums"
                >
                  {formatPercent(item.burdenPct, lang)}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 sm:px-6 py-3.5 text-xs font-medium text-slate-600">
                {t("মোট প্রয়োজনীয় কাগজ", "Required Documents")}
              </TableCell>
              {enriched.map((item) => (
                <TableCell
                  key={item.match.loan_id}
                  className="px-4 py-3.5 text-sm text-slate-800 tabular-nums"
                >
                  {formatDigits(item.requiredDocsCount, lang)} {t("টি", "docs")}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 sm:px-6 py-3.5 text-xs font-medium text-slate-600 align-top">
                {t("বাকি কাগজপত্র", "Missing Documents")}
              </TableCell>
              {enriched.map((item) => (
                <TableCell
                  key={item.match.loan_id}
                  className="px-4 py-3.5 text-xs text-slate-700 whitespace-normal"
                >
                  {item.match.missing_documents.length === 0 ? (
                    <span className="font-semibold text-primary">
                      {t("সব প্রস্তুত আছে", "All ready")}
                    </span>
                  ) : (
                    item.match.missing_documents
                      .map((id) => docLabelsById[id] ?? id)
                      .join(", ")
                  )}
                </TableCell>
              ))}
            </TableRow>

            <TableRow className="hover:bg-transparent">
              <TableCell className="px-4 sm:px-6 py-4 text-xs font-medium text-slate-600">
                {t("পরবর্তী পদক্ষেপ", "Action")}
              </TableCell>
              {enriched.map((item) => (
                <TableCell key={item.match.loan_id} className="px-4 py-4">
                  <Button
                    type="button"
                    onClick={() => onSelectLoan(item.match.loan_id)}
                    className="h-9 px-3.5 text-xs font-semibold"
                  >
                    <span>{t("এটি বেছে নিন", "Select")}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
