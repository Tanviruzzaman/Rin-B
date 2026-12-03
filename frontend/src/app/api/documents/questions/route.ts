import { NextResponse } from "next/server";
import { buildDocumentQuestions, getOrCreateSession } from "@/lib/policy-store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      session_id?: string;
      loan_ids?: string[];
      lang?: "bn" | "en";
    };
    const sessionId = body.session_id || "default-session";
    const loanIds = Array.isArray(body.loan_ids) ? body.loan_ids : [];
    const lang = body.lang === "en" ? "en" : "bn";

    const session = getOrCreateSession(sessionId);
    const questions = buildDocumentQuestions(loanIds, session.documents, lang);

    return NextResponse.json({ questions });
  } catch {
    return NextResponse.json({ detail: "Failed to load document questions." }, { status: 400 });
  }
}
