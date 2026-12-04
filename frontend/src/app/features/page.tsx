"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  ClipboardCheck,
  FileWarning,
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
    href: "/",
    icon: Calculator,
    audienceBn: "সবার জন্য · গ্রাহক ও অ্যাডমিন",
    audienceEn: "All Users · Customer & Admin",
    titleBn: "ড্যাশবোর্ড — উপযুক্ত ১–৩টি প্রতিষ্ঠান ও এক নজরে হিসাব",
    titleEn: "Dashboard — Top 1–3 Institutions & Overview Table",
    purposeBn:
      "আপনার তথ্যের সাথে মিলিয়ে সেরা ১–৩টি ব্যাংক ও এনজিও কার্ড, AI উপদেষ্টার প্রস্তাবিত লোন এবং নিচে সম্পূর্ণ কিস্তি, সুদ ও কাগজের হিসাব একসাথে দেখুন।",
    purposeEn:
      "View your top 1–3 matching bank & NGO cards, AI Advisor suggestions, and the full side-by-side repayment & document matrix on one screen.",
    stepsBn: [
      "প্রতিটি কার্ডে মাসিক কিস্তি, সুদের হার, মোট পরিশোধ এবং কী কী কাগজ লাগবে তা স্পষ্টভাবে দেখা যায়।",
      "নিচের টেবিলে সব প্রতিষ্ঠানের বার্ষিক সুদ, কিস্তি, মোট সুদ, আয়ের চাপ ও বাকি কাগজের পার্থক্য এক নজরে দেখুন।",
      "যেকোনো প্রতিষ্ঠান বেছে নিয়ে সরাসরি 'আমাকে ফোন করতে বলুন' দিয়ে পরের ধাপে যান।",
    ],
    stepsEn: [
      "Inspect monthly EMI, annual rate, total payable, and required documents on each bank card.",
      "Review the full matrix table directly underneath for lowest total cost and income burden.",
      "Select one or more institutions and request a callback or print a branch summary.",
    ],
    ctaBn: "ড্যাশবোর্ড খুলুন",
    ctaEn: "Open Dashboard",
  },
  {
    index: "03",
    href: "/eligibility",
    icon: ClipboardCheck,
    audienceBn: "সবার জন্য · গ্রাহক ও অ্যাডমিন",
    audienceEn: "All Users · Customer & Admin",
    titleBn: "কিস্তি ও যোগ্যতা — নিজের তথ্য ও কাগজপত্র ফিল্টার",
    titleEn: "EMI & Eligibility — Profile & Document Filter",
    purposeBn:
      "নিজের ব্যবসা, মাসিক আয়, লোনের পরিমাণ, মেয়াদ এবং কী কী কাগজ হাতে আছে তা ধাপে ধাপে বাছাই করে ড্যাশবোর্ডে সঠিক ফলাফল পান।",
    purposeEn:
      "Filter by trade, monthly income, loan amount, tenure, and available documents before reviewing matched schemes on the Dashboard.",
    stepsBn: [
      "ধাপ ১ (আপনার তথ্য): নিজের ভাষায় লিখে অথবা সরাসরি ব্যবসা, আয়, লোনের টাকা ও মেয়াদ ঠিক করে 'নিশ্চিত করুন ও লোন খুঁজুন' চাপুন।",
      "ধাপ ২ (কাগজপত্র যাচাই): NID, ট্রেড লাইসেন্স বা ব্যাংক স্টেটমেন্ট আছে কিনা 'আছে / নেই / জানি না' দিয়ে জানান।",
      "ধাপ ৩: 'ড্যাশবোর্ডে ফলাফল দেখুন' বাটনে চাপলেই বাছাইকৃত প্রতিষ্ঠানগুলো ড্যাশবোর্ডে চলে আসবে।",
    ],
    stepsEn: [
      "Step 1 (Profile): Autofill from text or set business, income, amount, and tenure.",
      "Step 2 (Documents): Answer quick Yes/No/Unsure prompts for NID, Trade License, and statements.",
      "Step 3: Click 'View Results on Dashboard' to open your matched banks and full overview matrix.",
    ],
    ctaBn: "কিস্তি ও যোগ্যতা দেখুন",
    ctaEn: "Open EMI & Eligibility",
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
    href: "/reports",
    icon: FileWarning,
    audienceBn: "সবার জন্য · গ্রাহকের লোন রিপোর্ট",
    audienceEn: "All Users · Loan Report & Re-Apply",
    titleBn: "আমার লোন রিপোর্ট ও পুনরায় আবেদন",
    titleEn: "My Loan Report & Re-Apply History",
    purposeBn:
      "আপনার আগের প্রতিটি লোন আবেদনের তথ্য, কিস্তির হিসাব ও সর্বশেষ অবস্থা দেখুন এবং প্রয়োজনে এক ক্লিকেই একই লোনের জন্য আবার ফর্ম পূরণ করুন।",
    purposeEn:
      "Review all your submitted loan applications and branch summaries, track live statuses, and re-fill the application form for the same loan anytime.",
    stepsBn: [
      "আগের প্রতিটি লোনের প্রতিষ্ঠান, পরিমাণ, কিস্তি, প্রস্তুতি ও অবস্থা (নতুন / যোগাযোগ হয়েছে / অনুমোদিত) এক নজরে দেখুন।",
      "চাইলে 'রিপোর্ট প্রিন্ট' বাটন দিয়ে সম্পূর্ণ লোন রিপোর্ট প্রিন্ট বা সেভ করুন।",
      "একই লোনে আবার আবেদন করতে চাইলে সংশ্লিষ্ট কার্ডের 'আবার এই লোনে ফর্ম পূরণ করুন' বাটনে চাপলেই আগের তথ্যসহ ফর্ম খুলে যাবে।",
    ],
    stepsEn: [
      "View every submitted loan scheme, requested amount, estimated EMI, and live status (New / Contacted / Approved).",
      "Print or save your complete loan report summary anytime.",
      "Click 'Re-fill Form for This Loan' on any entry to open the pre-filled application form immediately.",
    ],
    ctaBn: "আমার লোন রিপোর্ট খুলুন",
    ctaEn: "Open My Loan Report",
  },
  {
    index: "06",
    href: "/signin",
    icon: UserCheck,
    audienceBn: "অ্যাকাউন্ট · গ্রাহক ও অ্যাডমিন",
    audienceEn: "Accounts · Customer & Admin",
    titleBn: "সাইন ইন ও নতুন অ্যাকাউন্ট",
    titleEn: "Sign In & Account Registration",
    purposeBn:
      "একই জায়গা থেকে নতুন গ্রাহক অ্যাকাউন্ট খোলা কিংবা সাইন ইন করা যায়। অ্যাডমিন হিসেবে ঢুকলে ফিল্ড পোর্টাল ও সব রিপোর্ট দেখার সুবিধা চালু হয়।",
    purposeEn:
      "Sign in or register with your email from one unified page. Customers see borrower tools only, while Admin unlocks the Field Portal and All Reports.",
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
    index: "07",
    href: "/lender",
    adminOnly: true,
    icon: ShieldCheck,
    audienceBn: "শুধু ফিল্ড কোঅর্ডিনেটর / অ্যাডমিন",
    audienceEn: "Field Coordinator / Admin Only",
    titleBn: "ফিল্ড কোঅর্ডিনেটর অ্যানালিটিক্স — গ্রাফ ও চাহিদা",
    titleEn: "Field Coordinator Analytics — Demand & Monthly Charts",
    purposeBn:
      "গ্রাহকের কোনো ব্যক্তিগত নাম, মোবাইল নম্বর বা একক তথ্য না দেখিয়ে শুধুমাত্র পাই ও বার চার্টের মাধ্যমে কোন ধরনের লোনের চাহিদা ও চলতি মাসের জনপ্রিয়তা সবচেয়ে বেশি তা দেখুন।",
    purposeEn:
      "Displays anonymized loan demand pie charts, scheme popularity bar graphs, and current-month trends while keeping all personal customer data strictly hidden.",
    stepsBn: [
      "অ্যাডমিন / ফিল্ড কোঅর্ডিনেটর হিসেবে সাইন ইন করলে ওপরের মেনুতে 'ফিল্ড পোর্টাল' দেখা যাবে।",
      "পাই চার্টে ক্ষুদ্রঋণ, এসএমই, নারী উদ্যোক্তা ও কৃষি লোনের চাহিদার অনুপাত দেখুন।",
      "বার গ্রাফে চলতি মাসে কোন স্কিম ও জেলায় চাহিদা সবচেয়ে বেশি তা বিশ্লেষণ করুন।",
    ],
    stepsEn: [
      "Sign in as Admin / Field Coordinator to unlock the Field Portal (/lender).",
      "Inspect the Pie Chart for demand share across Microfinance, SME, Women Entrepreneur, and Agriculture loans.",
      "Switch between Current Month and All Time to compare scheme popularity and anonymized regional demand.",
    ],
    ctaBn: "অ্যানালিটিক্স পোর্টাল খুলুন",
    ctaEn: "Open Analytics Portal",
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
              "ড্যাশবোর্ড (/), AI লোন উপদেষ্টা (/chat), কিস্তি ও যোগ্যতা (/eligibility), আবেদন (/apply) ও নিজের রিপোর্ট (/reports) ব্যবহার করতে পারেন। ফিল্ড পোর্টাল (/lender) গ্রাহকদের জন্য লুকানো থাকে।",
              "Accesses Dashboard (/), AI Advisor (/chat), EMI & Eligibility (/eligibility), Apply (/apply), and My Reports (/reports). The Field Portal (/lender) stays hidden."
            )}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white p-5 space-y-1.5">
          <h2 className="text-sm font-bold text-slate-900">
            {t("ব্যাংক / এনজিও অ্যাডমিন (Admin)", "Bank / NGO Admin Role")}
          </h2>
          <p className="text-xs leading-relaxed text-slate-600">
            {t(
              "ফিল্ড পোর্টাল (/lender)-এ গ্রাহকের ব্যক্তিগত তথ্য সম্পূর্ণ লুকানো রেখে পাই ও বার চার্টে লোনের চাহিদা ও চলতি মাসের জনপ্রিয়তা দেখা যায়। স্ট্যাটিক লগইন: ",
              "Unlocks Field Coordinator Analytics (/lender) showing loan demand pie & bar charts with individual customer data strictly hidden. Static login: "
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
