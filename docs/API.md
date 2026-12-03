# API Contract — RinBondhu (FastAPI)

Base URL: `NEXT_PUBLIC_API_URL` (local `http://localhost:8000`). All JSON is UTF-8. Errors: `{ "detail": string }`.
Frontend types in `frontend/src/lib/types.ts` must mirror this file. Feature behaviour: `docs/FEATURES.md`.

## POST /api/chat
Request
```json
{ "message": "ব্র্যাকের লোনের জন্য কী কাগজ লাগে?", "session_id": "uuid", "tts": false }
```
Response
```json
{
  "answer": "string (Bangla)",
  "sources": [{ "institution": "BRAC", "product": "Dabi", "section": "প্রয়োজনীয় কাগজপত্র", "source_url": "https://..." }],
  "provider": "groq | gemini",
  "rewritten_query": "string | null",
  "suggestions": ["ব্র্যাক দাবি লোনের আবেদন প্রক্রিয়া কী?", "..."],
  "audio_url": null
}
```

## POST /api/voice-query
`multipart/form-data`: `audio` (webm/ogg/wav, ≤ 60 s), `session_id`, `tts` (bool).
Response: same as `/api/chat` plus `"transcript": "string"`.

## POST /api/extract-profile
Fills the match form from chat/voice text.
Request
```json
{ "message": "আমার মুদি দোকান, মাসে ৩০ হাজার আয়, ১ লাখ লাগবে", "session_id": "uuid" }
```
Response
```json
{
  "profile": { "business_type": "grocery", "monthly_income": 30000, "loan_amount": 100000, "tenure_months": null },
  "missing_fields": ["tenure_months"],
  "follow_up": "কত মাসে লোন শোধ করতে চান?"
}
```

## POST /api/match-loans
Request
```json
{ "business_type": "grocery", "monthly_income": 30000, "loan_amount": 100000, "tenure_months": 12,
  "available_documents": ["nid", "photo"], "session_id": "uuid" }
```
Response
```json
{
  "matches": [{
    "loan_id": "brac-dabi",
    "institution": "BRAC",
    "product": "Dabi",
    "interest_rate": 24,
    "emi": 9456.0,
    "total_payable": 113472.0,
    "eligible": true,
    "reasons": ["আয় যোগ্যতার মধ্যে আছে"],
    "affordability": { "burden_pct": 31.5, "level": "caution", "suggestion": { "loan_amount": 90000, "tenure_months": 12, "emi": 8510.4 } },
    "readiness_pct": 60,
    "missing_documents": ["trade_license"],
    "explanation": "string (Bangla, LLM)"
  }]
}
```
`affordability.level`: `safe | caution | risky`. `suggestion` is null when level is `safe`.
Called twice in the journey: first without `available_documents` (candidate loans), then with them (final ranking).

## POST /api/documents/questions
Document questions based on the requirements of the candidate (or selected) loans.
Request
```json
{ "session_id": "uuid", "loan_ids": ["brac-dabi", "asa-sme"] }
```
Response
```json
{
  "questions": [{
    "id": "nid",
    "label": "জাতীয় পরিচয়পত্র (NID)",
    "question": "আপনার কি NID আছে?",
    "needed_by": ["brac-dabi", "asa-sme"]
  }]
}
```
Union of `required_documents` of the given loans, de-duplicated, ordered by number of loans needing it (most first). Documents already answered in the session are skipped.

## POST /api/compare-loans
Request
```json
{ "loan_ids": ["brac-dabi", "asa-sme"], "loan_amount": 100000, "tenure_months": 12, "monthly_income": 30000,
  "available_documents": ["nid"] }
```
Response
```json
{
  "items": [{ "loan_id": "brac-dabi", "interest_rate": 24, "emi": 9456.0, "total_payable": 113472.0,
              "total_interest": 13472.0, "burden_pct": 31.5, "required_documents": 5, "missing_documents": ["trade_license"] }],
  "summary": "string (Bangla, LLM)"
}
```
2–3 `loan_ids` only; otherwise 422.

## GET /api/checklist/{loan_id}
```json
{ "loan_id": "brac-dabi", "documents": [{ "id": "nid", "label": "জাতীয় পরিচয়পত্র (NID)", "required": true }] }
```

## GET /api/documents/master
```json
{ "documents": [{ "id": "nid", "label": "জাতীয় পরিচয়পত্র (NID)", "question": "আপনার কি NID আছে?", "how_to_get": "string" }] }
```

## POST /api/profile/documents
Request
```json
{ "session_id": "uuid", "documents": { "nid": "yes", "trade_license": "no", "bank_statement": "unknown" } }
```
Values: `yes | no | unknown` (`unknown` counts as missing).
Response: same as `GET /api/profile/{session_id}`.

## GET /api/profile/{session_id}
```json
{
  "session_id": "uuid",
  "profile": { "business_type": "grocery", "monthly_income": 30000, "loan_amount": 100000, "tenure_months": 12 },
  "available": ["nid"],
  "missing": [{ "id": "trade_license", "label": "ট্রেড লাইসেন্স", "how_to_get": "string", "needed_by": ["brac-dabi"] }],
  "readiness_by_loan": { "brac-dabi": 60, "asa-sme": 75 },
  "selected_loan_id": null
}
```

## POST /api/profile/select-loan
Request `{ "session_id": "uuid", "loan_id": "brac-dabi" }` → Response `{ "selected_loan_id": "brac-dabi", "readiness_pct": 60 }` (readiness for that loan).

## GET /api/offers/highlight
Lowest-rate product per loan type for the banner.
```json
{
  "offers": [{ "loan_type": "sme", "loan_id": "asa-sme", "institution": "ASA", "product": "SME", "interest_rate": 20,
               "last_updated": "2026-11-20", "label": "সর্বনিম্ন সুদের হার" }],
  "disclaimer": "তথ্যটি শুধু জানার জন্য, আর্থিক পরামর্শ নয়।"
}
```

## POST /api/leads
Request
```json
{ "contact_mode": "bank_contact", "session_id": "uuid", "name": "string", "phone": "01XXXXXXXXX", "district": "string",
  "loan_id": "brac-dabi", "loan_amount": 100000, "documents_ready": ["nid", "trade_license"], "consent": true }
```
- `contact_mode`: `bank_contact | self_visit`.
- `bank_contact`: `name`, `phone`, `district`, `consent: true` required → else 422.
- `self_visit`: only `session_id`, `loan_id`, `district` (optional); no personal data stored.
Response: `{ "id": "uuid", "status": "new" }`.

## GET /api/leads/{id}/summary-pdf
Printable summary for self-visit (loan, EMI, document checklist, application steps, branch contact). `application/pdf`.

## GET /api/leads?institution=BRAC&status=new&contact_mode=bank_contact
Returns `{ "leads": [{ "id", "name", "district", "loan_id", "loan_amount", "eligibility_score", "document_readiness", "contact_mode", "status", "created_at" }] }`.
Phone/NID are never returned in list views.

## GET /health
`{ "status": "ok" }` — used by the keep-alive ping.