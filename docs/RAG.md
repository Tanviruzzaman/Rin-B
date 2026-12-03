# RAG Pipeline Spec — RinBondhu

## 1. Source data (`backend/rag/data/`)
One Markdown file per loan product, clean UTF-8 Bangla, with YAML front matter:
```markdown
---
institution: BRAC
product: Dabi
loan_type: microfinance        # microfinance | sme | agri | women_entrepreneur
loan_min: 10000
loan_max: 500000
interest_rate: 24              # annual %
tenure_months: [6, 12, 24]
required_documents: [nid, photo, trade_license]   # ids from documents_master
source_url: https://...
last_updated: 2026-12-01
---
## যোগ্যতা
...
## সুদের হার ও কিস্তি
...
## প্রয়োজনীয় কাগজপত্র
...
## আবেদন প্রক্রিয়া
...
```
- Legacy Bijoy/SutonnyMJ PDFs → convert to Unicode (or Gemini OCR) and proof-read before saving.
- Section headings should be consistent across files (যোগ্যতা, সুদের হার ও কিস্তি, প্রয়োজনীয় কাগজপত্র, আবেদন প্রক্রিয়া).
- The same front matter is synced to Supabase `loan_schemes` so structured endpoints and RAG use one source.

## 2. Chunking (`ingest.py`)
- Split by `##` headings first, then cap at ~300–500 tokens with ~50 tokens overlap.
- Sentence separator for Bangla: `।` (plus `?`, `!`, newline). Do not split on `.` alone.
- Each chunk carries the file's front matter + `section` heading as payload.
- Deterministic chunk IDs: `uuid5(namespace, f"{file}:{section}:{index}")` so re-ingestion upserts instead of duplicating.

## 3. Embedding (`embedder.py`)
- Model: `intfloat/multilingual-e5-base`, int8 ONNX, onnxruntime CPU, 768-dim.
- Prefixes are mandatory: documents → `"passage: " + text`, questions → `"query: " + text`.
- Mean pooling + L2 normalisation. Max 512 tokens per input.

## 4. Qdrant
- Collection `loan_policies`: size 768, distance Cosine.
- Payload indexes: `institution` (keyword), `loan_type` (keyword), `loan_max` (integer).
- Ingestion runs on a developer laptop; Render only queries.

## 5. Query flow (`retriever.py` → `llm.py`)
1. (Voice) Gemini transcribes Bangla audio → text.
2. (Follow-up) If the message depends on earlier turns, `rewriter.py` makes it a standalone question using the last 3 turns.
3. Embed `"query: " + question`.
4. Search top_k = 6 (tune 5–8); apply payload filters when the user names an institution, type or amount.
5. Drop hits below a score threshold (start at 0.75, tune on eval set).
6. Build prompt from `prompts.py` with numbered context blocks `[1] (BRAC – Dabi) ...`.
7. Call LLM via fallback chain: Groq `GROQ_MODEL` (timeout 10 s, 1 retry) → Gemini `GEMINI_MODEL` (timeout 20 s). Log which provider answered.
8. Build `suggestions[]` from retrieved sections not yet asked about (`suggestions.py`).
9. Return `{answer, sources[], provider, rewritten_query, suggestions[]}`.

## 6. System prompt rules (`prompts.py`)
- Answer **only** from the given context, in simple, short Bangla.
- Cite sources as `[প্রতিষ্ঠান – প্রোডাক্ট]` after the relevant sentence.
- If the context does not contain the answer, reply: "এই বিষয়ে আমার কাছে যাচাইকৃত তথ্য নেই। অনুগ্রহ করে সংশ্লিষ্ট প্রতিষ্ঠানে যোগাযোগ করুন।"
- Never calculate EMI yourself; never promise loan approval.
- End financial guidance with a one-line disclaimer that this is information, not financial advice.

## 7. Evaluation (`eval/questions.json`)
30–50 real Bangla questions:
```json
{"q": "ব্র্যাকের দাবি লোনে সুদের হার কত?", "expected_source": "BRAC/Dabi", "expected_answer": "..."}
```
Include follow-up pairs (question + follow-up) to test rewriting.
Metrics: retrieval hit@5 (target ≥ 85%), answer correctness, citation correctness, correct refusals on out-of-scope questions.
Fix order when it fails: data cleaning → chunking → filters/top_k → prompt.