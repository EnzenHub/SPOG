import type { Application } from "@/lib/types";

interface ApplicationCardProps {
  application: Application;
}

const statusStyles: Record<string, { border: string; valueColor: string; dotColor: string; bg: string }> = {
  HEALTHY: {
    border: "rgba(34,197,94,0.3)",
    valueColor: "#4ade80",
    dotColor: "#22c55e",
    bg: "rgba(34,197,94,0.04)",
  },
  WARNING: {
    border: "rgba(245,158,11,0.3)",
    valueColor: "#fbbf24",
    dotColor: "#f59e0b",
    bg: "rgba(245,158,11,0.04)",
  },
  CRITICAL: {
    border: "rgba(239,68,68,0.3)",
    valueColor: "#f87171",
    dotColor: "#ef4444",
    bg: "rgba(239,68,68,0.04)",
  },
};

export function ApplicationCard({ application }: ApplicationCardProps) {
  const styles = statusStyles[application.status] ?? statusStyles.HEALTHY;

  return (
    <div
      className="relative rounded-2xl overflow-hidden transition-all duration-300"
      style={{
        background: `linear-gradient(135deg, ${styles.bg} 0%, rgba(255,255,255,0.02) 100%)`,
        backdropFilter: "blur(20px)",
        border: `1px solid ${styles.border}`,
        boxShadow: "0 4px 20px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.05)",
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; }}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold leading-snug text-white flex-1">{application.name}</h3>
          <span
            className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-0.5"
            style={{ background: styles.dotColor, boxShadow: `0 0 8px ${styles.dotColor}` }}
          />
        </div>

        <div className="stat-number text-2xl font-bold mb-0.5" style={{ color: styles.valueColor }}>
          {application.availability.toFixed(2)}%
        </div>
        <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>Availability</p>

        {(application.open_incidents ?? 0) > 0 && (
          <div
            className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
            style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.3)", color: "#fbbf24" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            {application.open_incidents} incident{application.open_incidents !== 1 ? "s" : ""}
          </div>
        )}
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${styles.border}, transparent)` }}
      />
    </div>
  );
}
