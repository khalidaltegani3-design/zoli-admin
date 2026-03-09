import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";
import { verifyAdmin } from "@/lib/auth";

/** GET → list all reports from Firestore */
export async function GET(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const snapshot = await db
      .collection("reports")
      .orderBy("createdAt", "desc")
      .get();

    const reports = snapshot.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        type: d.type ?? "content",
        reason: d.reason ?? "",
        reportedId: d.reportedId ?? "",
        reportedBy: d.reportedBy ?? "",
        status: d.status ?? "pending",
        createdAt: d.createdAt?.toDate?.() ?? d.createdAt ?? null,
      };
    });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error("Reports error:", error);
    return NextResponse.json({ reports: [] });
  }
}

/** PATCH → update report status */
export async function PATCH(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { id, status } = await req.json();

    if (!id || !status) {
      return NextResponse.json(
        { error: "id and status are required" },
        { status: 400 }
      );
    }

    await db.collection("reports").doc(id).update({ status });

    return NextResponse.json({ success: true, id, status });
  } catch (error) {
    console.error("Update report error:", error);
    return NextResponse.json(
      { error: "Failed to update report" },
      { status: 500 }
    );
  }
}
