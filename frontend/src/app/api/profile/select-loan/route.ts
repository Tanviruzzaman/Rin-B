import { NextResponse } from "next/server";
import { computeReadiness, getOrCreateSession, LOAN_SCHEMES } from "@/lib/policy-store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { session_id?: string; loan_id?: string };
    const sessionId = body.session_id || "default-session";
    const loanId = body.loan_id?.trim();

    if (!loanId) {
      return NextResponse.json({ detail: "লোন আইডি নির্বাচন করুন।" }, { status: 422 });
    }

    const scheme = LOAN_SCHEMES.find((s) => s.loan_id === loanId);
    if (!scheme) {
      return NextResponse.json({ detail: "নির্বাচিত লোন স্কিম পাওয়া যায়নি।" }, { status: 404 });
    }

    const session = getOrCreateSession(sessionId);
    session.selected_loan_id = scheme.loan_id;

    const available = Object.entries(session.documents)
      .filter(([, status]) => status === "yes")
      .map(([id]) => id);

    const { readiness_pct } = computeReadiness(scheme.required_documents, available);

    return NextResponse.json({
      selected_loan_id: scheme.loan_id,
      readiness_pct,
    });
  } catch {
    return NextResponse.json({ detail: "লোন নির্বাচন সংরক্ষণ করা যায়নি।" }, { status: 400 });
  }
}
