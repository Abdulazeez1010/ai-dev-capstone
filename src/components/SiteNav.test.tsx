import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteNav } from "./SiteNav";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("SiteNav", () => {
  it("renders primary navigation links", () => {
    render(<SiteNav />);

    expect(screen.getByRole("link", { name: "DigiHealth" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Clinician" })).toHaveAttribute("href", "/clinician");
  });

  it("toggles mobile menu", () => {
    render(<SiteNav />);

    const toggle = screen.getByRole("button", { name: "Toggle navigation" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("link", { name: "Register Patient" }).length).toBeGreaterThan(0);
  });
});