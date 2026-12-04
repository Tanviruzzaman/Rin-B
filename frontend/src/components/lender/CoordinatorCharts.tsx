"use client";

import { useState } from "react";
import { formatDigits, formatPercent, formatTaka } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";

export interface LoanTypeDatum {
  type: string;
  labelBn: string;
  labelEn: string;
  count: number;
  totalAmount: number;
  sharePct: number;
  color: string;
}

export interface SchemePopularityDatum {
  loanId: string;
  labelBn: string;
  labelEn: string;
  institutionBn: string;
  institutionEn: string;
  count: number;
  totalAmount: number;
  sharePct: number;
  color: string;
}

export interface MonthlyComparisonDatum {
  type: string;
  labelBn: string;
  labelEn: string;
  currentMonthCount: number;
  previousMonthCount: number;
}

export interface RegionDemandDatum {
  label: string;
  count: number;
  sharePct: number;
}

interface LoanTypePieChartProps {
  data: LoanTypeDatum[];
  totalCount: number;
  periodLabel: string;
}

export function LoanTypePieChart({
  data,
  totalCount,
  periodLabel,
}: LoanTypePieChartProps) {
  const { lang, t } = useLanguage();
  const [hoveredType, setHoveredType] = useState<string | null>(null);

  const activeDatum =
    data.find((d) => d.type === hoveredType) ?? data[0] ?? null;

  // Build SVG donut arcs
  const size = 220;
  const center = size / 2;
  const radius = 80;
  const strokeWidth = 32;
  const circumference = 2 * Math.PI * radius;

  const segments = data.reduce<
    Array<LoanTypeDatum & { dashLength: number; dashOffset: number }>
  >((acc, item) => {
    const prevSum = acc.reduce((sum, s) => sum + s.dashLength, 0);
    const ratio = totalCount > 0 ? item.count / totalCount : 0;
    const dashLength = ratio * circumference;
    acc.push({
      ...item,
      dashLength,
      dashOffset: -prevSum,
    });
    return acc;
  }, []);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div>
          <p className="text-xs font-medium text-slate-500">{periodLabel}</p>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {t("লোনের ধরন অনুযায়ী চাহিদা (পাই চার্ট)", "Demand by Loan Type (Pie Chart)")}
          </h2>
        </div>
        <span className="text-xs font-semibold text-primary tabular-nums">
          {t("মোট", "Total")}: {formatDigits(totalCount, lang)} {t("টি", "")}
        </span>
      </div>

      {totalCount === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          {t("নির্বাচিত সময়ে কোনো চাহিদার তথ্য নেই।", "No aggregate data for this selection.")}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-12 items-center">
          {/* Interactive Donut SVG */}
          <div className="sm:col-span-5 flex items-center justify-center">
            <div className="relative h-[220px] w-[220px]">
              <svg
                viewBox={`0 0 ${size} ${size}`}
                className="h-full w-full -rotate-90"
                role="img"
                aria-label={t("লোনের ধরন অনুযায়ী চাহিদা পাই চার্ট", "Loan demand pie chart")}
              >
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth={strokeWidth}
                />
                {segments.map((seg) => {
                  const isActive = activeDatum?.type === seg.type;
                  if (seg.count === 0) return null;
                  return (
                    <circle
                      key={seg.type}
                      cx={center}
                      cy={center}
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isActive ? strokeWidth + 5 : strokeWidth}
                      strokeDasharray={`${seg.dashLength} ${circumference}`}
                      strokeDashoffset={seg.dashOffset}
                      className="transition-all duration-200 cursor-pointer"
                      onMouseEnter={() => setHoveredType(seg.type)}
                      onMouseLeave={() => setHoveredType(null)}
                    />
                  );
                })}
              </svg>

              {/* Center Readout */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                <span className="text-[11px] font-medium text-slate-500 truncate max-w-[115px]">
                  {activeDatum
                    ? lang === "en"
                      ? activeDatum.labelEn
                      : activeDatum.labelBn
                    : ""}
                </span>
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {activeDatum ? formatPercent(activeDatum.sharePct, lang) : "0%"}
                </span>
                <span className="text-xs font-semibold text-primary tabular-nums">
                  {activeDatum ? `${formatDigits(activeDatum.count, lang)} ${t("টি", "req")}` : ""}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Legend with Exact Aggregate Stats */}
          <div className="sm:col-span-7 space-y-2.5">
            {data.map((item) => {
              const isActive = activeDatum?.type === item.type;
              return (
                <div
                  key={item.type}
                  onMouseEnter={() => setHoveredType(item.type)}
                  onMouseLeave={() => setHoveredType(null)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer ${
                    isActive
                      ? "border-emerald-200 bg-emerald-50/50"
                      : "border-slate-100 bg-slate-50/50 hover:border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-3 w-3 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                        {lang === "en" ? item.labelEn : item.labelBn}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {t("মোট চাহিদা:", "Volume:")}{" "}
                        {formatTaka(item.totalAmount, false, lang)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-sm font-bold text-slate-900">
                      {formatPercent(item.sharePct, lang)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {formatDigits(item.count, lang)} {t("টি আবেদন", "requests")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

interface SchemePopularityBarChartProps {
  data: SchemePopularityDatum[];
  periodLabel: string;
}

export function SchemePopularityBarChart({
  data,
  periodLabel,
}: SchemePopularityBarChartProps) {
  const { lang, t } = useLanguage();
  const maxCount = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div>
          <p className="text-xs font-medium text-slate-500">{periodLabel}</p>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {t(
              "কোন লোন স্কিম সবচেয়ে জনপ্রিয় (বার গ্রাফ)",
              "Most Popular Loan Schemes (Bar Graph)"
            )}
          </h2>
        </div>
        {data[0] && data[0].count > 0 && (
          <span className="text-xs font-semibold text-primary">
            ★ {lang === "en" ? data[0].institutionEn : data[0].institutionBn}
          </span>
        )}
      </div>

      {data.every((d) => d.count === 0) ? (
        <div className="py-12 text-center text-sm text-slate-500">
          {t("কোনো স্কিম চাহিদার তথ্য নেই।", "No scheme demand records in this period.")}
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((item, idx) => {
            const barWidth = maxCount > 0 ? Math.max(6, Math.round((item.count / maxCount) * 100)) : 0;
            const isTop = idx === 0 && item.count > 0;
            return (
              <div key={item.loanId} className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                      {lang === "en" ? item.labelEn : item.labelBn}
                    </span>
                    {isTop && (
                      <span className="rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 whitespace-nowrap">
                        {t("শীর্ষ চাহিদা", "Top Demanded")}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-600 tabular-nums shrink-0">
                    <span className="font-bold text-slate-900">
                      {formatDigits(item.count, lang)} {t("টি", "req")}
                    </span>{" "}
                    ({formatPercent(item.sharePct, lang)}) ·{" "}
                    {formatTaka(item.totalAmount, false, lang)}
                  </div>
                </div>

                <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${item.count === 0 ? 0 : barWidth}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface MonthlyComparisonBarChartProps {
  data: MonthlyComparisonDatum[];
  currentMonthLabel: string;
  previousMonthLabel: string;
}

export function MonthlyComparisonBarChart({
  data,
  currentMonthLabel,
  previousMonthLabel,
}: MonthlyComparisonBarChartProps) {
  const { lang, t } = useLanguage();
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.currentMonthCount, d.previousMonthCount])
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {t("মাসভিত্তিক তুলনামূলক প্রবণতা", "Monthly Popularity Shift")}
          </p>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {t(
              "চলতি মাস বনাম গত মাসে লোনের ধরনের চাহিদা",
              "Current Month vs Previous Month by Loan Type"
            )}
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#046c4e]" aria-hidden="true" />
            <span>{currentMonthLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" aria-hidden="true" />
            <span>{previousMonthLabel}</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 items-end">
        {data.map((item) => {
          const curH = Math.round((item.currentMonthCount / maxVal) * 120);
          const prevH = Math.round((item.previousMonthCount / maxVal) * 120);
          return (
            <div key={item.type} className="flex flex-col items-center space-y-2.5">
              <div className="flex h-[145px] items-end gap-2.5">
                {/* Current month bar */}
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs font-bold text-primary tabular-nums">
                    {formatDigits(item.currentMonthCount, lang)}
                  </span>
                  <div
                    className="w-7 rounded-t-md bg-[#046c4e] transition-all duration-300"
                    style={{ height: `${Math.max(4, curH)}px` }}
                    title={`${currentMonthLabel}: ${item.currentMonthCount}`}
                  />
                </div>

                {/* Previous month bar */}
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {formatDigits(item.previousMonthCount, lang)}
                  </span>
                  <div
                    className="w-7 rounded-t-md bg-slate-300 transition-all duration-300"
                    style={{ height: `${Math.max(4, prevH)}px` }}
                    title={`${previousMonthLabel}: ${item.previousMonthCount}`}
                  />
                </div>
              </div>

              <p className="text-center text-xs font-semibold text-slate-800 leading-snug">
                {lang === "en" ? item.labelEn : item.labelBn}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface RegionalDemandCardProps {
  districts: RegionDemandDatum[];
  bankContactCount: number;
  selfVisitCount: number;
}

export function RegionalDemandBarChart({
  districts,
  bankContactCount,
  selfVisitCount,
}: RegionalDemandCardProps) {
  const { lang, t } = useLanguage();
  const maxDist = Math.max(1, ...districts.map((d) => d.count));
  const totalChannel = bankContactCount + selfVisitCount;
  const bankPct = totalChannel > 0 ? Math.round((bankContactCount / totalChannel) * 100) : 0;
  const selfPct = totalChannel > 0 ? 100 - bankPct : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
      <div className="border-b border-slate-100 pb-3.5">
        <p className="text-xs font-medium text-slate-500">
          {t("এলাকা ও যোগাযোগ মাধ্যম বিশ্লেষণ", "Regional & Channel Breakdown")}
        </p>
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          {t("শীর্ষ জেলাভিত্তিক চাহিদা (বেনামী সমষ্টিগত)", "Top District Demand (Anonymized)")}
        </h2>
      </div>

      {districts.length === 0 ? (
        <p className="text-sm text-slate-500 py-6 text-center">
          {t("কোনো জেলাভিত্তিক তথ্য নেই।", "No regional data available.")}
        </p>
      ) : (
        <div className="space-y-3">
          {districts.map((dist) => {
            const width = Math.max(8, Math.round((dist.count / maxDist) * 100));
            return (
              <div key={dist.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{dist.label}</span>
                  <span className="text-slate-600 tabular-nums">
                    {formatDigits(dist.count, lang)} {t("টি", "req")} (
                    {formatPercent(dist.sharePct, lang)})
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#0e7490] transition-all duration-300"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Aggregate Channel Split Bar */}
      <div className="border-t border-slate-100 pt-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">
            {t("আবেদন মাধ্যমের অনুপাত", "Application Channel Mix")}
          </span>
          <span className="text-slate-500 tabular-nums">
            {t("মোট", "Total")}: {formatDigits(totalChannel, lang)}
          </span>
        </div>
        <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
          {bankPct > 0 && (
            <div
              className="h-full bg-[#046c4e]"
              style={{ width: `${bankPct}%` }}
            />
          )}
          {selfPct > 0 && (
            <div
              className="h-full bg-[#d97706]"
              style={{ width: `${selfPct}%` }}
            />
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#046c4e]" aria-hidden="true" />
            {t("ব্যাংক যোগাযোগ:", "Bank Callback:")} {formatDigits(bankContactCount, lang)} (
            {formatPercent(bankPct, lang)})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#d97706]" aria-hidden="true" />
            {t("স্ব-ভিজিট:", "Self-Visit:")} {formatDigits(selfVisitCount, lang)} (
            {formatPercent(selfPct, lang)})
          </span>
        </div>
      </div>
    </div>
  );
}
