import { NextResponse } from "next/server";
import { addReport, listReports, updateReport } from "@/lib/policy-store";
import type { ReportCategory, ReportStatus } from "@/lib/types";

const VALID_CATEGORIES = new Set<ReportCategory>([
  "branch_delay",
  "hidden_fee",
  "wrong_info",
  "document_help",
  "other",
]);

const VALID_STATUSES = new Set<ReportStatus>(["new", "in_review", "resolved"]);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const institution = searchParams.get("institution") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const session_id = searchParams.get("session_id") ?? undefined;
  const reporter_email = searchParams.get("reporter_email") ?? undefined;

  const reports = listReports({
    institution,
    status,
    category,
    session_id,
    reporter_email,
  });

  return NextResponse.json({ reports });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      session_id?: string;
      reporter_email?: string;
      reporter_name?: string;
      district?: string;
      loan_id?: string;
      category?: ReportCategory;
      subject?: string;
      details?: string;
    };

    const reporterName = body.reporter_name?.trim();
    const subject = body.subject?.trim();
    const details = body.details?.trim();
    const district = body.district?.trim() || "ঢাকা";
    const category: ReportCategory =
      body.category && VALID_CATEGORIES.has(body.category) ? body.category : "other";

    if (!reporterName || !subject || !details) {
      return NextResponse.json(
        { detail: "আপনার নাম, রিপোর্টের বিষয় এবং বিস্তারিত বিবরণ দেওয়া বাধ্যতামূলক।" },
        { status: 422 }
      );
    }

    const report = addReport({
      session_id: body.session_id?.trim() || "default-session",
      reporter_email: body.reporter_email,
      reporter_name: reporterName,
      district,
      loan_id: body.loan_id?.trim() || "brac-dabi",
      category,
      subject,
      details,
    });

    return NextResponse.json({ report });
  } catch {
    return NextResponse.json(
      { detail: "রিপোর্ট সংরক্ষণ করা যায়নি।" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as {
      id?: string;
      status?: ReportStatus;
      admin_note?: string;
    };

    if (!body.id || !body.status || !VALID_STATUSES.has(body.status)) {
      return NextResponse.json(
        { detail: "সঠিক রিপোর্ট আইডি এবং স্ট্যাটাস প্রয়োজন।" },
        { status: 422 }
      );
    }

    const updated = updateReport(body.id, body.status, body.admin_note);
    if (!updated) {
      return NextResponse.json({ detail: "রিপোর্টটি খুঁজে পাওয়া যায়নি।" }, { status: 404 });
    }

    return NextResponse.json({ report: updated });
  } catch {
    return NextResponse.json(
      { detail: "রিপোর্ট আপডেট করা যায়নি।" },
      { status: 400 }
    );
  }
}
