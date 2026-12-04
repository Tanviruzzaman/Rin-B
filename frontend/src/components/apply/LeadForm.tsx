"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { BD_DISTRICTS, formatTaka } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { LOAN_SCHEMES } from "@/lib/policy-store";
import { saveSubmittedLead } from "@/lib/session";

interface LeadFormProps {
  sessionId: string;
  loanId: string;
  institution: string;
  product: string;
  loanAmount: number;
  readyDocuments: string[];
  initialDistrict?: string;
  initialName?: string;
}

export function LeadForm({
  sessionId,
  loanId,
  institution,
  product,
  loanAmount,
  readyDocuments,
  initialDistrict,
  initialName,
}: LeadFormProps) {
  const { lang, t } = useLanguage();
  const [name, setName] = useState(initialName || "");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState(initialDistrict || "ঢাকা");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError(t("অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।", "Please enter your full name."));
      return;
    }
    const cleanPhone = phone.replace(/\s|-/g, "");
    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      setError(
        t(
          "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।",
          "Enter a valid 11-digit Bangladeshi mobile number (e.g., 017XXXXXXXX)."
        )
      );
      return;
    }
    if (!consent) {
      setError(
        t("তথ্য শেয়ার করার জন্য আপনার সম্মতি টিক চিহ্ন দিন।", "Please check the consent box.")
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createLead({
        contact_mode: "bank_contact",
        session_id: sessionId,
        name: name.trim(),
        phone: cleanPhone,
        district,
        loan_id: loanId,
        loan_amount: loanAmount,
        documents_ready: readyDocuments,
        consent: true,
      });
      const scheme = LOAN_SCHEMES.find((s) => s.loan_id === loanId) ?? LOAN_SCHEMES[0];
      const readiness =
        scheme.required_documents.length > 0
          ? Math.min(100, Math.round((readyDocuments.length / scheme.required_documents.length) * 100))
          : 100;
      saveSubmittedLead({
        id: res.id,
        name: name.trim(),
        district,
        loan_id: scheme.loan_id,
        institution: scheme.institution,
        product: scheme.product,
        loan_amount: loanAmount,
        eligibility_score: 90,
        document_readiness: readiness,
        contact_mode: "bank_contact",
        status: res.status,
        created_at: new Date().toISOString(),
      });
      setSubmittedId(res.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("আবেদন পাঠানো যায়নি।", "Could not submit inquiry.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900">
              {t("আপনার অনুরোধ সফলভাবে পাঠানো হয়েছে", "Your Request Has Been Sent")}
            </h3>
            <p className="text-sm text-slate-700">
              {t("রেফারেন্স নম্বর:", "Reference ID:")}{" "}
              <span className="font-mono font-semibold">{submittedId}</span>
            </p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-slate-700">
          {t(
            `${institution} (${product}) শাখার মাঠকর্মী আপনার দেওয়া জেলা (${district}) ও মোবাইল নম্বরে পরবর্তী কর্মদিবসে যোগাযোগ করবেন। মূল কাগজপত্র সাথে রাখুন।`,
            `A field officer from ${institution} (${product}) will contact you on the next working day. Please keep your original documents ready.`
          )}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/reports"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
          >
            <span>{t("আমার আবেদন ও রিপোর্ট দেখুন", "Track Status & My Reports")}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <span>{t("আরেকটি লোন দেখুন", "Browse More Loans")}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5"
    >
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-slate-900">
          {t("ব্যাংক বা এনজিও আমার সাথে যোগাযোগ করুক", "Have the Bank or NGO Contact Me")}
        </h3>
        <p className="text-xs leading-relaxed text-slate-600 tabular-nums">
          {t("নির্বাচিত স্কিম:", "Selected scheme:")}{" "}
          <span className="font-semibold text-slate-800">
            {institution} — {product}
          </span>{" "}
          · {t("পরিমাণ:", "Amount:")}{" "}
          <span className="font-semibold">{formatTaka(loanAmount, false, lang)}</span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="lead-name" className="block text-sm font-medium text-slate-800">
            {t("আপনার পূর্ণ নাম", "Full Name")}
          </label>
          <Input
            id="lead-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("যেমন: মোঃ কামাল হোসেন", "e.g., Kamal Hossain")}
            className="h-11"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="lead-phone" className="block text-sm font-medium text-slate-800">
            {t("মোবাইল নম্বর", "Mobile Number")}
          </label>
          <Input
            id="lead-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="017XXXXXXXX"
            className="h-11 font-mono"
            required
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="lead-district" className="block text-sm font-medium text-slate-800">
            {t("জেলা", "District")}
          </label>
          <select
            id="lead-district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {BD_DISTRICTS.map((dist) => (
              <option key={dist.bn} value={dist.bn}>
                {lang === "en" ? dist.en : dist.bn}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-700 select-none">
        <Checkbox
          checked={consent}
          onCheckedChange={(checked) => setConsent(checked === true)}
          className="mt-0.5"
        />
        <span>
          {lang === "en" ? (
            <>
              I consent to sharing my name, mobile number, district, and document readiness exclusively with an authorized{" "}
              <strong>{institution}</strong> field officer for loan processing.
            </>
          ) : (
            <>
              আমি সজ্ঞানে সম্মতি দিচ্ছি যে, ঋণ প্রক্রিয়াকরণের উদ্দেশ্যে আমার নাম, মোবাইল নম্বর, জেলা ও কাগজপত্রের প্রস্তুতির তথ্য কেবলমাত্র{" "}
              <strong>{institution}</strong>-এর অনুমোদিত মাঠকর্মীর সাথে শেয়ার করা হবে।
            </>
          )}
        </span>
      </label>

      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={!consent || submitting}
        className="h-11 w-full sm:w-auto px-6 text-sm font-semibold"
      >
        <PhoneCall className="h-4 w-4" aria-hidden="true" />
        <span>
          {submitting
            ? t("পাঠানো হচ্ছে...", "Submitting...")
            : t("সম্মতিসহ তথ্য পাঠান", "Submit with Consent")}
        </span>
      </Button>
    </form>
  );
}
