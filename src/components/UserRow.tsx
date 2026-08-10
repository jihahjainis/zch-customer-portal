"use client";

import Image from "next/image";
import type { DirectoryUser } from "@/types/user";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleEmailRevealed } from "@/store/features/usersSlice";

/** Replaces everything before "@" with bullets, e.g. `janet.weaver@reqres.in` → `••••••••••••@reqres.in`. */
function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");
  if (!domain) return "•".repeat(email.length);
  return `${"•".repeat(localPart.length)}@${domain}`;
}

export default function UserRow({ user }: { user: DirectoryUser }) {
  const dispatch = useAppDispatch();
  const isRevealed = useAppSelector((state) =>
    state.users.revealedEmailIds.includes(user.id)
  );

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
            {isRevealed ? user.email : maskEmail(user.email)}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => dispatch(toggleEmailRevealed(user.id))}
        aria-pressed={isRevealed}
        className="shrink-0 rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
      >
        {isRevealed ? "Hide email" : "Show email"}
      </button>
    </li>
  );
}
