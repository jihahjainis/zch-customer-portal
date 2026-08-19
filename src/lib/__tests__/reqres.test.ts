import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import type { ReqResUser, ReqResUsersResponse } from "@/types/user";
import {
  getAllReqResUsers,
  getFilteredDirectoryUsers,
  getMaskedDirectoryUsers,
  getReqResUserById,
  matchesDirectoryFilter,
} from "@/lib/reqres";

function makeUser(overrides: Partial<ReqResUser>): ReqResUser {
  return {
    id: 1,
    email: "test@reqres.in",
    first_name: "Test",
    last_name: "User",
    avatar: "https://reqres.in/img/faces/1-image.jpg",
    ...overrides,
  };
}

function makePage(
  page: number,
  total_pages: number,
  data: ReqResUser[]
): ReqResUsersResponse {
  return { page, per_page: 6, total: total_pages * 6, total_pages, data };
}

describe("matchesDirectoryFilter", () => {
  it("keeps users whose first name starts with G", () => {
    expect(
      matchesDirectoryFilter(makeUser({ first_name: "George", last_name: "Bluth" }))
    ).toBe(true);
  });

  it("keeps users whose last name starts with W", () => {
    expect(
      matchesDirectoryFilter(makeUser({ first_name: "Janet", last_name: "Weaver" }))
    ).toBe(true);
  });

  it("is case-insensitive", () => {
    expect(
      matchesDirectoryFilter(makeUser({ first_name: "gary", last_name: "smith" }))
    ).toBe(true);
  });

  it("excludes users matching neither rule", () => {
    expect(
      matchesDirectoryFilter(makeUser({ first_name: "Emma", last_name: "Holt" }))
    ).toBe(false);
  });
});

describe("getAllReqResUsers / getFilteredDirectoryUsers", () => {
  beforeEach(() => {
    process.env.REQRES_API_KEY = "test-key";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.REQRES_API_KEY;
  });

  it("traverses every page and combines the results", async () => {
    const page1 = makePage(1, 3, [makeUser({ id: 1, first_name: "Gary" })]);
    const page2 = makePage(2, 3, [makeUser({ id: 2, first_name: "Ann" })]);
    const page3 = makePage(3, 3, [makeUser({ id: 3, last_name: "Watson" })]);

    const fetchMock = vi.fn(async (url: string) => {
      const page = new URL(url).searchParams.get("page");
      const body = { "1": page1, "2": page2, "3": page3 }[page ?? "1"];
      return new Response(JSON.stringify(body), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const users = await getAllReqResUsers();

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(users.map((u) => u.id)).toEqual([1, 2, 3]);
  });

  it("sends the API key header on every request", async () => {
    const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(
      async () => new Response(JSON.stringify(makePage(1, 1, [])), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    await getAllReqResUsers();

    const [, init] = fetchMock.mock.calls[0];
    expect(init?.headers).toMatchObject({
      "x-api-key": "test-key",
    });
  });

  it("throws a descriptive error on a non-OK response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 500 }))
    );

    await expect(getAllReqResUsers()).rejects.toThrow(/reqres\.in request failed/);
  });

  it("filters the combined pages down to the directory rule", async () => {
    const page1 = makePage(1, 2, [
      makeUser({ id: 1, first_name: "Gary", last_name: "Smith" }),
      makeUser({ id: 2, first_name: "Ann", last_name: "Lee" }),
    ]);
    const page2 = makePage(2, 2, [
      makeUser({ id: 3, first_name: "Bob", last_name: "Watson" }),
    ]);

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const page = new URL(url).searchParams.get("page");
        return new Response(JSON.stringify(page === "1" ? page1 : page2), {
          status: 200,
        });
      })
    );

    const filtered = await getFilteredDirectoryUsers();

    expect(filtered.map((u) => u.id)).toEqual([1, 3]);
  });
});

describe("getMaskedDirectoryUsers", () => {
  beforeEach(() => {
    process.env.REQRES_API_KEY = "test-key";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.REQRES_API_KEY;
  });

  it("filters the directory and masks every remaining email", async () => {
    const page1 = makePage(1, 1, [
      makeUser({ id: 1, email: "gary.smith@reqres.in", first_name: "Gary", last_name: "Smith" }),
      makeUser({ id: 2, email: "ann.lee@reqres.in", first_name: "Ann", last_name: "Lee" }),
    ]);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(page1), { status: 200 }))
    );

    const users = await getMaskedDirectoryUsers();

    expect(users).toEqual([
      expect.objectContaining({ id: 1, email: "••••••••••@reqres.in" }),
    ]);
  });
});

describe("getReqResUserById", () => {
  beforeEach(() => {
    process.env.REQRES_API_KEY = "test-key";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.REQRES_API_KEY;
  });

  it("returns the user on success", async () => {
    const user = makeUser({ id: 7, email: "george.bluth@reqres.in" });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ data: user }), { status: 200 }))
    );

    await expect(getReqResUserById(7)).resolves.toEqual(user);
  });

  it("requests the single-user endpoint with the API key header, without caching", async () => {
    const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(
      async () =>
        new Response(JSON.stringify({ data: makeUser({ id: 7 }) }), {
          status: 200,
        })
    );
    vi.stubGlobal("fetch", fetchMock);

    await getReqResUserById(7);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://reqres.in/api/users/7");
    expect(init?.headers).toMatchObject({ "x-api-key": "test-key" });
    expect(init?.cache).toBe("no-store");
  });

  it("returns null for a 404", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("not found", { status: 404 }))
    );

    await expect(getReqResUserById(999)).resolves.toBeNull();
  });

  it("throws a descriptive error on another non-OK response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 500 }))
    );

    await expect(getReqResUserById(7)).rejects.toThrow(
      /reqres\.in request failed for user 7/
    );
  });
});
