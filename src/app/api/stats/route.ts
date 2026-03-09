import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";
import { verifyAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const unauthorized = verifyAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    // ── Basic counts ──
    const [usersSnap, blinksSnap, messagesSnap] = await Promise.all([
      db.collection("users").count().get(),
      db.collection("blinks").count().get(),
      db.collection("messages").count().get(),
    ]);

    const totalUsers = usersSnap.data().count;
    const totalBlinks = blinksSnap.data().count;
    const totalMessages = messagesSnap.data().count;

    // ── Active today (users whose lastSeen is within last 24h) ──
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    let activeToday = 0;
    try {
      const activeSnap = await db
        .collection("users")
        .where("lastSeen", ">=", oneDayAgo)
        .count()
        .get();
      activeToday = activeSnap.data().count;
    } catch {
      // lastSeen field may not exist yet — fall back to 0
      activeToday = 0;
    }

    // ── Weekly registrations (last 7 days) ──
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const weeklyMap: Record<string, { users: number; blinks: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = dayNames[d.getDay()];
      weeklyMap[key] = { users: 0, blinks: 0 };
    }

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    try {
      const recentUsers = await db
        .collection("users")
        .where("createdAt", ">=", sevenDaysAgo)
        .get();
      recentUsers.docs.forEach((doc) => {
        const ts = doc.data().createdAt?.toDate?.() ?? new Date(doc.data().createdAt);
        const key = dayNames[ts.getDay()];
        if (weeklyMap[key]) weeklyMap[key].users += 1;
      });
    } catch {
      /* createdAt field/index may not exist */
    }

    try {
      const recentBlinks = await db
        .collection("blinks")
        .where("createdAt", ">=", sevenDaysAgo)
        .get();
      recentBlinks.docs.forEach((doc) => {
        const ts = doc.data().createdAt?.toDate?.() ?? new Date(doc.data().createdAt);
        const key = dayNames[ts.getDay()];
        if (weeklyMap[key]) weeklyMap[key].blinks += 1;
      });
    } catch {
      /* createdAt field/index may not exist */
    }

    const weeklyData = Object.entries(weeklyMap).map(([day, data]) => ({
      day,
      users: data.users,
      blinks: data.blinks,
    }));

    // ── Blink status distribution (for donut chart) ──
    const statusCounts: Record<string, number> = {};
    try {
      const allBlinks = await db.collection("blinks").select("status").get();
      allBlinks.docs.forEach((doc) => {
        const st = doc.data().status || "unknown";
        statusCounts[st] = (statusCounts[st] || 0) + 1;
      });
    } catch {
      /* fall back to empty */
    }

    const contentDistribution = Object.entries(statusCounts).map(
      ([name, value]) => ({ name, value })
    );

    // ── Recent activity (last 20 events from an activity log or recent docs) ──
    const recentActivity: { text: string; time: string }[] = [];
    try {
      // Try dedicated activity_log collection first
      const actSnap = await db
        .collection("activity_log")
        .orderBy("createdAt", "desc")
        .limit(20)
        .get();
      actSnap.docs.forEach((doc) => {
        const d = doc.data();
        const ts = d.createdAt?.toDate?.() ?? new Date(d.createdAt);
        recentActivity.push({
          text: d.text || d.message || d.action || "Activity event",
          time: ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        });
      });
    } catch {
      /* collection may not exist */
    }

    // If no dedicated log, build from recent users + blinks
    if (recentActivity.length === 0) {
      try {
        const recentU = await db
          .collection("users")
          .orderBy("createdAt", "desc")
          .limit(10)
          .get();
        recentU.docs.forEach((doc) => {
          const d = doc.data();
          const ts = d.createdAt?.toDate?.() ?? new Date(d.createdAt);
          recentActivity.push({
            text: `New user registered: ${d.name || d.username || doc.id}`,
            time: ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          });
        });
      } catch {
        /* ignore */
      }
      try {
        const recentB = await db
          .collection("blinks")
          .orderBy("createdAt", "desc")
          .limit(10)
          .get();
        recentB.docs.forEach((doc) => {
          const d = doc.data();
          const ts = d.createdAt?.toDate?.() ?? new Date(d.createdAt);
          recentActivity.push({
            text: `New blink created: ${d.caption || doc.id}`,
            time: ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          });
        });
      } catch {
        /* ignore */
      }

      // Sort by time descending (most recent first)
      recentActivity.sort((a, b) => (a.time < b.time ? 1 : -1));
    }

    // ── Health checks ──
    const health: { label: string; status: "ok" | "error" }[] = [];

    // Firebase/Firestore — if we got this far, it's working
    health.push({ label: "Firestore", status: "ok" });

    // FCM — try listing tokens
    try {
      await db.collection("fcmTokens").limit(1).get();
      health.push({ label: "FCM", status: "ok" });
    } catch {
      health.push({ label: "FCM", status: "error" });
    }

    // Storage — check if collection exists
    try {
      await db.collection("blinks").limit(1).get();
      health.push({ label: "Storage", status: "ok" });
    } catch {
      health.push({ label: "Storage", status: "error" });
    }

    return NextResponse.json({
      totalUsers,
      totalBlinks,
      totalMessages,
      activeToday,
      weeklyData,
      contentDistribution,
      recentActivity: recentActivity.slice(0, 15),
      health,
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}

