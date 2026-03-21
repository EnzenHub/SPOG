"use client";

import { useMemo } from "react";
import type { Alert } from "@/lib/types";
import { sortAlertsBySeverity } from "@/lib/status-sort";
import { Bell, AlertTriangle } from "lucide-react";

interface GlobalAlertsPanelProps {
  alerts: Alert[];
}

const severityConfig: Record<string, { dot: string; glow: string; text: string; bg: string; border: string; label: string }> = {
  Critical: {
    dot: "#ef4444",
    glow: "0 0 8px rgba(239,68,68,0.8)",
    text: "#f87171",
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.25)",
    label: "Critical",
  },
  Major: {
    dot: "#f59e0b",
    glow: "0 0 8px rgba(245,158,11,0.8)",
    text: "#fbbf24",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.25)",
    label: "Major",
  },
  Minor: {
    dot: "#3b82f6",
    glow: "0 0 8px rgba(59,130,246,0.8)",
    text: "#60a5fa",
    bg: "rgba(59,130,246,0.08)",
    border: "rgba(59,130,246,0.25)",
    label: "Minor",
  },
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
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)" }}
          >
            <Bell className="h-3.5 w-3.5" style={{ color: "#fbbf24" }} />
          </div>
          <span className="text-sm font-semibold text-white">System Alerts</span>
          {activeAlerts.length > 0 && (
            <span
              className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold text-white"
              style={{ background: "#ef4444", boxShadow: "0 0 10px rgba(239,68,68,0.5)" }}
            >
              {activeAlerts.length}
            </span>
          )}
        </div>
        <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
          Global — All Directorates
        </span>
      </div>

      {/* Content */}
      {activeAlerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10" style={{ color: "rgba(255,255,255,0.25)" }}>
          <AlertTriangle className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">No active alerts</p>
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
                    <td className="px-5 py-3 text-sm font-semibold text-white">
                      {alert.alert_number}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ background: cfg.dot, boxShadow: cfg.glow }}
                        />
                        <span
                          className="text-xs font-semibold px-2 py-0.5 rounded-full"
                          style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.text }}
                        >
                          {cfg.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>
                      {alert.description}
                    </td>
                    <td className="px-5 py-3 text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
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
