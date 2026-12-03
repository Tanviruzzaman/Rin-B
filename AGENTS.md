# AGENTS.md — RinBondhu (repo-wide)

Rules for any AI coding agent working in this repo. Folder-specific rules: `backend/AGENTS.md`, `frontend/AGENTS.md`.

## Project
Bangla AI loan assistant. Monorepo: `backend/` (FastAPI + RAG), `frontend/` (Next.js), `docs/` (specs).

## Source of truth
| Topic | File |
|---|---|
| Components, data stores, decisions | `docs/ARCHITECTURE.md` |
| Endpoints, request/response shapes | `docs/API.md` |
| Ingestion, embedding, retrieval, prompts, eval | `docs/RAG.md` |
| Feature behaviour and user journey | `docs/FEATURES.md` |

If code and docs disagree, stop and ask; update the doc in the same change when behaviour changes.

## Core principles
- Numbers, eligibility, ranking, readiness and affordability are **deterministic code**. The LLM only extracts, asks and explains.
- Answers come only from retrieved, verified policy data; refuse when context is missing.
- User-facing text is simple Bangla. Code, comments, commits and docs are English.
- Privacy: phone/NID only stored after `consent: true`; never logged; never returned in list views.
- Every financial answer ends with the "information, not financial advice" disclaimer.

## Workflow
- Small, focused changes. Plan first for multi-file work.
- `backend/` and `frontend/` share the API contract: change `docs/API.md`, backend schemas and `frontend/src/lib/types.ts` together.
- Add or update tests with every change.
- Never commit secrets or `.env` files; only `.env.example` / `.env.local.example`.
- Do not push, deploy or change infrastructure unless asked.

## Commits
- Conventional style: `feat(backend): ...`, `fix(frontend): ...`, `docs: ...`, `test: ...`.
- ⚠️ No code under `backend/` may be committed before **Dec 11, 2026, 12:00 PM**.