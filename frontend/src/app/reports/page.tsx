"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  FileText,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Disclaimer } from "@/components/Disclaimer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth";
import {
  BD_DISTRICTS,
  formatBanglaDate,
  formatDigits,
  formatPercent,
  formatTaka,
  getContactModeLabel,
  getLeadStatusLabel,
} from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { calculateEmi, LOAN_SCHEMES } from "@/lib/policy-store";
import { loadLeadStatusOverrides, loadSubmittedLeads } from "@/lib/session";
import type { LeadStatus, LeadSummary } from "@/lib/types";

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

function LeadStatusBadge({ status, lang }: { status: LeadStatus; lang: "bn" | "en" }) {
  const label = getLeadStatusLabel(status, lang);
  const style =
    status === "approved"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : status === "contacted"
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : "border-slate-200 bg-slate-100 text-slate-800";

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${style}`}
    >
      {label}
    </span>
  );
}

export default function CustomerLoanReportPage() {
  const { lang, t } = useLanguage();
  const { isAdmin } = useAuth();
  const mounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);

  const [refreshTick, setRefreshTick] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all");

  const loanReports = useMemo<LeadSummary[]>(() => {
    if (!mounted) return [];
    void refreshTick;
    const overrides = loadLeadStatusOverrides();
    return loadSubmittedLeads()
      .map((lead) => ({
        ...lead,
        status: overrides[lead.id] ?? lead.status,
      }))
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }, [mounted, refreshTick]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return loanReports.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      const scheme = LOAN_SCHEMES.find((s) => s.loan_id === item.loan_id);
      const haystack = [
        item.id,
        item.institution,
        item.product,
        scheme?.institution_bn ?? "",
        scheme?.product_bn ?? "",
        item.district,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [loanReports, searchQuery, statusFilter]);

  const totalRequestedAmount = useMemo(
    () => loanReports.reduce((sum, item) => sum + (item.loan_amount || 0), 0),
    [loanReports]
  );

  const avgReadiness = useMemo(() => {
    if (loanReports.length === 0) return 0;
    const sum = loanReports.reduce((acc, item) => acc + (item.document_readiness || 0), 0);
    return Math.round(sum / loanReports.length);
  }, [loanReports]);

  const approvedOrContactedCount = useMemo(
    () =>
      loanReports.filter((r) => r.status === "approved" || r.status === "contacted")
        .length,
    [loanReports]
  );

  const handleRefresh = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  const localizeDistrict = (dist: string) => {
    const match = BD_DISTRICTS.find(
      (d) => d.bn === dist || d.en.toLowerCase() === dist.toLowerCase()
    );
    if (!match) return dist;
    return lang === "en" ? match.en : match.bn;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="print-hidden flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="max-w-3xl space-y-1.5">
          <p className="text-xs font-medium text-slate-600">
            {t(
              "ব্যক্তিগত লোন রিপোর্ট · আগের আবেদন ও পুনরায় ফর্ম পূরণ",
              "Personal Loan Report · Application History & Quick Re-Apply"
            )}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t("আমার লোন রিপোর্ট", "My Loan Report")}
          </h1>
          <p className="text-sm text-slate-600">
            {t(
              "আপনার আগের প্রতিটি লোন আবেদনের তথ্য, কিস্তির হিসাব ও সর্বশেষ অবস্থা এখান থেকে দেখুন এবং একই লোনের জন্য আবার সহজেই ফর্ম পূরণ করুন।",
              "View all your previously submitted loan applications and branch summaries, track status, and re-fill the application form for the same loan in one click."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleRefresh}
            className="h-10 px-3.5 text-xs font-semibold bg-white"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("রিফ্রেশ করুন", "Refresh")}</span>
          </Button>
          {loanReports.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
              className="h-10 px-3.5 text-xs font-semibold bg-white"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("রিপোর্ট প্রিন্ট", "Print Report")}</span>
            </Button>
          )}
          <Link
            href="/apply"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
          >
            <span>{t("নতুন লোন আবেদন", "New Loan Form")}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          {isAdmin && (
            <Link
              href="/lender"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-semibold text-primary hover:bg-emerald-100 transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t("অ্যাডমিন পোর্টাল", "Admin Portal")}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-500">
            {t("মোট লোন আবেদন", "Total Loan Applications")}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {formatDigits(loanReports.length, lang)} {t("টি", "")}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {t("রিপোর্টে সংরক্ষিত রেকর্ড", "Saved in your loan report")}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-500">
            {t("মোট আবেদনকৃত অর্থ", "Total Requested Amount")}
          </p>
          <p className="mt-1 text-2xl font-bold text-primary tabular-nums">
            {formatTaka(totalRequestedAmount, false, lang)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {t("সব আবেদন মিলিয়ে", "Across submitted applications")}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-500">
            {t("গড় কাগজপত্র প্রস্তুতি", "Avg Document Readiness")}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {formatPercent(avgReadiness, lang)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {t("আবেদনকালীন প্রস্তুতি হার", "At time of application")}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-500">
            {t("যোগাযোগ / অনুমোদিত", "Contacted / Approved")}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {formatDigits(approvedOrContactedCount, lang)} {t("টি", "")}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {t("ব্যাংক বা এনজিও অগ্রগতি", "Live bank/NGO progress")}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      {loanReports.length > 0 && (
        <div className="print-hidden flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(
                "প্রতিষ্ঠান, রেফারেন্স বা জেলা দিয়ে খুঁজুন...",
                "Search by institution, ID, or district..."
              )}
              className="h-9 pl-9 text-xs sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(["all", "new", "contacted", "approved"] as const).map((st) => {
              const active = statusFilter === st;
              const label =
                st === "all"
                  ? t("সবগুলো", "All")
                  : getLeadStatusLabel(st, lang);
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Loan Report Records */}
      {loanReports.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-primary">
            <FileText className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-lg font-bold text-slate-900">
              {t("এখনো কোনো লোন রিপোর্ট তৈরি হয়নি", "No Loan Report Records Yet")}
            </h2>
            <p className="text-sm text-slate-600">
              {t(
                "আপনি ড্যাশবোর্ড থেকে কোনো ব্যাংক বা এনজিও বেছে নিয়ে আবেদন ফর্ম পূরণ করলে বা স্ব-ভিজিট সারাংশ তৈরি করলে আপনার লোন রিপোর্ট এখানে সংরক্ষিত থাকবে—পরে চাইলে একই লোনে আবার ফর্ম পূরণ করতে পারবেন।",
                "Once you submit a loan callback form or generate a branch summary on the Apply page, it will appear here so you can check details and re-apply anytime."
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <span>{t("ড্যাশবোর্ডে লোন দেখুন", "Browse Loans on Dashboard")}</span>
            </Link>
            <Link
              href="/apply"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
            >
              <span>{t("লোন আবেদন ফর্ম পূরণ করুন", "Fill Loan Application Form")}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">
            {t("খুঁজে পাওয়া যায়নি", "No matching loan report entries")}
          </p>
          <p className="text-xs text-slate-500">
            {t(
              "ফিল্টার বা সার্চ পরিবর্তন করে আবার দেখুন।",
              "Try clearing the search box or switching the status filter."
            )}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((lead) => {
            const scheme = LOAN_SCHEMES.find((s) => s.loan_id === lead.loan_id);
            const instName =
              lang === "en" || !scheme ? lead.institution : scheme.institution_bn;
            const prodName =
              lang === "en" || !scheme ? lead.product : scheme.product_bn;
            const interestRate = scheme?.interest_rate ?? 9;
            const estimatedEmi = calculateEmi(lead.loan_amount, interestRate, 12);
            const reapplyHref = `/apply?loan=${encodeURIComponent(
              lead.loan_id
            )}&amount=${encodeURIComponent(String(lead.loan_amount))}&district=${encodeURIComponent(
              lead.district
            )}&reapply=${encodeURIComponent(lead.id)}`;

            return (
              <article
                key={lead.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
              >
                {/* Top row: Metadata & Status */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-800">
                        {lead.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatBanglaDate(lead.created_at, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getContactModeLabel(lead.contact_mode, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{localizeDistrict(lead.district)}</span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {instName} — <span className="font-semibold text-slate-700">{prodName}</span>
                    </h2>
                  </div>

                  <LeadStatusBadge status={lead.status} lang={lang} />
                </div>

                {/* Loan Report Financial Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 px-3.5 py-2.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      {t("আবেদনকৃত পরিমাণ", "Loan Amount")}
                    </p>
                    <p className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                      {formatTaka(lead.loan_amount, false, lang)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 px-3.5 py-2.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      {t("বার্ষিক সুদের হার", "Annual Rate")}
                    </p>
                    <p className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                      {formatPercent(interestRate, lang)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 px-3.5 py-2.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      {t("আনুমানিক কিস্তি (১২ মাস)", "Est. EMI (12 mo)")}
                    </p>
                    <p className="mt-0.5 text-base font-bold text-primary tabular-nums">
                      {formatTaka(estimatedEmi, false, lang)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 px-3.5 py-2.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      {t("কাগজপত্র প্রস্তুতি", "Document Readiness")}
                    </p>
                    <p className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                      {formatPercent(lead.document_readiness, lang)}
                    </p>
                  </div>
                </div>

                {/* Re-apply Action Bar */}
                <div className="print-hidden flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <ClipboardCheck className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>
                      {t(
                        "আগের এই একই লোনের জন্য আবার আবেদন করতে বা তথ্য সংশোধন করে ফর্ম পূরণ করতে নিচের বাটনে চাপুন।",
                        "Need the same loan again? Click below to re-fill the application form with this scheme pre-selected."
                      )}
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/?highlight=${encodeURIComponent(lead.loan_id)}&amount=${lead.loan_amount}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <span>{t("ড্যাশবোর্ডে দেখুন", "View Scheme")}</span>
                    </Link>
                    <Link
                      href={reapplyHref}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t("আবার এই লোনে ফর্ম পূরণ করুন", "Re-fill Form for This Loan")}</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Disclaimer />
    </div>
  );
}
