# Frontend rules — RinBondhu

## Stack
Next.js (App Router) · TypeScript (strict) · Tailwind CSS · deployed on Vercel.
Bangla font: Noto Sans Bengali or Hind Siliguri via `next/font`.

## Structure
```
frontend/
  src/
    app/
      layout.tsx              # lang="bn", font, OfferBanner
      page.tsx                # landing + chat entry
      chat/page.tsx           # chat + voice, suggestions chips
      dashboard/page.tsx      # customer journey (steps below)
      compare/page.tsx        # side-by-side loan comparison
      apply/page.tsx          # choose: bank contact form or self-visit
      lender/page.tsx         # B2B leads dashboard
    components/
      chat/                   # MessageList, MessageBubble, SourceChip, SuggestionChips, VoiceButton
      dashboard/              # ProfileForm, DocumentQuestion, DocumentDashboard, LoanCard, AffordabilityBadge, ReadinessBar
      compare/                # CompareTable
      apply/                  # LeadForm, SelfVisitSummary
      OfferBanner.tsx
      Disclaimer.tsx
    lib/
      api.ts                  # typed fetch wrappers, one per endpoint
      types.ts                # mirrors docs/API.md exactly
      session.ts              # session_id (uuid in localStorage, try/catch)
      format.ts               # Bangla digits, ৳ currency formatting
  .env.local.example          # NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Customer journey (`/dashboard`) — see `docs/FEATURES.md` §6
1. Profile: typed form or chat/voice → `/api/extract-profile`; ask only missing fields; user confirms.
2. Candidate loans: `/api/match-loans` (no documents yet).
3. Document check: `/api/documents/questions` with candidate `loan_ids`; one question at a time (আছে / নেই / জানি না); save via `/api/profile/documents`; show which loans need each document.
4. Document dashboard: ✅ আছে / ❌ নেই, readiness per loan, `how_to_get` for missing.
5. Suggestions: `/api/match-loans` with `available_documents`; LoanCard shows EMI, total payable, affordability badge, readiness, explanation; select up to 3 to compare.
6. Choose loan: `/api/profile/select-loan` → `/apply`: bank contact form (consent checkbox required) or self-visit summary PDF.

## Rules
- All API calls go through `lib/api.ts`; never call `fetch` in components directly.
- `lib/types.ts` must match `docs/API.md`; update both together.
- Base URL only from `process.env.NEXT_PUBLIC_API_URL`.
- Never compute EMI, eligibility or ranking in the frontend; display what the API returns.
- All user-facing text in simple Bangla; numbers shown with Bangla digits and `৳`.
- Show source chips on every RAG answer and `Disclaimer` on every financial screen.
- Banner text: "সর্বনিম্ন সুদের হার" with the `last_updated` date and disclaimer; never "সেরা লোন".
- Lead form: consent checkbox unchecked by default; submit disabled until checked. Do not store phone/NID in localStorage.
- Voice: `MediaRecorder` (webm/ogg), max 60 s, visible recording state, graceful fallback if mic denied.
- Handle Render cold start: loading state + retry once on network error.
- Mobile-first; large tap targets; works on low-end Android and slow 3G.
- Accessibility: labels on all inputs, `aria-live` for new chat messages.

## Commands
```bash
npm run dev
npm run build
npm run lint
npm test
```