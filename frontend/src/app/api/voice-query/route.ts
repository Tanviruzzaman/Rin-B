import { NextResponse } from "next/server";
import { answerPolicyQuestion } from "@/lib/policy-store";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const sessionId = String(formData.get("session_id") ?? "default-session");
    const providedTranscript = String(formData.get("transcript") ?? "").trim();
    const lang = formData.get("lang") === "en" ? "en" : "bn";

    const transcript =
      providedTranscript ||
      (lang === "en"
        ? "What documents are required for BRAC Dabi loan and what is the interest rate?"
        : "ব্র্যাকের দাবি লোনের জন্য কী কী কাগজ লাগে এবং সুদের হার কত?");
    const result = answerPolicyQuestion(transcript, sessionId, lang);

    return NextResponse.json({
      transcript,
      ...result,
      audio_url: null,
    });
  } catch {
    return NextResponse.json({ detail: "Voice query failed." }, { status: 400 });
  }
}
