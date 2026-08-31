# DigiHealth — FE-12 Deployment Checklist

**App:** DigiHealth capstone (patient Q&A chat for clinicians)  
**Production URL:** https://ai-dev-capstone-rose.vercel.app/ 
**Repo:** https://github.com/Abdulazeez1010/ai-dev-capstone  
**Date:** 2026-08-31  
**Signed off by:** Abdulazeez

## Pre-deploy

- [x] `npm run build` passes locally
- [x] `npm test` passes
- [x] `GROQ_API_KEY` set in Vercel project env (not committed)
- [x] `.env.local` in `.gitignore`
- [x] Health endpoint reachable: `/api/health` and `/health`

## Deploy

- [x] Connected GitHub repo to Vercel
- [x] Production branch: `main` (or `fe-12-ship-it` merged to main)
- [x] Build command: `npm run build`
- [x] Output: Next.js default
- [x] Verified live URL loads `/clinician/referrals/1`
- [x] Verified chat POST to `/api/chat` returns 200

## Post-deploy smoke test

- [x] Empty state + example questions visible
- [x] Ask "What's this patient's history?" → tool table + answer
- [x] Error retry banner works (test by temporarily invalidating API key, then restore)
- [x] Mobile nav toggle works
- [] Lighthouse mobile ≥85

## How it fails safely

- Chat API errors → red banner + Retry (no silent failure)
- Tool fetch with no records → structured error message in UI (not a crash)
- Missing `GROQ_API_KEY` → API route fails; user sees chat error state
- Health page surfaces API status for ops check

## Rollback plan

1. Vercel → Deployments → select last known-good deployment → **Promote to Production**
2. Or: revert commit on `main`, push — Vercel auto-redeploys
3. Monitor: `/health` page + Vercel deployment logs

## Monitoring (minimal)

- Vercel deployment notifications (email)
- Manual smoke test after each deploy
- `/api/health` for uptime checks