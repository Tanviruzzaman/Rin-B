import { formatTaka, toBanglaDigits } from "@/lib/format";
import {
  calculateEmi,
  DOCUMENTS_MASTER,
  getLeadById,
  LOAN_SCHEMES,
} from "@/lib/policy-store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const lead = getLeadById(id);
  const scheme =
    LOAN_SCHEMES.find((s) => s.loan_id === lead?.loan_id) ?? LOAN_SCHEMES[0];
  const amount = lead?.loan_amount ?? 100000;
  const emi = calculateEmi(amount, scheme.interest_rate, 12);

  const checklistLines = scheme.required_documents
    .map((docId, idx) => {
      const doc = DOCUMENTS_MASTER.find((d) => d.id === docId);
      return `${toBanglaDigits(idx + 1)}. [ ] ${doc?.label ?? docId} — ${doc?.how_to_get ?? ""}`;
    })
    .join("\n");

  const stepsLines = scheme.application_steps
    .map((step, idx) => `${toBanglaDigits(idx + 1)}. ${step}`)
    .join("\n");

  const summaryHtml = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8" />
  <title>ঋণবন্ধু — স্ব-ভিজিট লোন সারাংশ (${scheme.institution} ${scheme.product})</title>
  <style>
    body { font-family: system-ui, sans-serif; color: #0f172a; max-width: 720px; margin: 32px auto; padding: 0 20px; line-height: 1.6; }
    h1 { font-size: 22px; margin-bottom: 4px; }
    .meta { color: #475569; font-size: 13px; margin-bottom: 24px; }
    .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin-bottom: 18px; }
    h2 { font-size: 16px; margin: 0 0 10px 0; }
    pre { white-space: pre-wrap; font-family: inherit; margin: 0; font-size: 14px; }
    .disclaimer { font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; margin-top: 24px; }
  </style>
</head>
<body>
  <h1>ঋণবন্ধু — ব্যাংকে যাওয়ার প্রস্তুতি সারাংশ</h1>
  <div class="meta">রেফারেন্স: ${id} · প্রতিষ্ঠান: ${scheme.institution_bn} · স্কিম: ${scheme.product_bn}</div>
  <div class="box">
    <h2>আর্থিক হিসাব (আনুমানিক ১২ মাস মেয়াদে)</h2>
    <p>লোনের পরিমাণ: <strong>${formatTaka(amount)}</strong> | বার্ষিক সুদের হার: <strong>${toBanglaDigits(scheme.interest_rate)}%</strong> | আনুমানিক মাসিক কিস্তি (EMI): <strong>${formatTaka(emi)}</strong></p>
  </div>
  <div class="box">
    <h2>প্রয়োজনীয় কাগজপত্রের চেকলিস্ট</h2>
    <pre>${checklistLines}</pre>
  </div>
  <div class="box">
    <h2>আবেদন প্রক্রিয়া</h2>
    <pre>${stepsLines}</pre>
  </div>
  <div class="box">
    <h2>শাখা ও যোগাযোগ</h2>
    <p>${scheme.branch_contact}</p>
  </div>
  <p class="disclaimer">তথ্যটি শুধু জানার জন্য, আর্থিক পরামর্শ নয়। মূল কাগজ ব্যাংক যাচাই করবে এবং অনুমোদনের সিদ্ধান্ত নেবে।</p>
</body>
</html>`;

  return new Response(summaryHtml, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `inline; filename="rinbondhu-summary-${id}.html"`,
    },
  });
}
