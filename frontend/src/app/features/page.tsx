"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  ClipboardCheck,
  GitCompareArrows,
  Lock,
  MessageSquareText,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { STATIC_ADMIN_CREDENTIALS, useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";

interface FeatureGuideItem {
  index: string;
  href: string;
  adminOnly?: boolean;
  icon: typeof MessageSquareText;
  audienceBn: string;
  audienceEn: string;
  titleBn: string;
  titleEn: string;
  purposeBn: string;
  purposeEn: string;
  stepsBn: string[];
  stepsEn: string[];
  ctaBn: string;
  ctaEn: string;
}

const FEATURES_LIST: FeatureGuideItem[] = [
  {
    index: "01",
    href: "/chat",
    icon: MessageSquareText,
    audienceBn: "সবার জন্য · গ্রাহক ও অ্যাডমিন",
    audienceEn: "All Users · Customer & Admin",
    titleBn: "কথা বলে বা লিখে AI লোন উপদেষ্টা",
    titleEn: "AI Loan Advisor & Bangla Voice Chat",
    purposeBn:
      "আপনার দোকান, খামার বা ব্যবসার কথা সহজ বাংলায় লিখে কিংবা ভয়েসে বলুন—যাচাই করা ব্যাংক ও এনজিওর নিয়ম থেকেই উত্তর পাবেন।",
    purposeEn:
      "Ask questions via text or Bangla voice to get verified policy answers and automatically fill your loan details.",
    stepsBn: [
      "বাম পাশ থেকে নতুন চ্যাট শুরু করুন অথবা আগের কথোপকথন আবার দেখুন।",
      "নিচের মাইক বাটনে চাপ দিয়ে কথা বলুন, কিংবা ডান পাশের যেকোনো প্রশ্নে ক্লিক করুন।",
      "ডান পাশের কার্ডে আপনার ব্যবসা, আয়, লোনের টাকা ও সময়কাল আপনা-আপনি বসে যাবে—সম্মতি দিয়ে পরের ধাপে যান।",
    ],
    stepsEn: [
      "Start a conversation or revisit saved threads from the left chat history panel.",
      "Speak using the microphone button or click a quick question on the right.",
      "Your business, income, loan amount, and tenure auto-fill on the right card—confirm to open the dashboard.",
    ],
    ctaBn: "AI উপদেষ্টা খুলুন",
    ctaEn: "Open AI Advisor",
  },
  {
    index: "02",
    href: "/dashboard",
    icon: Calculator,
    audienceBn: "সবার জন্য · গ্রাহক ও অ্যাডমিন",
    audienceEn: "All Users · Customer & Admin",
    titleBn: "লোন কিস্তি ও যোগ্যতা হিসাব",
    titleEn: "Loan EMI & Eligibility Calculator",
    purposeBn:
      "মাসে কত টাকা কিস্তি পড়বে, আপনার আয়ের সাথে মানাবে কিনা এবং কী কী কাগজ হাতে আছে—তিনটি সহজ ধাপে দেখে নিন।",
    purposeEn:
      "Three-step workflow calculating monthly EMI, affordability, and document readiness across verified schemes.",
    stepsBn: [
      "ধাপ ১ (আপনার তথ্য): নিজের ভাষায় লিখে অথবা সরাসরি ব্যবসা, মাসিক আয়, লোনের টাকা ও মেয়াদ ঠিক করে 'নিশ্চিত করুন ও লোন খুঁজুন' চাপুন।",
      "ধাপ ২ (কাগজপত্র যাচাই): NID, ট্রেড লাইসেন্স বা ব্যাংক স্টেটমেন্ট আছে কিনা 'আছে / নেই / জানি না' দিয়ে জানান।",
      "ধাপ ৩ (লোন পরামর্শ): উপযুক্ত ব্যাংক ও এনজিও স্কিম দেখুন, ২–৩টি বেছে তুলনা করুন বা আবেদনে এগিয়ে যান।",
    ],
    stepsEn: [
      "Step 1 (Your Profile): Autofill from natural text or set business type, income, amount, and tenure, then confirm.",
      "Step 2 (Document Check): Answer quick Yes/No/Unsure prompts for NID, Trade License, and statements.",
      "Step 3 (Loan Matches): Review ranked schemes, pick 2–3 to compare side by side, or proceed to apply.",
    ],
    ctaBn: "কিস্তি ও যোগ্যতা দেখুন",
    ctaEn: "Open EMI & Eligibility",
  },
  {
    index: "03",
    href: "/compare",
    icon: GitCompareArrows,
    audienceBn: "সবার জন্য · গ্রাহক ও অ্যাডমিন",
    audienceEn: "All Users · Customer & Admin",
    titleBn: "পাশাপাশি লোন তুলনা",
    titleEn: "Side-by-Side Loan Comparison",
    purposeBn:
      "বেছে নেওয়া ২–৩টি ব্যাংক বা এনজিও লোনের সুদের হার, মাসিক কিস্তি, মোট খরচ ও বাকি কাগজপত্র এক টেবিলে মিলিয়ে দেখুন।",
    purposeEn:
      "Compare annual interest rates, monthly EMI, total repayment, income burden, and missing documents across 2–3 schemes.",
    stepsBn: [
      "ড্যাশবোর্ড থেকে ২–৩টি লোন বেছে 'তুলনা করুন' চাপুন অথবা ওপরের মেনু থেকে 'তুলনা' খুলুন।",
      "কোন লোনে মোট খরচ সবচেয়ে কম আর কোনটিতে কাগজ কম লাগে, তা ওপরেই সারাংশে দেখতে পাবেন।",
      "পছন্দের লোনের নিচে 'এটি বেছে নিন' বাটনে চাপ দিয়ে সরাসরি আবেদন পাতায় যান।",
    ],
    stepsEn: [
      "Select 2–3 schemes from the dashboard or open Compare directly from the top navigation.",
      "Read the instant summary highlighting lowest total cost and fewest missing documents.",
      "Click 'Select' on any column to go straight to application.",
    ],
    ctaBn: "তুলনা পাতা দেখুন",
    ctaEn: "Open Comparison",
  },
  {
    index: "04",
    href: "/apply",
    icon: ClipboardCheck,
    audienceBn: "সবার জন্য · গ্রাহক ও অ্যাডমিন",
    audienceEn: "All Users · Customer & Admin",
    titleBn: "ব্যাংক যোগাযোগ বা নিজে শাখায় যাওয়া",
    titleEn: "Bank Inquiry & Self-Visit Summary",
    purposeBn:
      "চাইলে সম্মতি দিয়ে ব্যাংক কর্মীর সাথে যোগাযোগের অনুরোধ পাঠান, অথবা ফোন নম্বর না দিয়েই প্রিন্ট করা কাগজ নিয়ে নিজে শাখায় যান।",
    purposeEn:
      "Choose between requesting a consented field officer callback or generating an anonymous printable branch summary.",
    stepsBn: [
      "প্রথম ট্যাবে (ব্যাংক যোগাযোগ করুক): আপনার নাম, জেলা, মোবাইল নম্বর আর সম্মতি দিয়ে অনুরোধ পাঠান—তথ্যটি শুধু অনুমোদিত কর্মকর্তার তালিকায় যাবে।",
      "দ্বিতীয় ট্যাবে (আমি নিজে যাব): কোনো ফোন নম্বর ছাড়াই কিস্তি ও কাগজের চেকলিস্ট প্রিন্ট বা ডাউনলোড করে সাথে নিয়ে যান।",
    ],
    stepsEn: [
      "Tab 1 (Have Bank Contact Me): Submit name, district, valid phone, and consent to connect with an authorized officer.",
      "Tab 2 (Self-Visit): Print or download a branch-ready summary sheet without sharing phone or NID.",
    ],
    ctaBn: "আবেদন ও সারাংশ দেখুন",
    ctaEn: "Open Apply & Summary",
  },
  {
    index: "05",
    href: "/signin",
    icon: UserCheck,
    audienceBn: "অ্যাকাউন্ট · গ্রাহক ও অ্যাডমিন",
    audienceEn: "Accounts · Customer & Admin",
    titleBn: "সাইন ইন ও নতুন অ্যাকাউন্ট",
    titleEn: "Sign In & Account Registration",
    purposeBn:
      "একই জায়গা থেকে নতুন গ্রাহক অ্যাকাউন্ট খোলা কিংবা সাইন ইন করা যায়। অ্যাডমিন হিসেবে ঢুকলে ফিল্ড পোর্টালসহ সব সুবিধা চালু হয়।",
    purposeEn:
      "Sign in or register from one unified page. Customers see borrower tools only, while Admin unlocks the Field Portal.",
    stepsBn: [
      "নতুন গ্রাহক হলে 'নতুন অ্যাকাউন্ট' ট্যাবে গিয়ে নাম, ইমেইল ও পাসওয়ার্ড দিয়ে অ্যাকাউন্ট খুলুন।",
      "অ্যাডমিন সুবিধা দেখতে 'সাইন ইন' পাতার ডান পাশের স্ট্যাটিক অ্যাডমিন বাটন দিয়ে সরাসরি ঢুকুন।",
    ],
    stepsEn: [
      "Switch to the Create Account tab to register a new borrower profile using your name, email, and password.",
      "Use the Admin quick sign-in panel on the right of the Sign In page to view the full Admin portal.",
    ],
    ctaBn: "সাইন ইন পাতায় যান",
    ctaEn: "Open Sign In",
  },
  {
    index: "06",
    href: "/lender",
    adminOnly: true,
    icon: ShieldCheck,
    audienceBn: "শুধু অ্যাডমিনের জন্য · গ্রাহকের কাছে লুকানো",
    audienceEn: "Admin Only · Hidden from Customers",
    titleBn: "ফিল্ড পোর্টাল (যাচাইকৃত ঋণগ্রহীতা তালিকা)",
    titleEn: "Field Portal (Verified Borrower Lead Dashboard)",
    purposeBn:
      "ব্যাংক ও এনজিও মাঠকর্মীদের জন্য আগ্রহী উদ্যোক্তাদের তালিকা, কাগজপত্রের প্রস্তুতি ও আবেদনের অবস্থা দেখার অ্যাডমিন প্যানেল।",
    purposeEn:
      "Restricted Admin console for bank/NGO field officers to filter consented borrower inquiries and update statuses.",
    stepsBn: [
      "অ্যাডমিন হিসেবে সাইন ইন করলে ওপরের মেনুতে 'ফিল্ড পোর্টাল' দেখা যাবে।",
      "প্রতিষ্ঠান, যোগাযোগের ধরন, জেলা বা নাম দিয়ে তালিকা থেকে সহজে খুঁজে নিন।",
      "প্রতিটি আবেদনের অবস্থা (নতুন → যোগাযোগ হয়েছে → অনুমোদিত) বদলান; তালিকায় কখনোই ফোন নম্বর বা NID দেখানো হয় না।",
    ],
    stepsEn: [
      "Sign in as Admin to reveal 'Field Portal' in the navigation bar and unlock /lender.",
      "Filter leads by institution, contact mode, status, or search query.",
      "Update lead statuses (New → Contacted → Approved) directly; phone and NID are never shown in list views.",
    ],
    ctaBn: "ফিল্ড পোর্টাল খুলুন",
    ctaEn: "Open Field Portal",
  },
];

export default function FeaturesGuidePage() {
  const router = useRouter();
  const { isAdmin, signIn } = useAuth();
  const { lang, t } = useLanguage();

  const handleQuickAdminAccess = () => {
    const res = signIn(
      STATIC_ADMIN_CREDENTIALS.email,
      STATIC_ADMIN_CREDENTIALS.password,
      lang
    );
    if (res.ok) {
      toast.success(
        t(
          "অ্যাডমিন হিসেবে প্রবেশ সফল—এখন ফিল্ড পোর্টালসহ সব সুবিধা দেখতে পাবেন।",
          "Signed in as Admin — Field Portal unlocked."
        )
      );
      router.push("/");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-medium text-slate-600">
            {t(
              "ঋণবন্ধু ব্যবহার নির্দেশিকা · সব সুবিধার সহজ পরিচিতি",
              "RinBondhu User Guide · Complete Feature Overview"
            )}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t(
              "সব সুবিধা ও কীভাবে ব্যবহার করবেন",
              "All Features & How They Work"
            )}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600">
            {t(
              "নিচের প্রতিটি কার্ডে সহজভাবে লেখা আছে কোন সুবিধাটি কী কাজে লাগে এবং কীভাবে ধাপে ধাপে ব্যবহার করবেন।",
              "Explore what each module does, follow the simple steps, and open any workflow directly."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isAdmin ? (
            <Button
              type="button"
              onClick={handleQuickAdminAccess}
              className="h-10 px-4 text-xs font-semibold"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t("অ্যাডমিন হিসেবে সব দেখুন", "Unlock Admin View")}</span>
            </Button>
          ) : (
            <Link
              href="/lender"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t("ফিল্ড পোর্টালে যান", "Go to Field Portal")}</span>
            </Link>
          )}
          <Link
            href="/signin"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <span>{t("সাইন ইন পাতা", "Sign In Page")}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Role Summary Strip */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
          <h2 className="text-sm font-bold text-slate-900">
            {t("সাধারণ গ্রাহক / উদ্যোক্তা (Customer)", "Customer / Borrower Role")}
          </h2>
          <p className="text-xs leading-relaxed text-slate-600">
            {t(
              "AI লোন উপদেষ্টা (/chat), কিস্তি ও যোগ্যতা (/dashboard), তুলনা (/compare) এবং আবেদন (/apply) ব্যবহার করতে পারেন। ফিল্ড পোর্টাল (/lender) গ্রাহকদের জন্য লুকানো থাকে।",
              "Accesses AI Advisor (/chat), EMI & Eligibility (/dashboard), Compare (/compare), and Apply (/apply). The Field Portal (/lender) stays hidden."
            )}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white p-5 space-y-1.5">
          <h2 className="text-sm font-bold text-slate-900">
            {t("ব্যাংক / এনজিও অ্যাডমিন (Admin)", "Bank / NGO Admin Role")}
          </h2>
          <p className="text-xs leading-relaxed text-slate-600">
            {t(
              "গ্রাহকদের সব সুবিধার সাথে ফিল্ড পোর্টাল (/lender) চালু হয়। স্ট্যাটিক অ্যাডমিন লগইন: ",
              "Unlocks all borrower workflows plus the Field Portal (/lender). Static Admin login: "
            )}
            <span className="font-mono font-semibold text-slate-900">
              {STATIC_ADMIN_CREDENTIALS.email} / {STATIC_ADMIN_CREDENTIALS.password}
            </span>
          </p>
        </div>
      </div>

      {/* 6 Feature Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {FEATURES_LIST.map((feat) => {
          const Icon = feat.icon;
          const lockedForCurrent = Boolean(feat.adminOnly && !isAdmin);

          return (
            <div
              key={feat.index}
              className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        <span className="font-mono font-semibold text-primary">
                          {feat.index}
                        </span>{" "}
                        · {t(feat.audienceBn, feat.audienceEn)}
                      </p>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900">
                        {t(feat.titleBn, feat.titleEn)}
                      </h2>
                    </div>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-700">
                  {t(feat.purposeBn, feat.purposeEn)}
                </p>

                <ol className="space-y-2 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-600">
                  {(lang === "en" ? feat.stepsEn : feat.stepsBn).map((stepText, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono font-semibold text-primary shrink-0">
                        {idx + 1}.
                      </span>
                      <span>{stepText}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border-t border-slate-100 pt-4 flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-slate-400">{feat.href}</span>

                {lockedForCurrent ? (
                  <Link
                    href="/signin?next=/lender"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 text-xs font-semibold text-primary hover:bg-emerald-100 transition-colors whitespace-nowrap"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {t("অ্যাডমিন লগইন করে দেখুন", "Sign In as Admin to Open")}
                    </span>
                  </Link>
                ) : (
                  <Link
                    href={feat.href}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
                  >
                    <span>{t(feat.ctaBn, feat.ctaEn)}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
