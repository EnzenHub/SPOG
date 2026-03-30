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
  building: Building2, wallet: Wallet, network: Network, hammer: Hammer,
  users: Users, briefcase: Briefcase, globe: Globe, shield: Shield, cpu: Cpu, chart: BarChart3,
};

const statusVars: Record<string, { border: string; glow: string; iconBg: string; iconColor: string; orb: string }> = {
  HEALTHY: {
    border: "var(--status-healthy-border)",
    glow: "var(--status-healthy-glow)",
    iconBg: "var(--status-healthy-icon-bg)",
    iconColor: "var(--rag-green-text)",
    orb: "var(--status-healthy-orb)",
  },
  WARNING: {
    border: "var(--status-warning-border)",
    glow: "var(--status-warning-glow)",
    iconBg: "var(--status-warning-icon-bg)",
    iconColor: "var(--rag-amber-text)",
    orb: "var(--status-warning-orb)",
  },
  CRITICAL: {
    border: "var(--status-critical-border)",
    glow: "var(--status-critical-glow)",
    iconBg: "var(--status-critical-icon-bg)",
    iconColor: "var(--rag-red-text)",
    orb: "var(--status-critical-orb)",
  },
};

export function DirectorateCard({ directorate }: DirectorateCardProps) {
  const Icon = iconMap[directorate.icon] || Building2;
  const sv = statusVars[directorate.status] ?? statusVars.HEALTHY;

  return (
    <Link prefetch href={`/directorate/${directorate.id}`} className="block h-full w-full min-w-0">
      <div
        className="relative h-full rounded-2xl overflow-hidden cursor-pointer group transition-all duration-300"
        style={{
          background: "linear-gradient(135deg, var(--surface-1) 0%, var(--surface-2) 100%)",
          backdropFilter: "blur(24px) saturate(180%)",
          border: `1px solid ${sv.border}`,
          boxShadow: sv.glow,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)";
          (e.currentTarget as HTMLDivElement).style.background = "linear-gradient(135deg, var(--surface-hover) 0%, var(--surface-hover-2) 100%)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
          (e.currentTarget as HTMLDivElement).style.background = "linear-gradient(135deg, var(--surface-1) 0%, var(--surface-2) 100%)";
        }}
      >
        {/* Background orb */}
        <div
          className="absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl opacity-30 group-hover:opacity-50 transition-opacity"
          style={{ background: sv.orb }}
        />

        <div className="relative z-10 p-5">
          <div className="flex items-start justify-between mb-4">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: sv.iconBg, border: `1px solid ${sv.border}` }}
            >
              <Icon className="h-5 w-5" style={{ color: sv.iconColor }} />
            </div>
            <StatusBadge status={directorate.status} size="sm" />
          </div>

          <h3 className="font-bold text-sm leading-snug mb-1 pr-2" style={{ color: "var(--text-primary)" }}>
            {directorate.name}
          </h3>
          {directorate.contact_center && (
            <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>
              {directorate.contact_center}
            </p>
          )}

          <div
            className="flex items-center gap-1.5 mt-3 pt-3"
            style={{ borderTop: "1px solid var(--border-divider)" }}
          >
            <span className="text-xs font-semibold" style={{ color: sv.iconColor }}>
              {directorate.departments_count}
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {directorate.departments_count === 1 ? "Department" : "Departments"}
            </span>
          </div>
        </div>

        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${sv.border}, transparent)` }}
        />
      </div>
    </Link>
  );
}
