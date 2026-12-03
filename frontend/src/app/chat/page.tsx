"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Send } from "lucide-react";
import { Disclaimer } from "@/components/Disclaimer";
import { MessageList } from "@/components/chat/MessageList";
import type { ChatMessageItem } from "@/components/chat/MessageBubble";
import { VoiceButton } from "@/components/chat/VoiceButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { getSessionId } from "@/lib/session";

const STARTER_TOPICS_BN = [
  "ব্র্যাকের দাবি লোনের জন্য কী কী কাগজ লাগে?",
  "নারী উদ্যোক্তাদের জন্য ৬% সুদের লোন কীভাবে পাব?",
  "বাংলাদেশ ব্যাংকের ৭% সিএমএসএমই লোনের শর্ত কী?",
  "কৃষি বা হাঁস-মুরগির খামারের লোনে সুদের হার কত?",
];

const STARTER_TOPICS_EN = [
  "What documents are required for BRAC Dabi loan?",
  "How do women entrepreneurs get the 6% SME Foundation loan?",
  "What are the terms for Bangladesh Bank 7% CMSME loan?",
  "What is the interest rate for agricultural or poultry farm loans?",
];

export default function ChatPage() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUserMessage, setLastUserMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);

  const starterTopics = lang === "en" ? STARTER_TOPICS_EN : STARTER_TOPICS_BN;

  const welcomeMessage: ChatMessageItem = {
    id: "welcome",
    role: "assistant",
    text: t(
      "আসসালামু আলাইকুম! আমি ঋণবন্ধু। বাংলাদেশ ব্যাংক, ব্র্যাক, আশা, এসএমই ফাউন্ডেশন ও কৃষি ব্যাংকের লোনের শর্ত, সুদের হার ও কাগজপত্র নিয়ে বাংলায় প্রশ্ন করুন বা ভয়েসে বলুন।",
      "Welcome to RinBondhu! Ask any question by text or voice about loan terms, interest rates, and required documents from Bangladesh Bank, BRAC, ASA, SME Foundation, and Bangladesh Krishi Bank."
    ),
    suggestions: starterTopics.slice(0, 3),
  };

  const renderedMessages = [welcomeMessage, ...messages];

  const sendTextQuestion = async (questionText: string) => {
    const sessionId = getSessionId();
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError(null);
    setInput("");
    setLastUserMessage(trimmed);

    const userMsg: ChatMessageItem = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await api.chat({
        message: trimmed,
        session_id: sessionId,
        tts: false,
        lang,
      });
      const assistantMsg: ChatMessageItem = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: res.answer,
        rewritten_query: res.rewritten_query,
        sources: res.sources,
        suggestions: res.suggestions,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("উত্তর আনতে সমস্যা হয়েছে, আবার চেষ্টা করুন।", "Failed to get response, please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceCapture = async (blob: Blob, browserTranscript?: string) => {
    const sessionId = getSessionId();
    if (loading) return;
    setError(null);
    setLoading(true);

    try {
      const res = await api.voiceQuery(blob, sessionId, false, browserTranscript, lang);
      setLastUserMessage(res.transcript);
      const userMsg: ChatMessageItem = {
        id: `u-${Date.now()}`,
        role: "user",
        text: res.transcript,
        transcript: res.transcript,
      };
      const assistantMsg: ChatMessageItem = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: res.answer,
        rewritten_query: res.rewritten_query,
        sources: res.sources,
        suggestions: res.suggestions,
      };
      setMessages((prev) => [...prev, userMsg, assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("ভয়েস বার্তা প্রক্রিয়া করা যায়নি।", "Voice message could not be processed.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoToDashboardWithProfile = async () => {
    const sessionId = getSessionId();
    if (lastUserMessage) {
      try {
        await api.extractProfile({ message: lastUserMessage, session_id: sessionId });
      } catch {
        // Proceed even if no profile info in last message
      }
    }
    router.push("/dashboard");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8 flex h-[74vh] min-h-[520px] flex-col rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-4 py-3 sm:px-6">
            <div>
              <h1 className="text-base font-bold text-slate-900">
                {t("বাংলা লোন ও কাগজপত্র উপদেষ্টা", "Loan & Document Policy Advisor")}
              </h1>
              <p className="text-xs text-slate-600">
                {t(
                  "প্রতিটি উত্তর যাচাইকৃত নীতিমালার সূত্রসহ দেখানো হয়",
                  "Every answer includes verified institutional citations"
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={handleGoToDashboardWithProfile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-emerald-100 transition-colors whitespace-nowrap"
            >
              <span>{t("লোন ম্যাচিংয়ে যান", "Go to Loan Matcher")}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <MessageList
            messages={renderedMessages}
            loading={loading}
            onSelectSuggestion={(q) => sendTextQuestion(q)}
          />

          {error && (
            <div role="alert" className="mx-4 mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendTextQuestion(input);
            }}
            className="border-t border-slate-200 bg-white p-3 sm:p-4"
          >
            <div className="flex items-start gap-2">
              <label htmlFor="chat-input" className="sr-only">
                {t("বাংলায় প্রশ্ন লিখুন", "Ask a question")}
              </label>
              <Input
                id="chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t(
                  "লোন, সুদের হার বা কাগজপত্র সম্পর্কে বাংলায় লিখুন...",
                  "Ask about loan rates, eligibility, or documents..."
                )}
                className="h-11 flex-1"
                disabled={loading}
              />
              <VoiceButton onAudioCaptured={handleVoiceCapture} disabled={loading} />
              <Button
                type="submit"
                disabled={loading || !input.trim()}
                className="h-11 px-4"
                aria-label={t("প্রশ্ন পাঠান", "Send question")}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t("পাঠান", "Send")}</span>
              </Button>
            </div>
          </form>
        </section>

        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              {t("জনপ্রিয় ও যাচাইকৃত প্রশ্ন", "Popular Verified Questions")}
            </h2>
            <p className="text-xs text-slate-600">
              {t(
                "যেকোনো একটি প্রশ্নে ক্লিক করে নীতিমালা ভিত্তিক উত্তর দেখুন:",
                "Click any topic below to view policy-backed answers:"
              )}
            </p>
            <div className="space-y-2">
              {starterTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={loading}
                  onClick={() => sendTextQuestion(topic)}
                  className="block w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-left text-xs font-medium text-slate-800 transition-colors hover:border-primary/40 hover:bg-emerald-50/60 hover:text-primary"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              {t("ব্যবসার তথ্য দিয়ে কিস্তি দেখবেন?", "Want to check EMI for your business?")}
            </h2>
            <p className="text-xs leading-relaxed text-slate-600">
              {t(
                "উদাহরণ: \"আমার মুদি দোকান, মাসে ৩০ হাজার আয়, ১ লাখ লোন লাগবে\"—লিখে লোন ম্যাচিং ড্যাশবোর্ডে সরাসরি উপযুক্ত লোন দেখুন।",
                "Example: \"I run a grocery shop, earn 30k monthly, need 1 lakh loan\"—use the Loan Matcher to compute exact EMIs."
              )}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/dashboard")}
              className="w-full h-10 text-xs font-semibold"
            >
              {t("ড্যাশবোর্ডে লোন ম্যাচিং খুলুন", "Open Loan Matcher")}
            </Button>
          </div>

          <Disclaimer compact />
        </aside>
      </div>
    </div>
  );
}
