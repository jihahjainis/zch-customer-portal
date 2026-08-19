import type { DirectoryUser } from "@/types/user";
import UserRow from "@/components/UserRow";

/**
 * The content/body area of the users list screen.
 *
 * Deliberately *not* a Client Component: `users` arrives already fetched,
 * filtered, and masked by the `/users` Server Component (see
 * `getMaskedDirectoryUsers` in `src/lib/reqres.ts`), so this component has
 * no data-loading lifecycle of its own — it just renders what it's given.
 * Only `UserRow`, which needs the per-user email-reveal interaction, opts
 * into the client bundle.
 */
export default function UsersDirectory({
  users,
  error,
}: {
  users: DirectoryUser[];
  error?: string | null;
}) {
  if (error) {
    return (
      <p className="p-6 text-red-600" role="alert">
        {error}
      </p>
    );
  }

  if (users.length === 0) {
    return (
      <p className="p-6 text-neutral-500">
        No users match first name starting with &ldquo;G&rdquo; or last name
        starting with &ldquo;W&rdquo;.
      </p>
    );
  }

  return (
    <ul className="mx-auto w-full max-w-2xl p-6">
      {users.map((user) => (
        <UserRow key={user.id} user={user} />
      ))}
    </ul>
  );
}
