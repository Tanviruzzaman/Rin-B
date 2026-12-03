import { NextResponse } from "next/server";
import { extractProfileFromBanglaText, getOrCreateSession } from "@/lib/policy-store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { message?: string; session_id?: string };
    const message = body.message?.trim() ?? "";
    const sessionId = body.session_id?.trim() || "default-session";

    if (!message) {
      return NextResponse.json({ detail: "আপনার ব্যবসা ও লোনের তথ্য লিখুন।" }, { status: 422 });
    }

    const extracted = extractProfileFromBanglaText(message);
    const session = getOrCreateSession(sessionId);

    session.profile = {
      business_type: extracted.profile.business_type ?? session.profile.business_type,
      monthly_income: extracted.profile.monthly_income ?? session.profile.monthly_income,
      loan_amount: extracted.profile.loan_amount ?? session.profile.loan_amount,
      tenure_months: extracted.profile.tenure_months ?? session.profile.tenure_months,
    };

    const missing_fields: Array<"business_type" | "monthly_income" | "loan_amount" | "tenure_months"> = [];
    if (!session.profile.business_type) missing_fields.push("business_type");
    if (!session.profile.monthly_income) missing_fields.push("monthly_income");
    if (!session.profile.loan_amount) missing_fields.push("loan_amount");
    if (!session.profile.tenure_months) missing_fields.push("tenure_months");

    let follow_up: string | null = null;
    if (missing_fields.includes("business_type")) {
      follow_up = "আপনার ব্যবসার ধরন কী (যেমন: মুদি দোকান, দর্জি, খামার বা কৃষি)?";
    } else if (missing_fields.includes("monthly_income")) {
      follow_up = "আপনার মাসে আনুমানিক কত টাকা আয় হয়?";
    } else if (missing_fields.includes("loan_amount")) {
      follow_up = "আপনার কত টাকার লোন প্রয়োজন?";
    } else if (missing_fields.includes("tenure_months")) {
      follow_up = "কত মাসে লোন শোধ করতে চান (যেমন: ১২ বা ২৪ মাস)?";
    }

    return NextResponse.json({
      profile: session.profile,
      missing_fields,
      follow_up,
    });
  } catch {
    return NextResponse.json({ detail: "প্রোফাইল বিশ্লেষণ করা যায়নি।" }, { status: 400 });
  }
}
