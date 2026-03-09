import { NextRequest, NextResponse } from "next/server";
import { db, adminAuth } from "@/lib/firebaseAdmin";
import { verifyAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    // ١ — جلب كل المستخدمين من Firebase Auth (يحتوي phone + email)
    const authResult = await adminAuth.listUsers(1000);

    // ٢ — جلب بيانات Firestore لكل مستخدم (username, country, status)
    const firestoreSnap = await db.collection("users").get();
    const firestoreMap: Record<string, FirebaseFirestore.DocumentData> = {};
    firestoreSnap.forEach((doc) => {
      firestoreMap[doc.id] = doc.data();
    });

    // ٣ — دمج البيانات
    const users = authResult.users.map((authUser) => {
      const fsData = firestoreMap[authUser.uid] ?? {};
      return {
        uid: authUser.uid,
        name: authUser.displayName || fsData.name || null,
        phone: authUser.phoneNumber || fsData.phone || null,
        email: authUser.email || null,
        username: fsData.username || null,
        country: fsData.country || null,
        createdAt: authUser.metadata.creationTime,
        status: fsData.status || "active",
        blinksCount: fsData.blinksCount || 0,
      };
    });

    // ترتيب من الأحدث للأقدم
    users.sort(
      (a, b) =>
        new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
    );

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Users error:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
