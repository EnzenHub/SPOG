import { StatusBadge } from "@/components/StatusBadge";
import type { Department } from "@/lib/types";

interface DepartmentCardProps {
  department: Department;
}

const statusStyles: Record<string, { border: string; valueColor: string; bg: string }> = {
  HEALTHY: {
    border: "rgba(34,197,94,0.35)",
    valueColor: "#4ade80",
    bg: "rgba(34,197,94,0.05)",
  },
  WARNING: {
    border: "rgba(245,158,11,0.35)",
    valueColor: "#fbbf24",
    bg: "rgba(245,158,11,0.05)",
  },
  CRITICAL: {
    border: "rgba(239,68,68,0.35)",
    valueColor: "#f87171",
    bg: "rgba(239,68,68,0.05)",
  },
};

export function DepartmentCard({ department }: DepartmentCardProps) {
  const styles = statusStyles[department.status] ?? statusStyles.HEALTHY;

  return (
    <div
      className="relative rounded-2xl overflow-hidden transition-all duration-300 group"
      style={{
        background: `linear-gradient(135deg, ${styles.bg} 0%, rgba(255,255,255,0.02) 100%)`,
        backdropFilter: "blur(20px)",
        border: `1px solid ${styles.border}`,
        boxShadow: `0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)`,
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; }}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold leading-snug text-white">{department.name}</h3>
          <StatusBadge status={department.status} size="sm" />
        </div>

        <div className="stat-number text-2xl font-bold mb-0.5" style={{ color: styles.valueColor }}>
          {department.availability.toFixed(2)}%
        </div>
        <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
          Month-to-date Availability
        </p>
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${styles.border}, transparent)` }}
      />
    </div>
  );
}
