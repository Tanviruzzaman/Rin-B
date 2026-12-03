"use client";

import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface SuggestionChipsProps {
  suggestions: string[];
  onSelect: (question: string) => void;
  disabled?: boolean;
}

export function SuggestionChips({
  suggestions,
  onSelect,
  disabled = false,
}: SuggestionChipsProps) {
  const { t } = useLanguage();
  if (suggestions.length === 0) return null;

  return (
    <div
      className="flex flex-wrap gap-2"
      aria-label={t("পরবর্তী সম্ভাব্য প্রশ্ন", "Suggested follow-up questions")}
    >
      {suggestions.map((text) => (
        <button
          key={text}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(text)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-primary/40 hover:bg-emerald-50/60 hover:text-primary disabled:opacity-50"
        >
          <span>{text}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
