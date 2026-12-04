"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/lib/i18n";
import { MessageBubble, type ChatMessageItem } from "./MessageBubble";
import { SuggestionChips } from "./SuggestionChips";

interface MessageListProps {
  messages: ChatMessageItem[];
  loading: boolean;
  onSelectSuggestion: (question: string) => void;
}

export function MessageList({
  messages,
  loading,
  onSelectSuggestion,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");

  return (
    <div
      className="flex-1 space-y-4 overflow-y-auto bg-[#f5faf7] px-4 py-5 sm:px-6"
      aria-live="polite"
      aria-label={t("কথোপকথনের ইতিহাস", "Conversation history")}
    >
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}

      {loading && (
        <div className="flex justify-start">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
            {t(
              "যাচাইকৃত নীতিমালা থেকে তথ্য খোঁজা হচ্ছে...",
              "Searching verified policy documents..."
            )}
          </div>
        </div>
      )}

      {!loading && lastAssistant?.suggestions && lastAssistant.suggestions.length > 0 && (
        <div className="pt-1">
          <p className="mb-2 text-xs font-medium text-slate-500">
            {t("পরবর্তী জিজ্ঞাসা করতে পারেন:", "Suggested follow-ups:")}
          </p>
          <SuggestionChips
            suggestions={lastAssistant.suggestions}
            onSelect={onSelectSuggestion}
          />
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
