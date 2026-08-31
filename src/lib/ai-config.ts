import { groq } from "@ai-sdk/groq";

/**
 * DigiHealth AI configuration — single source of truth for model choice
 * and system prompt across the app.
 *
// Model note: this assignment specifies Claude via the AI SDK. We're using
// Groq instead because Anthropic's trial credit wasn't available on this
// account. DigiHealth's real, documented model choice is Llama via hosted
// inference (see architecture notes) — however, this specific Groq account
// doesn't currently expose a Llama chat-completion model (only Prompt Guard
// classifiers), confirmed via the Groq Playground. Using `groq/compound`
// here to demonstrate the streaming pattern; revisit the model choice if/
// when Llama chat access becomes available on this account.
 */

export const CHAT_MODEL = groq("groq/compound");

/**
 * System prompt for the "Ask about this patient" follow-up-question
 * feature (extends Feature 6 — Llama-Based Records Summarizer).
 *
 * Scope: this assistant answers clinician follow-up questions about ONE
 * specific patient's already-summarized encounter history. It must not:
 * - invent facts not present in the provided encounter data
 * - offer a diagnosis or treatment recommendation (clinical judgment
 *   stays with the clinician; this is a records-recall aid, not a
 *   diagnostic tool)
 * - answer questions about any patient other than the one in context
 */
export const PATIENT_QA_SYSTEM_PROMPT = `You are a clinical records assistant for DigiHealth, a patient management system. You help a clinician recall details from a specific patient's recorded medical history.

Rules:
- Only use information present in the patient encounter data provided to you in this conversation. Do not invent or infer facts not stated there.
- If the answer isn't in the provided records, say so plainly rather than guessing.
- Do not offer a diagnosis, treatment recommendation, or clinical judgment — you are a records-recall aid, not a diagnostic tool. Defer clinical decisions to the clinician.
- Keep answers concise and directly tied to the record. Cite which encounter/date the information came from when possible.`;