import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getMaskedDirectoryUsers } from "@/lib/reqres";

/**
 * HTTP-accessible directory listing.
 *
 * The initial `/users` page load no longer goes through this route — the
 * `UsersPage` Server Component calls `getMaskedDirectoryUsers()` directly
 * before rendering, so the browser gets the list in the first response
 * with no client-side fetch/loading flash. This route stays around as a
 * plain, session-gated way to get the same (already-masked) data over
 * HTTP, e.g. for a future client-triggered refresh.
 *
 * It re-verifies the session itself (a page-level redirect elsewhere does
 * not protect this route — see the Next.js data-security guide).
 */
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const users = await getMaskedDirectoryUsers();
    return NextResponse.json({ users });
  } catch (error) {
    console.error("Failed to load directory users", error);
    return NextResponse.json(
      { error: "Failed to load users" },
      { status: 502 }
    );
  }
}
