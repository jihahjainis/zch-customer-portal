/** Shape returned by the public reqres.in `/api/users` endpoint. */
export interface ReqResUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string;
}

export interface ReqResUsersResponse {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  data: ReqResUser[];
}

/**
 * Data Transfer Object returned by our own `/api/users` route.
 *
 * Same shape as `ReqResUser`, but `email` here is the *masked* form (see
 * `maskEmail` in `src/lib/email.ts`) — this is the safe payload we choose
 * to expose to the client for the bulk directory listing. The plaintext
 * email is never included; it's fetched separately, per user, on demand —
 * see `RevealedEmail` below and `src/app/api/users/[id]/email/route.ts`.
 */
export type DirectoryUser = ReqResUser;

/** Response shape of `GET /api/users/[id]/email`. */
export interface RevealedEmail {
  email: string;
}
