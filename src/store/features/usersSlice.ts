import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RevealedEmail } from "@/types/user";

/**
 * The directory listing itself is no longer fetched into Redux: the
 * `/users` Server Component fetches it directly before the page renders
 * (see `getMaskedDirectoryUsers` in `src/lib/reqres.ts`) and passes the
 * result down as props. This slice only holds client-only interaction
 * state — which users currently have their real email revealed — since
 * that's genuinely per-session UI state with no server equivalent.
 */
interface UsersState {
  error: string | null;
  /** Plaintext emails fetched on demand via `/api/users/:id/email`, keyed by user id. */
  revealedEmails: Record<number, string>;
  /** User ids with an in-flight reveal request. */
  revealingIds: number[];
  /** User ids whose revealed email is currently shown (vs. re-masked). */
  visibleEmailIds: number[];
}

const initialState: UsersState = {
  error: null,
  revealedEmails: {},
  revealingIds: [],
  visibleEmailIds: [],
};

/**
 * Fetches the plaintext email for a single user from our own
 * `/api/users/:id/email` Route Handler.
 *
 * This is a separate, on-demand request per user id — the real address
 * never arrives as part of the server-rendered (masked) directory listing.
 * The Route Handler re-verifies the session and re-fetches the user from
 * reqres.in server-side, so the plaintext value only reaches the browser
 * once someone explicitly asks for this specific user's email.
 */
export const revealEmail = createAsyncThunk<
  { userId: number; email: string },
  number
>("users/revealEmail", async (userId) => {
  const res = await fetch(`/api/users/${userId}/email`);
  if (!res.ok) {
    throw new Error(`Failed to reveal email (${res.status})`);
  }
  const body = (await res.json()) as RevealedEmail;
  return { userId, email: body.email };
});

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    /** Re-masks an already-revealed email; does not forget it, so re-showing needs no new request. */
    hideEmail(state, action: PayloadAction<number>) {
      const userId = action.payload;
      state.visibleEmailIds = state.visibleEmailIds.filter(
        (id) => id !== userId
      );
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(revealEmail.pending, (state, action) => {
        state.revealingIds.push(action.meta.arg);
      })
      .addCase(revealEmail.fulfilled, (state, action) => {
        const { userId, email } = action.payload;
        state.revealedEmails[userId] = email;
        state.visibleEmailIds.push(userId);
        state.revealingIds = state.revealingIds.filter(
          (id) => id !== userId
        );
      })
      .addCase(revealEmail.rejected, (state, action) => {
        state.revealingIds = state.revealingIds.filter(
          (id) => id !== action.meta.arg
        );
        state.error = action.error.message ?? "Unknown error";
      });
  },
});

export const { hideEmail } = usersSlice.actions;
export default usersSlice.reducer;
