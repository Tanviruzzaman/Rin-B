"use client";

import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { BUSINESS_TYPE_OPTIONS, formatDigits, formatTaka } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import type { BusinessType, UserProfileInput } from "@/lib/types";

interface ProfileFormProps {
  sessionId: string;
  initialProfile: UserProfileInput;
  onSubmitProfile: (profile: {
    business_type: string;
    monthly_income: number;
    loan_amount: number;
    tenure_months: number;
  }) => void;
  loading?: boolean;
}

const QUICK_EXAMPLES_BN = [
  "আমার মুদি দোকান, মাসে ৩০ হাজার আয়, ১ লাখ টাকা লোন লাগবে, ১২ মাসে শোধ করব",
  "আমি দর্জি কাজ করি, মাসে ২৫ হাজার আয়, ১.৫ লাখ টাকা লোন ২ বছরের জন্য চাই",
  "আমার হাঁস-মুরগির খামার, মাসে ২০ হাজার আয়, ৮০ হাজার টাকা লোন ১২ মাসে লাগবে",
];

const QUICK_EXAMPLES_EN = [
  "I run a grocery shop, income 30 thousand monthly, need 1 lakh loan for 12 months",
  "I do tailoring work, earn 25 thousand, need 1.5 lakh loan for 2 years",
  "Poultry farm business, 20 thousand monthly income, need 80 thousand for 12 months",
];

export function ProfileForm({
  sessionId,
  initialProfile,
  onSubmitProfile,
  loading = false,
}: ProfileFormProps) {
  const { lang, t } = useLanguage();
  const [naturalText, setNaturalText] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [followUp, setFollowUp] = useState<string | null>(null);
  const [extractError, setExtractError] = useState<string | null>(null);

  const [businessType, setBusinessType] = useState<string>(
    initialProfile.business_type || "grocery"
  );
  const [monthlyIncome, setMonthlyIncome] = useState<string>(
    initialProfile.monthly_income ? String(initialProfile.monthly_income) : "30000"
  );
  const [loanAmount, setLoanAmount] = useState<string>(
    initialProfile.loan_amount ? String(initialProfile.loan_amount) : "100000"
  );
  const [tenureMonths, setTenureMonths] = useState<number>(
    initialProfile.tenure_months || 12
  );
  const [formError, setFormError] = useState<string | null>(null);

  const quickExamples = lang === "en" ? QUICK_EXAMPLES_EN : QUICK_EXAMPLES_BN;

  const handleExtract = async (overrideText?: string) => {
    const msg = (overrideText ?? naturalText).trim();
    if (!msg) return;
    if (overrideText) setNaturalText(overrideText);

    setExtracting(true);
    setExtractError(null);
    setFollowUp(null);
    try {
      const res = await api.extractProfile({ message: msg, session_id: sessionId });
      if (res.profile.business_type) setBusinessType(res.profile.business_type);
      if (res.profile.monthly_income) setMonthlyIncome(String(res.profile.monthly_income));
      if (res.profile.loan_amount) setLoanAmount(String(res.profile.loan_amount));
      if (res.profile.tenure_months) setTenureMonths(res.profile.tenure_months);
      setFollowUp(res.follow_up);
    } catch (err) {
      setExtractError(
        err instanceof Error
          ? err.message
          : t("তথ্য বিশ্লেষণ করা যায়নি।", "Could not analyze input.")
      );
    } finally {
      setExtracting(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const incomeNum = Number(monthlyIncome);
    const amountNum = Number(loanAmount);

    if (!Number.isFinite(incomeNum) || incomeNum < 3000) {
      setFormError(
        t(
          "সঠিক মাসিক আয় লিখুন (ন্যূনতম ৳ ৩,০০০)।",
          "Enter a valid monthly income (minimum ৳ 3,000)."
        )
      );
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum < 5000) {
      setFormError(
        t(
          "সঠিক লোনের পরিমাণ লিখুন (ন্যূনতম ৳ ৫,০০০)।",
          "Enter a valid loan amount (minimum ৳ 5,000)."
        )
      );
      return;
    }

    onSubmitProfile({
      business_type: businessType as BusinessType,
      monthly_income: incomeNum,
      loan_amount: amountNum,
      tenure_months: tenureMonths,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Natural text extraction */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">
            {t("নিজের ভাষায় লিখে ফর্ম পূরণ করুন", "Auto-Fill from Natural Text")}
          </h2>
          <p className="text-xs leading-relaxed text-slate-600">
            {t(
              "আপনার ব্যবসা, মাসিক আয় এবং কত টাকা কত মাসের জন্য লাগবে তা সহজ বাংলায় লিখুন—আমরা ফর্ম পূরণ করে দেব।",
              "Describe your business, monthly income, and desired loan in plain Bangla or English."
            )}
          </p>
        </div>

        <label htmlFor="natural-profile-input" className="sr-only">
          {t("আপনার ব্যবসা ও লোনের চাহিদা লিখুন", "Describe your business and loan needs")}
        </label>
        <Textarea
          id="natural-profile-input"
          rows={4}
          value={naturalText}
          onChange={(e) => setNaturalText(e.target.value)}
          placeholder={t(
            "যেমন: আমার মুদি দোকান, মাসে ৩০ হাজার আয়, ১ লাখ টাকা লাগবে, ১২ মাসে শোধ করব",
            "e.g., I run a grocery shop, 30k monthly income, need 1 lakh for 12 months"
          )}
          className="resize-none text-sm"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={extracting || !naturalText.trim()}
            onClick={() => handleExtract()}
            className="h-10 px-4"
          >
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>
              {extracting
                ? t("বিশ্লেষণ হচ্ছে...", "Extracting...")
                : t("তথ্য থেকে ফর্ম পূরণ করুন", "Fill Form from Text")}
            </span>
          </Button>
        </div>

        {followUp && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            {t("আরও একটি তথ্য দরকার:", "Missing field:")}{" "}
            <span className="font-semibold">{followUp}</span>
          </div>
        )}

        {extractError && (
          <p role="alert" className="text-xs text-red-700">
            {extractError}
          </p>
        )}

        <div className="border-t border-slate-100 pt-3 space-y-2">
          <p className="text-xs font-medium text-slate-500">
            {t("দ্রুত উদাহরণ ব্যবহার করুন:", "Try an example:")}
          </p>
          <div className="space-y-1.5">
            {quickExamples.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => handleExtract(sample)}
                className="block w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-xs text-slate-700 hover:border-primary/40 hover:bg-emerald-50/50 transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Structured confirmation form */}
      <form
        noValidate
        onSubmit={handleFormSubmit}
        className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">
            {t("ব্যবসা ও লোনের তথ্য নিশ্চিত করুন", "Confirm Business & Loan Details")}
          </h2>
          <p className="text-xs text-slate-600">
            {t(
              "প্রয়োজনে নিচের ঘরগুলো সরাসরি পরিবর্তন করে উপযুক্ত লোন খুঁজুন।",
              "Adjust any field below before finding matching loans."
            )}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="business-type-select"
              className="block text-sm font-medium text-slate-800"
            >
              {t("ব্যবসা বা কাজের ধরন", "Business Category")}
            </label>
            <select
              id="business-type-select"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {BUSINESS_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {lang === "en" ? opt.labelEn : opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="monthly-income-input"
              className="block text-sm font-medium text-slate-800"
            >
              {t("মাসিক আয় (টাকা)", "Monthly Income (BDT)")}
            </label>
            <Input
              id="monthly-income-input"
              type="number"
              min={3000}
              step={1}
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(e.target.value)}
              className="h-11 tabular-nums"
              required
            />
            <p className="text-xs text-slate-500 tabular-nums">
              {t("প্রদর্শিত অঙ্ক:", "Display:")}{" "}
              {formatTaka(Number(monthlyIncome) || 0, false, lang)}
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="loan-amount-input"
              className="block text-sm font-medium text-slate-800"
            >
              {t("কাঙ্ক্ষিত লোনের পরিমাণ (টাকা)", "Desired Loan Amount (BDT)")}
            </label>
            <Input
              id="loan-amount-input"
              type="number"
              min={5000}
              step={1}
              value={loanAmount}
              onChange={(e) => setLoanAmount(e.target.value)}
              className="h-11 tabular-nums"
              required
            />
            <p className="text-xs text-slate-500 tabular-nums">
              {t("প্রদর্শিত অঙ্ক:", "Display:")}{" "}
              {formatTaka(Number(loanAmount) || 0, false, lang)}
            </p>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-slate-800">
              {t("পরিশোধের সময়কাল", "Repayment Tenure")}
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {[6, 12, 18, 24, 36].map((mos) => (
                <button
                  key={mos}
                  type="button"
                  onClick={() => setTenureMonths(mos)}
                  className={`h-11 rounded-lg border px-2 text-sm font-medium transition-colors tabular-nums whitespace-nowrap ${
                    tenureMonths === mos
                      ? "border-primary bg-emerald-50 text-primary"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {formatDigits(mos, lang)} {t("মাস", "mo")}
                </button>
              ))}
            </div>
          </div>
        </div>

        {formError && (
          <p role="alert" className="text-xs text-red-700">
            {formError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-500">
            {t(
              "তথ্য নিশ্চিত করলে উপযুক্ত ব্যাংক ও এনজিও স্কিম খোঁজা হবে।",
              "Confirming searches eligible bank and NGO loan schemes."
            )}
          </p>
          <Button type="submit" disabled={loading} className="h-11 px-6 text-sm font-semibold">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>
              {loading
                ? t("লোন খোঁজা হচ্ছে...", "Searching loans...")
                : t("নিশ্চিত করুন ও লোন খুঁজুন", "Confirm & Find Loans")}
            </span>
          </Button>
        </div>
      </form>
    </div>
  );
}
