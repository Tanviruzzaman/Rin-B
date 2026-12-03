"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/lib/i18n";
import { SourceChip } from "./SourceChip";
import type { SourceCitation } from "@/lib/types";

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  text: string;
  transcript?: string;
  rewritten_query?: string | null;
  sources?: SourceCitation[];
  suggestions?: string[];
}

interface MessageBubbleProps {
  message: ChatMessageItem;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const [speaking, setSpeaking] = useState(false);
  const { lang, t } = useLanguage();
  const isUser = message.role === "user";

  const toggleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message.text);
    utterance.lang = lang === "en" ? "en-US" : "bn-BD";
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-[75%] rounded-xl bg-primary px-4 py-3 text-sm leading-relaxed text-white">
          {message.transcript && (
            <p className="mb-1 text-xs text-emerald-100">
              {t("ভয়েস ট্রান্সক্রিপ্ট", "Voice transcript")}
            </p>
          )}
          <p className="whitespace-pre-line">{message.text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-[92%] sm:max-w-[82%] rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm leading-relaxed text-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">
            {t("ঋণবন্ধু উপদেষ্টা", "RinBondhu Advisor")}
          </span>
          <button
            type="button"
            onClick={toggleSpeak}
            className="inline-flex items-center gap-1 text-slate-600 hover:text-primary transition-colors"
            aria-label={speaking ? t("পড়া থামান", "Stop reading") : t("উত্তরটি শুনুন", "Listen")}
          >
            {speaking ? (
              <>
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("থামান", "Stop")}</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("শুনুন", "Listen")}</span>
              </>
            )}
          </button>
        </div>

        {message.rewritten_query && (
          <p className="text-xs text-slate-500">
            {t("অনুসন্ধানকৃত প্রশ্ন:", "Resolved query:")} {message.rewritten_query}
          </p>
        )}

        <div className="whitespace-pre-line text-slate-800">{message.text}</div>

        {message.sources && message.sources.length > 0 && (
          <div className="flex flex-col gap-1 border-t border-slate-100 pt-2.5">
            {message.sources.map((src, idx) => (
              <SourceChip key={`${src.institution}-${src.section}-${idx}`} source={src} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
