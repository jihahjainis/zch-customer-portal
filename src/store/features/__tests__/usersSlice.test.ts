import { describe, expect, it, vi, afterEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import usersReducer, {
  fetchUsers,
  toggleEmailRevealed,
} from "@/store/features/usersSlice";
import type { DirectoryUser } from "@/types/user";

function makeTestStore() {
  return configureStore({ reducer: { users: usersReducer } });
}

const sampleUser: DirectoryUser = {
  id: 1,
  email: "gary@reqres.in",
  first_name: "Gary",
  last_name: "Smith",
  avatar: "https://reqres.in/img/faces/1-image.jpg",
};

describe("usersSlice reducer", () => {
  it("has the expected initial state", () => {
    const store = makeTestStore();
    expect(store.getState().users).toEqual({
      items: [],
      status: "idle",
      error: null,
      revealedEmailIds: [],
    });
  });

  it("toggles a user's email into and out of the revealed set", () => {
    const store = makeTestStore();

    store.dispatch(toggleEmailRevealed(1));
    expect(store.getState().users.revealedEmailIds).toEqual([1]);

    store.dispatch(toggleEmailRevealed(1));
    expect(store.getState().users.revealedEmailIds).toEqual([]);
  });

  it("tracks multiple revealed users independently", () => {
    const store = makeTestStore();

    store.dispatch(toggleEmailRevealed(1));
    store.dispatch(toggleEmailRevealed(2));
    expect(store.getState().users.revealedEmailIds).toEqual([1, 2]);

    store.dispatch(toggleEmailRevealed(1));
    expect(store.getState().users.revealedEmailIds).toEqual([2]);
  });
});

describe("fetchUsers thunk", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("moves to succeeded and stores the users on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ users: [sampleUser] }), { status: 200 })
      )
    );

    const store = makeTestStore();
    await store.dispatch(fetchUsers());

    const state = store.getState().users;
    expect(state.status).toBe("succeeded");
    expect(state.items).toEqual([sampleUser]);
    expect(state.error).toBeNull();
  });

  it("moves to failed and records an error on a non-OK response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("Unauthorized", { status: 401 }))
    );

    const store = makeTestStore();
    await store.dispatch(fetchUsers());

    const state = store.getState().users;
    expect(state.status).toBe("failed");
    expect(state.error).toMatch(/401/);
    expect(state.items).toEqual([]);
  });
});
