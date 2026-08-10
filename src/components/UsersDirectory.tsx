"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchUsers } from "@/store/features/usersSlice";
import UserRow from "@/components/UserRow";

/**
 * The content/body area of the users list screen. Fetches from our own
 * `/api/users` route (already filtered server-side) and renders it —
 * this component holds only presentation and Redux/UI state, no business
 * logic of its own.
 */
export default function UsersDirectory() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((state) => state.users);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchUsers());
    }
  }, [status, dispatch]);

  if (status === "loading" || status === "idle") {
    return (
      <p className="p-6 text-neutral-500" role="status">
        Loading users…
      </p>
    );
  }

  if (status === "failed") {
    return (
      <p className="p-6 text-red-600" role="alert">
        {error ?? "Something went wrong loading users."}
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <p className="p-6 text-neutral-500">
        No users match first name starting with &ldquo;G&rdquo; or last name
        starting with &ldquo;W&rdquo;.
      </p>
    );
  }

  return (
    <ul className="mx-auto w-full max-w-2xl p-6">
      {items.map((user) => (
        <UserRow key={user.id} user={user} />
      ))}
    </ul>
  );
}
