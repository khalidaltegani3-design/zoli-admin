"use client";
import { useEffect, useState } from "react";
import { useAdmin } from "@/components/AdminProvider";
import { Zap, Eye, Heart, Trash2, RefreshCw, Play, User } from "lucide-react";

interface Blink {
  id: string;
  userId: string;
  userName: string | null;
  userUsername: string | null;
  userPhone: string | null;
  videoUrl: string;
  thumbnailUrl: string;
  caption: string;
  views: number;
  likes: number;
  commentsCount: number;
  status: string;
  createdAt: string | null;
}

const FILTERS = ["all", "active", "flagged", "hidden"] as const;
type Filter = (typeof FILTERS)[number];

export default function BlinksPage() {
  const { secret, isAuthed, showToast } = useAdmin();
  const [blinks, setBlinks] = useState<Blink[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [userFilter, setUserFilter] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewBlink, setPreviewBlink] = useState<Blink | null>(null);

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
    if (!confirm("Delete this blink permanently?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/blinks?id=${id}`, {
        method: "DELETE",
        headers: { "x-admin-secret": secret },
      });
      if (!res.ok) throw new Error("Failed");
      setBlinks((prev) => prev.filter((b) => b.id !== id));
      if (previewBlink?.id === id) setPreviewBlink(null);
      showToast("✅ Blink deleted");
    } catch {
      showToast("❌ Failed to delete");
    } finally {
      setDeleting(null);
    }
  };

  useEffect(() => {
    if (isAuthed) fetchBlinks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthed]);

  // قائمة المستخدمين الفريدة للفلترة
  const uniqueUsers = Array.from(
    new Map(
      blinks
        .filter((b) => b.userId)
        .map((b) => [b.userId, { uid: b.userId, name: b.userName, username: b.userUsername }])
    ).values()
  );

  const filtered = blinks
    .filter((b) => filter === "all" || b.status === filter)
    .filter((b) => !userFilter || b.userId === userFilter);

  if (!isAuthed) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center gap-4">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-4xl">🔐</div>
        <h2 className="text-2xl font-extrabold text-[#0a0a0a]">Authentication Required</h2>
        <p className="text-gray-400 font-medium">Enter your Admin Secret Key in the top bar to unlock</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h1 className="text-[30px] font-extrabold tracking-tight text-[#0a0a0a]">Blinks</h1>
          <p className="text-gray-400 font-medium text-sm mt-1">
            {filtered.length} of {blinks.length} blinks
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-[#f5f6f8] rounded-2xl px-5 py-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-purple-500" />
            <span className="text-xl font-extrabold text-[#0a0a0a]">{blinks.length}</span>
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

      {/* Filters Row */}
      <div className="flex flex-wrap items-center gap-3 mb-6 shrink-0">
        {/* Status filter */}
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-bold capitalize transition-all ${
                filter === f
                  ? "bg-[#0a0a0a] text-white shadow"
                  : "bg-[#f5f6f8] text-gray-500 hover:bg-gray-200"
              }`}
            >
              {f}
              {f !== "all" && (
                <span className="ml-1 text-xs opacity-60">
                  ({blinks.filter((b) => b.status === f).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* User filter dropdown */}
        <div className="flex items-center gap-2 bg-[#f5f6f8] rounded-full px-4 py-2">
          <User className="w-4 h-4 text-gray-400" />
          <select
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            className="bg-transparent text-sm font-bold text-gray-600 outline-none cursor-pointer"
          >
            <option value="">All Users</option>
            {uniqueUsers.map((u) => (
              <option key={u.uid} value={u.uid}>
                {u.username ? `@${u.username}` : u.name ?? u.uid.slice(0, 8)}
              </option>
            ))}
          </select>
        </div>

        {userFilter && (
          <button
            onClick={() => setUserFilter("")}
            className="text-xs font-bold text-gray-400 hover:text-black transition-colors"
          >
            ✕ Clear
          </button>
        )}
      </div>

      {/* Grid + Preview */}
      <div className="flex-1 flex gap-5 overflow-hidden min-h-0">
        {/* Blinks Grid */}
        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
          {loading && blinks.length === 0 ? (
            <div className="text-center py-20 text-gray-400 font-medium">Loading blinks...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400 font-medium">No blinks found</div>
          ) : (
            <div className="grid grid-cols-3 gap-4 pb-6">
              {filtered.map((blink) => (
                <div
                  key={blink.id}
                  onClick={() => setPreviewBlink(blink)}
                  className={`bg-white border rounded-[20px] overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group ${
                    previewBlink?.id === blink.id
                      ? "border-[#0a0a0a] shadow-md"
                      : "border-gray-100"
                  }`}
                >
                  {/* Thumbnail / Video Preview */}
                  <div className="relative h-[130px] bg-gray-100 flex items-center justify-center overflow-hidden">
                    {blink.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={blink.thumbnailUrl}
                        alt={blink.caption}
                        className="w-full h-full object-cover"
                      />
                    ) : blink.videoUrl ? (
                      <video
                        src={blink.videoUrl}
                        className="w-full h-full object-cover"
                        muted
                        preload="metadata"
                        onMouseEnter={(e) => (e.target as HTMLVideoElement).play()}
                        onMouseLeave={(e) => {
                          const v = e.target as HTMLVideoElement;
                          v.pause();
                          v.currentTime = 0;
                        }}
                      />
                    ) : (
                      <Zap className="w-8 h-8 text-gray-300" />
                    )}

                    {/* Play icon overlay */}
                    {(blink.videoUrl || blink.thumbnailUrl) && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                        <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center">
                          <Play className="w-4 h-4 text-[#0a0a0a] ml-0.5" />
                        </div>
                      </div>
                    )}

                    {/* Views */}
                    <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {blink.views.toLocaleString()}
                    </div>

                    {/* Status */}
                    <div className={`absolute top-2 right-2 text-xs font-bold px-2 py-1 rounded-full ${
                      blink.status === "active" ? "bg-green-500 text-white"
                      : blink.status === "flagged" ? "bg-red-500 text-white"
                      : blink.status === "hidden" ? "bg-gray-500 text-white"
                      : "bg-amber-500 text-white"
                    }`}>
                      {blink.status || "unknown"}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <p className="font-bold text-[14px] text-[#0a0a0a] truncate mb-1">
                      {blink.caption || "No caption"}
                    </p>

                    {/* User info */}
                    <div className="flex items-center gap-1.5 mb-3">
                      <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center">
                        <User className="w-3 h-3 text-indigo-500" />
                      </div>
                      <span className="text-xs font-semibold text-gray-500 truncate">
                        {blink.userUsername
                          ? `@${blink.userUsername}`
                          : blink.userName
                          ?? blink.userId.slice(0, 10) + "..."}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-xs font-bold text-rose-500">
                          <Heart className="w-3.5 h-3.5" />
                          {blink.likes.toLocaleString()}
                        </span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteBlink(blink.id); }}
                        disabled={deleting === blink.id}
                        className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Preview Panel */}
        {previewBlink && (
          <div className="w-[280px] shrink-0 bg-white border border-gray-100 rounded-[24px] p-5 shadow-sm flex flex-col overflow-y-auto" style={{ scrollbarWidth: "none" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-sm text-[#0a0a0a]">Blink Details</h3>
              <button onClick={() => setPreviewBlink(null)} className="text-gray-400 hover:text-black text-lg leading-none">✕</button>
            </div>

            {/* Video Player */}
            <div className="rounded-[16px] overflow-hidden bg-gray-100 mb-4 aspect-[9/16] flex items-center justify-center">
              {previewBlink.videoUrl ? (
                <video
                  key={previewBlink.id}
                  src={previewBlink.videoUrl}
                  controls
                  autoPlay
                  muted
                  loop
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center text-gray-400">
                  <Zap className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-xs font-medium">No video URL</p>
                </div>
              )}
            </div>

            {/* User info */}
            <div className="bg-[#f5f6f8] rounded-[14px] p-4 mb-3">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">User</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-indigo-500" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#0a0a0a] truncate">
                    {previewBlink.userName ?? "Unknown"}
                  </p>
                  <p className="text-xs text-gray-400 font-mono truncate">
                    {previewBlink.userUsername ? `@${previewBlink.userUsername}` : previewBlink.userId.slice(0, 16) + "..."}
                  </p>
                </div>
              </div>
              {previewBlink.userPhone && (
                <p className="text-xs text-gray-400 font-mono mt-2">{previewBlink.userPhone}</p>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { label: "Views", value: previewBlink.views.toLocaleString(), color: "text-indigo-600" },
                { label: "Likes", value: previewBlink.likes.toLocaleString(), color: "text-rose-500" },
              ].map((s) => (
                <div key={s.label} className="bg-[#f5f6f8] rounded-[12px] p-3 text-center">
                  <p className={`text-lg font-extrabold ${s.color}`}>{s.value}</p>
                  <p className="text-xs font-bold text-gray-400">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Caption */}
            {previewBlink.caption && (
              <div className="bg-[#f5f6f8] rounded-[12px] p-3 mb-3">
                <p className="text-xs font-bold text-gray-400 mb-1">Caption</p>
                <p className="text-sm font-medium text-gray-700">{previewBlink.caption}</p>
              </div>
            )}

            {/* Status */}
            <div className="flex items-center justify-between bg-[#f5f6f8] rounded-[12px] p-3 mb-4">
              <p className="text-xs font-bold text-gray-400">Status</p>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                previewBlink.status === "active" ? "bg-green-100 text-green-600"
                : previewBlink.status === "flagged" ? "bg-red-100 text-red-600"
                : "bg-gray-200 text-gray-600"
              }`}>
                {previewBlink.status || "unknown"}
              </span>
            </div>

            {/* Delete */}
            <button
              onClick={() => deleteBlink(previewBlink.id)}
              disabled={deleting === previewBlink.id}
              className="w-full py-3 rounded-[14px] bg-red-50 text-red-500 font-bold text-sm hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              {deleting === previewBlink.id ? "Deleting..." : "Delete Blink"}
            </button>
          </div>
        )}
      </div>

      {/* Video Modal للعرض الكامل */}
      {previewUrl && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center"
          onClick={() => setPreviewUrl(null)}
        >
          <div className="relative max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setPreviewUrl(null)}
              className="absolute -top-10 right-0 text-white font-bold text-xl"
            >
              ✕
            </button>
            <video
              src={previewUrl}
              controls
              autoPlay
              className="w-full rounded-[20px] max-h-[80vh] object-contain bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
}