import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";
import { verifyAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const [usersSnap, blinksSnap, messagesSnap] = await Promise.all([
      db.collection("users").count().get(),
      db.collection("blinks").count().get(),
      db.collection("messages").count().get(),
    ]);

    return NextResponse.json({
      totalUsers: usersSnap.data().count,
      totalBlinks: blinksSnap.data().count,
      totalMessages: messagesSnap.data().count,
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
