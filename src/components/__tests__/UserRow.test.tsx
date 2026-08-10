import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import usersReducer from "@/store/features/usersSlice";
import UserRow from "@/components/UserRow";
import type { DirectoryUser } from "@/types/user";

const user: DirectoryUser = {
  id: 1,
  email: "janet.weaver@reqres.in",
  first_name: "Janet",
  last_name: "Weaver",
  avatar: "https://reqres.in/img/faces/2-image.jpg",
};

function renderWithStore(ui: React.ReactElement) {
  const store = configureStore({ reducer: { users: usersReducer } });
  return render(<Provider store={store}>{ui}</Provider>);
}

describe("UserRow", () => {
  it("masks the email by default", () => {
    renderWithStore(<UserRow user={user} />);
    expect(screen.getByText("••••••••••••@reqres.in")).toBeInTheDocument();
    expect(screen.queryByText(user.email)).not.toBeInTheDocument();
  });

  it("reveals the plain email on click, and re-masks on a second click", async () => {
    const testUser = userEvent.setup();
    renderWithStore(<UserRow user={user} />);

    const toggle = screen.getByRole("button", { name: "Show email" });
    await testUser.click(toggle);

    expect(screen.getByText(user.email)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hide email" })).toBeInTheDocument();

    await testUser.click(screen.getByRole("button", { name: "Hide email" }));
    expect(screen.getByText("••••••••••••@reqres.in")).toBeInTheDocument();
  });

  it("renders the user's full name", () => {
    renderWithStore(<UserRow user={user} />);
    expect(screen.getByText("Janet Weaver")).toBeInTheDocument();
  });
});
