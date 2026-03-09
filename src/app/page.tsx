"use client";

import { useEffect, useState } from "react";
import {
  Home,
  GraduationCap,
  User,
  Settings,
  LogOut,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock,
  Star,
  Activity,
  MessageSquare,
  Figma,
  Camera,
  PlaySquare,
  PenTool,
  MonitorPlay
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface Stats {
  totalUsers: number;
  totalBlinks: number;
  totalMessages: number;
}

const mockChartData = [
  { name: "mon", value: 1.2 },
  { name: "tue", value: 2.5 },
  { name: "wed", value: 4.5 },
  { name: "thu", value: 2.2 },
  { name: "fri", value: 6.8 },
  { name: "sat", value: 4.8 },
  { name: "sun", value: 3.5 },
];

export default function AppDashboard() {
  const [secret, setSecret] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [broadcastResult, setBroadcastResult] = useState("");
  const [showBroadcast, setShowBroadcast] = useState(false);

  const fetchStats = async () => {
    if (!secret) return;
    setLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/stats", {
        headers: { "x-admin-secret": secret },
      });
      if (!res.ok) throw new Error("Key Error");
      const data = await res.json();
      setStats(data);
    } catch (e: unknown) {
      setAuthError("Invalid Admin Key");
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const sendBroadcast = async () => {
    if (!secret || !title || !body) return;
    setBroadcastResult("Sending...");
    try {
      const res = await fetch("/api/broadcast", {
        method: "POST",
        headers: { "x-admin-secret": secret, "Content-Type": "application/json" },
        body: JSON.stringify({ title, body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setBroadcastResult("✅ Sent successfully!");
      setTimeout(() => setBroadcastResult(""), 3000);
    } catch (e: unknown) {
      setBroadcastResult("❌ Failed to send");
    }
  };

  return (
    <div className="min-h-screen bg-[#eaecf0] flex items-center justify-center p-6 font-sans text-black">
      {/* Main Container */}
      <div className="w-full max-w-[1380px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] p-6 pr-8 flex gap-8 h-[90vh] min-h-[820px] overflow-hidden">
        
        {/* Sidebar */}
        <div className="w-[100px] shrink-0 bg-[#0a0a0a] rounded-[32px] py-10 flex flex-col items-center justify-between shadow-2xl">
          <div className="flex flex-col items-center gap-14 w-full">
            <h1 className="text-white text-3xl font-bold tracking-tighter">Z.</h1>
            <div className="flex flex-col gap-10 text-gray-500 w-full items-center">
              <button className="text-white relative">
                <Home className="w-6 h-6" />
                <span className="w-1.5 h-1.5 bg-white rounded-full absolute -right-4 top-1/2 -translate-y-1/2"></span>
              </button>
              <button className="hover:text-white transition-colors"><GraduationCap className="w-6 h-6" /></button>
              <button className="hover:text-white transition-colors"><User className="w-6 h-6" /></button>
              <button className="hover:text-white transition-colors"><MessageSquare className="w-6 h-6" /></button>
              <button className="hover:text-white transition-colors"><Settings className="w-6 h-6" /></button>
            </div>
          </div>
          <button className="text-gray-500 hover:text-white transition-colors">
            <LogOut className="w-6 h-6" />
          </button>
        </div>

        {/* Content Structure */}
        <div className="flex-1 grid grid-cols-[1.2fr_1fr] gap-x-14 py-4 min-h-0 overflow-hidden">
          
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-8 h-full overflow-hidden">
            
            {/* Greeting Card */}
            <div className="bg-[#f5f6f8] rounded-[32px] p-8 flex items-center justify-between relative overflow-hidden h-[180px] shrink-0">
              <div className="z-10 mt-2">
                <h1 className="text-[34px] font-extrabold text-[#0a0a0a] mb-1 tracking-tight">Hello Admin!</h1>
                <p className="text-[#6b7280] font-medium text-[15px]">It's good to see you again.</p>
              </div>
              <div className="absolute right-6 -bottom-4">
                <svg width="180" height="180" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="100" cy="180" r="70" fill="#0a0a0a" />
                  <rect x="85" y="80" width="30" height="30" rx="4" fill="white" stroke="#0a0a0a" strokeWidth="4"/>
                  <path d="M70 70 Q100 0 130 70" stroke="#0a0a0a" strokeWidth="4" fill="none"/>
                  <circle cx="92" cy="95" r="3" fill="#0a0a0a"/>
                  <circle cx="108" cy="95" r="3" fill="#0a0a0a"/>
                  <path d="M140 120 Q160 80 170 110" stroke="#0a0a0a" strokeWidth="4" fill="none" strokeLinecap="round"/>
                </svg>
              </div>
            </div>

            {/* Auth Progress Row */}
            <div className="flex items-center gap-4 shrink-0 px-1">
              <div className="flex-1 bg-white border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-[24px] p-4 px-5 flex items-center gap-5">
                <div className="w-[52px] h-[52px] shrink-0 bg-indigo-50 rounded-full flex items-center justify-center text-2xl">
                  {stats ? "✅" : "🔐"}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-[#0a0a0a] text-lg leading-snug">System Status</h3>
                  <input 
                    type="password" 
                    value={secret} 
                    onChange={e => setSecret(e.target.value)}
                    placeholder="Enter Secret Key..." 
                    className="text-gray-400 text-sm font-medium bg-transparent outline-none w-full max-w-[150px] placeholder-gray-300"
                  />
                  {authError && <span className="text-red-500 text-xs ml-2 absolute">{authError}</span>}
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative flex items-center justify-center w-12 h-12">
                    <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 36 36">
                      <path className="text-gray-100" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path className="text-[#0a0a0a] transition-all duration-1000 ease-out" strokeDasharray={`${stats ? 100 : 15}, 100`} strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <span className="absolute text-[11px] font-bold">{stats ? "100%" : "0%"}</span>
                  </div>
                  <button onClick={fetchStats} className="bg-[#0a0a0a] text-white px-7 py-3 rounded-[14px] text-sm font-bold shadow-md hover:bg-gray-800 transition-colors">
                    {loading ? "..." : (stats ? "Verified" : "Unlock")}
                  </button>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button className="w-[52px] h-[52px] rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-black hover:border-black transition-colors"><ChevronLeft className="w-6 h-6"/></button>
                <button className="w-[52px] h-[52px] rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-black hover:border-black transition-colors"><ChevronRight className="w-6 h-6"/></button>
              </div>
            </div>

            {/* Activities List */}
            <div className="flex-1 flex flex-col min-h-0 pl-1">
              <div className="flex items-end justify-between mb-6">
                <h2 className="text-[26px] font-extrabold tracking-tight text-[#0a0a0a]">Activity Logs</h2>
                <div className="flex gap-6 text-[15px] font-semibold">
                  <span className="text-[#0a0a0a] cursor-pointer relative pb-1">
                    All Events
                    <span className="absolute bottom-0 left-0 w-full h-[3px] bg-black rounded-full"></span>
                  </span>
                  <span className="text-gray-400 hover:text-gray-600 cursor-pointer pb-1 transition-colors">Users</span>
                  <span className="text-gray-400 hover:text-gray-600 cursor-pointer pb-1 transition-colors">Blinks</span>
                </div>
              </div>
              
              <div className="pr-4 -mr-4 flex-col flex gap-[14px] overflow-y-auto pb-6" style={{ scrollbarWidth: "none" }}>
                {/* Mock List matching design items directly */}
                {[
                  { icon: <MonitorPlay className="w-5 h-5 text-indigo-500"/>, color: 'bg-indigo-50/50', t1: "System Init", t2: "by Administrator", stat1: "6h 30min", stat2: "4.9" },
                  { icon: <Camera className="w-5 h-5 text-zinc-800"/>, color: 'bg-zinc-50', t1: "Analytics Setup", t2: "by Gordon Norman", stat1: "3h 15min", stat2: "4.7" },
                  { icon: <Figma className="w-5 h-5 text-rose-500"/>, color: 'bg-rose-50/50', t1: "Master Metrics", t2: "by Sophie Gill", stat1: "7h 40min", stat2: "4.6" },
                  { icon: <PenTool className="w-5 h-5 text-amber-500"/>, color: 'bg-amber-50/50', t1: "Basics of Routing", t2: "by Jean Tate", stat1: "11h 30min", stat2: "4.8" },
                  { icon: <PlaySquare className="w-5 h-5 text-cyan-600"/>, color: 'bg-cyan-50/50', t1: "FCM Broadcasts", t2: "by David Green", stat1: "5h 35min", stat2: "4.7" },
                ].map((item, i) => (
                  <div key={i} className="bg-[#f9fafb] rounded-[24px] p-[18px] flex items-center justify-between hover:bg-white hover:shadow-[0_10px_30px_rgba(0,0,0,0.06)] transition-all cursor-pointer border border-transparent hover:border-gray-100 shrink-0">
                    <div className="flex items-center gap-5 w-[42%]">
                      <div className={`w-[50px] h-[50px] shrink-0 ${item.color} shadow-sm rounded-2xl flex items-center justify-center`}>
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="font-bold text-[#0a0a0a] text-[15px] leading-tight mb-1 truncate">{item.t1}</h4>
                        <p className="text-[13px] text-gray-400 font-semibold">{item.t2}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-[13px] font-bold text-[#0a0a0a] shrink-0">
                      <div className="flex items-center gap-2 w-[85px]"><Clock className="w-[15px] h-[15px] text-gray-400"/> {item.stat1}</div>
                      <div className="flex items-center gap-1.5"><Star className="w-[15px] h-[15px] text-gray-400"/> {item.stat2}</div>
                    </div>
                    <button className="bg-[#0a0a0a] text-white px-5 py-[10px] rounded-xl text-[13px] font-bold tracking-wide hover:bg-gray-800 transition-colors shadow-sm shrink-0">
                      View log
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>


          {/* RIGHT COLUMN */}
          <div className="flex flex-col h-full pl-2">
            
            {/* Top Bar */}
            <div className="flex items-center gap-6 justify-end w-full mb-10 pt-2 shrink-0">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-[18px] top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="" className="bg-[#f5f6f8] rounded-full py-3 pl-12 pr-4 w-[280px] outline-none font-medium text-sm transition-shadow focus:shadow-sm focus:bg-white focus:border focus:border-gray-200 border border-transparent" />
              </div>
              <div className="flex items-center gap-4">
                <button className="text-gray-600 relative hover:text-black transition-colors shrink-0">
                  <Bell className="w-6 h-6" />
                  <span className="w-2.5 h-2.5 bg-red-500 rounded-full absolute top-[1px] right-[2px] border-2 border-white"></span>
                </button>
                <img src="https://ui-avatars.com/api/?name=Admin&background=0a0a0a&color=fff&rounded=true" alt="Profile" className="w-[42px] h-[42px] rounded-full object-cover shadow-sm bg-gray-200 shrink-0" />
              </div>
            </div>

            {/* Dual Stats Header */}
            <div className="grid grid-cols-2 gap-5 shrink-0 mb-9">
              <div className="bg-[#f5f6f8] rounded-[28px] p-7 flex items-center gap-5">
                <span className="text-[44px] leading-none font-extrabold tracking-tighter text-[#0a0a0a]">{stats ? stats.totalUsers : "11"}</span>
                <span className="text-[14px] font-bold text-gray-500 leading-tight w-20 tracking-tight">Users<br/>registered</span>
              </div>
              <div className="bg-[#f5f6f8] rounded-[28px] p-7 flex items-center gap-5">
                <span className="text-[44px] leading-none font-extrabold tracking-tighter text-[#0a0a0a]">{stats ? stats.totalBlinks : "4"}</span>
                <span className="text-[14px] font-bold text-gray-500 leading-tight w-20 tracking-tight">Active<br/>sessions</span>
              </div>
            </div>

            {/* Chart Block */}
            <div className="flex-1 flex flex-col min-h-[200px]">
              <div className="flex items-center justify-between mb-4 mt-2">
                <h2 className="text-[22px] font-extrabold tracking-tight text-[#0a0a0a]">Your statistics</h2>
              </div>
              <div className="flex items-center justify-between mb-6 text-[13px] font-bold">
                <div className="flex gap-6">
                  <span className="text-[#0a0a0a]">Network Activity</span>
                  <span className="text-gray-400">Database Load</span>
                </div>
                <button className="flex items-center gap-1.5 text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 hover:bg-gray-100">
                  Weekly <span className="text-[10px]">▼</span>
                </button>
              </div>
              
              <div className="flex-1 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockChartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 13, fontWeight: 600}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 13, fontWeight: 600}} domain={[0, 8]} ticks={[0, 2, 4, 6, 8]} dx={-10} />
                    <Tooltip cursor={{stroke: '#f3f4f6', strokeWidth: 2}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)'}} />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#0a0a0a" 
                      strokeWidth={3} 
                      dot={{ r: 5, strokeWidth: 3, fill: '#fff', stroke: '#0a0a0a' }}
                      activeDot={{ r: 8, strokeWidth: 0, fill: '#0a0a0a' }} 
                      isAnimationActive={true}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bottom Promo Card -> Broadcast */}
            <div className="bg-[#f5f6f8] rounded-[32px] p-7 relative overflow-hidden mt-8 shrink-0 h-[170px] flex items-center justify-between">
              <div className="z-10 w-[60%]">
                <h3 className="text-[20px] font-extrabold text-[#0a0a0a] mb-2">Send Broadcast!</h3>
                <p className="text-[13px] text-gray-500 font-bold mb-5 leading-snug">Notify your users with push alerts instantly to all active devices.</p>
                <button onClick={() => setShowBroadcast(!showBroadcast)} className="bg-[#0a0a0a] text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-[0_6px_15px_rgba(0,0,0,0.15)] hover:bg-gray-800 hover:-translate-y-0.5 transition-all">
                  Broadcast
                </button>
              </div>
              
              {/* Absolut pos vector/illustration on the right */}
              <div className="absolute right-0 bottom-0 pointer-events-none">
                <svg width="150" height="150" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Decorative book and brain matching the line-art style */}
                  <path d="M60 140 H140 V155 Q100 165 60 155 Z" stroke="#0a0a0a" strokeWidth="3" fill="white"/>
                  <path d="M100 140 V110" stroke="#0a0a0a" strokeWidth="3"/>
                  <path d="M70 110 Q100 60 130 110" stroke="#0a0a0a" strokeWidth="3" fill="transparent"/>
                  <path d="M80 90 Q100 50 120 90" stroke="#0a0a0a" strokeWidth="3" fill="transparent"/>
                  <path d="M65 140 L95 145" stroke="#0a0a0a" strokeWidth="2" strokeDasharray="3 3"/>
                  <circle cx="100" cy="100" r="30" stroke="#0a0a0a" strokeWidth="3" fill="none"/>
                  <path d="M100 70 V130" stroke="#0a0a0a" strokeWidth="3" strokeDasharray="4 4" fill="none"/>
                  <path d="M70 100 H130" stroke="#0a0a0a" strokeWidth="3" strokeDasharray="4 4" fill="none"/>
                  <circle cx="150" cy="50" r="4" fill="#0a0a0a"/>
                  <path d="M160 30 L165 40" stroke="#0a0a0a" strokeWidth="2"/>
                  <circle cx="40" cy="80" r="2" fill="#0a0a0a"/>
                </svg>
              </div>

              {/* Minimal Broadcast Overlay Context Form */}
              {showBroadcast && (
                <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 p-6 flex flex-col justify-center animate-in fade-in zoom-in-95 duration-200 font-sans">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-extrabold text-[15px]">Push Notification</h4>
                    <button onClick={() => setShowBroadcast(false)} className="text-gray-400 hover:text-black">✕</button>
                  </div>
                  <input type="text" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" className="bg-[#f5f6f8] text-sm text-black rounded-lg px-3 py-2 mb-2 w-full outline-none font-semibold"/>
                  <input type="text" value={body} onChange={e=>setBody(e.target.value)} placeholder="Message body" className="bg-[#f5f6f8] text-sm text-black rounded-lg px-3 py-2 mb-3 w-full outline-none font-semibold"/>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-600">{broadcastResult}</span>
                    <button onClick={sendBroadcast} disabled={!secret} className="bg-black text-white px-4 py-1.5 rounded-lg text-sm font-bold disabled:opacity-50">Send</button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
