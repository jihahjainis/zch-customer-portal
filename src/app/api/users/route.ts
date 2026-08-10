import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getFilteredDirectoryUsers } from "@/lib/reqres";

/**
 * The only endpoint the browser talks to for directory data.
 *
 * It re-verifies the session itself (a page-level redirect elsewhere does
 * not protect this route — see the Next.js data-security guide), then
 * delegates to the server-only data layer. The pagination traversal and
 * the "G"/"W" filtering rule run here, server-side, and only the already
 * filtered, minimal user records are ever serialized to the client.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const users = await getFilteredDirectoryUsers();
    return NextResponse.json({ users });
  } catch (error) {
    console.error("Failed to load directory users", error);
    return NextResponse.json(
      { error: "Failed to load users" },
      { status: 502 }
    );
  }
}
