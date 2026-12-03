# Backend & RAG rules — RinBondhu

> ⚠️ No code in this folder may be committed before **Dec 11, 2026, 12:00 PM**.

## Stack
FastAPI · Python 3.11+ · Pydantic v2 · Qdrant Cloud · Supabase · Groq → Gemini · multilingual-e5-base (int8 ONNX) · Render free tier (512 MB RAM).

## Structure
```
backend/
  app/
    main.py              # FastAPI app, CORS, routers, startup (load embedder once)
    config.py            # pydantic-settings; reads .env
    routers/
      chat.py            # /api/chat (follow-up rewrite, suggestions)
      voice.py           # /api/voice-query
      profile.py         # /api/extract-profile, /api/profile/*
      documents.py       # /api/documents/master, /api/documents/questions
      loans.py           # /api/match-loans, /api/compare-loans
      checklist.py       # /api/checklist/{loan_id}
      offers.py          # /api/offers/highlight
      leads.py           # /api/leads, /api/leads/{id}/summary-pdf
    schemas/             # Pydantic request/response models (match docs/API.md)
    services/
      emi.py             # reducing-balance EMI
      matching.py        # rule-based eligibility + ranking
      affordability.py   # burden %, level, safer amount/tenure suggestion
      readiness.py       # per-loan document readiness
      doc_questions.py   # union/de-dup/order of required documents
      compare.py         # comparison metrics
      offers.py          # lowest-rate ranking (cached)
      normalise.py       # Bangla numerals/words → numbers
      pdf.py             # self-visit summary PDF
      tts.py
      supabase.py        # single client
  rag/
    data/                # clean UTF-8 .md policies with YAML front matter
    ingest.py            # load → chunk → embed → upsert (runs locally, not on Render)
    embedder.py          # e5-base ONNX + "query: " / "passage: " prefixes
    retriever.py         # Qdrant search + metadata filters
    rewriter.py          # follow-up → standalone question
    suggestions.py       # next-question chips
    llm.py               # Groq → Gemini fallback chain
    prompts.py           # Bangla system prompts
    eval/questions.json
  tests/
  requirements.txt
  requirements-dev.txt
  .env.example
```

## Rules
- Async endpoints; request/response bodies are Pydantic models from `app/schemas`.
- Settings only through `config.py`; never read `os.environ` elsewhere; never hard-code keys.
- CORS: allow `http://localhost:3000` and the Vercel domain only.
- Memory budget is 512 MB: load the ONNX embedder once at startup; no torch / sentence-transformers in `requirements.txt`.
- EMI formula (reducing balance): `EMI = P·r·(1+r)^n / ((1+r)^n − 1)`, `r` = annual rate / 12 / 100; if `r == 0`, `EMI = P / n`. Round to 2 decimals.
- Affordability: `burden = EMI / monthly_income × 100`; `≤30` safe, `30–40` caution, `>40` risky.
- Loan matching, comparison, readiness, document-question ordering and offer ranking are rule-based code; the LLM only explains results.
- Document questions come from the candidate/selected loans' `required_documents`; labels and question text from `documents_master`. The LLM never invents documents.
- LLM structured extraction (`/api/extract-profile`) must be validated with Pydantic; normalise numbers in code.
- Lead endpoints: `bank_contact` requires `consent: true`; `self_visit` stores no personal data. Never log NID numbers or phone numbers.
- Every LLM call goes through `rag/llm.py` (fallback chain, timeout, retries). Do not call Groq/Gemini directly elsewhere. Create each SDK client once at module level and reuse it.
- Add a `pytest` test for every service function (EMI, matching, affordability, readiness, doc questions, compare, offers, normalise, retriever filters).

## RAG
Full spec: `docs/RAG.md`. Key invariants:
- Prefix `passage: ` on documents and `query: ` on questions; normalize vectors; Qdrant collection `loan_policies`, 768-dim, Cosine.
- Answers come only from retrieved context, in simple Bangla, with source citations; refuse when context is missing.

## Commands
```bash
uvicorn app.main:app --reload --port 8000
python -m rag.ingest
pytest -q
ruff check . && ruff format .
```