import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";
import { verifyAdmin } from "@/lib/auth";

/** GET  → list all blinks */
export async function GET(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const snapshot = await db.collection("blinks").orderBy("views", "desc").get();

    const blinks = snapshot.docs.map((doc) => ({
      id: doc.id,
      userId: doc.data().userId ?? "",
      videoUrl: doc.data().videoUrl ?? "",
      caption: doc.data().caption ?? "",
      views: doc.data().views ?? 0,
      likes: doc.data().likes ?? 0,
      status: doc.data().status ?? "",
    }));

    return NextResponse.json({ blinks });
  } catch (error) {
    console.error("Blinks error:", error);
    return NextResponse.json({ error: "Failed to fetch blinks" }, { status: 500 });
  }
}

/** DELETE  → delete a blink by id (pass ?id=xxx) */
export async function DELETE(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing blink id" }, { status: 400 });
    }

    await db.collection("blinks").doc(id).delete();

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error("Delete blink error:", error);
    return NextResponse.json({ error: "Failed to delete blink" }, { status: 500 });
  }
}
