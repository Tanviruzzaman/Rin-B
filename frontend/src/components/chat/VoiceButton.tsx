"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { formatDigits } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";

interface VoiceButtonProps {
  onAudioCaptured: (blob: Blob, browserTranscript?: string) => void;
  disabled?: boolean;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function VoiceButton({ onAudioCaptured, disabled = false }: VoiceButtonProps) {
  const { lang, t } = useLanguage();
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const transcriptRef = useRef<string>("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setRecording(false);
  };

  useEffect(() => {
    if (!recording) return;
    const interval = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev >= 59) {
          stopRecording();
          return 60;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [recording]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  const startRecording = async () => {
    setMicError(null);
    transcriptRef.current = "";

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicError(
        t(
          "এই ব্রাউজারে মাইক্রোফোন রেকর্ড সমর্থিত নয়। অনুগ্রহ করে টাইপ করে প্রশ্ন করুন।",
          "Microphone recording is not supported in this browser. Please type your question."
        )
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/ogg")
          ? "audio/ogg"
          : "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType || "audio/webm" });
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
        if (blob.size > 0) {
          onAudioCaptured(blob, transcriptRef.current.trim() || undefined);
        }
      };

      const SpeechCtor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
          .webkitSpeechRecognition;

      if (SpeechCtor) {
        try {
          const rec = new SpeechCtor();
          rec.lang = lang === "en" ? "en-US" : "bn-BD";
          rec.interimResults = false;
          rec.continuous = true;
          rec.onresult = (event) => {
            const parts: string[] = [];
            for (let i = 0; i < event.results.length; i += 1) {
              const item = event.results[i]?.[0]?.transcript;
              if (item) parts.push(item);
            }
            transcriptRef.current = parts.join(" ");
          };
          rec.onerror = () => {};
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // ignore
        }
      }

      recorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setRecording(true);
    } catch {
      setMicError(
        t(
          "মাইক্রোফোনের অনুমতি পাওয়া যায়নি। নিচে লিখে প্রশ্ন করতে পারেন।",
          "Microphone permission denied. You can type your question below."
        )
      );
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={disabled}
        onClick={recording ? stopRecording : startRecording}
        aria-label={
          recording
            ? t("ভয়েস রেকর্ড থামান", "Stop recording")
            : t("ভয়েস দিয়ে প্রশ্ন করুন", "Ask by voice")
        }
        className={`inline-flex h-11 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          recording
            ? "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        } disabled:opacity-50`}
      >
        {recording ? (
          <>
            <Square className="h-4 w-4 fill-current" aria-hidden="true" />
            <span className="tabular-nums">
              {t("রেকর্ডিং", "Rec")} {formatDigits(seconds, lang)}/{formatDigits(60, lang)}
              {t(" সে.", "s")}
            </span>
          </>
        ) : (
          <>
            <Mic className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="hidden sm:inline">{t("ভয়েসে বলুন", "Voice")}</span>
          </>
        )}
      </button>
      {micError && (
        <p role="alert" className="text-xs text-red-700 max-w-xs text-right">
          {micError}
        </p>
      )}
    </div>
  );
}
