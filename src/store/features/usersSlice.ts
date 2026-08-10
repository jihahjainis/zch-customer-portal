import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { DirectoryUser } from "@/types/user";

interface UsersState {
  items: DirectoryUser[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  /** IDs of users whose email is currently shown in plain text. */
  revealedEmailIds: number[];
}

const initialState: UsersState = {
  items: [],
  status: "idle",
  error: null,
  revealedEmailIds: [],
};

/**
 * Fetches the directory from our own `/api/users` Route Handler.
 *
 * Note this calls *our* backend, not reqres.in directly: the pagination
 * traversal and the "G"/"W" filtering rule already happened server-side
 * (see `src/lib/reqres.ts`), so this thunk holds no business logic itself.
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

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    toggleEmailRevealed(state, action: PayloadAction<number>) {
      const userId = action.payload;
      const index = state.revealedEmailIds.indexOf(userId);
      if (index === -1) {
        state.revealedEmailIds.push(userId);
      } else {
        state.revealedEmailIds.splice(index, 1);
      }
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
      });
  },
});

export const { toggleEmailRevealed } = usersSlice.actions;
export default usersSlice.reducer;
