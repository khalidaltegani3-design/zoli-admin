"use client";

import { Search, Bell, Megaphone, RefreshCw } from "lucide-react";
import { useAdmin } from "./AdminProvider";

export default function TopBar() {
  const { secret, setSecret, isAuthed, setIsAuthed, showToast, setShowModal } =
    useAdmin();

  const handleUnlock = async () => {
    if (!secret) return;
    try {
      const res = await fetch("/api/stats", {
        headers: { "x-admin-secret": secret },
      });
      if (res.ok) {
        setIsAuthed(true);
        showToast("✅ Authenticated successfully");
      } else {
        setIsAuthed(false);
        showToast("❌ Invalid Admin Key");
      }
    } catch {
      showToast("❌ Connection error");
    }
  };

  return (
    <div className="flex items-center gap-6 justify-between w-full mb-8 shrink-0">
      {/* Secret Input (compact) */}
      <div className="flex items-center gap-3">
        {!isAuthed ? (
          <div className="flex items-center gap-2 bg-[#f5f6f8] rounded-full px-5 py-2.5">
            <span className="text-lg">🔐</span>
            <input
              type="password"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
              placeholder="Admin Secret Key..."
              className="bg-transparent outline-none text-sm font-medium w-[180px] placeholder-gray-400"
            />
            <button
              onClick={handleUnlock}
              className="bg-[#0a0a0a] text-white px-4 py-1.5 rounded-full text-xs font-bold hover:bg-gray-800 transition-colors"
            >
              Unlock
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 bg-green-50 text-green-700 rounded-full px-5 py-2.5 text-sm font-bold">
            <span>✅</span> Authenticated
          </div>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Quick Broadcast */}
        {isAuthed && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-[#0a0a0a] text-white px-4 py-2.5 rounded-full text-xs font-bold hover:bg-gray-800 transition-colors"
            title="Quick Broadcast"
          >
            <Megaphone className="w-4 h-4" />
            <span className="hidden md:inline">Broadcast</span>
          </button>
        )}
        {/* Refresh */}
        <button
          onClick={() => {
            window.location.reload();
          }}
          className="text-gray-500 hover:text-black transition-colors p-2 rounded-full hover:bg-[#f5f6f8]"
          title="Refresh"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="w-5 h-5 absolute left-[18px] top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-[#f5f6f8] rounded-full py-3 pl-12 pr-4 w-[200px] outline-none font-medium text-sm border border-transparent focus:bg-white focus:border-gray-200 transition-all"
          />
        </div>
        <button className="text-gray-600 relative hover:text-black transition-colors shrink-0">
          <Bell className="w-6 h-6" />
          <span className="w-2.5 h-2.5 bg-red-500 rounded-full absolute top-[1px] right-[2px] border-2 border-white" />
        </button>
        <img
          src="https://ui-avatars.com/api/?name=Admin&background=0a0a0a&color=fff&rounded=true"
          alt="Profile"
          className="w-[42px] h-[42px] rounded-full object-cover shadow-sm bg-gray-200 shrink-0"
        />
      </div>
    </div>
  );
}
