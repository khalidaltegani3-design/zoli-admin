import { NextRequest, NextResponse } from "next/server";
import { db, messaging } from "@/lib/firebaseAdmin";
import { verifyAdmin } from "@/lib/auth";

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

    // البحث عن FCM tokens في مكانين
    const tokens: string[] = [];

    // المكان ١: collection مستقلة "fcmTokens"
    const fcmSnap = await db.collection("fcmTokens").get();
    fcmSnap.forEach((doc) => {
      const t = doc.data().token;
      if (t && typeof t === "string") tokens.push(t);
    });

    // المكان ٢: داخل كل وثيقة مستخدم "users/{uid}.fcmToken"
    if (tokens.length === 0) {
      const usersSnap = await db.collection("users").get();
      usersSnap.forEach((doc) => {
        const t = doc.data().fcmToken;
        if (t && typeof t === "string") tokens.push(t);
      });
    }

    // المكان ٣: collection "tokens"
    if (tokens.length === 0) {
      const tokensSnap = await db.collection("tokens").get();
      tokensSnap.forEach((doc) => {
        const t = doc.data().token || doc.data().fcmToken;
        if (t && typeof t === "string") tokens.push(t);
      });
    }

    if (tokens.length === 0) {
      return NextResponse.json(
        {
          error: "No FCM tokens found",
          hint: "Users must open the app at least once after granting notification permission",
        },
        { status: 404 }
      );
    }

    // الإرسال على دفعات 500
    const batchSize = 500;
    let successCount = 0;
    let failureCount = 0;

    for (let i = 0; i < tokens.length; i += batchSize) {
      const batch = tokens.slice(i, i + batchSize);
      const response = await messaging.sendEachForMulticast({
        tokens: batch,
        notification: { title, body },
        android: { priority: "high" },
        apns: { payload: { aps: { sound: "default" } } },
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
