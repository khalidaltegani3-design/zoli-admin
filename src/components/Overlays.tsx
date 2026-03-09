"use client";

import { useState } from "react";
import { X, Send } from "lucide-react";
import { useAdmin } from "./AdminProvider";

export default function Overlays() {
  const { toast, showModal, setShowModal, secret, showToast } = useAdmin();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!title.trim() || !body.trim()) {
      showToast("⚠️ Title and body are required");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/broadcast", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-secret": secret,
        },
        body: JSON.stringify({ title: title.trim(), body: body.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`✅ Broadcast sent! (${data.successCount} delivered)`);
        setTitle("");
        setBody("");
        setShowModal(false);
      } else {
        showToast(`❌ ${data.error || "Failed to send"}`);
      }
    } catch {
      showToast("❌ Network error");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-6 z-[9999] animate-slide-up">
          <div className="bg-[#0a0a0a] text-white px-6 py-3.5 rounded-2xl text-sm font-semibold shadow-2xl max-w-sm">
            {toast}
          </div>
        </div>
      )}

      {/* Quick Broadcast Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md mx-4 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                📣 Quick Broadcast
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Notification title..."
                  className="w-full bg-[#f5f6f8] rounded-xl px-4 py-3 outline-none text-sm font-medium border border-transparent focus:border-gray-300 focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                  Body
                </label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Message body..."
                  rows={4}
                  className="w-full bg-[#f5f6f8] rounded-xl px-4 py-3 outline-none text-sm font-medium border border-transparent focus:border-gray-300 focus:bg-white transition-all resize-none"
                />
              </div>
              <button
                onClick={handleSend}
                disabled={sending}
                className="w-full bg-[#0a0a0a] text-white py-3.5 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {sending ? "Sending..." : "Send Broadcast"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
