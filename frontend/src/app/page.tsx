"use client";

import Link from "next/link";
import { ArrowRight, Mic, SlidersHorizontal } from "lucide-react";
import { QuickLoanPreview } from "@/components/landing/QuickLoanPreview";
import { formatDigits, formatTaka } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { LOAN_SCHEMES } from "@/lib/policy-store";

const WORKFLOW_STEPS = [
  {
    indexBn: "০১.",
    indexEn: "01.",
    href: "/chat",
    actionBn: "AI উপদেষ্টা খুলুন",
    actionEn: "Open AI Advisor",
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
    href: "/dashboard",
    actionBn: "কিস্তি ও যোগ্যতা দেখুন",
    actionEn: "Check Eligibility",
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
    href: "/compare",
    actionBn: "পাশাপাশি তুলনা করুন",
    actionEn: "Compare Schemes",
    titleBn: "কাগজপত্র যাচাই ও তুলনা",
    titleEn: "Check Documents & Compare",
    descBn:
      "NID, ট্রেড লাইসেন্স বা জামিনদার—কী কী আছে এবং কোন স্কিমে মোট খরচ কম তা এক নজরে দেখুন।",
    descEn:
      "Verify NID, Trade License, or guarantor readiness and compare total cost side by side.",
  },
  {
    indexBn: "০৪.",
    indexEn: "04.",
    href: "/apply",
    actionBn: "আবেদন ও সারাংশ নিন",
    actionEn: "Apply or Print Summary",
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
      <section className="border-b border-emerald-200/70 bg-gradient-to-b from-[#e8f2ec] via-[#f0f7f3] to-[#eef5f1]">
        <div className="mx-auto grid max-w-6xl items-stretch gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <p className="text-sm font-medium text-slate-600">
              {t(
                "বাংলাদেশ ব্যাংক · ব্র্যাক · আশা · এসএমই ফাউন্ডেশন · বাংলাদেশ কৃষি ব্যাংক নীতিমালা ভিত্তিক",
                "Grounded in Bangladesh Bank · BRAC · ASA · SME Foundation · Krishi Bank Policies"
              )}
            </p>

            <h1
              className="font-display font-bold tracking-tight text-slate-900 leading-[1.22]"
              style={{
                fontSize: "clamp(2.1rem, 3.8vw, 3.2rem)",
                textWrap: "balance",
              }}
            >
              {t(
                "দালাল বা চড়া সুদ নয়—সঠিক ব্যাংক ও এনজিও লোন খুঁজে নিন সহজ বাংলায়",
                "Skip informal middlemen—find verified bank & NGO loans clearly"
              )}
            </h1>

            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-600">
              {t(
                "ক্ষুদ্র ব্যবসায়ী, কৃষক ও নারী উদ্যোক্তাদের জন্য নির্ভুল কিস্তি হিসাব, কাগজপত্রের চেকলিস্ট এবং যাচাইকৃত লোন পরামর্শ—একই জায়গায়।",
                "Accurate monthly EMI calculations, document readiness checklists, and verified policy answers for small businesses, farmers, and women entrepreneurs."
              )}
            </p>

            {/* Dual Action Cards matching Image 4 */}
            <div className="grid gap-4 pt-1 sm:grid-cols-2">
              <Link
                href="/chat"
                className="group flex flex-col justify-between rounded-2xl bg-[#046c4e] p-6 text-white shadow-sm transition-colors hover:bg-[#035a41] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                      <Mic className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="text-lg font-bold leading-snug text-white">
                      {t("কথা বলে বা চ্যাট করে খুঁজুন", "Find by Voice or Chat")}
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-emerald-50/90">
                    {t(
                      "মাইকে চাপ দিয়ে বাংলায় বলুন, অথবা উত্তরে ক্লিক করুন",
                      "Tap the mic and speak in Bangla, or click to answer"
                    )}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-amber-300 group-hover:underline">
                  <span>{t("শুরু করুন", "Get Started")}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>

              <Link
                href="/dashboard"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm transition-colors hover:border-emerald-300 hover:bg-emerald-50/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-primary">
                      <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="text-lg font-bold leading-snug text-slate-900">
                      {t("নিজে বেছে নিন", "Choose Yourself")}
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {t(
                      "টাকার পরিমাণ, সুদ, মেয়াদ আর কাগজপত্র দিয়ে ছাঁকুন",
                      "Filter by amount, interest rate, tenure, and documents"
                    )}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-primary group-hover:underline">
                  <span>{t("ফিল্টার করুন", "Filter Loans")}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </div>

            {/* Concrete policy coverage strip */}
            <div className="grid grid-cols-3 gap-6 border-t border-slate-100 pt-6">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                  {t("৬%–২৪%", "6%–24%")}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {t("যাচাইকৃত বার্ষিক সুদের হার", "Verified annual interest rates")}
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                  {formatDigits(LOAN_SCHEMES.length, lang)} {t("টি স্কিম", "Schemes")}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {t("ব্যাংক ও এনজিও নীতিমালা", "Bank & NGO loan policies")}
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                  {formatTaka(0, false, lang)}
                </p>
                <p className="mt-1 text-sm text-slate-600">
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

      {/* 2. 4-Step Interactive Editorial Mechanism */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {t("যেভাবে ঋণবন্ধু আপনাকে সাহায্য করে", "How RinBondhu Works")}
            </h2>
            <p className="mt-1.5 text-base text-slate-600">
              {t(
                "কোনো অনুমান নয়—প্রতিটি কিস্তি ও যোগ্যতার হিসাব সুনির্দিষ্ট নীতিমালা অনুযায়ী করা হয়। প্রতিটি ধাপে ক্লিক করে সরাসরি ব্যবহার করুন।",
                "Zero guesswork—every EMI, affordability ratio, and eligibility rule is computed deterministically. Click any step to open it."
              )}
            </p>
          </div>
          <Link
            href="/features"
            className="text-sm font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
          >
            {t("সব সুবিধার ব্যবহার নির্দেশিকা →", "View Full Feature Guide →")}
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((step) => (
            <Link
              key={step.indexEn}
              href={step.href}
              className="group rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4 transition-colors hover:border-emerald-300 hover:bg-emerald-50/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="space-y-2.5">
                <span className="text-base font-bold text-primary tabular-nums">
                  {lang === "en" ? step.indexEn : step.indexBn}
                </span>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary transition-colors">
                  {lang === "en" ? step.titleEn : step.titleBn}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {lang === "en" ? step.descEn : step.descBn}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:underline">
                <span>{t(step.actionBn, step.actionEn)}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
