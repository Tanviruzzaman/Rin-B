"use client";

import { ArrowRight } from "lucide-react";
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
import type { CompareLoanItem } from "@/lib/types";

interface CompareTableProps {
  items: CompareLoanItem[];
  summary: string;
  docLabelsById: Record<string, string>;
  onSelectLoan: (loanId: string) => void;
}

export function CompareTable({
  items,
  summary,
  docLabelsById,
  onSelectLoan,
}: CompareTableProps) {
  const { lang, t } = useLanguage();
  if (items.length === 0) return null;

  const lowestTotal = Math.min(...items.map((i) => i.total_payable));

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 space-y-1.5">
        <h2 className="text-sm font-semibold text-emerald-950">
          {t("তুলনামূলক সারাংশ", "Comparison Summary")}
        </h2>
        <p className="text-sm leading-relaxed text-slate-800">{summary}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/90 hover:bg-slate-50/90">
              <TableHead className="w-48 px-4 py-3 text-xs font-semibold text-slate-600">
                {t("বিবরণ", "Metric")}
              </TableHead>
              {items.map((item) => {
                const scheme = LOAN_SCHEMES.find((s) => s.loan_id === item.loan_id);
                return (
                  <TableHead key={item.loan_id} className="px-4 py-3 text-sm font-bold text-slate-900">
                    <div>{lang === "en" || !scheme ? item.institution : scheme.institution_bn}</div>
                    <div className="text-xs font-normal text-slate-500">
                      {lang === "en" || !scheme ? item.product : scheme.product_bn}
                    </div>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>

          <TableBody>
            <TableRow>
              <TableCell className="px-4 py-3.5 text-xs font-medium text-slate-600">
                {t("বার্ষিক সুদের হার", "Annual Interest Rate")}
              </TableCell>
              {items.map((item) => (
                <TableCell
                  key={item.loan_id}
                  className="px-4 py-3.5 text-sm font-semibold text-slate-900 tabular-nums"
                >
                  {formatPercent(item.interest_rate, lang)}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 py-3.5 text-xs font-medium text-slate-600">
                {t("মাসিক কিস্তি (EMI)", "Monthly EMI")}
              </TableCell>
              {items.map((item) => (
                <TableCell
                  key={item.loan_id}
                  className="px-4 py-3.5 text-base font-bold text-slate-900 tabular-nums"
                >
                  {formatTaka(item.emi, false, lang)}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 py-3.5 text-xs font-medium text-slate-600">
                {t("মোট পরিশোধ", "Total Payable")}
              </TableCell>
              {items.map((item) => {
                const isLowest = item.total_payable === lowestTotal;
                return (
                  <TableCell
                    key={item.loan_id}
                    className={`px-4 py-3.5 text-sm tabular-nums ${
                      isLowest ? "font-bold text-primary" : "font-medium text-slate-800"
                    }`}
                  >
                    {formatTaka(item.total_payable, false, lang)}
                    {isLowest && (
                      <span className="ml-2 text-xs font-medium text-primary">
                        ({t("সবচেয়ে কম", "Lowest")})
                      </span>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 py-3.5 text-xs font-medium text-slate-600">
                {t("মোট সুদ", "Total Interest")}
              </TableCell>
              {items.map((item) => (
                <TableCell
                  key={item.loan_id}
                  className="px-4 py-3.5 text-sm text-slate-700 tabular-nums"
                >
                  {formatTaka(item.total_interest, false, lang)}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 py-3.5 text-xs font-medium text-slate-600">
                {t("মাসিক আয়ের চাপ", "Income Burden")}
              </TableCell>
              {items.map((item) => (
                <TableCell
                  key={item.loan_id}
                  className="px-4 py-3.5 text-sm text-slate-800 tabular-nums"
                >
                  {formatPercent(item.burden_pct, lang)}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 py-3.5 text-xs font-medium text-slate-600">
                {t("মোট প্রয়োজনীয় কাগজ", "Required Documents")}
              </TableCell>
              {items.map((item) => (
                <TableCell
                  key={item.loan_id}
                  className="px-4 py-3.5 text-sm text-slate-800 tabular-nums"
                >
                  {formatDigits(item.required_documents, lang)} {t("টি", "docs")}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 py-3.5 text-xs font-medium text-slate-600 align-top">
                {t("বাকি কাগজপত্র", "Missing Documents")}
              </TableCell>
              {items.map((item) => (
                <TableCell
                  key={item.loan_id}
                  className="px-4 py-3.5 text-xs text-slate-700 whitespace-normal"
                >
                  {item.missing_documents.length === 0 ? (
                    <span className="font-medium text-primary">
                      {t("সব প্রস্তুত আছে", "All ready")}
                    </span>
                  ) : (
                    item.missing_documents.map((id) => docLabelsById[id] ?? id).join(", ")
                  )}
                </TableCell>
              ))}
            </TableRow>

            <TableRow className="hover:bg-transparent">
              <TableCell className="px-4 py-4 text-xs font-medium text-slate-600">
                {t("পরবর্তী পদক্ষেপ", "Action")}
              </TableCell>
              {items.map((item) => (
                <TableCell key={item.loan_id} className="px-4 py-4">
                  <Button
                    type="button"
                    onClick={() => onSelectLoan(item.loan_id)}
                    className="h-10 px-4 text-xs font-semibold"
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
    </div>
  );
}
