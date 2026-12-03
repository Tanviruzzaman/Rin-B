import { NextResponse } from "next/server";
import { LOAN_SCHEMES } from "@/lib/policy-store";
import type { HighlightOffer, LoanType } from "@/lib/types";

export async function GET() {
  const byType = new Map<LoanType, (typeof LOAN_SCHEMES)[number]>();

  for (const scheme of LOAN_SCHEMES) {
    const current = byType.get(scheme.loan_type);
    if (
      !current ||
      scheme.interest_rate < current.interest_rate ||
      (scheme.interest_rate === current.interest_rate && scheme.loan_max > current.loan_max)
    ) {
      byType.set(scheme.loan_type, scheme);
    }
  }

  const offers: HighlightOffer[] = Array.from(byType.values()).map((scheme) => ({
    loan_type: scheme.loan_type,
    loan_id: scheme.loan_id,
    institution: scheme.institution,
    product: scheme.product,
    interest_rate: scheme.interest_rate,
    last_updated: scheme.last_updated,
    label: "সর্বনিম্ন সুদের হার",
  }));

  return NextResponse.json({
    offers,
    disclaimer: "তথ্যটি শুধু জানার জন্য, আর্থিক পরামর্শ নয়।",
  });
}
