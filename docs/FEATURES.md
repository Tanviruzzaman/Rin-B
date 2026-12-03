# Feature Spec — RinBondhu

Endpoints: `docs/API.md`. RAG rules: `docs/RAG.md`. Core rule everywhere: **numbers, eligibility and ranking are deterministic code; the LLM only extracts, asks and explains.**

---

## 1. Follow-up questions (chat memory)
- Keep the last 3 turns per `session_id` (Supabase `chat_sessions`, TTL 24 h).
- Before embedding, if the message depends on earlier turns ("আর কাগজ কী লাগবে?"), the LLM rewrites it into a standalone question ("ব্র্যাক দাবি লোনে কী কী কাগজ লাগে?").
- Retrieval uses the rewritten question; the answer is shown for the original.
- Rewrite call goes through `rag/llm.py` (short timeout, low max_tokens).

## 2. Suggested next questions
- After each answer, return 2–3 follow-ups in `suggestions[]`.
- Generated from retrieved chunk sections the user has not asked about yet (e.g. answered "সুদের হার" → suggest "প্রয়োজনীয় কাগজপত্র", "আবেদন প্রক্রিয়া").
- Template-based first (no extra LLM call); LLM phrasing optional.
- Shown as clickable chips in the chat UI.

## 3. Loan comparison
- User selects 2–3 matched loans → `POST /api/compare-loans`.
- Code computes for each: EMI, total payable, total interest, tenure, min/max amount, required documents count, documents still missing.
- LLM writes a short Bangla summary of the trade-offs (cheapest overall, lowest EMI, fewest documents). It never changes the numbers.
- UI: side-by-side table + summary.

## 4. Affordability check
- `burden = EMI / monthly_income × 100`, computed in `services/affordability.py`.
- Levels: `≤ 30%` → safe (সবুজ), `30–40%` → caution (হলুদ), `> 40%` → risky (লাল).
- For risky cases, code suggests a lower amount or longer tenure (from the product's allowed tenures) that brings the burden under 40%.
- Returned inside each `/api/match-loans` match; LLM only explains in simple Bangla.

## 5. Fill the match form by chat or voice
- User says/types e.g. "আমার মুদি দোকান, মাসে ৩০ হাজার আয়, ১ লাখ টাকা লাগবে, এক বছরে শোধ করব".
- LLM extracts `{business_type, monthly_income, loan_amount, tenure_months}` as JSON (Pydantic-validated).
- Bangla numerals and words ("১ লাখ", "ত্রিশ হাজার") are normalised in code after extraction.
- Missing fields → assistant asks only for those.
- User confirms the filled form before `/api/match-loans` is called.

---

## 6. Customer dashboard (journey)

Order: profile (feature 5) → candidate loans → document check based on those loans → document dashboard → ranked suggestions → choose loan.

### 6.1 Document check in chat (based on loan requirements)
- First, `/api/match-loans` runs on the profile alone to find candidate loans (eligible by amount/income/business type).
- `POST /api/documents/questions` takes the candidate `loan_ids` and returns the **union of their required documents** from `loan_schemes.required_documents`, de-duplicated.
- Order: documents required by the most candidate loans first, so fewer questions are needed. Documents no candidate loan needs are never asked.
- If the user has already selected a loan, ask only that loan's required documents.
- Question text and labels come from `documents_master` (not invented by the LLM), one at a time: "আপনার কি জাতীয় পরিচয়পত্র (NID) আছে?" Each question can show which loans need it ("ব্র্যাক দাবি, আশা SME লোনে লাগবে").
- Answers: আছে / নেই / জানি না. Works by text or voice.
- Saved to `user_profiles.documents` via `POST /api/profile/documents`.
- User only declares; nothing is uploaded. Show note: "মূল কাগজ ব্যাংক যাচাই করবে।"

### 6.2 Document dashboard
- Two lists: ✅ আছে, ❌ নেই (জানি না counts as নেই).
- Readiness % per candidate loan = available required docs of that loan / all required docs of that loan.
- Each missing document shows `how_to_get` from `documents_master` and which loans need it.

### 6.3 Loan suggestions
- `/api/match-loans` is called again with profile + `available_documents[]`.
- Each match: EMI, total payable, eligibility, `reasons[]`, affordability level, readiness %, `missing_documents[]`.
- Sorted by code: eligible first → affordability → readiness → total payable.
- LLM adds a 1–2 line Bangla explanation per loan.
- Compare button (feature 3).

### 6.4 Choosing a loan
- User selects one → `user_profiles.selected_loan_id`.
- Next step, two options:
  - **ব্যাংক আমার সাথে যোগাযোগ করুক** → form (name, phone, district, consent) pre-filled with loan + documents → `POST /api/leads` with `contact_mode: "bank_contact"`.
  - **আমি নিজে ব্যাংকে যাব** → printable summary (loan, EMI, document checklist ready/missing, application steps from "আবেদন প্রক্রিয়া", branch/contact from policy data). Logged with `contact_mode: "self_visit"`, no phone needed.

---

## 7. Best-offer banner
- `GET /api/offers/highlight` returns the lowest-interest product per `loan_type` from `loan_schemes`.
- Ranking is pure code: lowest `interest_rate`, tie → higher `loan_max`.
- Only products with `last_updated` within 90 days are eligible; banner shows the date.
- Label as "সর্বনিম্ন সুদের হার" (lowest rate), not "সেরা লোন", plus a line: "তথ্যটি শুধু জানার জন্য, আর্থিক পরামর্শ নয়।"
- Rotates across loan types; click → opens that loan in suggestions/compare.
- Any paid/sponsored placement in future must be clearly labelled "বিজ্ঞাপন" and kept separate from this ranking.
- Cache the result (e.g. 1 h) to save Supabase calls.

---

## Tests to add
`test_affordability.py`, `test_compare.py`, `test_readiness.py`, `test_offers_ranking.py`, `test_form_extraction_normalise.py` (Bangla numerals/words), `test_document_questions.py` (union, de-dup, ordering by loan count).
