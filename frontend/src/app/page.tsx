"use client";

import Link from "next/link";
import { ArrowRight, MessageSquareText, Mic } from "lucide-react";
import { Disclaimer } from "@/components/Disclaimer";
import { QuickLoanPreview } from "@/components/landing/QuickLoanPreview";
import {
  formatBanglaDate,
  formatDigits,
  formatPercent,
  formatTaka,
  getLoanTypeLabel,
} from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { LOAN_SCHEMES } from "@/lib/policy-store";

const WORKFLOW_STEPS = [
  {
    indexBn: "০১.",
    indexEn: "01.",
    titleBn: "বাংলায় প্রশ্ন বা ব্যবসার তথ্য দিন",
    titleEn: "Share Your Business Details",
    descBn:
      "লিখে বা ভয়েসে জানান আপনার ব্যবসার ধরন, মাসিক আয় ও কত টাকা লোন প্রয়োজন।",
    descEn:
      "Type or speak in Bangla or English about your trade, monthly income, and needed loan.",
  },
  {
    indexBn: "০২.",
    indexEn: "02.",
    titleBn: "যাচাইকৃত লোন ও কিস্তি দেখুন",
    titleEn: "See Verified Loans & EMI",
    descBn:
      "বাংলাদেশ ব্যাংক, ব্র্যাক, আশা ও এসএমই ফাউন্ডেশনের নীতিমালা থেকে মাসিক কিস্তি ও আয়ের চাপ হিসাব হবে।",
    descEn:
      "Deterministic EMI and income burden checks across Bangladesh Bank, BRAC, ASA, and SME Foundation schemes.",
  },
  {
    indexBn: "০৩.",
    indexEn: "03.",
    titleBn: "কাগজপত্রের প্রস্তুতি যাচাই",
    titleEn: "Check Document Readiness",
    descBn:
      "NID, ট্রেড লাইসেন্স বা জামিনদার—কী কী আছে আর বাকি কাগজ কীভাবে তুলবেন তা এক নজরে দেখুন।",
    descEn:
      "Answer quick yes/no questions for NID, Trade License, or guarantor—and get steps for missing items.",
  },
  {
    indexBn: "০৪.",
    indexEn: "04.",
    titleBn: "সরাসরি সংযোগ বা স্ব-ভিজিট সারাংশ",
    titleEn: "Connect or Self-Visit",
    descBn:
      "সম্মতি দিলে ব্যাংক আপনার সাথে যোগাযোগ করবে, অথবা প্রিন্টযোগ্য সারাংশ নিয়ে নিজেই শাখায় যান।",
    descEn:
      "Request a consented field officer callback or print a branch-ready summary sheet to visit yourself.",
  },
];

export default function HomePage() {
  const { lang, t } = useLanguage();

  return (
    <div className="bg-background">
      {/* 1. Hero Section */}
      <section className="border-b border-border bg-white">
        <div className="mx-auto grid max-w-6xl items-stretch gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium text-slate-600">
              {t(
                "বাংলাদেশ ব্যাংক · ব্র্যাক · আশা · এসএমই ফাউন্ডেশন · বাংলাদেশ কৃষি ব্যাংক নীতিমালা ভিত্তিক",
                "Grounded in Bangladesh Bank · BRAC · ASA · SME Foundation · Krishi Bank Policies"
              )}
            </p>

            <h1
              className="font-display font-bold tracking-tight text-slate-900 leading-[1.2]"
              style={{
                fontSize: "clamp(2rem, 3.6vw, 3.1rem)",
                textWrap: "balance",
              }}
            >
              {t(
                "দালাল বা চড়া সুদ নয়—সঠিক ব্যাংক ও এনজিও লোন খুঁজে নিন সহজ বাংলায়",
                "Skip informal middlemen—find verified bank & NGO loans clearly"
              )}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600">
              {t(
                "ক্ষুদ্র ব্যবসায়ী, কৃষক ও নারী উদ্যোক্তাদের জন্য নির্ভুল কিস্তি হিসাব, কাগজপত্রের চেকলিস্ট এবং যাচাইকৃত লোন পরামর্শ—একই জায়গায়।",
                "Accurate monthly EMI calculations, document readiness checklists, and verified policy answers for small businesses, farmers, and women entrepreneurs."
              )}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/dashboard"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
              >
                <span>{t("লোন যাচাই শুরু করুন", "Start Loan Check")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/chat"
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <Mic className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>{t("বাংলায় ভয়েস ও চ্যাট করুন", "Voice & Chat Advisor")}</span>
              </Link>
            </div>

            {/* Concrete policy coverage strip */}
            <div className="grid grid-cols-3 gap-6 border-t border-slate-100 pt-6">
              <div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {t("৬%–২৪%", "6%–24%")}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {t("যাচাইকৃত বার্ষিক সুদের হার", "Verified annual interest rates")}
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {formatDigits(LOAN_SCHEMES.length, lang)} {t("টি স্কিম", "Schemes")}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {t("ব্যাংক ও এনজিও নীতিমালা", "Bank & NGO loan policies")}
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {formatTaka(0, false, lang)}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {t("উদ্যোক্তাদের জন্য সেবা ফি", "Service fee for borrowers")}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center">
            <QuickLoanPreview />
          </div>
        </div>
      </section>

      {/* 2. 4-Step Editorial Mechanism */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t("যেভাবে ঋণবন্ধু আপনাকে সাহায্য করে", "How RinBondhu Works")}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t(
                "কোনো অনুমান নয়—প্রতিটি কিস্তি ও যোগ্যতার হিসাব সুনির্দিষ্ট নীতিমালা অনুযায়ী করা হয়।",
                "Zero guesswork—every EMI, affordability ratio, and eligibility rule is computed deterministically."
              )}
            </p>
          </div>
          <Link
            href="/compare"
            className="text-sm font-semibold text-primary hover:underline whitespace-nowrap"
          >
            {t("লোন পাশাপাশি তুলনা করুন →", "Compare loans side by side →")}
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.indexEn}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5"
            >
              <span className="text-sm font-bold text-primary tabular-nums">
                {lang === "en" ? step.indexEn : step.indexBn}
              </span>
              <h3 className="text-base font-bold text-slate-900">
                {lang === "en" ? step.titleEn : step.titleBn}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                {lang === "en" ? step.descEn : step.descBn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Verified Policy Table */}
      <section className="border-y border-border bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {t("সংযুক্ত ব্যাংক ও এনজিও স্কিমসমূহ", "Verified Bank & NGO Schemes")}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {t(
                  "সব তথ্য সংশ্লিষ্ট প্রতিষ্ঠানের প্রকাশিত নীতিমালা থেকে সংগৃহীত।",
                  "All terms are sourced directly from published institutional loan policies."
                )}
              </p>
            </div>
            <Link
              href="/chat"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              <span>{t("যেকোনো স্কিম সম্পর্কে প্রশ্ন করুন", "Ask about any scheme")}</span>
            </Link>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">{t("প্রতিষ্ঠান ও স্কিম", "Institution & Scheme")}</th>
                  <th className="px-4 py-3">{t("খাত", "Category")}</th>
                  <th className="px-4 py-3 text-right">{t("ঋণ সীমা", "Loan Range")}</th>
                  <th className="px-4 py-3 text-right">{t("বার্ষিক সুদ", "Annual Rate")}</th>
                  <th className="px-4 py-3">{t("হালনাগাদ", "Updated")}</th>
                  <th className="px-4 py-3 text-right">{t("পদক্ষেপ", "Action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {LOAN_SCHEMES.map((scheme) => (
                  <tr key={scheme.loan_id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">
                        {lang === "en" ? scheme.institution : scheme.institution_bn}
                      </div>
                      <div className="text-xs text-slate-500">
                        {lang === "en" ? scheme.product : scheme.product_bn}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700">
                      {getLoanTypeLabel(scheme.loan_type, lang)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs font-medium text-slate-800 tabular-nums whitespace-nowrap">
                      {formatTaka(scheme.loan_min, false, lang)} –{" "}
                      {formatTaka(scheme.loan_max, false, lang)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-primary tabular-nums whitespace-nowrap">
                      {formatPercent(scheme.interest_rate, lang)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatBanglaDate(scheme.last_updated, lang)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/dashboard?highlight=${encodeURIComponent(scheme.loan_id)}`}
                        className="text-xs font-semibold text-primary hover:underline whitespace-nowrap"
                      >
                        {t("যোগ্যতা দেখুন", "Check Fit")}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Disclaimer />
        </div>
      </section>

      {/* 4. B2B Field Officer Conversion Strip */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="max-w-xl space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              {t(
                "এনজিও বা ব্যাংকের মাঠকর্মী? যাচাইকৃত ঋণগ্রহীতা দেখুন",
                "NGO or Bank Field Officer? Review Verified Leads"
              )}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              {t(
                "সম্মতি প্রদানকারী উদ্যোক্তাদের জেলা, কাঙ্ক্ষিত লোন এবং কাগজপত্রের প্রস্তুতি শতাংশ এক ড্যাশবোর্ডে দেখুন।",
                "View consenting borrower inquiries by district, requested loan amount, and document readiness percentage in one workspace."
              )}
            </p>
          </div>
          <Link
            href="/lender"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {t("ফিল্ড অফিসার ড্যাশবোর্ড", "Open Lender Dashboard")}
          </Link>
        </div>
      </section>
    </div>
  );
}
