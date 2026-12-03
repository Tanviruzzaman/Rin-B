# Architecture — RinBondhu

## Components
```
[ Browser (Next.js on Vercel) ]
        │  HTTPS (JSON / multipart audio)
        ▼
[ FastAPI on Render (free, 512 MB) ] ── keep-alive ping every 10 min (UptimeRobot / cron-job.org)
   ├─ /api/chat ─────► query rewrite (follow-ups) → RAG: embed (e5 ONNX) → Qdrant Cloud → prompt → Groq ⟶(fallback) Gemini → suggestions
   ├─ /api/voice-query ► Gemini audio → Bangla text → same RAG path → optional Google TTS
   ├─ /api/extract-profile ► LLM JSON extraction → Bangla number normalisation (code)
   ├─ /api/match-loans ► rule-based matching + EMI + affordability + readiness (pure Python) → LLM explanation
   ├─ /api/documents/questions ► required documents of candidate loans (union, de-dup, ordered)
   ├─ /api/compare-loans ► code metrics → LLM summary
   ├─ /api/checklist/{loan_id}, /api/documents/master ► structured policy data
   ├─ /api/profile/* ─► document answers, readiness, selected loan (Supabase)
   ├─ /api/offers/highlight ► lowest-rate ranking (code, cached 1 h)
   └─ /api/leads ─────► Supabase (PostgreSQL + RLS); bank_contact | self_visit; summary PDF
```

## Data stores
| Store | Holds |
|---|---|
| Qdrant `loan_policies` | policy chunks + payload (institution, product, loan_type, source_url, last_updated) |
| Supabase `loan_schemes` | structured loan facts: min/max amount, rate, tenure, eligibility, required_documents, last_updated |
| Supabase `documents_master` | document id, Bangla label, chat question, how_to_get |
| Supabase `user_profiles` | session_id, business_type, income, loan_amount, tenure, documents (jsonb), selected_loan_id |
| Supabase `chat_sessions` | last 3 turns per session (TTL 24 h) for follow-up rewriting |
| Supabase `leads` | consenting user leads (bank_contact) and anonymous self_visit records for the B2B dashboard |
| Supabase `chat_logs` | anonymised question/answer/sources for evaluation |

## Key decisions
- Qdrant for vectors (easy setup, free cloud tier); Supabase for relational data.
- Groq first (`openai/gpt-oss-120b`, fastest response); Gemini (`gemini-3.6-flash`, strong Bangla) as fallback on error, rate limit or timeout. Gemini also handles Bangla speech-to-text.
- multilingual-e5-base int8 ONNX so the embedder fits Render's free 512 MB.
- Ingestion runs locally; Render only embeds queries.
- EMI, eligibility, affordability, readiness, document-question ordering, comparison metrics and offer ranking are deterministic code; the LLM only extracts, asks and explains.
- Document check is self-declared and based on candidate loans' requirements (no uploads); the bank verifies originals.

## Environments
`backend/.env.example`:
```
GEMINI_API_KEY=
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
GEMINI_MODEL=gemini-3.6-flash
QDRANT_URL=
QDRANT_API_KEY=
QDRANT_COLLECTION=loan_policies
SUPABASE_URL=
SUPABASE_SERVICE_KEY=
GOOGLE_TTS_KEY=
ALLOWED_ORIGINS=http://localhost:3000
```
`frontend/.env.local`: `NEXT_PUBLIC_API_URL=http://localhost:8000`