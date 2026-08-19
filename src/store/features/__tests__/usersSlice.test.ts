import { describe, expect, it, vi, afterEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import usersReducer, {
  fetchUsers,
  hideEmail,
  revealEmail,
} from "@/store/features/usersSlice";
import type { DirectoryUser } from "@/types/user";

function makeTestStore() {
  return configureStore({ reducer: { users: usersReducer } });
}

const sampleUser: DirectoryUser = {
  id: 1,
  email: "••••@reqres.in",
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
      revealedEmails: {},
      revealingIds: [],
      visibleEmailIds: [],
    });
  });

  it("hideEmail re-masks a revealed email without forgetting it", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ email: "gary@reqres.in" }), {
            status: 200,
          })
      )
    );

    const store = makeTestStore();
    await store.dispatch(revealEmail(1));
    expect(store.getState().users.visibleEmailIds).toEqual([1]);

    store.dispatch(hideEmail(1));
    const state = store.getState().users;
    expect(state.visibleEmailIds).toEqual([]);
    // The fetched value stays cached so a re-reveal needs no new request.
    expect(state.revealedEmails[1]).toBe("gary@reqres.in");

    vi.unstubAllGlobals();
  });
});

describe("fetchUsers thunk", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("moves to succeeded and stores the (masked) users on success", async () => {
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

describe("revealEmail thunk", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("fetches /api/users/:id/email and stores the plaintext email as visible", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ email: "gary@reqres.in" }), {
          status: 200,
        })
    );
    vi.stubGlobal("fetch", fetchMock);

    const store = makeTestStore();
    await store.dispatch(revealEmail(1));

    expect(fetchMock).toHaveBeenCalledWith("/api/users/1/email");
    const state = store.getState().users;
    expect(state.revealedEmails[1]).toBe("gary@reqres.in");
    expect(state.visibleEmailIds).toEqual([1]);
    expect(state.revealingIds).toEqual([]);
  });

  it("tracks the request as in-flight while pending", () => {
    let resolveFetch!: (res: Response) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            resolveFetch = resolve;
          })
      )
    );

    const store = makeTestStore();
    const promise = store.dispatch(revealEmail(1));

    expect(store.getState().users.revealingIds).toEqual([1]);

    resolveFetch(
      new Response(JSON.stringify({ email: "gary@reqres.in" }), {
        status: 200,
      })
    );
    return promise;
  });

  it("clears the in-flight id and records an error on a non-OK response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("Not found", { status: 404 }))
    );

    const store = makeTestStore();
    await store.dispatch(revealEmail(1));

    const state = store.getState().users;
    expect(state.revealingIds).toEqual([]);
    expect(state.visibleEmailIds).toEqual([]);
    expect(state.revealedEmails[1]).toBeUndefined();
    expect(state.error).toMatch(/404/);
  });
});
