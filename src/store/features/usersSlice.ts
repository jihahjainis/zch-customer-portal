import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { DirectoryUser, RevealedEmail } from "@/types/user";

interface UsersState {
  items: DirectoryUser[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  /** Plaintext emails fetched on demand via `/api/users/:id/email`, keyed by user id. */
  revealedEmails: Record<number, string>;
  /** User ids with an in-flight reveal request. */
  revealingIds: number[];
  /** User ids whose revealed email is currently shown (vs. re-masked). */
  visibleEmailIds: number[];
}

const initialState: UsersState = {
  items: [],
  status: "idle",
  error: null,
  revealedEmails: {},
  revealingIds: [],
  visibleEmailIds: [],
};

/**
 * Fetches the directory from our own `/api/users` Route Handler.
 *
 * Note this calls *our* backend, not reqres.in directly: the pagination
 * traversal and the "G"/"W" filtering rule already happened server-side
 * (see `src/lib/reqres.ts`), so this thunk holds no business logic itself.
 * Emails in this payload are masked — see `revealEmail` below for how the
 * plaintext value is fetched.
 */
export const fetchUsers = createAsyncThunk<DirectoryUser[]>(
  "users/fetchUsers",
  async () => {
    const res = await fetch("/api/users");
    if (!res.ok) {
      throw new Error(`Failed to load users (${res.status})`);
    }
    const body = (await res.json()) as { users: DirectoryUser[] };
    return body.users;
  }
);

/**
 * Fetches the plaintext email for a single user from our own
 * `/api/users/:id/email` Route Handler.
 *
 * This is a separate, on-demand request per user id — the real address
 * never arrives as part of `fetchUsers`. The Route Handler re-verifies the
 * session and re-fetches the user from reqres.in server-side, so the
 * plaintext value only reaches the browser once someone explicitly asks
 * for this specific user's email.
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
      .addCase(fetchUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Unknown error";
      })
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
