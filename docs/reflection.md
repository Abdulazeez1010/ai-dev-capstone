
# FE-12 Reflection — DigiHealth Capstone

## What was hardest, and why?

The hardest part was making AI tool-calling reliable end-to-end — not the UI. Groq model availability varied by account, some models didn't support custom tools, and fast tool resolution meant loading states sometimes never painted a frame. Debugging required reading SDK behavior (thrown errors become generic strings) and adding structured error returns instead.

## What would I do differently next time?

I'd set up Vitest and one component test in week 1, not week 8. I'd also pick the LLM provider earlier with a explicit "tool calling works on this account" checklist before building the UI around streaming states.

## One thing that surprised me

How much of "AI integration" is actually plumbing: binding patient context server-side, windowing history, stripping unsupported message parts, and designing error shapes the UI can render — the prompt is maybe 20% of the work.
