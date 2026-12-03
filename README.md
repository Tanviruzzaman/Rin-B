# RinBondhu (ঋণবন্ধু)

Bangla AI loan assistant for small businesses, farmers and women entrepreneurs in Bangladesh. Users ask about loans by text or voice, get answers from verified policy documents, check which documents they have, see matched loans with EMI and affordability, choose a loan, and either share their details with the bank (with consent) or visit the bank themselves.

## Features
- RAG chat in Bangla with source citations, follow-up questions and suggested next questions
- Voice input (Bangla speech-to-text) and optional TTS
- Match form filled by chat or voice
- Loan matching with EMI, affordability check and loan comparison
- Document check based on the candidate loans' requirements + document dashboard
- Choose a loan → bank contact form or printable self-visit summary
- Lowest-interest-rate banner per loan type
- Lender dashboard for consenting leads

## Stack
| Layer | Tech |
|---|---|
| Frontend | Next.js (TypeScript) on Vercel |
| Backend | FastAPI (Python 3.11+) on Render free tier (512 MB) |
| LLM | Groq `openai/gpt-oss-120b` → fallback Gemini `gemini-3.6-flash` |
| Embeddings | `intfloat/multilingual-e5-base` int8 ONNX (onnxruntime CPU) |
| Vector DB | Qdrant Cloud (`loan_policies`) |
| Database | Supabase (PostgreSQL + RLS) |

## Repo layout
```
rinbondhu/
├── README.md
├── CLAUDE.md          # Claude Code entry point
├── AGENTS.md          # repo-wide rules for AI coding agents
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── RAG.md
│   └── FEATURES.md
├── backend/           # FastAPI + RAG (see backend/AGENTS.md)
└── frontend/          # Next.js (see frontend/AGENTS.md)
```

## Quick start
### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
cp .env.example .env        # fill in keys
python -m rag.ingest        # local only: load → chunk → embed → upsert to Qdrant
uvicorn app.main:app --reload --port 8000
pytest
```
### Frontend
```bash
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev                        # http://localhost:3000
```

## Docs
- Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- API contract: [docs/API.md](docs/API.md)
- RAG pipeline: [docs/RAG.md](docs/RAG.md)
- Feature spec: [docs/FEATURES.md](docs/FEATURES.md)

## Important
- ⚠️ No backend code may be committed before **Dec 11, 2026, 12:00 PM**.
- Information only, not financial advice. Banks verify all documents and decide approval.