import { NextRequest, NextResponse } from "next/server";
import { db, messaging } from "@/lib/firebaseAdmin";
import { verifyAdmin } from "@/lib/auth";

/** POST → send FCM notification to all users */
export async function POST(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { title, body } = await req.json();

    if (!title || !body) {
      return NextResponse.json(
        { error: "title and body are required" },
        { status: 400 }
      );
    }

    // Fetch all FCM tokens
    const snapshot = await db.collection("fcmTokens").get();
    const tokens = snapshot.docs
      .map((doc) => doc.data().token as string)
      .filter(Boolean);

    if (tokens.length === 0) {
      return NextResponse.json({ error: "No tokens found" }, { status: 404 });
    }

    // sendEachForMulticast handles up to 500 tokens per batch
    const batchSize = 500;
    let successCount = 0;
    let failureCount = 0;

    for (let i = 0; i < tokens.length; i += batchSize) {
      const batch = tokens.slice(i, i + batchSize);

      const response = await messaging.sendEachForMulticast({
        tokens: batch,
        notification: { title, body },
      });

      successCount += response.successCount;
      failureCount += response.failureCount;
    }

    return NextResponse.json({
      success: true,
      totalTokens: tokens.length,
      successCount,
      failureCount,
    });
  } catch (error) {
    console.error("Broadcast error:", error);
    return NextResponse.json(
      { error: "Failed to send broadcast" },
      { status: 500 }
    );
  }
}
