"use client";

import { Progress } from "@/components/ui/progress";
import { formatPercent } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";

interface ReadinessBarProps {
  percent: number;
  label?: string;
}

export function ReadinessBar({ percent, label }: ReadinessBarProps) {
  const { lang, t } = useLanguage();
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const resolvedLabel = label ?? t("কাগজপত্র প্রস্তুতি", "Document readiness");

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs gap-4">
        <span className="font-medium text-slate-700 leading-snug">{resolvedLabel}</span>
        <span className="font-semibold text-slate-900 tabular-nums shrink-0">
          {formatPercent(clamped, lang)}
        </span>
      </div>
      <Progress value={clamped} className="h-2.5 bg-slate-100" />
    </div>
  );
}
