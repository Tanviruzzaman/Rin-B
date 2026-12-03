import { NextResponse } from "next/server";
import { DOCUMENTS_MASTER, LOAN_SCHEMES } from "@/lib/policy-store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ loan_id: string }> }
) {
  const { loan_id } = await context.params;
  const scheme = LOAN_SCHEMES.find((s) => s.loan_id === loan_id);
  if (!scheme) {
    return NextResponse.json({ detail: "লোন স্কিম পাওয়া যায়নি।" }, { status: 404 });
  }

  const documents = scheme.required_documents.map((docId) => {
    const master = DOCUMENTS_MASTER.find((d) => d.id === docId);
    return {
      id: docId,
      label: master?.label ?? docId,
      required: true,
    };
  });

  return NextResponse.json({ loan_id: scheme.loan_id, documents });
}
