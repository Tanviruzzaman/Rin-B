import { NextResponse } from "next/server";
import {
  computeSessionReadinessMap,
  DOCUMENTS_MASTER,
  getOrCreateSession,
  LOAN_SCHEMES,
} from "@/lib/policy-store";
import type { DocumentStatus } from "@/lib/types";

function buildProfilePayload(sessionId: string) {
  const session = getOrCreateSession(sessionId);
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

  return {
    session_id: session.session_id,
    profile: session.profile,
    available,
    missing,
    readiness_by_loan: computeSessionReadinessMap(available),
    selected_loan_id: session.selected_loan_id,
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      session_id?: string;
      documents?: Record<string, DocumentStatus>;
    };
    const sessionId = body.session_id || "default-session";
    const session = getOrCreateSession(sessionId);

    if (body.documents && typeof body.documents === "object") {
      for (const [docId, status] of Object.entries(body.documents)) {
        if (status === "yes" || status === "no" || status === "unknown") {
          session.documents[docId] = status;
        }
      }
    }

    return NextResponse.json(buildProfilePayload(sessionId));
  } catch {
    return NextResponse.json({ detail: "Failed to save document status." }, { status: 400 });
  }
}
