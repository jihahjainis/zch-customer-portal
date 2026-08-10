import "server-only";

import type { ReqResUser, ReqResUsersResponse } from "@/types/user";

/**
 * Server-only data layer for the reqres.in directory.
 *
 * `import "server-only"` above makes it a *build error* to import this
 * module from a Client Component, which is how we satisfy the "all
 * business logic needs to be hidden from the browser" requirement: the
 * pagination traversal, the filtering rule, and even the upstream API key
 * never reach the client JS bundle. The browser only ever talks to our own
 * `/api/users` route, which returns the already-filtered result.
 */

const REQRES_USERS_URL = "https://reqres.in/api/users";

function apiKeyHeaders(): HeadersInit {
  const apiKey = process.env.REQRES_API_KEY;
  if (!apiKey) {
    throw new Error(
      "REQRES_API_KEY is not set. reqres.in now requires a free API key " +
        "(see README.md) — set it in .env.local."
    );
  }
  return { "x-api-key": apiKey };
}

async function fetchUsersPage(page: number): Promise<ReqResUsersResponse> {
  const res = await fetch(`${REQRES_USERS_URL}?page=${page}`, {
    headers: apiKeyHeaders(),
    // Directory data changes rarely and this is fan-out across several
    // pages per request; avoid re-hitting the upstream API on every render.
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(
      `reqres.in request failed for page ${page}: ${res.status} ${res.statusText}`
    );
  }

  return (await res.json()) as ReqResUsersResponse;
}

/**
 * Traverses every page of the paginated reqres.in `/api/users` endpoint and
 * returns the combined list of users.
 */
export async function getAllReqResUsers(): Promise<ReqResUser[]> {
  const firstPage = await fetchUsersPage(1);
  const remainingPageNumbers = Array.from(
    { length: Math.max(firstPage.total_pages - 1, 0) },
    (_, index) => index + 2
  );

  const remainingPages = await Promise.all(
    remainingPageNumbers.map((page) => fetchUsersPage(page))
  );

  return [firstPage, ...remainingPages].flatMap((response) => response.data);
}

/**
 * The assignment's filtering rule: keep users whose first name starts with
 * "G", or whose last name starts with "W" (case-insensitive, since real
 * data isn't guaranteed to be consistently capitalized).
 */
export function matchesDirectoryFilter(user: ReqResUser): boolean {
  return (
    user.first_name.toUpperCase().startsWith("G") ||
    user.last_name.toUpperCase().startsWith("W")
  );
}

/** Fetches the full directory and applies the assignment's filtering rule. */
export async function getFilteredDirectoryUsers(): Promise<ReqResUser[]> {
  const users = await getAllReqResUsers();
  return users.filter(matchesDirectoryFilter);
}
