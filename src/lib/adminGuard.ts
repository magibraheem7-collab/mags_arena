import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Use at the top of admin API routes.
 * Returns the session if the caller is an ADMIN, otherwise a NextResponse to return.
 */
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (session.user.role !== "ADMIN") {
    return {
      session: null,
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { session, error: null as null };
}
