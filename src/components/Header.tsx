import Image from "next/image";
import type { ReactNode } from "react";

export interface HeaderProps {
  /** App/brand name shown on the left. */
  title: string;
  /** Signed-in user's display name, shown on the right. */
  userName?: string | null;
  /** Signed-in user's avatar URL, shown next to their name. */
  userImage?: string | null;
  /** Arbitrary slot for page-specific controls (e.g. a sign-out button). */
  actions?: ReactNode;
}

/**
 * Reusable, configurable page header. Takes no data-fetching dependency of
 * its own — every page decides what title/user/actions to pass it, which
 * is what makes it reusable across the login, users-list, and any future
 * screens.
 */
export default function Header({ title, userName, userImage, actions }: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
      <span className="text-lg font-semibold">{title}</span>
      <div className="flex items-center gap-3">
        {userImage ? (
          <Image
            src={userImage}
            alt={userName ? `${userName}'s avatar` : "User avatar"}
            width={32}
            height={32}
            className="rounded-full"
          />
        ) : null}
        {userName ? <span className="text-sm">{userName}</span> : null}
        {actions}
      </div>
    </header>
  );
}
