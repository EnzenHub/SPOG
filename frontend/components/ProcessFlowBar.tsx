"use client";

import type { BusinessProcess, KPIStatus } from "@/lib/types";
import { ArrowRight } from "lucide-react";

interface ProcessFlowBarProps {
  processes: BusinessProcess[];
}

const kpiStyles: Record<KPIStatus, { bg: string; border: string; text: string; badge: string; badgeBg: string; badgeBorder: string }> = {
  "Above KPI": {
    bg: "rgba(34,197,94,0.08)",
    border: "rgba(34,197,94,0.4)",
    text: "#4ade80",
    badge: "#4ade80",
    badgeBg: "rgba(34,197,94,0.15)",
    badgeBorder: "rgba(34,197,94,0.35)",
  },
  "Meets KPI": {
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.4)",
    text: "#fbbf24",
    badge: "#fbbf24",
    badgeBg: "rgba(245,158,11,0.15)",
    badgeBorder: "rgba(245,158,11,0.35)",
  },
  "Below KPI": {
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.4)",
    text: "#f87171",
    badge: "#f87171",
    badgeBg: "rgba(239,68,68,0.15)",
    badgeBorder: "rgba(239,68,68,0.35)",
  },
};

export function ProcessFlowBar({ processes }: ProcessFlowBarProps) {
  if (!processes || processes.length === 0) {
    return (
      <div className="text-sm italic py-4" style={{ color: "var(--text-faint)" }}>
        No business processes configured for this directorate.
      </div>
    );
  }

  const sorted = [...processes].sort((a, b) => a.flow_order - b.flow_order);

  return (
    <div className="overflow-x-auto pb-2 custom-scrollbar">
      <div className="flex items-stretch gap-0 min-w-max">
        {sorted.map((bp, idx) => {
          const kpi = bp.kpi_status as KPIStatus;
          const s = kpiStyles[kpi] ?? kpiStyles["Meets KPI"];

          return (
            <div key={bp.id} className="flex items-center">
              <div
                className="flex flex-col items-center rounded-xl px-4 py-3 min-w-[120px] transition-all"
                style={{
                  background: s.bg,
                  border: `1px solid ${s.border}`,
                  backdropFilter: "blur(12px)",
                  boxShadow: `0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 var(--border-row)`,
                }}
              >
                <span className="text-xs font-semibold text-center leading-tight mb-2" style={{ color: "var(--text-primary)" }}>
                  {bp.name}
                </span>
                <span className="stat-number text-lg font-bold" style={{ color: s.text }}>
                  {bp.availability_percent.toFixed(2)}%
                </span>
                <span
                  className="mt-1.5 text-[10px] px-2 py-0.5 rounded-full font-semibold"
                  style={{ background: s.badgeBg, border: `1px solid ${s.badgeBorder}`, color: s.badge }}
                >
                  {kpi}
                </span>
              </div>

              {idx < sorted.length - 1 && (
                <ArrowRight className="h-4 w-4 mx-1.5 flex-shrink-0" style={{ color: "var(--text-faint)" }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4">
        {(["Above KPI", "Meets KPI", "Below KPI"] as KPIStatus[]).map((kpi) => (
          <div key={kpi} className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm"
              style={{ background: kpiStyles[kpi].badgeBg, border: `1px solid ${kpiStyles[kpi].badgeBorder}` }}
            />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>{kpi}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
