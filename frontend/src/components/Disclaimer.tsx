"use client";

import { Info } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface DisclaimerProps {
  compact?: boolean;
  className?: string;
}

export function Disclaimer({ compact = false, className = "" }: DisclaimerProps) {
  const { t } = useLanguage();

  return (
    <div
      role="note"
      className={`flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600 ${className}`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
      <p>
        {compact
          ? t(
              "তথ্যটি শুধু জানার জন্য, আর্থিক পরামর্শ নয়। মূল কাগজ ব্যাংক যাচাই করবে।",
              "For informational purposes only, not financial advice. Banks verify original documents."
            )
          : t(
              "সতর্কতা ও নীতিমালা: ঋণবন্ধুতে প্রদর্শিত সুদের হার, কিস্তি ও যোগ্যতার হিসাব শুধুমাত্র প্রাথমিক তথ্য জানার জন্য, এটি কোনো চূড়ান্ত আর্থিক পরামর্শ বা ঋণ অনুমোদনের নিশ্চয়তা নয়। চূড়ান্ত যাচাই ও অনুমোদনের সিদ্ধান্ত সংশ্লিষ্ট ব্যাংক বা এনজিও গ্রহণ করবে।",
              "Notice: Interest rates, EMIs, and eligibility estimates displayed on RinBondhu are for informational purposes only and do not constitute financial advice or loan approval guarantees. Final verification and approval are determined solely by the respective bank or NGO."
            )}
      </p>
    </div>
  );
}
