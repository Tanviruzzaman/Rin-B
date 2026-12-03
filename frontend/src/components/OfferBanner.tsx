"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { api } from "@/lib/api";
import { formatBanglaDate, formatPercent, getLoanTypeLabel } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { LOAN_SCHEMES } from "@/lib/policy-store";
import type { HighlightOffer } from "@/lib/types";

export function OfferBanner() {
  const [offers, setOffers] = useState<HighlightOffer[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const { lang, t } = useLanguage();

  useEffect(() => {
    let active = true;
    api
      .getHighlightOffers()
      .then((res) => {
        if (!active) return;
        setOffers(res.offers);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (offers.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % offers.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [offers.length]);

  const current = offers[activeIndex] ?? offers[0];
  const matchedScheme = current
    ? LOAN_SCHEMES.find((s) => s.loan_id === current.loan_id)
    : undefined;

  return (
    <div className="print-hidden border-b border-emerald-200/80 bg-emerald-50/70">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-2 text-xs sm:px-6">
        {current ? (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-800">
            <span className="font-semibold text-primary">
              {t("সর্বনিম্ন সুদের হার", "Lowest Interest Rate")} (
              {getLoanTypeLabel(current.loan_type, lang)})
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="font-medium">
              {lang === "en" || !matchedScheme
                ? `${current.institution} (${current.product})`
                : `${matchedScheme.institution_bn} (${matchedScheme.product_bn})`}
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {t("বার্ষিক", "Annual")} {formatPercent(current.interest_rate, lang)}
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-slate-600 tabular-nums">
              {t("হালনাগাদ:", "Updated:")} {formatBanglaDate(current.last_updated, lang)}
            </span>
          </div>
        ) : (
          <span className="text-slate-600">
            {t(
              "যাচাইকৃত ব্যাংক ও এনজিও লোন তথ্য",
              "Verified bank & NGO loan policy directory"
            )}
          </span>
        )}

        {current && (
          <Link
            href={`/dashboard?highlight=${encodeURIComponent(current.loan_id)}`}
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline whitespace-nowrap shrink-0 ml-auto"
          >
            <span>{t("বিস্তারিত দেখুন", "View Details")}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
