import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import usersReducer from "@/store/features/usersSlice";
import UserRow from "@/components/UserRow";
import type { DirectoryUser } from "@/types/user";

// user.email is already masked here, mirroring what /api/users now sends.
const user: DirectoryUser = {
  id: 1,
  email: "••••••••••••@reqres.in",
  first_name: "Janet",
  last_name: "Weaver",
  avatar: "https://reqres.in/img/faces/2-image.jpg",
};

const plainEmail = "janet.weaver@reqres.in";

function renderWithStore(ui: React.ReactElement) {
  const store = configureStore({ reducer: { users: usersReducer } });
  return render(<Provider store={store}>{ui}</Provider>);
}

describe("UserRow", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows the (already masked) email by default, without ever fetching", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    renderWithStore(<UserRow user={user} />);

    expect(screen.getByText(user.email)).toBeInTheDocument();
    expect(screen.queryByText(plainEmail)).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches and reveals the plain email on click, and re-masks on a second click without refetching", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ email: plainEmail }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    const testUser = userEvent.setup();
    renderWithStore(<UserRow user={user} />);

    const toggle = screen.getByRole("button", { name: "Show email" });
    await testUser.click(toggle);

    expect(fetchMock).toHaveBeenCalledWith("/api/users/1/email");
    expect(screen.getByText(plainEmail)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hide email" })).toBeInTheDocument();

    await testUser.click(screen.getByRole("button", { name: "Hide email" }));
    expect(screen.getByText(user.email)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("renders the user's full name", () => {
    vi.stubGlobal("fetch", vi.fn());
    renderWithStore(<UserRow user={user} />);
    expect(screen.getByText("Janet Weaver")).toBeInTheDocument();
  });
});
