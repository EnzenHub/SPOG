"use client";

import { useMemo } from "react";
import type { Alert } from "@/lib/types";
import { sortAlertsBySeverity } from "@/lib/status-sort";
import { Bell, AlertTriangle } from "lucide-react";

interface GlobalAlertsPanelProps {
  alerts: Alert[];
}

const severityConfig: Record<string, { dot: string; text: string; bg: string; border: string; label: string }> = {
  Critical: { dot: "var(--rag-red)",    text: "var(--rag-red-text)",   bg: "var(--rag-red-bg)",   border: "var(--rag-red-border)",   label: "Critical" },
  Major:    { dot: "var(--rag-amber)",  text: "var(--rag-amber-text)", bg: "var(--rag-amber-bg)", border: "var(--rag-amber-border)", label: "Major" },
  Minor:    { dot: "#3b82f6",           text: "#60a5fa",               bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.25)", label: "Minor" },
};

export function GlobalAlertsPanel({ alerts }: GlobalAlertsPanelProps) {
  const activeAlerts = useMemo(() => {
    const active = alerts.filter((a) => a.status === "Active");
    return sortAlertsBySeverity(active);
  }, [alerts]);

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: "linear-gradient(135deg, var(--surface-1) 0%, var(--surface-2) 100%)",
        backdropFilter: "blur(24px)",
        border: "1px solid var(--border-subtle)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <div className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: "1px solid var(--border-divider)" }}>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "var(--rag-amber-bg)", border: "1px solid var(--rag-amber-border)" }}>
            <Bell className="h-3.5 w-3.5" style={{ color: "var(--rag-amber-text)" }} />
          </div>
          <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>System Alerts</span>
          {activeAlerts.length > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold text-white"
              style={{ background: "var(--rag-red)", boxShadow: "0 0 10px var(--rag-red-bg)" }}>
              {activeAlerts.length}
            </span>
          )}
        </div>
        <span className="text-xs" style={{ color: "var(--text-faint)" }}>Global — All Directorates</span>
      </div>

      {activeAlerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10">
          <AlertTriangle className="h-8 w-8 mb-2 opacity-40" style={{ color: "var(--text-muted)" }} />
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>No active alerts</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full glass-table">
            <thead>
              <tr>
                <th className="px-5 pt-4 pb-3 text-left">Number</th>
                <th className="px-3 pt-4 pb-3 text-left">Severity</th>
                <th className="px-3 pt-4 pb-3 text-left">Description</th>
                <th className="px-5 pt-4 pb-3 text-left">Business Process</th>
              </tr>
            </thead>
            <tbody>
              {activeAlerts.map((alert) => {
                const cfg = severityConfig[alert.severity] ?? severityConfig.Minor;
                return (
                  <tr key={alert.id}>
                    <td className="px-5 py-3 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                      {alert.alert_number}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ background: cfg.dot, boxShadow: `0 0 6px ${cfg.dot}` }} />
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                          style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.text }}>
                          {cfg.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-sm" style={{ color: "var(--text-secondary)" }}>
                      {alert.description}
                    </td>
                    <td className="px-5 py-3 text-sm" style={{ color: "var(--text-muted)" }}>
                      {alert.source}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
