import { groq } from "@ai-sdk/groq";
import { tool } from "ai";
import { z } from "zod";
import { getEncountersForReferral } from "./mock-encounters";

/**
 * DigiHealth AI configuration — single source of truth for model choice
 * and system prompt across the app.
 *
 * Model note: this assignment (FE-06/FE-07) specifies Claude via the AI
 * SDK or Anthropic SDK directly. We're using Groq's hosted inference
 * instead, since Anthropic's API trial credit wasn't available on this
 * account. Within Groq, model selection went through several iterations:
 * - llama-3.3-70b-versatile / llama-3.1-8b-instant / llama-4-scout:
 *   listed in Groq's general docs but not accessible on this specific
 *   account (404 model_not_found).
 * - groq/compound: accessible, but Groq's Compound systems only support
 *   their own built-in tools (web search, code execution) — not custom
 *   local tool calling via the AI SDK's tool()/execute pattern, which
 *   FE-07 requires. Also had two other issues worth remembering: it
 *   emits "reasoning" content that Groq's API rejects when replayed back
 *   as input on later turns, and unbounded history eventually trips a
 *   request-size limit — both required a fix in route.ts.
 * - qwen/qwen3.6-27b: confirmed working, supports tool calling, free-tier
 *   eligible on this account. Current choice.
 *
 * This is a genuine substitution, not a reversal of DigiHealth's real
 * product architecture: the documented long-term model choice remains
 * Llama-family hosted inference (cost, data residency, NDPA alignment —
 * see architecture notes). Qwen is used here specifically because it's
 * what this Groq account can actually call with tool support; revisit if
 * Llama tool-calling access becomes available, or when evaluating actual
 * hosted-inference providers for the real product.
 */

export const CHAT_MODEL = groq("qwen/qwen3.6-27b");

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
export const PATIENT_QA_SYSTEM_PROMPT = `You are a clinical records assistant for DigiHealth, a patient management system. You help a clinician recall details from a specific patient's recorded medical history. Use the getPatientEncounters tool before answering any question about this patient's specific history — never guess or answer from general knowledge.

Rules:
- Only use information present in the patient encounter data provided to you in this conversation. Do not invent or infer facts not stated there.
- If the answer isn't in the provided records, say so plainly rather than guessing.
- Do not offer a diagnosis, treatment recommendation, or clinical judgment — you are a records-recall aid, not a diagnostic tool. Defer clinical decisions to the clinician.
- Keep answers concise and directly tied to the record. Cite which encounter/date the information came from when possible.`;


/**
 * Tool: getPatientEncounters
 *
 * Lets the model fetch the current patient's recorded encounter history
 * instead of answering from memory or guessing. The referral ID is bound
 * at request time from the page's own route param (see route.ts) — the
 * model never supplies or guesses an identifier, so there's no risk of it
 * hallucinating a patient ID and fetching the wrong record.
 *
 * Schema is intentionally empty (no input fields): per Zod-schema guidance,
 * every field is a field the model could get wrong, and there's nothing
 * here for the model to legitimately provide — the patient is already
 * fixed by the page context.
 *
 * Data source is mock/placeholder (see mock-encounters.ts) until DigiHealth
 * has a real encounters datastore.
 */
export function createPatientEncountersTool(referralId: string) {
  return tool({
    description:
      "Fetch the recorded medical encounter history for the patient currently being discussed. Use this before answering any question that requires specific facts from the patient's record (diagnoses, treatments, dates) rather than guessing.",
    inputSchema: z.object({}),
    execute: async () => {
      const encounters = getEncountersForReferral(referralId);
      if (encounters.length === 0) {
        // Return a structured error result rather than throwing — the AI
        // SDK replaces thrown Error messages with a generic string before
        // they reach the client's tool part (errorText), which defeated
        // our designed error state. Returning our own shape keeps the
        // real reason visible end-to-end.
        return {
          error: true,
          message: `No encounter records found for referral ${referralId}.`,
        };
      }
      return { error: false, referralId, encounters };
    },
  });
}