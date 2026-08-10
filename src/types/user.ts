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
 * This is intentionally the same shape as `ReqResUser` here, but keeping it
 * as a distinct type documents that it has passed through our server-side
 * filtering step and is the safe, minimal payload we choose to expose to
 * the client — see `src/lib/reqres.ts`.
 */
export type DirectoryUser = ReqResUser;
