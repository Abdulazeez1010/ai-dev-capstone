# ai-dev-capstone

This is the AI-Dev capstone project repo for DigiHealth — a Digital
Patient Management System for tiered, under-connected health systems,
starting in Nigeria.

## Status

Active build, internship track assignments (FE-04 through FE-07 complete
as of this writing). Scaffolded Next.js app with routed placeholder
screens, a streaming AI chat interface for clinician follow-up questions
grounded in patient encounter data via a server-side tool call. See
[CLAUDE.md](CLAUDE.md) for stack and conventions, and the AI Tool section
below for the current tool contract.

## License

This project is licensed under the [MIT License](LICENSE).

## AI Tool: getPatientEncounters

**Purpose:** Lets the chat assistant fetch a patient's recorded encounter
history instead of answering from memory or guessing, grounding responses
in actual (currently mock) clinical data.

**Input schema:** none (empty object). The referral/patient ID is bound
from the page's own route context at request time, not supplied by the
model — this prevents the model from guessing or hallucinating a patient
identifier and fetching the wrong record.

**Return shape (success):**
```ts
{ error: false, referralId: string, encounters: Encounter[] }
```
where `Encounter` is `{ date: string, diagnosis: string, treatment: string, clinician: string }`.

**Return shape (no data found):**
```ts
{ error: true, message: string }
```
Returned as a structured value rather than thrown — the AI SDK replaces
thrown `Error` messages with a generic string ("An error occurred.")
before they reach the client's tool part, which defeated a designed,
specific error state during testing. Returning our own error shape keeps
the real reason visible end-to-end.

**Data source:** mock data (`src/lib/mock-encounters.ts`), keyed by
referral ID, standing in for a real encounters datastore.

**Known limitation:** the tool result table renders unconditionally
whenever the tool executes, regardless of how the question was phrased
(e.g. asking for "just a summary" still shows the full table). This is
intentional for clinical traceability — the underlying source data is
always visible alongside any AI-generated prose, not hidden behind
model-controlled formatting choices.

**Debugging notes worth keeping:**
- The four tool-part states (`input-streaming`, `input-available`,
  `output-available`, `output-error`) can resolve within a single
  JavaScript tick for a fast, zero-argument tool call, and React can
  batch that into one paint — meaning a loading state can execute in the
  component but never actually render a visible frame. Fixed with a
  deliberate minimum display delay before transitioning out of the
  loading state.
- CSS custom properties (`var(--color-*)`, defined via Tailwind v4's
  `@theme`) silently failed to resolve to a visible color in this
  component's render context, making text invisible despite correct DOM
  structure and correct state logic. Switched to hardcoded Tailwind
  color classes in this component as a pragmatic fix; worth auditing
  other components using the same tokens.
- Model access on Groq is account-specific, not just documentation-
  accurate — several models listed in Groq's general docs
  (`llama-3.3-70b-versatile`, `llama-3.1-8b-instant`,
  `meta-llama/llama-4-scout-17b-16e-instruct`) returned `model_not_found`
  on this account. `groq/compound` was accessible but doesn't support
  custom tool calling at all (only Groq's own built-in tools). Settled on
  `qwen/qwen3.6-27b`, confirmed via direct testing against the Groq
  Playground's actual account-specific model list.
