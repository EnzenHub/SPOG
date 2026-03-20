"use client";

import Link from "next/link";
import type { Incident } from "@/lib/types";

interface IncidentTableProps {
  incidents: Incident[];
  title?: string;
  directorateId?: string;
}

const ragDotStyle: Record<string, { bg: string; glow: string }> = {
  RED: { bg: "#ef4444", glow: "0 0 8px rgba(239,68,68,0.8)" },
  AMBER: { bg: "#f59e0b", glow: "0 0 8px rgba(245,158,11,0.8)" },
  GREEN: { bg: "#22c55e", glow: "0 0 8px rgba(34,197,94,0.8)" },
};

const priorityStyle: Record<string, { bg: string; border: string; color: string }> = {
  P1: { bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.35)", color: "#f87171" },
  P2: { bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.35)", color: "#fbbf24" },
  P3: { bg: "rgba(59,130,246,0.12)", border: "rgba(59,130,246,0.35)", color: "#60a5fa" },
  P4: { bg: "rgba(255,255,255,0.06)", border: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.5)" },
};

const statusColor: Record<string, string> = {
  "In Progress": "#fbbf24",
  Open: "#f87171",
  New: "#f87171",
  Assigned: "#fbbf24",
  "Awaiting User Feedback": "#60a5fa",
  "Awaiting Change": "#60a5fa",
  "3rd Party": "#c084fc",
  Resolved: "#4ade80",
  Closed: "rgba(255,255,255,0.35)",
};

export function IncidentTable({
  incidents,
  title = "Active Incidents",
  directorateId,
}: IncidentTableProps) {
  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const viewAllHref = directorateId ? `/incidents?directorate=${directorateId}` : "/incidents";

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
        backdropFilter: "blur(24px)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <Link
          href={viewAllHref}
          className="text-xs font-semibold tracking-wider transition-colors"
          style={{ color: "#a78bfa" }}
        >
          VIEW ALL →
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto overflow-y-auto custom-scrollbar max-h-[380px]">
        <table className="w-full glass-table">
          <thead>
            <tr>
              <th className="px-5 pt-4 pb-3 text-left">Incident</th>
              <th className="px-3 pt-4 pb-3 text-left">Priority</th>
              <th className="px-3 pt-4 pb-3 text-left">Application</th>
              <th className="px-3 pt-4 pb-3 text-left">Status</th>
              <th className="px-5 pt-4 pb-3 text-left">Raised</th>
            </tr>
          </thead>
          <tbody>
            {incidents.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>
                  No active incidents
                </td>
              </tr>
            ) : (
              incidents.slice(0, 6).map((incident) => {
                const pStyle = priorityStyle[incident.priority] ?? priorityStyle.P4;
                const ragStyle = incident.rag_status ? ragDotStyle[incident.rag_status] : null;
                return (
                  <tr key={incident.id}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        {ragStyle && (
                          <span
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ background: ragStyle.bg, boxShadow: ragStyle.glow }}
                          />
                        )}
                        <Link
                          href={`/incidents?incident=${incident.id}`}
                          className="text-sm font-semibold transition-colors hover:underline"
                          style={{ color: "#a78bfa" }}
                        >
                          {incident.incident_id}
                        </Link>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-md"
                        style={{ background: pStyle.bg, border: `1px solid ${pStyle.border}`, color: pStyle.color }}
                      >
                        {incident.priority}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-sm max-w-[120px] truncate" style={{ color: "rgba(255,255,255,0.6)" }}>
                      {incident.application_name ?? incident.application_id}
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-xs font-medium" style={{ color: statusColor[incident.status] ?? "rgba(255,255,255,0.5)" }}>
                        {incident.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
                      {formatDate(incident.raised_date)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
