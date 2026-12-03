import { NextResponse } from "next/server";
import { compareLoanSchemes } from "@/lib/policy-store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      loan_ids?: string[];
      loan_amount?: number;
      tenure_months?: number;
      monthly_income?: number;
      available_documents?: string[];
      lang?: "bn" | "en";
    };

    const lang = body.lang === "en" ? "en" : "bn";
    const loanIds = Array.isArray(body.loan_ids) ? body.loan_ids : [];
    if (loanIds.length < 2 || loanIds.length > 3) {
      return NextResponse.json(
        {
          detail:
            lang === "en"
              ? "Select 2 to 3 loans to compare."
              : "তুলনা করার জন্য ২ থেকে ৩টি লোন নির্বাচন করুন।",
        },
        { status: 422 }
      );
    }

    const result = compareLoanSchemes({
      loan_ids: loanIds,
      loan_amount: Number(body.loan_amount ?? 100000),
      tenure_months: Number(body.tenure_months ?? 12),
      monthly_income: Number(body.monthly_income ?? 30000),
      available_documents: Array.isArray(body.available_documents) ? body.available_documents : [],
      lang,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ detail: "Loan comparison failed." }, { status: 400 });
  }
}
