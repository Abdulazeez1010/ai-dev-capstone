import { streamText, convertToModelMessages, type UIMessage } from "ai";
import { CHAT_MODEL, PATIENT_QA_SYSTEM_PROMPT, createPatientEncountersTool } from "@/lib/ai-config";

export const maxDuration = 30;

// Cap how many recent messages get sent to the model. The UI keeps the
// full conversation for display; only a recent window goes to the model,
// which also protects against unbounded request-size growth (see below).
const MAX_HISTORY_MESSAGES = 10;

export async function POST(req: Request) {
  const { messages, referralId }: { messages: UIMessage[]; referralId: string } =
    await req.json();

  // groq/compound emits reasoning parts that Groq's API rejects as
  // replayed input — strip everything except text before sending history
  // back. Also window the history: this model can produce unusually large
  // content (it's agentic — internal tool calls, etc.), and resending the
  // full unbounded conversation every turn eventually trips Groq's request
  // size limit ("Request Entity Too Large"), typically after several turns.
  const recentMessages = messages.slice(-MAX_HISTORY_MESSAGES);
  const textOnlyMessages = recentMessages.map((m) => ({
    ...m,
    parts: m.parts.filter((p) => p.type === "text"),
  }));

  const result = streamText({
    model: CHAT_MODEL,
    system: PATIENT_QA_SYSTEM_PROMPT,
    messages: await convertToModelMessages(textOnlyMessages),
    tools: {
      getPatientEncounters: createPatientEncountersTool(referralId),
    },
  });

  return result.toUIMessageStreamResponse();
}