"use client";

import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { formatPercent, getAffordabilityLabel } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import type { AffordabilityLevel } from "@/lib/types";

interface AffordabilityBadgeProps {
  level: AffordabilityLevel;
  burdenPct: number;
}

export function AffordabilityBadge({ level, burdenPct }: AffordabilityBadgeProps) {
  const { lang, t } = useLanguage();

  const styles: Record<AffordabilityLevel, string> = {
    safe: "text-emerald-800 bg-emerald-50 border-emerald-200",
    caution: "text-amber-800 bg-amber-50 border-amber-200",
    risky: "text-red-800 bg-red-50 border-red-200",
  };

  const Icon =
    level === "safe"
      ? CheckCircle2
      : level === "caution"
        ? AlertTriangle
        : ShieldAlert;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${styles[level]}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{getAffordabilityLabel(level, lang)}</span>
      <span aria-hidden="true">·</span>
      <span className="tabular-nums">
        {t("আয়ের", "Income")} {formatPercent(burdenPct, lang)}
      </span>
    </span>
  );
}
