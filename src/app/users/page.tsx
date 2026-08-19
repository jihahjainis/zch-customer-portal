import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getMaskedDirectoryUsers } from "@/lib/reqres";
import type { DirectoryUser } from "@/types/user";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SignOutButton from "@/components/SignOutButton";
import UsersDirectory from "@/components/UsersDirectory";

/**
 * The users list screen: header, footer, and content area (body), per the
 * assignment. `proxy.ts` already redirects unauthenticated requests before
 * they reach here, but this Server Component re-verifies the session
 * itself — Proxy is only an optimistic first check, not the sole line of
 * defense (see the Next.js authentication guide).
 *
 * The directory is fetched here too, directly, before the page renders —
 * `getMaskedDirectoryUsers()` runs the reqres.in pagination/filtering and
 * masks the emails server-side, so the first HTML the browser gets already
 * has the (masked) list in it. No client-side fetch, no loading spinner.
 */
export default async function UsersPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/error?reason=unauthenticated");
  }

  let users: DirectoryUser[] = [];
  let loadError: string | null = null;
  try {
    users = await getMaskedDirectoryUsers();
  } catch (error) {
    console.error("Failed to load directory users", error);
    loadError = "Failed to load users";
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title="Zurich Customer Portal"
        userName={session.user.name}
        userImage={session.user.image}
        actions={<SignOutButton />}
      />
      <div className="flex-1">
        <UsersDirectory users={users} error={loadError} />
      </div>
      <Footer
        companyName="Zurich Insurance"
        links={[
          { label: "Privacy", href: "#privacy" },
          { label: "Terms", href: "#terms" },
        ]}
      />
    </div>
  );
}
