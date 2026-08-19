"use client";

import Image from "next/image";
import type { DirectoryUser } from "@/types/user";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { hideEmail, revealEmail } from "@/store/features/usersSlice";

export default function UserRow({ user }: { user: DirectoryUser }) {
  const dispatch = useAppDispatch();
  const revealedEmail = useAppSelector(
    (state) => state.users.revealedEmails[user.id]
  );
  const isVisible = useAppSelector((state) =>
    state.users.visibleEmailIds.includes(user.id)
  );
  const isRevealing = useAppSelector((state) =>
    state.users.revealingIds.includes(user.id)
  );

  // user.email is already masked server-side (see /api/users) — the
  // plaintext value only exists once revealEmail's request resolves.
  const showPlainEmail = isVisible && revealedEmail !== undefined;
  const displayedEmail = showPlainEmail ? revealedEmail : user.email;

  const handleToggle = () => {
    if (showPlainEmail) {
      dispatch(hideEmail(user.id));
    } else {
      dispatch(revealEmail(user.id));
    }
  };

  return (
    <li className="flex items-center justify-between gap-4 border-b border-neutral-200 py-3 last:border-b-0 dark:border-neutral-800">
      <div className="flex items-center gap-3">
        <Image
          src={user.avatar}
          alt=""
          width={40}
          height={40}
          className="rounded-full"
        />
        <div>
          <p className="font-medium">
            {user.first_name} {user.last_name}
          </p>
          <p className="font-mono text-sm text-neutral-500">
            {displayedEmail}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleToggle}
        disabled={isRevealing}
        aria-pressed={showPlainEmail}
        className="shrink-0 rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-700 dark:hover:bg-neutral-800"
      >
        {isRevealing ? "Loading…" : showPlainEmail ? "Hide email" : "Show email"}
      </button>
    </li>
  );
}
