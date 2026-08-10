import { redirect } from "next/navigation";
import { auth } from "@/auth";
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
 */
export default async function UsersPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/error?reason=unauthenticated");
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
        <UsersDirectory />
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
