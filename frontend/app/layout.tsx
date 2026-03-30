import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "./providers";
import { ThemeProvider } from "@/lib/theme";
import { ThemeToggle } from "@/components/ThemeToggle";
import Link from "next/link";
import { Upload, AlertTriangle, LayoutDashboard, Shield } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SPOG Dashboard — IT Ops Center",
  description: "Single Pane of Glass — Real-time IT Operations Snapshot",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark">
      <body className={inter.className}>
        <ThemeProvider>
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
                        <h1 className="text-sm font-bold leading-tight tracking-wide" style={{ color: "var(--text-primary)" }}>
                          IT OPS CENTER
                        </h1>
                        <p className="text-[10px] leading-tight" style={{ color: "var(--text-muted)", letterSpacing: "0.1em" }}>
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
                        style={{ background: "var(--rag-green-bg)", border: "1px solid var(--rag-green-border)" }}>
                        <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "var(--rag-green-text)" }} />
                        <span className="text-[10px] font-semibold tracking-wider" style={{ color: "var(--rag-green-text)" }}>LIVE</span>
                      </div>

                      {/* Theme Toggle */}
                      <ThemeToggle />

                      <Link
                        href="/incidents"
                        className="md:hidden p-2 rounded-xl transition-all"
                        style={{ color: "var(--text-muted)" }}
                        title="Incidents"
                      >
                        <AlertTriangle className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                      </Link>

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
        </ThemeProvider>
      </body>
    </html>
  );
}

function NavLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all"
      style={{ color: "var(--nav-text)" }}
    >
      {icon}
      {label}
    </Link>
  );
}
