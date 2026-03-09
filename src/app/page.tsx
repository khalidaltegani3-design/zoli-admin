"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/components/AdminProvider";
import {
  Users,
  Zap,
  Activity,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface Stats {
  totalUsers: number;
  totalBlinks: number;
  totalMessages: number;
  activeToday: number;
  weeklyData: { day: string; users: number; blinks: number }[];
  contentDistribution: { name: string; value: number }[];
  recentActivity: { text: string; time: string }[];
  health: { label: string; status: "ok" | "error" }[];
}

const DONUT_COLORS = ["#0a0a0a", "#6366f1", "#d1d5db", "#f59e0b", "#ef4444", "#10b981"];

export default function DashboardPage() {
  const { secret, isAuthed, showToast } = useAdmin();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchStats = async () => {
    if (!isAuthed || !secret) return;
    setLoading(true);
    try {
      const res = await fetch("/api/stats", {
        headers: { "x-admin-secret": secret },
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setStats(data);
    } catch {
      showToast("❌ Failed to load stats");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthed, secret]);

  const statCards = [
    { label: "Total Users", value: stats?.totalUsers ?? "—", icon: Users, accent: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Total Blinks", value: stats?.totalBlinks ?? "—", icon: Zap, accent: "text-amber-600", bg: "bg-amber-50" },
    { label: "Active Today", value: stats?.activeToday ?? "—", icon: Activity, accent: "text-green-600", bg: "bg-green-50" },
    { label: "Messages", value: stats?.totalMessages ?? "—", icon: MessageSquare, accent: "text-rose-600", bg: "bg-rose-50" },
  ];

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
    <div className="space-y-8 pb-6">
      {/* Greeting + Refresh */}
      <div className="bg-[#f5f6f8] rounded-[32px] p-8 flex items-center justify-between relative overflow-hidden">
        <div className="z-10">
          <h1 className="text-[34px] font-extrabold text-[#0a0a0a] mb-1 tracking-tight">
            Hello Admin!
          </h1>
          <p className="text-[#6b7280] font-medium text-[15px]">
            It&apos;s good to see you again.
          </p>
        </div>
        <div className="flex items-center gap-3 z-10">
          <button
            onClick={fetchStats}
            className="bg-[#0a0a0a] text-white p-3 rounded-xl hover:bg-gray-800 transition-colors"
            title="Refresh data"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
        <div className="absolute right-24 -bottom-4">
          <svg width="160" height="160" viewBox="0 0 200 200" fill="none">
            <circle cx="100" cy="180" r="70" fill="#0a0a0a" />
            <rect x="85" y="80" width="30" height="30" rx="4" fill="white" stroke="#0a0a0a" strokeWidth="4" />
            <path d="M70 70 Q100 0 130 70" stroke="#0a0a0a" strokeWidth="4" fill="none" />
            <circle cx="92" cy="95" r="3" fill="#0a0a0a" />
            <circle cx="108" cy="95" r="3" fill="#0a0a0a" />
          </svg>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-4 gap-5">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-gray-100 rounded-[24px] p-6 flex items-center gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-shadow"
          >
            <div className={`w-12 h-12 ${card.bg} rounded-2xl flex items-center justify-center shrink-0`}>
              <card.icon className={`w-5 h-5 ${card.accent}`} />
            </div>
            <div>
              <p className={`text-[28px] font-extrabold tracking-tight ${card.accent}`}>
                {card.value}
              </p>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                {card.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-[1fr_280px] gap-6">
        {/* Bar Chart — real weekly data */}
        <div className="bg-white border border-gray-100 rounded-[28px] p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-extrabold tracking-tight text-[#0a0a0a]">
              Weekly Overview
            </h2>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#0a0a0a]" /> Users
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-indigo-400" /> Blinks
              </span>
            </div>
          </div>
          <div className="h-[220px]">
            {stats?.weeklyData && stats.weeklyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weeklyData} barGap={4}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 12, fontWeight: 600 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 12, fontWeight: 600 }} />
                  <Tooltip cursor={{ fill: "#f9fafb" }} contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: "13px", fontWeight: 600 }} />
                  <Bar dataKey="users" fill="#0a0a0a" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="blinks" fill="#818cf8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm font-medium">
                {loading ? "Loading chart data..." : "No data for the last 7 days"}
              </div>
            )}
          </div>
        </div>

        {/* Donut Chart — real status distribution */}
        <div className="bg-white border border-gray-100 rounded-[28px] p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center">
          <h2 className="text-lg font-extrabold tracking-tight text-[#0a0a0a] mb-4 self-start">
            Blink Status
          </h2>
          {stats?.contentDistribution && stats.contentDistribution.length > 0 ? (
            <>
              <div className="w-[160px] h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.contentDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {stats.contentDistribution.map((_, i) => (
                        <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-2 mt-4 w-full">
                {stats.contentDistribution.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                      <span className="font-semibold text-gray-600 capitalize">{item.name}</span>
                    </div>
                    <span className="font-bold text-[#0a0a0a]">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm font-medium">
              {loading ? "Loading..." : "No blink data"}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Live Feed + Platform Health */}
      <div className="grid grid-cols-2 gap-6">
        {/* Recent Activity — real data from API */}
        <div className="bg-white border border-gray-100 rounded-[28px] p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-extrabold tracking-tight text-[#0a0a0a]">
              Recent Activity
            </h2>
            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
              From Firebase
            </span>
          </div>
          <div className="space-y-3 max-h-[260px] overflow-y-auto" style={{ scrollbarWidth: "none" }}>
            {!stats?.recentActivity || stats.recentActivity.length === 0 ? (
              <p className="text-sm text-gray-400 font-medium text-center py-8">
                {loading ? "Loading activity..." : "No recent activity found"}
              </p>
            ) : (
              stats.recentActivity.map((item, i) => (
                <div
                  key={`${item.time}-${i}`}
                  className="flex items-center justify-between bg-[#f9fafb] rounded-2xl px-5 py-3.5"
                >
                  <span className="text-sm font-semibold text-gray-700 truncate mr-4">{item.text}</span>
                  <span className="text-xs font-bold text-gray-400 shrink-0">{item.time}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Platform Health — real from API */}
        <div className="bg-white border border-gray-100 rounded-[28px] p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <h2 className="text-xl font-extrabold tracking-tight text-[#0a0a0a] mb-5">
            Platform Health
          </h2>
          {stats?.health && stats.health.length > 0 ? (
            <div className="space-y-5">
              {stats.health.map((item) => (
                <div key={item.label} className="flex items-center justify-between bg-[#f9fafb] rounded-2xl p-4">
                  <span className="text-sm font-bold text-gray-700">{item.label}</span>
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                    item.status === "ok"
                      ? "bg-green-50 text-green-600"
                      : "bg-red-50 text-red-600"
                  }`}>
                    {item.status === "ok" ? "✓ Operational" : "✕ Error"}
                  </span>
                </div>
              ))}
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Overall Status</span>
                <span className={`text-sm font-extrabold ${
                  stats.health.every((h) => h.status === "ok")
                    ? "text-green-600"
                    : "text-red-600"
                }`}>
                  {stats.health.every((h) => h.status === "ok")
                    ? "All Systems Operational ✓"
                    : "Some Services Down ✕"}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-400 font-medium text-center py-8">
              {loading ? "Checking health..." : "Authenticate to check health"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}