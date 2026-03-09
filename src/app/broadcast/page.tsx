"use client";

import { useState } from "react";
import { useAdmin } from "@/components/AdminProvider";
import { Send, Trash2, Megaphone } from "lucide-react";

export default function BroadcastPage() {
  const { secret, isAuthed, showToast } = useAdmin();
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
      } else {
        showToast(`❌ ${data.error || "Failed to send"}`);
      }
    } catch {
      showToast("❌ Network error");
    } finally {
      setSending(false);
    }
  };

  const handleClear = () => {
    setTitle("");
    setBody("");
    showToast("🗑️ Form cleared");
  };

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
      <div className="mb-8 shrink-0">
        <h1 className="text-[30px] font-extrabold tracking-tight text-[#0a0a0a]">
          Broadcast
        </h1>
        <p className="text-gray-400 font-medium text-sm mt-1">
          Send push notifications to all users via FCM
        </p>
      </div>

      <div className="grid grid-cols-[1fr_1fr] gap-8 flex-1">
        {/* Form */}
        <div className="bg-white border border-gray-100 rounded-[28px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-[#0a0a0a] rounded-2xl flex items-center justify-center">
              <Megaphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0a0a0a]">
                New Broadcast
              </h2>
              <p className="text-xs text-gray-400 font-medium">
                Compose a notification to send
              </p>
            </div>
          </div>

          <div className="space-y-5 flex-1">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                Notification Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. New Feature Available!"
                className="w-full bg-[#f5f6f8] rounded-xl px-5 py-4 outline-none text-sm font-medium border border-transparent focus:border-gray-300 focus:bg-white transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                Message Body
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your notification message here..."
                rows={6}
                className="w-full bg-[#f5f6f8] rounded-xl px-5 py-4 outline-none text-sm font-medium border border-transparent focus:border-gray-300 focus:bg-white transition-all resize-none"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <button
              onClick={handleClear}
              className="flex items-center gap-2 bg-[#f5f6f8] text-gray-600 px-6 py-3.5 rounded-xl font-bold text-sm hover:bg-gray-200 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </button>
            <button
              onClick={handleSend}
              disabled={sending}
              className="flex-1 flex items-center justify-center gap-2 bg-[#0a0a0a] text-white py-3.5 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {sending ? "Sending..." : "Send Broadcast"}
            </button>
          </div>
        </div>

        {/* Info Panel */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-100 rounded-[28px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <h3 className="text-lg font-extrabold text-[#0a0a0a] mb-4">
              How it works
            </h3>
            <div className="space-y-4">
              {[
                {
                  step: "1",
                  title: "Compose Message",
                  desc: "Write a title and body for your push notification",
                },
                {
                  step: "2",
                  title: "Send to FCM",
                  desc: "The server reads all FCM tokens from Firestore",
                },
                {
                  step: "3",
                  title: "Deliver to Devices",
                  desc: "Firebase sends the notification to all registered devices",
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <div className="w-8 h-8 bg-[#f5f6f8] rounded-full flex items-center justify-center text-xs font-extrabold text-[#0a0a0a] shrink-0">
                    {item.step}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#0a0a0a]">
                      {item.title}
                    </h4>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#f5f6f8] rounded-[28px] p-8">
            <h3 className="text-lg font-extrabold text-[#0a0a0a] mb-2">
              API Reference
            </h3>
            <div className="bg-white rounded-xl p-4 mt-4">
              <p className="text-xs font-mono text-gray-500 mb-2">POST /api/broadcast</p>
              <pre className="text-xs font-mono text-[#0a0a0a] bg-[#f5f6f8] rounded-lg p-3 overflow-x-auto">
{`{
  "title": "Hello!",
  "body": "Check out the new update"
}`}
              </pre>
              <p className="text-xs text-gray-400 font-medium mt-3">
                Header: <span className="font-mono font-bold text-gray-600">x-admin-secret: YOUR_KEY</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
