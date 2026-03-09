import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";
import { verifyAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const snapshot = await db.collection("blinks").orderBy("views", "desc").get();

    // جلب بيانات المستخدمين لكل بلينك
    const blinks = await Promise.all(
      snapshot.docs.map(async (doc) => {
        const data = doc.data();
        const userId = data.userId ?? "";

        // جلب اسم المستخدم من users collection
        let userName = null;
        let userUsername = null;
        let userPhone = null;

        if (userId) {
          try {
            const userDoc = await db.collection("users").doc(userId).get();
            if (userDoc.exists) {
              const userData = userDoc.data();
              userName = userData?.name ?? null;
              userUsername = userData?.username ?? null;
              userPhone = userData?.phone ?? null;
            }
          } catch {}
        }

        return {
          id: doc.id,
          userId,
          userName,
          userUsername,
          userPhone,
          videoUrl: data.videoUrl ?? "",
          thumbnailUrl: data.thumbnailUrl ?? data.thumbnail ?? "",
          caption: data.caption ?? "",
          views: data.views ?? 0,
          likes: data.likes ?? 0,
          commentsCount: data.commentsCount ?? 0,
          status: data.status ?? "active",
          createdAt: data.createdAt?.toDate?.() ?? data.createdAt ?? null,
        };
      })
    );

    return NextResponse.json({ blinks });
  } catch (error) {
    console.error("Blinks error:", error);
    return NextResponse.json({ error: "Failed to fetch blinks" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing blink id" }, { status: 400 });

    await db.collection("blinks").doc(id).delete();
    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error("Delete blink error:", error);
    return NextResponse.json({ error: "Failed to delete blink" }, { status: 500 });
  }
}
