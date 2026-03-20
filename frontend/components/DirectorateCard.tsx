"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import type { Directorate } from "@/lib/types";
import {
  Building2, Wallet, Network, Hammer, Users,
  Briefcase, Globe, Shield, Cpu, BarChart3,
} from "lucide-react";

interface DirectorateCardProps {
  directorate: Directorate;
}

const iconMap: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  building: Building2,
  wallet: Wallet,
  network: Network,
  hammer: Hammer,
  users: Users,
  briefcase: Briefcase,
  globe: Globe,
  shield: Shield,
  cpu: Cpu,
  chart: BarChart3,
};

const statusStyles: Record<string, { border: string; glow: string; iconBg: string; iconColor: string; orb: string }> = {
  HEALTHY: {
    border: "rgba(34,197,94,0.4)",
    glow: "0 0 24px rgba(34,197,94,0.2), 0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
    iconBg: "rgba(34,197,94,0.12)",
    iconColor: "#4ade80",
    orb: "rgba(34,197,94,0.15)",
  },
  WARNING: {
    border: "rgba(245,158,11,0.4)",
    glow: "0 0 24px rgba(245,158,11,0.2), 0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
    iconBg: "rgba(245,158,11,0.12)",
    iconColor: "#fbbf24",
    orb: "rgba(245,158,11,0.15)",
  },
  CRITICAL: {
    border: "rgba(239,68,68,0.4)",
    glow: "0 0 24px rgba(239,68,68,0.2), 0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
    iconBg: "rgba(239,68,68,0.12)",
    iconColor: "#f87171",
    orb: "rgba(239,68,68,0.15)",
  },
};

export function DirectorateCard({ directorate }: DirectorateCardProps) {
  const Icon = iconMap[directorate.icon] || Building2;
  const styles = statusStyles[directorate.status] ?? statusStyles.HEALTHY;

  return (
    <Link prefetch href={`/directorate/${directorate.id}`} className="block h-full w-full min-w-0">
      <div
        className="relative h-full rounded-2xl overflow-hidden cursor-pointer group transition-all duration-300"
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
          backdropFilter: "blur(24px) saturate(180%)",
          border: `1px solid ${styles.border}`,
          boxShadow: styles.glow,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)";
          (e.currentTarget as HTMLDivElement).style.background = "linear-gradient(135deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.04) 100%)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
          (e.currentTarget as HTMLDivElement).style.background = "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)";
        }}
      >
        {/* Background orb */}
        <div
          className="absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl opacity-30 group-hover:opacity-50 transition-opacity"
          style={{ background: styles.orb }}
        />

        <div className="relative z-10 p-5">
          {/* Header row */}
          <div className="flex items-start justify-between mb-4">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: styles.iconBg, border: `1px solid ${styles.border}` }}
            >
              <Icon className="h-5 w-5" style={{ color: styles.iconColor }} />
            </div>
            <StatusBadge status={directorate.status} size="sm" />
          </div>

          {/* Name */}
          <h3 className="font-bold text-sm leading-snug text-white mb-1 pr-2">
            {directorate.name}
          </h3>
          {directorate.contact_center && (
            <p className="text-xs mb-3" style={{ color: "rgba(255,255,255,0.35)" }}>
              {directorate.contact_center}
            </p>
          )}

          {/* Footer */}
          <div
            className="flex items-center gap-1.5 mt-3 pt-3"
            style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
          >
            <span className="text-xs font-semibold" style={{ color: styles.iconColor }}>
              {directorate.departments_count}
            </span>
            <span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
              {directorate.departments_count === 1 ? "Department" : "Departments"}
            </span>
          </div>
        </div>

        {/* Bottom accent */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${styles.border}, transparent)` }}
        />
      </div>
    </Link>
  );
}
