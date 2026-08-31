import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PatientChat } from "./PatientChat";

const mocks = vi.hoisted(() => ({
  sendMessage: vi.fn(),
  mockError: undefined as Error | undefined,
}));

vi.mock("@ai-sdk/react", () => ({
  useChat: () => ({
    messages: [],
    sendMessage: mocks.sendMessage,
    status: "ready",
    stop: vi.fn(),
    error: mocks.mockError,
    regenerate: vi.fn(),
  }),
}));

vi.mock("ai", () => ({
  DefaultChatTransport: vi.fn(),
}));

describe("PatientChat", () => {
  afterEach(() => {
    mocks.sendMessage.mockClear();
    mocks.mockError = undefined;
  });

  it("shows empty state with starter questions", () => {
    render(<PatientChat referralId="1" />);

    expect(
      screen.getByText(/Ask a follow-up question about this patient's recorded history/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /What's this patient's history/i })
    ).toBeInTheDocument();
  });

  it("disables Send when input is empty", () => {
    render(<PatientChat referralId="1" />);
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("calls sendMessage when an example question is clicked", () => {
    render(<PatientChat referralId="1" />);

    fireEvent.click(
      screen.getByRole("button", { name: /Have they had malaria before/i })
    );

    expect(mocks.sendMessage).toHaveBeenCalledWith({
      text: "Have they had malaria before?",
    });
  });

  it("shows retry banner on error", () => {
    mocks.mockError = new Error("fail");
    render(<PatientChat referralId="1" />);

    expect(
      screen.getByText(/Something went wrong sending that message/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });
});