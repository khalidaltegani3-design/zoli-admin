"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/components/AdminProvider";
import { Users, Phone, Globe, Calendar, RefreshCw } from "lucide-react";

interface UserData {
  id: string;
  name: string;
  phone: string;
  username: string;
  country: string;
  createdAt: string;
}

export default function UsersPage() {
  const { secret, isAuthed } = useAdmin();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    if (!isAuthed) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/users", {
        headers: { "x-admin-secret": secret },
      });
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setUsers(data.users);
    } catch {
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthed) fetchUsers();
  }, [isAuthed]);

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
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div>
          <h1 className="text-[30px] font-extrabold tracking-tight text-[#0a0a0a]">Users</h1>
          <p className="text-gray-400 font-medium text-sm mt-1">Manage all registered users</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-[#f5f6f8] rounded-2xl px-6 py-4 flex items-center gap-3">
            <Users className="w-5 h-5 text-gray-500" />
            <span className="text-2xl font-extrabold text-[#0a0a0a]">{users.length}</span>
            <span className="text-sm font-bold text-gray-500">Total</span>
          </div>
          <button
            onClick={fetchUsers}
            className="bg-[#0a0a0a] text-white p-3 rounded-xl hover:bg-gray-800 transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-5 py-3 rounded-2xl mb-4 text-sm font-bold shrink-0">{error}</div>
      )}

      {/* Users Table */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
        {loading && users.length === 0 ? (
          <div className="text-center py-20 text-gray-400 font-medium">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="text-center py-20 text-gray-400 font-medium">No users found</div>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Table Header */}
            <div className="grid grid-cols-[1fr_1fr_1fr_0.8fr_1fr] gap-4 px-6 py-3 text-[12px] font-bold text-gray-400 uppercase tracking-wider">
              <span>Name</span>
              <span>Username</span>
              <span>Phone</span>
              <span>Country</span>
              <span>Joined</span>
            </div>

            {/* Rows */}
            {users.map((user) => (
              <div
                key={user.id}
                className="grid grid-cols-[1fr_1fr_1fr_0.8fr_1fr] gap-4 bg-[#f9fafb] rounded-2xl px-6 py-5 items-center hover:bg-white hover:shadow-[0_8px_25px_rgba(0,0,0,0.05)] transition-all border border-transparent hover:border-gray-100"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#0a0a0a] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {user.name?.[0]?.toUpperCase() || "?"}
                  </div>
                  <span className="font-bold text-[14px] text-[#0a0a0a] truncate">{user.name || "—"}</span>
                </div>
                <span className="text-[14px] text-gray-500 font-semibold truncate">@{user.username || "—"}</span>
                <div className="flex items-center gap-2 text-[14px] text-gray-500 font-semibold">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">{user.phone || "—"}</span>
                </div>
                <div className="flex items-center gap-2 text-[14px] text-gray-500 font-semibold">
                  <Globe className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">{user.country || "—"}</span>
                </div>
                <div className="flex items-center gap-2 text-[13px] text-gray-400 font-semibold">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
