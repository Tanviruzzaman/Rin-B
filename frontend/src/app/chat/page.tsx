"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  History,
  MessageSquarePlus,
  Send,
  Trash2,
} from "lucide-react";
import { Disclaimer } from "@/components/Disclaimer";
import { MessageList } from "@/components/chat/MessageList";
import type { ChatMessageItem } from "@/components/chat/MessageBubble";
import { VoiceButton } from "@/components/chat/VoiceButton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import {
  formatBanglaDate,
  formatDigits,
  formatTaka,
  getBusinessTypeLabel,
} from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { inferLoanIdsFromChat, LOAN_SCHEMES } from "@/lib/policy-store";
import {
  clearChatLoanContext,
  createChatThreadId,
  getSessionId,
  loadChatHistory,
  saveChatHistory,
  saveChatLoanContext,
  type ChatHistoryProfile,
  type ChatHistoryThread,
} from "@/lib/session";
import type { SourceCitation } from "@/lib/types";

const STARTER_TOPICS_BN = [
  "আমার মুদি দোকান, মাসে ৩০ হাজার আয়, ১ লাখ টাকা লোন পেতে ব্র্যাক দাবি লোনের কী কী কাগজ লাগে?",
  "নারী উদ্যোক্তাদের জন্য ৬% সুদের লোন কীভাবে পাব?",
  "বাংলাদেশ ব্যাংকের ৭% সিএমএসএমই লোনের শর্ত কী?",
  "কৃষি বা হাঁস-মুরগির খামারের লোনে সুদের হার কত?",
];

const STARTER_TOPICS_EN = [
  "I have a grocery shop, earn 30k monthly, need 1 lakh loan — what documents are required for BRAC Dabi?",
  "How do women entrepreneurs get the 6% SME Foundation loan?",
  "What are the terms for Bangladesh Bank 7% CMSME loan?",
  "What is the interest rate for agricultural or poultry farm loans?",
];

const EMPTY_PROFILE: ChatHistoryProfile = {
  business_type: null,
  monthly_income: null,
  loan_amount: null,
  tenure_months: null,
};

function mergeProfiles(
  prev: ChatHistoryProfile,
  incoming: ChatHistoryProfile
): ChatHistoryProfile {
  return {
    business_type: incoming.business_type ?? prev.business_type,
    monthly_income: incoming.monthly_income ?? prev.monthly_income,
    loan_amount: incoming.loan_amount ?? prev.loan_amount,
    tenure_months: incoming.tenure_months ?? prev.tenure_months,
  };
}

export default function ChatPage() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUserMessage, setLastUserMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [extractedProfile, setExtractedProfile] =
    useState<ChatHistoryProfile>(EMPTY_PROFILE);
  const [consentForDashboard, setConsentForDashboard] = useState(true);
  const [historyThreads, setHistoryThreads] = useState<ChatHistoryThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>("new-chat-initial");
  const [llmSuggestedLoanIds, setLlmSuggestedLoanIds] = useState<string[]>([]);
  const [lastLlmAnswer, setLastLlmAnswer] = useState<string>("");
  const [lastSources, setLastSources] = useState<SourceCitation[]>([]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const saved = loadChatHistory();
      setHistoryThreads(saved);
      setActiveThreadId(createChatThreadId());
    });
    return () => {
      active = false;
    };
  }, []);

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

  const persistThread = (
    threadId: string,
    nextMessages: ChatMessageItem[],
    nextProfile: ChatHistoryProfile
  ) => {
    if (nextMessages.length === 0) return;
    const firstUserMsg = nextMessages.find((m) => m.role === "user")?.text ?? "";
    const title =
      firstUserMsg.length > 52
        ? `${firstUserMsg.slice(0, 52)}...`
        : firstUserMsg || t("নতুন লোন চ্যাট", "New Loan Chat");

    const updatedThread: ChatHistoryThread = {
      id: threadId,
      title,
      updatedAt: new Date().toISOString(),
      messages: nextMessages,
      profile: nextProfile,
    };

    setHistoryThreads((prev) => {
      const filtered = prev.filter((item) => item.id !== threadId);
      const nextList = [updatedThread, ...filtered].slice(0, 20);
      saveChatHistory(nextList);
      return nextList;
    });
  };

  const extractAndMergeProfile = async (
    text: string,
    threadId: string,
    currentProfile: ChatHistoryProfile
  ): Promise<ChatHistoryProfile> => {
    try {
      const res = await api.extractProfile({
        message: text,
        session_id: threadId,
      });
      const merged = mergeProfiles(currentProfile, {
        business_type: res.profile.business_type
          ? String(res.profile.business_type)
          : null,
        monthly_income: res.profile.monthly_income ?? null,
        loan_amount: res.profile.loan_amount ?? null,
        tenure_months: res.profile.tenure_months ?? null,
      });
      setExtractedProfile(merged);
      return merged;
    } catch {
      return currentProfile;
    }
  };

  const sendTextQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const threadId =
      activeThreadId === "new-chat-initial"
        ? createChatThreadId()
        : activeThreadId;
    if (threadId !== activeThreadId) {
      setActiveThreadId(threadId);
    }

    setError(null);
    setInput("");
    setLastUserMessage(trimmed);

    const userMsg: ChatMessageItem = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    const withUser = [...messages, userMsg];
    setMessages(withUser);
    setLoading(true);

    try {
      const [chatRes, updatedProfile] = await Promise.all([
        api.chat({
          message: trimmed,
          session_id: threadId,
          tts: false,
          lang,
        }),
        extractAndMergeProfile(trimmed, threadId, extractedProfile),
      ]);

      const assistantMsg: ChatMessageItem = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: chatRes.answer,
        rewritten_query: chatRes.rewritten_query,
        sources: chatRes.sources,
        suggestions: chatRes.suggestions,
      };
      const nextMessages = [...withUser, assistantMsg];
      setMessages(nextMessages);
      persistThread(threadId, nextMessages, updatedProfile);

      const newlyInferred = inferLoanIdsFromChat(
        chatRes.sources ?? [],
        `${trimmed} ${chatRes.answer}`
      );
      const mergedLoanIds = Array.from(
        new Set([...newlyInferred, ...llmSuggestedLoanIds])
      );
      setLlmSuggestedLoanIds(mergedLoanIds);
      setLastLlmAnswer(chatRes.answer);
      setLastSources(chatRes.sources ?? []);
      saveChatLoanContext({
        profile: updatedProfile,
        suggestedLoanIds: mergedLoanIds,
        llmAnswer: chatRes.answer,
        lastQuestion: trimmed,
        sources: chatRes.sources ?? [],
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t(
              "উত্তর আনতে সমস্যা হয়েছে, আবার চেষ্টা করুন।",
              "Failed to get response, please try again."
            )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceCapture = async (blob: Blob, browserTranscript?: string) => {
    if (loading) return;
    const threadId =
      activeThreadId === "new-chat-initial"
        ? createChatThreadId()
        : activeThreadId;
    if (threadId !== activeThreadId) {
      setActiveThreadId(threadId);
    }

    setError(null);
    setLoading(true);

    try {
      const res = await api.voiceQuery(
        blob,
        threadId,
        false,
        browserTranscript,
        lang
      );
      setLastUserMessage(res.transcript);
      const updatedProfile = await extractAndMergeProfile(
        res.transcript,
        threadId,
        extractedProfile
      );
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
      const nextMessages = [...messages, userMsg, assistantMsg];
      setMessages(nextMessages);
      persistThread(threadId, nextMessages, updatedProfile);

      const newlyInferred = inferLoanIdsFromChat(
        res.sources ?? [],
        `${res.transcript} ${res.answer}`
      );
      const mergedLoanIds = Array.from(
        new Set([...newlyInferred, ...llmSuggestedLoanIds])
      );
      setLlmSuggestedLoanIds(mergedLoanIds);
      setLastLlmAnswer(res.answer);
      setLastSources(res.sources ?? []);
      saveChatLoanContext({
        profile: updatedProfile,
        suggestedLoanIds: mergedLoanIds,
        llmAnswer: res.answer,
        lastQuestion: res.transcript,
        sources: res.sources ?? [],
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t(
              "ভয়েস বার্তা প্রক্রিয়া করা যায়নি।",
              "Voice message could not be processed."
            )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStartNewChat = () => {
    setActiveThreadId(createChatThreadId());
    setMessages([]);
    setExtractedProfile(EMPTY_PROFILE);
    setLastUserMessage("");
    setLlmSuggestedLoanIds([]);
    setLastLlmAnswer("");
    setLastSources([]);
    setError(null);
    setInput("");
  };

  const handleSelectThread = (thread: ChatHistoryThread) => {
    setActiveThreadId(thread.id);
    setMessages(thread.messages);
    setExtractedProfile(thread.profile ?? EMPTY_PROFILE);
    const lastUser = [...thread.messages].reverse().find((m) => m.role === "user");
    const lastAssistant = [...thread.messages].reverse().find((m) => m.role === "assistant");
    setLastUserMessage(lastUser?.text ?? "");
    const allSources = thread.messages.flatMap((m) => m.sources ?? []);
    const allText = thread.messages.map((m) => m.text).join(" ");
    const inferred = inferLoanIdsFromChat(allSources, allText);
    setLlmSuggestedLoanIds(inferred);
    setLastLlmAnswer(lastAssistant?.text ?? "");
    setLastSources(lastAssistant?.sources ?? []);
    setError(null);
  };

  const handleDeleteThread = (threadId: string) => {
    setHistoryThreads((prev) => {
      const next = prev.filter((item) => item.id !== threadId);
      saveChatHistory(next);
      return next;
    });
    if (activeThreadId === threadId) {
      handleStartNewChat();
    }
  };

  const handleGoToDashboardWithProfile = async () => {
    const sessionId = getSessionId();

    if (!consentForDashboard) {
      clearChatLoanContext();
      router.push("/");
      return;
    }

    const summaryChunks: string[] = [];
    if (extractedProfile.business_type) {
      summaryChunks.push(
        getBusinessTypeLabel(extractedProfile.business_type, "bn")
      );
    }
    if (extractedProfile.monthly_income) {
      summaryChunks.push(`মাসে ${extractedProfile.monthly_income} টাকা আয়`);
    }
    if (extractedProfile.loan_amount) {
      summaryChunks.push(`${extractedProfile.loan_amount} টাকা লোন চাই`);
    }
    if (extractedProfile.tenure_months) {
      summaryChunks.push(`${extractedProfile.tenure_months} মাস`);
    }

    const syncText = summaryChunks.join(", ") || lastUserMessage;
    if (syncText) {
      try {
        await api.extractProfile({ message: syncText, session_id: sessionId });
      } catch {
        // Proceed with URL params even if sync call fails
      }
    }

    saveChatLoanContext({
      profile: extractedProfile,
      suggestedLoanIds: llmSuggestedLoanIds,
      llmAnswer: lastLlmAnswer,
      lastQuestion: lastUserMessage,
      sources: lastSources,
      updatedAt: new Date().toISOString(),
    });

    const params = new URLSearchParams();
    params.set("source", "chat");
    if (llmSuggestedLoanIds.length > 0) {
      params.set("loans", llmSuggestedLoanIds.slice(0, 3).join(","));
    }
    if (extractedProfile.business_type) {
      params.set("business", String(extractedProfile.business_type));
    }
    if (extractedProfile.monthly_income) {
      params.set("income", String(extractedProfile.monthly_income));
    }
    if (extractedProfile.loan_amount) {
      params.set("amount", String(extractedProfile.loan_amount));
    }
    if (extractedProfile.tenure_months) {
      params.set("tenure", String(extractedProfile.tenure_months));
    }

    const qs = params.toString();
    router.push(`/?${qs}`);
  };

  const hasExtractedInfo = Boolean(
    extractedProfile.business_type ||
      extractedProfile.monthly_income ||
      extractedProfile.loan_amount ||
      extractedProfile.tenure_months
  );

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6">
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left Sidebar: Chat History */}
        <aside className="lg:col-span-3 order-2 lg:order-1">
          <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs space-y-3.5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <History className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <h2 className="text-sm font-bold text-slate-900">
                {t("আগের চ্যাটের ইতিহাস", "Previous Chat History")}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleStartNewChat}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-emerald-100 cursor-pointer"
            >
              <MessageSquarePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t("নতুন লোন চ্যাট শুরু করুন", "Start New Loan Chat")}</span>
            </button>

            {historyThreads.length === 0 ? (
              <p className="px-1 py-2 text-xs leading-relaxed text-slate-600">
                {t(
                  "এখনো কোনো আগের চ্যাট নেই। প্রশ্ন করলে লোনের তথ্যসহ চ্যাট এখানে সংরক্ষিত হবে।",
                  "No previous chats yet. Ask a question to save your conversation and loan details here."
                )}
              </p>
            ) : (
              <div className="max-h-[52vh] space-y-2 overflow-y-auto pr-0.5">
                {historyThreads.map((thread) => {
                  const isActive = thread.id === activeThreadId;
                  const infoParts: string[] = [];
                  if (thread.profile?.business_type) {
                    infoParts.push(
                      getBusinessTypeLabel(thread.profile.business_type, lang)
                    );
                  }
                  if (thread.profile?.loan_amount) {
                    infoParts.push(
                      formatTaka(thread.profile.loan_amount, false, lang)
                    );
                  }

                  return (
                    <div
                      key={thread.id}
                      className={`group flex items-start gap-2 rounded-xl border p-3 transition-colors ${
                        isActive
                          ? "border-primary bg-emerald-50/70"
                          : "border-slate-200/80 bg-[#f8fbf9] hover:border-emerald-200 hover:bg-emerald-50/30"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectThread(thread)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <p className="line-clamp-2 text-xs font-semibold text-slate-800">
                          {thread.title}
                        </p>
                        {infoParts.length > 0 && (
                          <p className="mt-1 truncate text-xs font-medium text-primary tabular-nums">
                            {infoParts.join(" · ")}
                          </p>
                        )}
                        <p className="mt-1 text-[12px] text-slate-500 tabular-nums">
                          {formatBanglaDate(thread.updatedAt, lang)} ·{" "}
                          {formatDigits(thread.messages.length, lang)}{" "}
                          {t("বার্তা", "msgs")}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteThread(thread.id)}
                        className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors shrink-0 cursor-pointer"
                        aria-label={t("চ্যাট মুছে ফেলুন", "Delete chat")}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Center: Main Chat & Voice Panel */}
        <section className="lg:col-span-6 order-1 lg:order-2 flex h-[76vh] min-h-[540px] flex-col rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-emerald-100 transition-colors whitespace-nowrap cursor-pointer"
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
            <div
              role="alert"
              className="mx-4 mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
            >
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
                className="h-11 flex-1 bg-[#f8fbf9]"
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

        {/* Right Sidebar: Extracted Loan Info + Consent + Popular Questions */}
        <aside className="lg:col-span-3 order-3 space-y-4">
          {/* Card 1: Chat Loan Info & Consent */}
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-4">
            <div className="space-y-1 border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                {t("চ্যাটের লোনের তথ্য ও অনুমতি", "Chat Loan Details & Consent")}
              </h2>
              <p className="text-xs leading-relaxed text-slate-600">
                {t(
                  "অনুমতি দিয়ে ড্যাশবোর্ডে তথ্য দেখুন ও আবেদন করুন।",
                  "Grant permission to view these details on the dashboard and apply."
                )}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
              <div>
                <p className="text-xs text-slate-500">{t("ব্যবসা", "Business")}</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {extractedProfile.business_type
                    ? getBusinessTypeLabel(extractedProfile.business_type, lang)
                    : t("নির্ধারিত নয়", "Not set")}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">
                  {t("মাসিক আয়", "Monthly Income")}
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                  {extractedProfile.monthly_income
                    ? formatTaka(extractedProfile.monthly_income, false, lang)
                    : t("নির্ধারিত নয়", "Not set")}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">
                  {t("লোনের পরিমাণ", "Loan Amount")}
                </p>
                <p className="mt-0.5 text-sm font-bold text-primary tabular-nums">
                  {extractedProfile.loan_amount
                    ? formatTaka(extractedProfile.loan_amount, false, lang)
                    : t("নির্ধারিত নয়", "Not set")}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t("সময়কাল", "Tenure")}</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                  {extractedProfile.tenure_months
                    ? `${formatDigits(extractedProfile.tenure_months, lang)} ${t("মাস", "mo")}`
                    : t("নির্ধারিত নয়", "Not set")}
                </p>
              </div>
            </div>

            {llmSuggestedLoanIds.length > 0 && (
              <div className="space-y-1.5 border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-slate-700">
                  {t("AI প্রস্তাবিত প্রতিষ্ঠান:", "AI Suggested Institutions:")}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {llmSuggestedLoanIds.slice(0, 3).map((id) => {
                    const s = LOAN_SCHEMES.find((item) => item.loan_id === id);
                    if (!s) return null;
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-primary"
                      >
                        {lang === "en" ? s.institution : s.institution_bn}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-[#f6faf7] p-3 cursor-pointer">
              <Checkbox
                checked={consentForDashboard}
                onCheckedChange={(checked) =>
                  setConsentForDashboard(checked === true)
                }
                className="mt-0.5"
              />
              <span className="text-xs leading-relaxed text-slate-700">
                {t(
                  "এই তথ্য ড্যাশবোর্ডে দেখানো ও আবার আবেদনের অনুমতি দিচ্ছি।",
                  "I allow showing these details in the dashboard and applying again."
                )}
              </span>
            </label>

            {!consentForDashboard && hasExtractedInfo && (
              <p className="text-xs text-amber-700">
                {t(
                  "অনুমতি ছাড়া চ্যাটের তথ্য ড্যাশবোর্ডে পাঠানো হবে না।",
                  "Without consent, chat loan details will not be transferred to the dashboard."
                )}
              </p>
            )}

            <Button
              type="button"
              onClick={handleGoToDashboardWithProfile}
              className="w-full h-11 rounded-xl bg-primary text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              <span>
                {t("ড্যাশবোর্ডে দেখুন ও আবেদন", "View on Dashboard & Apply")}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          {/* Card 2: Popular Verified Questions */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              {t("জনপ্রিয় ও যাচাইকৃত প্রশ্ন", "Popular Verified Questions")}
            </h2>
            <div className="space-y-2.5">
              {starterTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={loading}
                  onClick={() => sendTextQuestion(topic)}
                  className="block w-full rounded-xl border border-slate-200 bg-[#f7faf8] px-3.5 py-2.5 text-left text-xs font-medium leading-relaxed text-slate-800 transition-colors hover:border-primary/40 hover:bg-emerald-50/70 hover:text-primary cursor-pointer"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <Disclaimer compact />
        </aside>
      </div>
    </div>
  );
}
