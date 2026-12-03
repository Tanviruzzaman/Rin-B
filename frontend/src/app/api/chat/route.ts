import { NextResponse } from "next/server";
import { answerPolicyQuestion } from "@/lib/policy-store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      message?: string;
      session_id?: string;
      lang?: "bn" | "en";
    };
    const message = body.message?.trim();
    const sessionId = body.session_id?.trim() || "default-session";
    const lang = body.lang === "en" ? "en" : "bn";

    if (!message) {
      return NextResponse.json(
        { detail: lang === "en" ? "Please enter a question." : "অনুগ্রহ করে একটি প্রশ্ন লিখুন।" },
        { status: 422 }
      );
    }

    const result = answerPolicyQuestion(message, sessionId, lang);
    return NextResponse.json({
      ...result,
      audio_url: null,
    });
  } catch {
    return NextResponse.json({ detail: "Request could not be processed." }, { status: 400 });
  }
}
