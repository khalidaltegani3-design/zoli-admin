"use client";

import { useState, useEffect } from "react";
import { useAdmin } from "@/components/AdminProvider";
import {
  Settings as SettingsIcon,
  Key,
  Database,
  Shield,
  LogOut,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

interface HealthItem {
  label: string;
  status: "ok" | "error";
}

export default function SettingsPage() {
  const { isAuthed, logout, showToast, secret } = useAdmin();
  const [maintenance, setMaintenance] = useState(false);
  const [healthItems, setHealthItems] = useState<HealthItem[]>([]);
  const [checking, setChecking] = useState(false);

  const checkHealth = async () => {
    if (!isAuthed || !secret) return;
    setChecking(true);
    try {
      const res = await fetch("/api/stats", {
        headers: { "x-admin-secret": secret },
      });
      if (!res.ok) throw new Error("API unreachable");
      const data = await res.json();
      // Auth is OK if we got here
      const items: HealthItem[] = [
        { label: "Authentication", status: "ok" },
        ...(data.health || []),
      ];
      setHealthItems(items);
    } catch {
      setHealthItems([
        { label: "Authentication", status: "error" },
        { label: "Firestore", status: "error" },
        { label: "FCM", status: "error" },
      ]);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (isAuthed) checkHealth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthed]);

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
          Settings
        </h1>
        <p className="text-gray-400 font-medium text-sm mt-1">
          App configuration and security
        </p>
      </div>

      <div className="grid grid-cols-2 gap-8 flex-1">
        {/* Left Column */}
        <div className="flex flex-col gap-6">
          {/* General Settings */}
          <div className="bg-white border border-gray-100 rounded-[28px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-[#f5f6f8] rounded-2xl flex items-center justify-center">
                <SettingsIcon className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#0a0a0a]">
                  General
                </h2>
                <p className="text-xs text-gray-400 font-medium">
                  App-wide settings
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Maintenance Mode */}
              <div className="flex items-center justify-between bg-[#f9fafb] rounded-2xl p-5">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="text-sm font-bold text-[#0a0a0a]">
                      Maintenance Mode
                    </p>
                    <p className="text-xs text-gray-400 font-medium">
                      Temporarily disable user access
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setMaintenance(!maintenance);
                    showToast(
                      maintenance
                        ? "✅ Maintenance mode disabled"
                        : "🔧 Maintenance mode enabled"
                    );
                  }}
                  className={`relative w-12 h-7 rounded-full transition-colors ${
                    maintenance ? "bg-amber-500" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                      maintenance ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>

              {/* App Version */}
              <div className="flex items-center justify-between bg-[#f9fafb] rounded-2xl p-5">
                <div>
                  <p className="text-sm font-bold text-[#0a0a0a]">
                    App Version
                  </p>
                  <p className="text-xs text-gray-400 font-medium">
                    Current running version
                  </p>
                </div>
                <span className="text-sm font-extrabold text-[#0a0a0a] bg-white px-4 py-2 rounded-xl border border-gray-100">
                  v1.0.0
                </span>
              </div>

              {/* Environment */}
              <div className="flex items-center justify-between bg-[#f9fafb] rounded-2xl p-5">
                <div>
                  <p className="text-sm font-bold text-[#0a0a0a]">
                    Environment
                  </p>
                  <p className="text-xs text-gray-400 font-medium">
                    Current deployment mode
                  </p>
                </div>
                <span className="text-xs font-bold bg-green-50 text-green-600 px-4 py-2 rounded-full">
                  Production
                </span>
              </div>
            </div>
          </div>

          {/* API Endpoints */}
          <div className="bg-white border border-gray-100 rounded-[28px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                <Database className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#0a0a0a]">
                  API Endpoints
                </h2>
                <p className="text-xs text-gray-400 font-medium">
                  Available admin routes
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-3 text-sm">
              {[
                { method: "GET", path: "/api/stats", desc: "Dashboard stats" },
                { method: "GET", path: "/api/users", desc: "List users" },
                { method: "GET", path: "/api/blinks", desc: "List blinks" },
                { method: "DEL", path: "/api/blinks?id=x", desc: "Delete blink" },
                { method: "POST", path: "/api/broadcast", desc: "Send push" },
              ].map((ep, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-[#f9fafb] rounded-xl px-4 py-3"
                >
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-bold min-w-[40px] text-center ${
                      ep.method === "GET"
                        ? "bg-green-50 text-green-600"
                        : ep.method === "POST"
                        ? "bg-blue-50 text-blue-600"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {ep.method}
                  </span>
                  <code className="text-[13px] font-mono text-gray-600 flex-1">
                    {ep.path}
                  </code>
                  <span className="text-gray-400 text-[12px]">{ep.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          {/* Status Cards — real health from API */}
          <div className="bg-white border border-gray-100 rounded-[28px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center">
                  <Key className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#0a0a0a]">
                    Connection Status
                  </h2>
                  <p className="text-xs text-gray-400 font-medium">
                    Live service health
                  </p>
                </div>
              </div>
              <button
                onClick={checkHealth}
                className="text-gray-400 hover:text-black transition-colors p-2 rounded-full hover:bg-[#f5f6f8]"
                title="Re-check health"
              >
                <RefreshCw className={`w-4 h-4 ${checking ? "animate-spin" : ""}`} />
              </button>
            </div>
            <div className="space-y-4">
              {healthItems.length === 0 ? (
                <p className="text-sm text-gray-400 font-medium text-center py-4">
                  {checking ? "Checking services..." : "Click refresh to check"}
                </p>
              ) : (
                healthItems.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between bg-[#f9fafb] rounded-2xl p-4"
                  >
                    <span className="text-sm font-bold text-gray-700">
                      {item.label}
                    </span>
                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                        item.status === "ok"
                          ? "bg-green-50 text-green-600"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {item.status === "ok" ? "✓ Operational" : "✕ Error"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Security */}
          <div className="bg-white border border-gray-100 rounded-[28px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#0a0a0a]">
                  Security
                </h2>
                <p className="text-xs text-gray-400 font-medium">
                  Account and session management
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-[#f9fafb] rounded-2xl p-5">
                <p className="text-sm font-bold text-gray-700 mb-1">
                  Admin Session
                </p>
                <p className="text-xs text-gray-400 font-medium mb-4">
                  Your session is active. Logging out will clear your admin key
                  and return you to the authentication screen.
                </p>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 bg-red-500 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-red-600 transition-colors w-full justify-center"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-red-50/50 border border-red-100 rounded-[28px] p-8">
            <h3 className="text-lg font-extrabold text-red-600 mb-2">
              Danger Zone
            </h3>
            <p className="text-xs text-red-400 font-medium mb-4">
              These actions are irreversible. Proceed with caution.
            </p>
            <button
              disabled
              className="bg-red-100 text-red-400 px-6 py-3 rounded-xl text-sm font-bold w-full cursor-not-allowed"
            >
              Reset All Data (Coming Soon)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}