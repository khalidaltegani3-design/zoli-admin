import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";
import { verifyAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const snapshot = await db
      .collection("users")
      .orderBy("createdAt", "desc")
      .get();

    const users = snapshot.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name ?? "",
      phone: doc.data().phone ?? "",
      username: doc.data().username ?? "",
      country: doc.data().country ?? "",
      createdAt: doc.data().createdAt?.toDate?.() ?? doc.data().createdAt,
    }));

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Users error:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
