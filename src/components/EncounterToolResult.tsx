"use client";

import { useEffect, useState } from "react";
import type { Encounter } from "@/lib/mock-encounters";

interface EncounterToolResultProps {
  part: {
    type: string;
    state: string;
    input?: unknown;
    output?: unknown;
    errorText?: string;
  };
}

type EncounterOutput =
  | { error: true; message: string }
  | { error: false; referralId: string; encounters: Encounter[] };

export function EncounterToolResult({ part }: EncounterToolResultProps) {
  const [displayState, setDisplayState] = useState(part.state);

  // React's documented "adjust state during render" pattern: compare the
  // incoming prop to current state directly, no ref needed. Immediate
  // transitions (into a loading state) happen right away; the delayed
  // transition (into a resolved state) is handled separately below in an
  // effect, since it involves a timer, which is a real side effect.
  if (
    part.state !== displayState &&
    (part.state === "input-streaming" || part.state === "input-available")
  ) {
    setDisplayState(part.state);
  }

  useEffect(() => {
    if (part.state === "output-available" || part.state === "output-error") {
      const timeout = setTimeout(() => setDisplayState(part.state), 300);
      return () => clearTimeout(timeout);
    }
  }, [part.state]);

  if (displayState === "input-streaming" || displayState === "input-available") {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 rounded-md px-3 py-2 my-2 animate-pulse">
        <span className="inline-block w-2 h-2 rounded-full bg-blue-700" />
        Looking up patient encounter history...
      </div>
    );
  }

  if (displayState === "output-error") {
    return (
      <div className="text-sm bg-red-50 border border-red-200 text-red-700 rounded-md px-3 py-2 my-2">
        <strong>Couldn&apos;t load encounter history.</strong>
        <p className="mt-1">{part.errorText}</p>
      </div>
    );
  }

  if (displayState === "output-available" && part.output) {
    const output = part.output as EncounterOutput;

    if (output.error) {
      return (
        <div className="text-sm bg-red-50 border border-red-200 text-red-700 rounded-md px-3 py-2 my-2">
          <strong>Couldn&apos;t load encounter history.</strong>
          <p className="mt-1">{output.message}</p>
        </div>
      );
    }

    const { encounters } = output;
    return (
      <div className="my-2 border border-gray-200 rounded-md overflow-hidden">
        <div className="bg-blue-50 px-3 py-2 text-xs font-medium text-blue-900">
          Encounter history ({encounters.length} record{encounters.length !== 1 ? "s" : ""})
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-[var(--color-muted)]">
              <th className="px-3 py-1.5 font-medium">Date</th>
              <th className="px-3 py-1.5 font-medium">Diagnosis</th>
              <th className="px-3 py-1.5 font-medium">Treatment</th>
            </tr>
          </thead>
          <tbody>
            {encounters.map((e, i) => (
              <tr key={i} className="border-b border-gray-100 last:border-0">
                <td className="px-3 py-1.5 whitespace-nowrap">{e.date}</td>
                <td className="px-3 py-1.5">{e.diagnosis}</td>
                <td className="px-3 py-1.5">{e.treatment}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="text-xs text-[var(--color-muted)] italic my-1">
      (unhandled tool state: {displayState})
    </div>
  );
}