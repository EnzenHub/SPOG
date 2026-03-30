import type { Application } from "@/lib/types";

interface ApplicationCardProps {
  application: Application;
}

const statusVars: Record<string, { border: string; valueColor: string; dotColor: string; bg: string }> = {
  HEALTHY: { border: "var(--status-healthy-border)", valueColor: "var(--rag-green-text)", dotColor: "var(--rag-green)", bg: "var(--status-healthy-icon-bg)" },
  WARNING: { border: "var(--status-warning-border)", valueColor: "var(--rag-amber-text)", dotColor: "var(--rag-amber)", bg: "var(--status-warning-icon-bg)" },
  CRITICAL: { border: "var(--status-critical-border)", valueColor: "var(--rag-red-text)", dotColor: "var(--rag-red)", bg: "var(--status-critical-icon-bg)" },
};

export function ApplicationCard({ application }: ApplicationCardProps) {
  const sv = statusVars[application.status] ?? statusVars.HEALTHY;

  return (
    <div
      className="relative rounded-2xl overflow-hidden transition-all duration-300"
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
          <h3 className="text-sm font-semibold leading-snug flex-1" style={{ color: "var(--text-primary)" }}>{application.name}</h3>
          <span
            className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-0.5"
            style={{ background: sv.dotColor, boxShadow: `0 0 8px ${sv.dotColor}` }}
          />
        </div>

        <div className="stat-number text-2xl font-bold mb-0.5" style={{ color: sv.valueColor }}>
          {application.availability.toFixed(2)}%
        </div>
        <p className="text-xs" style={{ color: "var(--text-faint)" }}>Availability</p>

        {(application.open_incidents ?? 0) > 0 && (
          <div
            className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
            style={{ background: "var(--rag-amber-bg)", border: "1px solid var(--rag-amber-border)", color: "var(--rag-amber-text)" }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "var(--rag-amber-text)" }} />
            {application.open_incidents} incident{application.open_incidents !== 1 ? "s" : ""}
          </div>
        )}
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${sv.border}, transparent)` }}
      />
    </div>
  );
}
