# DigiHealth — AI-Enhanced Patient Records Assistant (FE-12 Capstone)

**Live app:** https://ai-dev-capstone-rose.vercel.app/clinician/referrals/1  
**Repo:** https://github.com/Abdulazeez1010/ai-dev-capstone

## Project brief

DigiHealth helps clinicians in under-connected health systems quickly recall a patient's recorded history during referral follow-up. Instead of scrolling raw records or relying on memory, a clinician opens a referral and asks natural-language questions ("Have they had malaria before?") grounded in structured encounter data via a server-side tool call — not free-form guessing. I chose this because it solves a real workflow gap from weeks FE-06–FE-08: AI as a records-recall aid with visible source data, not a generic chatbot.

## Quick start

```bash
git clone https://github.com/Abdulazeez1010/ai-dev-capstone.git
cd ai-dev-capstone
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000/clinician/referrals/1

(Add your `GROQ_API_KEY` to `.env.local` after copying from `.env.example`.)

## Architecture overview

| Path | Role |
|------|------|
| `src/app/clinician/referrals/[id]/page.tsx` | Referral detail page; mounts chat for one patient |
| `src/components/PatientChat.tsx` | Streaming chat UI, empty/error/loading states |
| `src/components/EncounterToolResult.tsx` | Renders tool-call results (loading, table, errors) |
| `src/app/api/chat/route.ts` | Server route: streams LLM response, binds referral ID |
| `src/lib/ai-config.ts` | Model, system prompt, `getPatientEncounters` tool |
| `src/lib/mock-encounters.ts` | Mock encounter datastore (until real DB) |
| `src/app/api/health/route.ts` | Health check for deployment monitoring |

## AI integration

- **Model:** Groq `qwen/qwen3.6-27b` via Vercel AI SDK (substitute for Claude — see `ai-config.ts` for rationale)
- **Why not just a chatbot:** The model must call `getPatientEncounters` before answering history questions. The referral ID is bound server-side from the route — the model cannot guess a patient ID.
- **System prompt:** Records-recall only — no diagnosis, no invented facts (`PATIENT_QA_SYSTEM_PROMPT` in `ai-config.ts`)
- **Resilience:** Tool returns `{ error, message }` instead of throwing; history windowed to 10 turns; non-text parts stripped before replay

## Testing

```bash
npm test
npm run test:coverage
```

**Coverage:** `EncounterToolResult`, `PatientChat`, `SiteNav` (3/6 components = 50%)

**Evidence:** 10 tests passing — see terminal output or `coverage/` report after running `npm run test:coverage`.

## Performance & accessibility audit

| Audit | Score / Result |
|-------|----------------|
| Lighthouse Performance (mobile) | 63 |
| Lighthouse Accessibility (mobile) | 100 |
| axe DevTools | 0 violations |

**Improvement from audit:** Added `aria-label` on chat input and `role="log" aria-live="polite"` on the message container.

**Audit evidence:** Add screenshots to `docs/audit/` after you run the scans.

## Known limitations & future improvements

- Mock encounter data only (no real database)
- Tool result table always renders for traceability (even when user asks for summary only)
- Single-model provider (Groq); would evaluate Llama/Claude for production NDPA alignment
- No auth — clinician role is simulated via routing only

## Deployment & operations

See [docs/deployment-checklist.md](docs/deployment-checklist.md).

**Rollback:** Promote previous Vercel deployment or revert commit on `main`.

## Reflection

See [docs/reflection.md](docs/reflection.md).

## License

MIT — see [LICENSE](LICENSE).
