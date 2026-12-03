import { NextResponse } from "next/server";
import { getOrCreateSession, matchLoansForProfile } from "@/lib/policy-store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      business_type?: string;
      monthly_income?: number;
      loan_amount?: number;
      tenure_months?: number;
      available_documents?: string[];
      session_id?: string;
      lang?: "bn" | "en";
    };

    const business_type = body.business_type || "grocery";
    const monthly_income = Number(body.monthly_income ?? 0);
    const loan_amount = Number(body.loan_amount ?? 0);
    const tenure_months = Number(body.tenure_months ?? 12);
    const sessionId = body.session_id || "default-session";
    const lang = body.lang === "en" ? "en" : "bn";

    if (monthly_income <= 0 || loan_amount <= 0 || tenure_months <= 0) {
      return NextResponse.json(
        {
          detail:
            lang === "en"
              ? "Please enter valid monthly income, loan amount, and tenure."
              : "মাসিক আয়, লোনের পরিমাণ ও সময়কাল সঠিকভাবে দিন।",
        },
        { status: 422 }
      );
    }

    const session = getOrCreateSession(sessionId);
    session.profile = { business_type, monthly_income, loan_amount, tenure_months };

    const sessionAvailable = Object.entries(session.documents)
      .filter(([, status]) => status === "yes")
      .map(([id]) => id);
    const available_documents =
      body.available_documents && body.available_documents.length > 0
        ? body.available_documents
        : sessionAvailable;

    const matches = matchLoansForProfile({
      business_type,
      monthly_income,
      loan_amount,
      tenure_months,
      available_documents,
      lang,
    });

    return NextResponse.json({ matches });
  } catch {
    return NextResponse.json({ detail: "Loan matching failed." }, { status: 400 });
  }
}
