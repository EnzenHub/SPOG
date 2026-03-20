import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "./providers";
import Link from "next/link";
import { Bell, Upload, AlertTriangle, LayoutDashboard, Shield, Activity } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SPOG Dashboard — IT Ops Center",
  description: "Single Pane of Glass — Real-time IT Operations Snapshot",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <QueryProvider>
          <div className="min-h-screen">
            {/* ── Header ── */}
            <header className="glass-nav sticky top-0 z-50">
              <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                  {/* Brand */}
                  <Link href="/" className="flex items-center gap-3 group">
                    <div className="relative w-9 h-9 flex-shrink-0">
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-600 to-purple-800 opacity-80 group-hover:opacity-100 transition-opacity" />
                      <div className="absolute inset-0 rounded-xl flex items-center justify-center">
                        <Shield className="h-4.5 w-4.5 text-white" style={{ width: 18, height: 18 }} />
                      </div>
                      <div className="absolute inset-0 rounded-xl ring-1 ring-violet-500/30 group-hover:ring-violet-400/50 transition-all" />
                    </div>
                    <div>
                      <h1 className="text-sm font-bold leading-tight text-white tracking-wide">
                        IT OPS CENTER
                      </h1>
                      <p className="text-[10px] leading-tight" style={{ color: "rgba(255,255,255,0.35)", letterSpacing: "0.1em" }}>
                        REAL TIME SNAPSHOT
                      </p>
                    </div>
                  </Link>

                  {/* Nav Links */}
                  <nav className="hidden md:flex items-center gap-1">
                    <NavLink href="/" icon={<LayoutDashboard className="h-3.5 w-3.5" />} label="Dashboard" />
                    <NavLink href="/incidents" icon={<AlertTriangle className="h-3.5 w-3.5" />} label="Incidents" />
                    <NavLink href="/upload" icon={<Upload className="h-3.5 w-3.5" />} label="Upload Data" />
                  </nav>

                  {/* Right Icons */}
                  <div className="flex items-center gap-2">
                    {/* Live indicator */}
                    <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                      style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)" }}>
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-[10px] font-semibold text-green-400 tracking-wider">LIVE</span>
                    </div>

                    <Link
                      href="/incidents"
                      className="md:hidden p-2 rounded-xl transition-all"
                      style={{ color: "rgba(255,255,255,0.5)" }}
                      title="Incidents"
                    >
                      <AlertTriangle className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                    </Link>

                    <button
                      className="relative p-2 rounded-xl transition-all"
                      style={{ color: "rgba(255,255,255,0.5)" }}
                      title="Notifications"
                    >
                      <Bell className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                      <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-violet-500" />
                    </button>

                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                      <Activity className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </div>
            </header>

            {/* ── Main Content ── */}
            <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {children}
            </main>
          </div>
        </QueryProvider>
      </body>
    </html>
  );
}

function NavLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all"
      style={{ color: "rgba(255,255,255,0.55)" }}
    >
      {icon}
      {label}
    </Link>
  );
}
