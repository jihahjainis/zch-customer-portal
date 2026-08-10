import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "@/components/Footer";

describe("Footer", () => {
  it("renders the company name and given year", () => {
    render(<Footer companyName="Zurich Insurance" year={2026} />);
    expect(screen.getByText(/© 2026 Zurich Insurance/)).toBeInTheDocument();
  });

  it("defaults to the current year when none is given", () => {
    render(<Footer companyName="Zurich Insurance" />);
    const currentYear = new Date().getFullYear();
    expect(
      screen.getByText(new RegExp(`© ${currentYear} Zurich Insurance`))
    ).toBeInTheDocument();
  });

  it("renders configured links", () => {
    render(
      <Footer
        companyName="Zurich Insurance"
        links={[
          { label: "Privacy", href: "/privacy" },
          { label: "Terms", href: "/terms" },
        ]}
      />
    );
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute(
      "href",
      "/privacy"
    );
    expect(screen.getByRole("link", { name: "Terms" })).toHaveAttribute(
      "href",
      "/terms"
    );
  });

  it("renders no nav when no links are given", () => {
    render(<Footer companyName="Zurich Insurance" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
