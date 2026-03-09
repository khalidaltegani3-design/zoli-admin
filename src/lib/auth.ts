import { NextRequest, NextResponse } from "next/server";

/**
 * Verify ADMIN_SECRET_KEY from the request headers.
 * Every API route should call this before processing.
 */
export function verifyAdmin(req: NextRequest): NextResponse | null {
  const secret = req.headers.get("x-admin-secret");

  if (!secret || secret !== process.env.ADMIN_SECRET_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null; // authorized
}
