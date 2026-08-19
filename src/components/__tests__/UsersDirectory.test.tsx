import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import usersReducer from "@/store/features/usersSlice";
import UsersDirectory from "@/components/UsersDirectory";
import type { DirectoryUser } from "@/types/user";

const users: DirectoryUser[] = [
  {
    id: 1,
    email: "••••@reqres.in",
    first_name: "Gary",
    last_name: "Smith",
    avatar: "https://reqres.in/img/faces/1-image.jpg",
  },
  {
    id: 2,
    email: "••••••••••••@reqres.in",
    first_name: "Janet",
    last_name: "Weaver",
    avatar: "https://reqres.in/img/faces/2-image.jpg",
  },
];

function renderWithStore(ui: React.ReactElement) {
  const store = configureStore({ reducer: { users: usersReducer } });
  return render(<Provider store={store}>{ui}</Provider>);
}

describe("UsersDirectory", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders a row per user, without fetching (data arrives via props)", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    renderWithStore(<UsersDirectory users={users} error={null} />);

    expect(screen.getByText("Gary Smith")).toBeInTheDocument();
    expect(screen.getByText("Janet Weaver")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the empty-directory message when there are no users", () => {
    renderWithStore(<UsersDirectory users={[]} error={null} />);
    expect(
      screen.getByText(/No users match first name starting with/)
    ).toBeInTheDocument();
  });

  it("shows the error message instead of the list when loading failed", () => {
    renderWithStore(
      <UsersDirectory users={[]} error="Failed to load users" />
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Failed to load users"
    );
  });
});
