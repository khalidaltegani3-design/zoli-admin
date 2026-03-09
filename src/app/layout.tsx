import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { AdminProvider } from "@/components/AdminProvider";
import Overlays from "@/components/Overlays";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zoli Admin Dashboard",
  description: "Admin panel for Zoli app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AdminProvider>
          <div className="min-h-screen bg-[#eaecf0] flex items-center justify-center p-6 font-sans text-black">
            <div className="w-full max-w-[1380px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] p-6 pr-8 flex gap-8 h-[90vh] min-h-[820px] overflow-hidden">
              <Sidebar />
              <div className="flex-1 flex flex-col py-4 min-h-0 overflow-hidden">
                <TopBar />
                <div className="flex-1 overflow-y-auto pr-2" style={{ scrollbarWidth: "none" }}>
                  {children}
                </div>
              </div>
            </div>
          </div>
          <Overlays />
        </AdminProvider>
      </body>
    </html>
  );
}
