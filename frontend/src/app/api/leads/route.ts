import { NextResponse } from "next/server";
import { addLead, listLeads, updateLeadStatus } from "@/lib/policy-store";
import type { ContactMode, LeadStatus } from "@/lib/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const institution = searchParams.get("institution") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const contact_mode = searchParams.get("contact_mode") ?? undefined;

  const leads = listLeads({ institution, status, contact_mode });
  return NextResponse.json({ leads });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      contact_mode?: ContactMode;
      session_id?: string;
      name?: string;
      phone?: string;
      district?: string;
      loan_id?: string;
      loan_amount?: number;
      documents_ready?: string[];
      consent?: boolean;
    };

    const contactMode: ContactMode =
      body.contact_mode === "self_visit" ? "self_visit" : "bank_contact";
    const sessionId = body.session_id?.trim() || "default-session";
    const loanId = body.loan_id?.trim() || "brac-dabi";

    if (contactMode === "bank_contact") {
      const name = body.name?.trim();
      const phone = body.phone?.trim();
      const district = body.district?.trim();
      if (!name || !phone || !district || body.consent !== true) {
        return NextResponse.json(
          { detail: "নাম, মোবাইল নম্বর, জেলা এবং সম্মতি প্রদান বাধ্যতামূলক।" },
          { status: 422 }
        );
      }
      if (!/^01[3-9]\d{8}$/.test(phone.replace(/\s|-/g, ""))) {
        return NextResponse.json(
          { detail: "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।" },
          { status: 422 }
        );
      }
    }

    const created = addLead({
      contact_mode: contactMode,
      session_id: sessionId,
      name: body.name,
      district: body.district,
      loan_id: loanId,
      loan_amount: body.loan_amount,
      documents_ready: body.documents_ready,
    });

    return NextResponse.json({ id: created.id, status: created.status });
  } catch {
    return NextResponse.json({ detail: "আবেদন সংরক্ষণ করা যায়নি।" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { id?: string; status?: LeadStatus };
    if (!body.id || !body.status) {
      return NextResponse.json({ detail: "লিড আইডি এবং স্ট্যাটাস প্রয়োজন।" }, { status: 422 });
    }
    const updated = updateLeadStatus(body.id, body.status);
    if (!updated) {
      return NextResponse.json({ detail: "লিড পাওয়া যায়নি।" }, { status: 404 });
    }
    return NextResponse.json({ lead: updated });
  } catch {
    return NextResponse.json({ detail: "স্ট্যাটাস আপডেট করা যায়নি।" }, { status: 400 });
  }
}
