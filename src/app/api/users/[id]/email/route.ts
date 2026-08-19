import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getReqResUserById, matchesDirectoryFilter } from "@/lib/reqres";

/**
 * On-demand plaintext-email reveal for a single directory user.
 *
 * `/api/users` only ever hands the browser a masked email (see
 * `src/lib/email.ts`); the real value is fetched here, one user at a time,
 * only when someone explicitly clicks "Show email". Like `/api/users`,
 * this route re-verifies the session itself.
 *
 * It also re-checks `matchesDirectoryFilter` on the fetched user: the id
 * alone doesn't prove the caller ever legitimately saw this person in their
 * (filtered) directory listing, and reqres.in's ids are just small
 * sequential integers, so without this check any signed-in user could walk
 * ids to reveal emails for people outside the "G"/"W" directory rule.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  }

  try {
    const user = await getReqResUserById(id);
    if (!user || !matchesDirectoryFilter(user)) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ email: user.email });
  } catch (error) {
    console.error(`Failed to reveal email for user ${id}`, error);
    return NextResponse.json(
      { error: "Failed to reveal email" },
      { status: 502 }
    );
  }
}
