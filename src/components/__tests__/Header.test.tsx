import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Header from "@/components/Header";

describe("Header", () => {
  it("renders the title", () => {
    render(<Header title="Zurich Customer Portal" />);
    expect(
      screen.getByText("Zurich Customer Portal")
    ).toBeInTheDocument();
  });

  it("renders the user name and avatar when provided", () => {
    render(
      <Header
        title="Zurich Customer Portal"
        userName="Jane Doe"
        userImage="https://lh3.googleusercontent.com/avatar.jpg"
      />
    );
    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Jane Doe's avatar" })).toBeInTheDocument();
  });

  it("omits the user name and avatar when not provided", () => {
    render(<Header title="Zurich Customer Portal" />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("renders arbitrary actions content, e.g. a sign-out button", () => {
    render(
      <Header
        title="Zurich Customer Portal"
        actions={<button>Sign out</button>}
      />
    );
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });
});
