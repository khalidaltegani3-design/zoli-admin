"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdmin } from "./AdminProvider";
import {
  Home,
  Users,
  Zap,
  Send,
  Flag,
  Settings,
  LogOut,
} from "lucide-react";

const navItems = [
  { href: "/", icon: Home, label: "Dashboard" },
  { href: "/users", icon: Users, label: "Users" },
  { href: "/blinks", icon: Zap, label: "Blinks" },
  { href: "/broadcast", icon: Send, label: "Broadcast" },
  { href: "/reports", icon: Flag, label: "Reports" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { isAuthed, logout } = useAdmin();

  return (
    <div className="w-[100px] shrink-0 bg-[#0a0a0a] rounded-[32px] py-10 flex flex-col items-center justify-between shadow-2xl">
      <div className="flex flex-col items-center gap-12 w-full">
        <Link href="/">
          <h1 className="text-white text-3xl font-bold tracking-tighter">Z.</h1>
        </Link>
        <div className="flex flex-col gap-8 text-gray-500 w-full items-center">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative transition-colors ${
                  isActive ? "text-white" : "hover:text-white"
                }`}
                title={item.label}
              >
                <item.icon className="w-6 h-6" />
                {isActive && (
                  <span className="w-1.5 h-1.5 bg-white rounded-full absolute -right-4 top-1/2 -translate-y-1/2" />
                )}
              </Link>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col items-center gap-5">
        {/* Live status */}
        <div className="flex items-center gap-1.5" title="Firebase Connected">
          <span className={`w-2 h-2 rounded-full ${isAuthed ? "bg-green-400 animate-pulse" : "bg-gray-600"}`} />
          <span className="text-[10px] text-gray-500 font-medium">{isAuthed ? "Live" : "Off"}</span>
        </div>
        <button
          onClick={logout}
          className="text-gray-500 hover:text-red-400 transition-colors"
          title="Logout"
        >
          <LogOut className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
