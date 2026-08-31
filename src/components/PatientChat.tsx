"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import { EncounterToolResult } from "./EncounterToolResult";

const EXAMPLE_QUESTIONS = [
  "What's this patient's history?",
  "Have they had malaria before?",
  "What was their last treatment?",
];

function ThinkingSkeleton() {
  return (
    <div className="flex justify-start">
      <div className="bg-gray-100 rounded-lg px-3 py-2 max-w-[80%] w-40 space-y-1.5">
        <div className="h-2.5 bg-gray-300 rounded animate-pulse w-full" />
        <div className="h-2.5 bg-gray-300 rounded animate-pulse w-2/3" />
      </div>
    </div>
  );
}

export function PatientChat({ referralId }: { referralId: string }) {
  const { messages, sendMessage, status, stop, error, regenerate } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat", body: { referralId } }),
  });

  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPinnedToBottom, setIsPinnedToBottom] = useState(true);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    setIsPinnedToBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 40);
  }

  useEffect(() => {
    if (isPinnedToBottom && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isPinnedToBottom]);

  function submit(text: string) {
    if (!text.trim()) return;
    sendMessage({ text });
    setInput("");
    setIsPinnedToBottom(true);
  }

  const isStreaming = status === "streaming" || status === "submitted";

  return (
    <div className="flex flex-col h-[min(60vh,480px)] min-h-[320px] border border-gray-200 rounded-lg overflow-hidden">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-label="Patient history chat messages"
        className="flex-1 overflow-y-auto p-4 space-y-3"
      >
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-gray-500 text-sm">
              Ask a follow-up question about this patient&apos;s recorded history.
            </p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => submit(q)}
                  className="text-xs bg-blue-50 text-blue-900 border border-blue-200 rounded-full px-3 py-1.5"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${message.role === "user" ? "bg-blue-900 text-white" : "bg-gray-100 text-gray-900"}`}>
              {message.parts.map((part, i) => {
                if (part.type === "text") return <span key={i}>{part.text}</span>;
                if (part.type === "tool-getPatientEncounters") return <EncounterToolResult key={i} part={part} />;
                return null;
              })}
            </div>
          </div>
        ))}

        {status === "submitted" && <ThinkingSkeleton />}
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 bg-red-50 border-t border-red-200 text-sm text-red-700 px-3 py-2">
          <span>Something went wrong sending that message.</span>
          <button type="button" onClick={() => regenerate()} className="shrink-0 bg-white border border-red-300 text-red-700 px-3 py-1 rounded-md text-xs font-medium">
            Retry
          </button>
        </div>
      )}

      {!isPinnedToBottom && (
        <button
          type="button"
          onClick={() => { setIsPinnedToBottom(true); scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }}
          className="self-center mb-2 text-xs bg-blue-900 text-white px-3 py-1 rounded-full"
        >
          Jump to latest ↓
        </button>
      )}

      <form onSubmit={(e) => { e.preventDefault(); submit(input); }} className="flex gap-2 p-3 border-t border-gray-200">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this patient…"
          aria-label="Ask about this patient"
          disabled={isStreaming}
          className="flex-1 min-w-0 border border-gray-300 rounded-md px-3 py-2 text-sm disabled:bg-gray-50"
        />
        {isStreaming ? (
          <button type="button" onClick={() => stop()} className="shrink-0 bg-red-700 text-white px-4 py-2 rounded-md text-sm">Stop</button>
        ) : (
          <button type="submit" disabled={!input.trim()} className="shrink-0 bg-blue-900 text-white px-4 py-2 rounded-md text-sm disabled:opacity-40">Send</button>
        )}
      </form>
    </div>
  );
}