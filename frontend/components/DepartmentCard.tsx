import { StatusBadge } from "@/components/StatusBadge";
import type { Department } from "@/lib/types";

interface DepartmentCardProps {
  department: Department;
}

const statusVars: Record<string, { border: string; valueColor: string; bg: string }> = {
  HEALTHY: { border: "var(--status-healthy-border)", valueColor: "var(--rag-green-text)", bg: "var(--status-healthy-icon-bg)" },
  WARNING: { border: "var(--status-warning-border)", valueColor: "var(--rag-amber-text)", bg: "var(--status-warning-icon-bg)" },
  CRITICAL: { border: "var(--status-critical-border)", valueColor: "var(--rag-red-text)", bg: "var(--status-critical-icon-bg)" },
};

export function DepartmentCard({ department }: DepartmentCardProps) {
  const sv = statusVars[department.status] ?? statusVars.HEALTHY;

  return (
    <div
      className="relative rounded-2xl overflow-hidden transition-all duration-300 group"
      style={{
        background: `linear-gradient(135deg, ${sv.bg} 0%, var(--surface-2) 100%)`,
        backdropFilter: "blur(20px)",
        border: `1px solid ${sv.border}`,
        boxShadow: "var(--shadow-sm)",
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; }}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold leading-snug" style={{ color: "var(--text-primary)" }}>{department.name}</h3>
          <StatusBadge status={department.status} size="sm" />
        </div>

        <div className="stat-number text-2xl font-bold mb-0.5" style={{ color: sv.valueColor }}>
          {department.availability.toFixed(2)}%
        </div>
        <p className="text-xs" style={{ color: "var(--text-faint)" }}>
          Month-to-date Availability
        </p>
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${sv.border}, transparent)` }}
      />
    </div>
  );
}
