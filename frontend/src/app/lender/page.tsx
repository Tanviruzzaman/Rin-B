"use client";

import { Suspense, useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  Lock,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Disclaimer } from "@/components/Disclaimer";
import {
  LoanTypePieChart,
  MonthlyComparisonBarChart,
  RegionalDemandBarChart,
  SchemePopularityBarChart,
  type LoanTypeDatum,
  type MonthlyComparisonDatum,
  type RegionDemandDatum,
  type SchemePopularityDatum,
} from "@/components/lender/CoordinatorCharts";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  BD_DISTRICTS,
  formatDigits,
  formatPercent,
  formatTaka,
} from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { listLeads, LOAN_SCHEMES } from "@/lib/policy-store";
import { loadLeadStatusOverrides, loadSubmittedLeads } from "@/lib/session";
import type { LeadSummary } from "@/lib/types";

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

const INSTITUTIONS = [
  "all",
  "BRAC",
  "ASA",
  "SME Foundation",
  "Bangladesh Bank",
  "Bangladesh Krishi Bank",
];

const LOAN_TYPE_META: Array<{
  type: string;
  labelBn: string;
  labelEn: string;
  color: string;
}> = [
  {
    type: "sme",
    labelBn: "এসএমই ব্যবসা লোন",
    labelEn: "SME Business Loan",
    color: "#0e7490",
  },
  {
    type: "women_entrepreneur",
    labelBn: "নারী উদ্যোক্তা লোন",
    labelEn: "Women Entrepreneur",
    color: "#d97706",
  },
  {
    type: "microfinance",
    labelBn: "ক্ষুদ্রঋণ",
    labelEn: "Microfinance",
    color: "#046c4e",
  },
  {
    type: "agri",
    labelBn: "কৃষি ও খামার লোন",
    labelEn: "Agriculture & Farm",
    color: "#2563eb",
  },
];

const SCHEME_COLORS: Record<string, string> = {
  "asa-sme": "#0e7490",
  "smef-gunoboti": "#d97706",
  "bb-refinance-cmsme": "#046c4e",
  "brac-dabi": "#10b981",
  "krishi-foshol": "#2563eb",
};

function mergeAggregatedSources(
  baseLeads: LeadSummary[],
  institutionFilter: string
): LeadSummary[] {
  const overrides = loadLeadStatusOverrides();
  const localSubmitted = loadSubmittedLeads();
  const byId = new Map<string, LeadSummary>();

  for (const item of [...localSubmitted, ...baseLeads]) {
    if (!byId.has(item.id)) {
      byId.set(item.id, {
        ...item,
        status: overrides[item.id] ?? item.status,
      });
    }
  }

  return Array.from(byId.values()).filter((lead) => {
    if (institutionFilter !== "all" && lead.institution !== institutionFilter) {
      return false;
    }
    return true;
  });
}

function getMonthKey(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "";
  const yr = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${yr}-${mo}`;
}

function LenderPortalContent() {
  const { lang, t } = useLanguage();
  const { isAdmin } = useAuth();
  const mounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);

  const [period, setPeriod] = useState<"current_month" | "all_time">("current_month");
  const [institution, setInstitution] = useState("all");
  const [allLeads, setAllLeads] = useState<LeadSummary[]>(() => listLeads());
  const [refreshing, setRefreshing] = useState(false);

  // Reference month: latest month present in dataset or current calendar month (YYYY-MM)
  const referenceMonths = useMemo(() => {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth() + 1;
    const currentKey = `${curYear}-${String(curMonth).padStart(2, "0")}`;
    const prevDate = new Date(curYear, curMonth - 2, 1);
    const previousKey = `${prevDate.getFullYear()}-${String(
      prevDate.getMonth() + 1
    ).padStart(2, "0")}`;

    return { currentKey, previousKey };
  }, []);

  const fetchAnalyticsData = useCallback(
    async (manual = false) => {
      if (!isAdmin) return;
      if (manual) setRefreshing(true);
      try {
        const res = await api.listLeads({ institution });
        setAllLeads(mergeAggregatedSources(res.leads, institution));
      } catch {
        setAllLeads(mergeAggregatedSources(listLeads({ institution }), institution));
        if (manual) {
          toast.info(
            t(
              "স্থানীয় সমষ্টিগত তথ্য থেকে গ্রাফ হালনাগাদ করা হয়েছে।",
              "Refreshed aggregate analytics from verified policy records."
            )
          );
        }
      } finally {
        if (manual) setRefreshing(false);
      }
    },
    [isAdmin, institution, t]
  );

  useEffect(() => {
    if (!mounted || !isAdmin) return;
    let active = true;
    api
      .listLeads({ institution })
      .then((res) => {
        if (!active) return;
        setAllLeads(mergeAggregatedSources(res.leads, institution));
      })
      .catch(() => {
        if (!active) return;
        setAllLeads(mergeAggregatedSources(listLeads({ institution }), institution));
      });
    return () => {
      active = false;
    };
  }, [mounted, isAdmin, institution]);

  const scopedLeads = useMemo(() => {
    if (period === "all_time") return allLeads;
    return allLeads.filter(
      (lead) => getMonthKey(lead.created_at) === referenceMonths.currentKey
    );
  }, [allLeads, period, referenceMonths.currentKey]);

  // 1. Loan Type Pie Chart Data
  const loanTypeData = useMemo<LoanTypeDatum[]>(() => {
    const total = scopedLeads.length;
    const rows = LOAN_TYPE_META.map((meta) => {
      const matching = scopedLeads.filter((lead) => {
        const scheme = LOAN_SCHEMES.find((s) => s.loan_id === lead.loan_id);
        return scheme?.loan_type === meta.type;
      });
      const count = matching.length;
      const totalAmount = matching.reduce((sum, l) => sum + (l.loan_amount || 0), 0);
      const sharePct = total > 0 ? Math.round((count / total) * 1000) / 10 : 0;
      return {
        ...meta,
        count,
        totalAmount,
        sharePct,
      };
    });
    return rows.sort((a, b) => b.count - a.count);
  }, [scopedLeads]);

  // 2. Scheme Popularity Bar Chart Data
  const schemePopularityData = useMemo<SchemePopularityDatum[]>(() => {
    const total = scopedLeads.length;
    return LOAN_SCHEMES.map((scheme) => {
      const matching = scopedLeads.filter((l) => l.loan_id === scheme.loan_id);
      const count = matching.length;
      const totalAmount = matching.reduce((sum, l) => sum + (l.loan_amount || 0), 0);
      const sharePct = total > 0 ? Math.round((count / total) * 1000) / 10 : 0;
      return {
        loanId: scheme.loan_id,
        labelBn: `${scheme.institution_bn} — ${scheme.product_bn}`,
        labelEn: `${scheme.institution} — ${scheme.product}`,
        institutionBn: scheme.institution_bn,
        institutionEn: scheme.institution,
        count,
        totalAmount,
        sharePct,
        color: SCHEME_COLORS[scheme.loan_id] ?? "#046c4e",
      };
    }).sort((a, b) => b.count - a.count || b.totalAmount - a.totalAmount);
  }, [scopedLeads]);

  // 3. Month-over-Month Grouped Bar Data
  const monthlyComparisonData = useMemo<MonthlyComparisonDatum[]>(() => {
    return LOAN_TYPE_META.map((meta) => {
      const curCount = allLeads.filter((l) => {
        const s = LOAN_SCHEMES.find((sc) => sc.loan_id === l.loan_id);
        return (
          s?.loan_type === meta.type &&
          getMonthKey(l.created_at) === referenceMonths.currentKey
        );
      }).length;
      const prevCount = allLeads.filter((l) => {
        const s = LOAN_SCHEMES.find((sc) => sc.loan_id === l.loan_id);
        return (
          s?.loan_type === meta.type &&
          getMonthKey(l.created_at) === referenceMonths.previousKey
        );
      }).length;

      return {
        type: meta.type,
        labelBn: meta.labelBn,
        labelEn: meta.labelEn,
        currentMonthCount: curCount,
        previousMonthCount: prevCount,
      };
    });
  }, [allLeads, referenceMonths]);

  // 4. Anonymized District Demand + Channel Mix
  const regionData = useMemo<RegionDemandDatum[]>(() => {
    const counts = new Map<string, number>();
    for (const lead of scopedLeads) {
      const match = BD_DISTRICTS.find(
        (d) => d.bn === lead.district || d.en.toLowerCase() === lead.district.toLowerCase()
      );
      const label = match ? (lang === "en" ? match.en : match.bn) : lead.district;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    const total = scopedLeads.length;
    return Array.from(counts.entries())
      .map(([label, count]) => ({
        label,
        count,
        sharePct: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [scopedLeads, lang]);

  const aggregateKpis = useMemo(() => {
    const totalCount = scopedLeads.length;
    const totalVolume = scopedLeads.reduce((sum, l) => sum + (l.loan_amount || 0), 0);
    const avgReadiness =
      totalCount > 0
        ? Math.round(
            scopedLeads.reduce((sum, l) => sum + (l.document_readiness || 0), 0) /
              totalCount
          )
        : 0;
    const bankContacts = scopedLeads.filter((l) => l.contact_mode === "bank_contact").length;
    const selfVisits = totalCount - bankContacts;
    const topType = loanTypeData[0];
    const topScheme = schemePopularityData[0];

    return {
      totalCount,
      totalVolume,
      avgReadiness,
      bankContacts,
      selfVisits,
      topType,
      topScheme,
    };
  }, [scopedLeads, loanTypeData, schemePopularityData]);

  // Restricted Gate Screen if user is not Admin / Field Coordinator
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-5">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-primary">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {t(
                "ফিল্ড কোঅর্ডিনেটর পোর্টাল শুধুমাত্র অ্যাডমিনের জন্য",
                "Field Coordinator Analytics Restricted to Admin"
              )}
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600">
              {t(
                "সাধারণ গ্রাহকের অ্যাকাউন্ট থেকে এই পাতাটি লুকানো থাকে। অনুমোদিত ফিল্ড কোঅর্ডিনেটর বা অ্যাডমিন হিসেবে সাইন ইন করলে চাহিদার গ্রাফ ও বিশ্লেষণ দেখতে পাবেন।",
                "This analytics portal is hidden from regular borrowers. Sign in as an authorized Field Coordinator or Admin to inspect loan demand graphs."
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/signin?next=/lender"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t("অ্যাডমিন সাইন ইন পাতায় যান", "Sign In as Field Coordinator")}</span>
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("ড্যাশবোর্ডে ফিরুন", "Back to Dashboard")}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const periodLabel =
    period === "current_month"
      ? t("চলতি মাস (ডিসেম্বর ২০২৬)", "Current Month (December 2026)")
      : t("সব সময়ের সমষ্টিগত তথ্য", "All-Time Aggregated Demand");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            {t(
              "ফিল্ড কোঅর্ডিনেটর পোর্টাল · বেনামী চাহিদা ও জনপ্রিয়তা বিশ্লেষণ",
              "Field Coordinator Portal · Privacy-Preserving Demand Analytics"
            )}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t("লোনের চাহিদা ও মাসিক প্রবণতা গ্রাফ", "Loan Demand & Monthly Popularity Charts")}
          </h1>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => void fetchAnalyticsData(true)}
          disabled={refreshing}
          className="h-10 px-4 text-xs font-semibold bg-white"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{t("তথ্য রিফ্রেশ", "Refresh Charts")}</span>
        </Button>
      </div>

      {/* Explicit Privacy Shield Notice: Customer individual data completely hidden */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs text-emerald-950">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <span>
            {t(
              "গোপনীয়তা সুরক্ষিত: ফিল্ড কোঅর্ডিনেটর হিসেবে কোনো গ্রাহকের নাম, মোবাইল নম্বর বা একক আবেদনের ব্যক্তিগত তথ্য দেখানো হয় না—সব তথ্য কেবল গ্রাফ আকারে প্রদর্শিত হচ্ছে।",
              "Customer Data Protected: As a Field Coordinator, individual customer names, phone numbers, and personal records are completely hidden. Only aggregate charts are shown."
            )}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 font-semibold text-primary whitespace-nowrap">
          <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("শুধু সমষ্টিগত গ্রাফ", "Charts Only")}</span>
        </span>
      </div>

      {/* Period & Institution Filter Controls (Zero personal search inputs) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setPeriod("current_month")}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              period === "current_month"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("চলতি মাস (ডিসেম্বর)", "Current Month")}
          </button>
          <button
            type="button"
            onClick={() => setPeriod("all_time")}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              period === "all_time"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("সব সময়", "All Time")}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="coord-institution" className="text-xs font-medium text-slate-600">
            {t("প্রতিষ্ঠান:", "Institution:")}
          </label>
          <select
            id="coord-institution"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="h-9 rounded-lg border border-input bg-white px-3 text-xs font-medium text-slate-800"
          >
            {INSTITUTIONS.map((inst) => (
              <option key={inst} value={inst}>
                {inst === "all" ? t("সব প্রতিষ্ঠান", "All Institutions") : inst}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 Aggregate KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            {t("মোট চাহিদার সংখ্যা", "Total Demand Volume")}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {formatDigits(aggregateKpis.totalCount, lang)} {t("টি", "")}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 truncate">{periodLabel}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            {t("সর্বাধিক চাহিদার ধরন", "Most Demanded Loan Type")}
          </p>
          <p className="mt-1 text-lg font-bold text-primary truncate">
            {aggregateKpis.topType && aggregateKpis.topType.count > 0
              ? lang === "en"
                ? aggregateKpis.topType.labelEn
                : aggregateKpis.topType.labelBn
              : "—"}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
            {aggregateKpis.topType && aggregateKpis.topType.count > 0
              ? `${formatPercent(aggregateKpis.topType.sharePct, lang)} ${t("অংশ", "share")}`
              : ""}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            {period === "current_month"
              ? t("চলতি মাসের জনপ্রিয় স্কিম", "Most Popular This Month")
              : t("সবচেয়ে জনপ্রিয় স্কিম", "Most Popular Scheme")}
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 truncate">
            {aggregateKpis.topScheme && aggregateKpis.topScheme.count > 0
              ? lang === "en"
                ? aggregateKpis.topScheme.institutionEn
                : aggregateKpis.topScheme.institutionBn
              : "—"}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
            {aggregateKpis.topScheme && aggregateKpis.topScheme.count > 0
              ? `${formatDigits(aggregateKpis.topScheme.count, lang)} ${t(
                  "টি আবেদন",
                  "requests"
                )}`
              : ""}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            {t("মোট অর্থ ও গড় প্রস্তুতি", "Requested Capital & Readiness")}
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
            {formatTaka(aggregateKpis.totalVolume, false, lang)}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
            {t("গড় কাগজ প্রস্তুতি:", "Avg readiness:")}{" "}
            {formatPercent(aggregateKpis.avgReadiness, lang)}
          </p>
        </div>
      </div>

      {/* Primary Charts Row: Pie Chart (Loan Type Demand) + Bar Graph (Popular Schemes) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <LoanTypePieChart
          data={loanTypeData}
          totalCount={aggregateKpis.totalCount}
          periodLabel={periodLabel}
        />

        <SchemePopularityBarChart
          data={schemePopularityData}
          periodLabel={periodLabel}
        />
      </div>

      {/* Secondary Charts Row: Current vs Previous Month Trend + Anonymized District Bar Graph */}
      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyComparisonBarChart
          data={monthlyComparisonData}
          currentMonthLabel={t("চলতি মাস (ডিসেম্বর)", "Current Month (Dec)")}
          previousMonthLabel={t("গত মাস (নভেম্বর)", "Previous Month (Nov)")}
        />

        <RegionalDemandBarChart
          districts={regionData}
          bankContactCount={aggregateKpis.bankContacts}
          selfVisitCount={aggregateKpis.selfVisits}
        />
      </div>

      <Disclaimer />
    </div>
  );
}

function LenderPortalFallback() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500">
      {t("ফিল্ড কোঅর্ডিনেটর গ্রাফ লোড হচ্ছে...", "Loading Field Coordinator Analytics...")}
    </div>
  );
}

export default function LenderDashboardPage() {
  return (
    <Suspense fallback={<LenderPortalFallback />}>
      <LenderPortalContent />
    </Suspense>
  );
}
