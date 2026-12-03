import { NextResponse } from "next/server";
import {
  computeSessionReadinessMap,
  DOCUMENTS_MASTER,
  getOrCreateSession,
  LOAN_SCHEMES,
} from "@/lib/policy-store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ session_id: string }> }
) {
  const { session_id } = await context.params;
  const session = getOrCreateSession(session_id);
  const available = Object.entries(session.documents)
    .filter(([, status]) => status === "yes")
    .map(([id]) => id);

  const missing = DOCUMENTS_MASTER.filter((doc) => {
    const status = session.documents[doc.id];
    return status === "no" || status === "unknown";
  }).map((doc) => ({
    id: doc.id,
    label: doc.label,
    label_en: doc.label_en,
    how_to_get: doc.how_to_get,
    how_to_get_en: doc.how_to_get_en,
    needed_by: LOAN_SCHEMES.filter((s) => s.required_documents.includes(doc.id)).map(
      (s) => s.loan_id
    ),
  }));

  return NextResponse.json({
    session_id: session.session_id,
    profile: session.profile,
    available,
    missing,
    readiness_by_loan: computeSessionReadinessMap(available),
    selected_loan_id: session.selected_loan_id,
  });
}
