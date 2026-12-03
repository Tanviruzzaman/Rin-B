import { NextResponse } from "next/server";
import { DOCUMENTS_MASTER } from "@/lib/policy-store";

export async function GET() {
  return NextResponse.json({ documents: DOCUMENTS_MASTER });
}
