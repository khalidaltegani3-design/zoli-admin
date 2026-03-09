"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/components/AdminProvider";
import { Flag, RefreshCw, CheckCircle, XCircle, Clock } from "lucide-react";

interface Report {
  id: string;
  type: string;
  reason: string;
  reportedId: string;
  reportedBy: string;
  status: string;
  createdAt: string | null;
}

export default function ReportsPage() {
  const { secret, isAuthed, showToast } = useAdmin();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchReports = async () => {
    if (!isAuthed) return;
    setLoading(true);
    try {
      const res = await fetch("/api/reports", {
        headers: { "x-admin-secret": secret },
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setReports(data.reports);
    } catch {
      showToast("❌ Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      const res = await fetch("/api/reports", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-secret": secret,
        },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Failed");
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      showToast(`✅ Report marked as ${status}`);
    } catch {
      showToast("❌ Failed to update report");
    } finally {
      setUpdating(null);
    }
  };

  useEffect(() => {
    if (isAuthed) fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
          <h1 className="text-[30px] font-extrabold tracking-tight text-[#0a0a0a]">Reports</h1>
          <p className="text-gray-400 font-medium text-sm mt-1">Review flagged content and user reports</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-[#f5f6f8] rounded-2xl px-6 py-4 flex items-center gap-3">
            <Flag className="w-5 h-5 text-red-500" />
            <span className="text-2xl font-extrabold text-[#0a0a0a]">{reports.length}</span>
            <span className="text-sm font-bold text-gray-500">Total</span>
          </div>
          <button
            onClick={fetchReports}
            className="bg-[#0a0a0a] text-white p-3 rounded-xl hover:bg-gray-800 transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
        {loading && reports.length === 0 ? (
          <div className="text-center py-20 text-gray-400 font-medium">Loading reports...</div>
        ) : reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center">
              <Flag className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#0a0a0a]">No Reports Yet</h2>
            <p className="text-gray-400 font-medium max-w-sm">
              When users report content, flagged items will appear here from
              the <span className="font-mono font-bold text-gray-600">reports</span> collection in Firestore.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Table Header */}
            <div className="grid grid-cols-[1fr_1fr_1.5fr_0.8fr_0.8fr_1fr] gap-4 px-6 py-3 text-[12px] font-bold text-gray-400 uppercase tracking-wider">
              <span>Type</span>
              <span>Reported ID</span>
              <span>Reason</span>
              <span>Status</span>
              <span>Date</span>
              <span className="text-right">Actions</span>
            </div>

            {reports.map((report) => (
              <div
                key={report.id}
                className="grid grid-cols-[1fr_1fr_1.5fr_0.8fr_0.8fr_1fr] gap-4 bg-[#f9fafb] rounded-2xl px-6 py-5 items-center hover:bg-white hover:shadow-[0_8px_25px_rgba(0,0,0,0.05)] transition-all border border-transparent hover:border-gray-100"
              >
                <div className="flex items-center gap-2">
                  <Flag className="w-4 h-4 text-red-400" />
                  <span className="font-bold text-[14px] text-[#0a0a0a] capitalize">{report.type}</span>
                </div>
                <span className="text-[13px] text-gray-400 font-mono truncate">
                  {report.reportedId.slice(0, 14)}...
                </span>
                <span className="text-[14px] text-gray-600 font-semibold truncate">
                  {report.reason || "No reason provided"}
                </span>
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[12px] font-bold w-fit ${
                  report.status === "resolved"
                    ? "bg-green-50 text-green-600"
                    : report.status === "dismissed"
                    ? "bg-gray-100 text-gray-500"
                    : "bg-amber-50 text-amber-600"
                }`}>
                  {report.status === "resolved" ? <CheckCircle className="w-3 h-3" /> :
                   report.status === "dismissed" ? <XCircle className="w-3 h-3" /> :
                   <Clock className="w-3 h-3" />}
                  {report.status}
                </span>
                <span className="text-[13px] text-gray-400 font-semibold">
                  {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : "—"}
                </span>
                <div className="flex justify-end gap-2">
                  {report.status === "pending" && (
                    <>
                      <button
                        onClick={() => updateStatus(report.id, "resolved")}
                        disabled={updating === report.id}
                        className="bg-green-500 text-white px-3 py-1.5 rounded-lg text-[12px] font-bold hover:bg-green-600 transition-colors disabled:opacity-50"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => updateStatus(report.id, "dismissed")}
                        disabled={updating === report.id}
                        className="bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-[12px] font-bold hover:bg-gray-300 transition-colors disabled:opacity-50"
                      >
                        Dismiss
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}