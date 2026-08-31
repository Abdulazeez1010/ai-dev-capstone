"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import { EncounterToolResult } from "./EncounterToolResult";

export function PatientChat({ referralId }: { referralId: string }) {
  const { messages, sendMessage, status, stop } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: { referralId },
    }),
  });

  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPinnedToBottom, setIsPinnedToBottom] = useState(true);

  // Track whether the user is at the bottom of the scroll container.
  // Only auto-scroll if they were already there — never yank focus away
  // from a message they scrolled up to read.
  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    setIsPinnedToBottom(distanceFromBottom < 40);
  }

  useEffect(() => {
    if (isPinnedToBottom && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isPinnedToBottom]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ text: input });
    setInput("");
    setIsPinnedToBottom(true);
  }

  const isStreaming = status === "streaming" || status === "submitted";

  return (
    <div className="flex flex-col h-[600px] max-h-[80vh] border border-gray-200 rounded-lg overflow-hidden">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-3"
      >
        {messages.length === 0 && (
          <p className="text-[var(--color-muted)] text-sm">
            Ask a follow-up question about this patient&apos;s recorded history.
          </p>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                message.role === "user"
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-gray-100 text-[var(--color-ink)]"
              }`}
            >
              {message.parts.map((part, i) => {
                if (part.type === "text") {
                  return <span key={i}>{part.text}</span>;
                }
                if (part.type === "tool-getPatientEncounters") {
                  console.log("RENDERING TOOL PART IN CHAT:", part.state);
                  return <EncounterToolResult key={i} part={part} />;
                }
                return null;
              })}
            </div>
          </div>
        ))}

        {status === "submitted" && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg px-3 py-2 text-sm text-[var(--color-muted)]">
              Thinking…
            </div>
          </div>
        )}
      </div>

      {!isPinnedToBottom && (
        <button
          type="button"
          onClick={() => {
            setIsPinnedToBottom(true);
            scrollRef.current?.scrollTo({
              top: scrollRef.current.scrollHeight,
              behavior: "smooth",
            });
          }}
          className="self-center mb-2 text-xs bg-[var(--color-primary)] text-white px-3 py-1 rounded-full"
        >
          Jump to latest ↓
        </button>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex gap-2 p-3 border-t border-gray-200"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this patient…"
          disabled={isStreaming}
          className="flex-1 min-w-0 border border-gray-300 rounded-md px-3 py-2 text-sm disabled:bg-gray-50"
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={() => stop()}
            className="shrink-0 bg-[var(--color-critical)] text-white px-4 py-2 rounded-md text-sm"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="shrink-0 bg-[var(--color-primary)] text-white px-4 py-2 rounded-md text-sm disabled:opacity-40"
          >
            Send
          </button>
        )}
      </form>
    </div>
  );
}