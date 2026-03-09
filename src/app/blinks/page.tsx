"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/components/AdminProvider";
import { Zap, Eye, Heart, Trash2, RefreshCw } from "lucide-react";

interface Blink {
  id: string;
  userId: string;
  videoUrl: string;
  caption: string;
  views: number;
  likes: number;
  status: string;
}

const FILTERS = ["all", "active", "flagged", "hidden"] as const;
type Filter = (typeof FILTERS)[number];

const thumbColors = [
  "from-indigo-400 to-purple-500",
  "from-rose-400 to-pink-500",
  "from-amber-400 to-orange-500",
  "from-emerald-400 to-teal-500",
  "from-sky-400 to-blue-500",
  "from-violet-400 to-fuchsia-500",
];

export default function BlinksPage() {
  const { secret, isAuthed, showToast } = useAdmin();
  const [blinks, setBlinks] = useState<Blink[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const fetchBlinks = async () => {
    if (!isAuthed) return;
    setLoading(true);
    try {
      const res = await fetch("/api/blinks", {
        headers: { "x-admin-secret": secret },
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setBlinks(data.blinks);
    } catch {
      showToast("❌ Failed to load blinks");
    } finally {
      setLoading(false);
    }
  };

  const deleteBlink = async (id: string) => {
    if (!confirm("Delete this blink?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/blinks?id=${id}`, {
        method: "DELETE",
        headers: { "x-admin-secret": secret },
      });
      if (!res.ok) throw new Error("Failed");
      setBlinks((prev) => prev.filter((b) => b.id !== id));
      showToast("✅ Blink deleted successfully");
    } catch {
      showToast("❌ Failed to delete blink");
    } finally {
      setDeleting(null);
    }
  };

  useEffect(() => {
    if (isAuthed) fetchBlinks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthed]);

  const filtered =
    filter === "all" ? blinks : blinks.filter((b) => b.status === filter);

  if (!isAuthed) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center gap-4">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-4xl">
          🔐
        </div>
        <h2 className="text-2xl font-extrabold text-[#0a0a0a]">
          Authentication Required
        </h2>
        <p className="text-gray-400 font-medium">
          Enter your Admin Secret Key in the top bar to unlock
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h1 className="text-[30px] font-extrabold tracking-tight text-[#0a0a0a]">
            Blinks
          </h1>
          <p className="text-gray-400 font-medium text-sm mt-1">
            Manage all video blinks
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-[#f5f6f8] rounded-2xl px-6 py-4 flex items-center gap-3">
            <Zap className="w-5 h-5 text-purple-500" />
            <span className="text-2xl font-extrabold text-[#0a0a0a]">
              {blinks.length}
            </span>
            <span className="text-sm font-bold text-gray-500">Total</span>
          </div>
          <button
            onClick={fetchBlinks}
            className="bg-[#0a0a0a] text-white p-3 rounded-xl hover:bg-gray-800 transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 shrink-0">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-5 py-2.5 rounded-full text-sm font-bold capitalize transition-all ${
              filter === f
                ? "bg-[#0a0a0a] text-white shadow-lg"
                : "bg-[#f5f6f8] text-gray-500 hover:bg-gray-200"
            }`}
          >
            {f}
            {f !== "all" && (
              <span className="ml-1.5 text-xs opacity-70">
                ({blinks.filter((b) => b.status === f).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div
        className="flex-1 overflow-y-auto"
        style={{ scrollbarWidth: "none" }}
      >
        {loading && blinks.length === 0 ? (
          <div className="text-center py-20 text-gray-400 font-medium">
            Loading blinks...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400 font-medium">
            No blinks found
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-5 pb-6">
            {filtered.map((blink, i) => (
              <div
                key={blink.id}
                className="bg-white border border-gray-100 rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.07)] transition-all group"
              >
                {/* Thumbnail */}
                <div
                  className={`relative h-[140px] bg-gradient-to-br ${
                    thumbColors[i % thumbColors.length]
                  } flex items-center justify-center`}
                >
                  <Zap className="w-10 h-10 text-white/40" />
                  {/* Views overlay */}
                  <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    {blink.views.toLocaleString()}
                  </div>
                  {/* Status badge */}
                  <div
                    className={`absolute top-3 right-3 text-xs font-bold px-3 py-1 rounded-full ${
                      blink.status === "active"
                        ? "bg-green-500 text-white"
                        : blink.status === "flagged"
                        ? "bg-red-500 text-white"
                        : blink.status === "hidden"
                        ? "bg-gray-500 text-white"
                        : "bg-amber-500 text-white"
                    }`}
                  >
                    {blink.status || "unknown"}
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <h3 className="font-bold text-[15px] text-[#0a0a0a] truncate mb-1">
                    {blink.caption || "No caption"}
                  </h3>
                  <p className="text-xs text-gray-400 font-mono mb-4">
                    by {blink.userId.slice(0, 10)}...
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-rose-500">
                      <Heart className="w-4 h-4" />
                      {blink.likes.toLocaleString()}
                    </div>
                    <button
                      onClick={() => deleteBlink(blink.id)}
                      disabled={deleting === blink.id}
                      className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-2 rounded-xl hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}