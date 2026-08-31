import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EncounterToolResult } from "./EncounterToolResult";

describe("EncounterToolResult", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it("shows loading state while the tool is resolving", () => {
    render(
      <EncounterToolResult
        part={{ type: "tool-getPatientEncounters", state: "input-available" }}
      />
    );

    expect(
      screen.getByText(/Looking up patient encounter history/i)
    ).toBeInTheDocument();
  });

  it("shows API error text", () => {
    render(
      <EncounterToolResult
        part={{
          type: "tool-getPatientEncounters",
          state: "output-error",
          errorText: "Network timeout",
        }}
      />
    );

    expect(screen.getByText(/Couldn't load encounter history/i)).toBeInTheDocument();
    expect(screen.getByText("Network timeout")).toBeInTheDocument();
  });

  it("renders encounter table on success", () => {
    render(
      <EncounterToolResult
        part={{
          type: "tool-getPatientEncounters",
          state: "output-available",
          output: {
            error: false,
            referralId: "1",
            encounters: [
              {
                date: "2026-03-12",
                diagnosis: "Malaria (confirmed via RDT)",
                treatment: "Artemether-lumefantrine",
                clinician: "Dr. Adeyemi",
              },
            ],
          },
        }}
      />
    );

    expect(screen.getByText("Encounter history (1 record)")).toBeInTheDocument();
    expect(screen.getByText("Malaria (confirmed via RDT)")).toBeInTheDocument();
  });

  it("shows structured error when no records exist", () => {
    render(
      <EncounterToolResult
        part={{
          type: "tool-getPatientEncounters",
          state: "output-available",
          output: { error: true, message: "No encounter records found for referral 99." },
        }}
      />
    );

    expect(screen.getByText("No encounter records found for referral 99.")).toBeInTheDocument();
  });
});