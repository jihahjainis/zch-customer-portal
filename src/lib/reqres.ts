import "server-only";

import type { DirectoryUser, ReqResUser, ReqResUsersResponse } from "@/types/user";
import { maskEmail } from "@/lib/email";

/**
 * Server-only data layer for the reqres.in directory.
 *
 * `import "server-only"` above makes it a *build error* to import this
 * module from a Client Component, which is how we satisfy the "all
 * business logic needs to be hidden from the browser" requirement: the
 * pagination traversal, the filtering rule, the email masking, and even the
 * upstream API key never reach the client JS bundle.
 *
 * `getMaskedDirectoryUsers` below is called directly from the `/users`
 * Server Component so the directory is fetched *before* the page is
 * rendered — no client-side round trip, no loading flash. `/api/users`
 * exposes the same result over HTTP for any future client-driven refresh.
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
 * Fetches a single user, by id, directly from reqres.in.
 *
 * This is the server-side half of the email-reveal flow: `/api/users`
 * never sends a plaintext email to the browser (see `maskEmail` in
 * `src/lib/email.ts`), so when someone clicks "Show email" the client
 * makes a separate request to our own `/api/users/[id]/email` route,
 * which calls this function to go get the real address — the plaintext
 * value only ever exists on the server and in that one response.
 *
 * Returns `null` for an id reqres.in doesn't recognize (404) rather than
 * throwing, since that's an expected, non-exceptional outcome here.
 */
export async function getReqResUserById(id: number): Promise<ReqResUser | null> {
  const res = await fetch(`${REQRES_USERS_URL}/${id}`, {
    headers: apiKeyHeaders(),
    // Always go fetch the current value — this is an explicit, low-volume
    // "reveal" action, not the bulk directory listing, so there's no
    // caching benefit worth trading staleness for.
    cache: "no-store",
  });

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new Error(
      `reqres.in request failed for user ${id}: ${res.status} ${res.statusText}`
    );
  }

  const body = (await res.json()) as { data: ReqResUser };
  return body.data;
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

/**
 * The filtered directory, with each user's email masked — this is the safe,
 * ready-to-render shape both the `/users` Server Component and the
 * `/api/users` Route Handler serve to the client. See `getReqResUserById`
 * for how the plaintext email is fetched back, one user at a time, on
 * demand.
 */
export async function getMaskedDirectoryUsers(): Promise<DirectoryUser[]> {
  const users = await getFilteredDirectoryUsers();
  return users.map((user) => ({ ...user, email: maskEmail(user.email) }));
}
