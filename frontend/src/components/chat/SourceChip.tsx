"use client";

import { ExternalLink } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import type { SourceCitation } from "@/lib/types";

interface SourceChipProps {
  source: SourceCitation;
}

export function SourceChip({ source }: SourceChipProps) {
  const { t } = useLanguage();
  return (
    <a
      href={source.source_url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-primary underline decoration-slate-300 underline-offset-4 transition-colors"
    >
      <span>
        {t("সূত্র:", "Source:")} {source.institution} · {source.product} · {source.section}
      </span>
      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
    </a>
  );
}
