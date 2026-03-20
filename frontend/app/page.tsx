"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { metricsApi, alertsApi } from "@/lib/api";
import { DirectorateCard } from "@/components/DirectorateCard";
import { GlobalAlertsPanel } from "@/components/GlobalAlertsPanel";
import { AddDirectorateModal } from "@/components/AddDirectorateModal";
import { MetricsCard } from "@/components/MetricsCard";
import { Activity, AlertCircle, TrendingUp, Plus, RefreshCw } from "lucide-react";
import { sortDirectoratesByHealth } from "@/lib/status-sort";

export default function Home() {
  const [addModalOpen, setAddModalOpen] = useState(false);

  const { data: dashboard, isLoading: dashLoading, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: metricsApi.dashboard,
    refetchInterval: 60_000,
  });

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["metrics", "overview"],
    queryFn: metricsApi.overview,
    refetchInterval: 60_000,
  });

  const { data: alerts = [] } = useQuery({
    queryKey: ["alerts", "active"],
    queryFn: () => alertsApi.list("Active"),
    refetchInterval: 60_000,
  });

  const directorates = dashboard?.directorates ?? [];
  const orderedDirectorates = useMemo(
    () => sortDirectoratesByHealth(dashboard?.directorates ?? []),
    [dashboard?.directorates]
  );
  const criticalCount = directorates.filter((d) => d.status === "CRITICAL").length;
  const warningCount = directorates.filter((d) => d.status === "WARNING").length;
  const healthyCount = directorates.filter((d) => d.status === "HEALTHY").length;

  const isLoading = dashLoading || metricsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3" style={{ color: "rgba(255,255,255,0.4)" }}>
          <RefreshCw className="h-5 w-5 animate-spin" style={{ color: "#a78bfa" }} />
          <span className="text-sm">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Directorate Health Overview
          </h1>
          <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.4)" }}>
            Real-time status across all business directorates
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 text-xs font-medium px-3.5 py-2 rounded-xl transition-all"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.5)",
          }}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Summary Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricsCard
          title="Average Uptime"
          value={`${metrics?.average_uptime ?? 0}%`}
          icon={Activity}
          trend={`${healthyCount} directorates healthy`}
          trendColor="text-green-400"
          accentColor="rgba(34,197,94,0.7)"
        />
        <MetricsCard
          title="Active Incidents"
          value={metrics?.active_incidents ?? 0}
          icon={AlertCircle}
          trend={criticalCount > 0 ? `${criticalCount} critical` : "No critical issues"}
          trendColor={criticalCount > 0 ? "text-red-400" : "text-green-400"}
          accentColor={criticalCount > 0 ? "rgba(239,68,68,0.7)" : "rgba(124,58,237,0.7)"}
        />
        <MetricsCard
          title="Global CSAT"
          value={`${metrics?.global_csat ?? 0}%`}
          icon={TrendingUp}
          trend={`${warningCount} directorates in warning`}
          trendColor={warningCount > 0 ? "text-amber-400" : "text-green-400"}
          accentColor={warningCount > 0 ? "rgba(245,158,11,0.7)" : "rgba(124,58,237,0.7)"}
        />
      </div>

      {/* Directorate Grid */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <span className="section-header">Directorates</span>
          <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
          <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
            {orderedDirectorates.length} total
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 auto-rows-fr">
          {orderedDirectorates.map((directorate) => (
            <div key={directorate.id} className="min-h-0 flex">
              <DirectorateCard directorate={directorate} />
            </div>
          ))}

          {/* Add Directorate Card */}
          <button
            onClick={() => setAddModalOpen(true)}
            className="rounded-2xl flex items-center justify-center min-h-[140px] transition-all group cursor-pointer"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px dashed rgba(255,255,255,0.12)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(124,58,237,0.08)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(124,58,237,0.4)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.02)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.12)";
            }}
          >
            <div className="text-center">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 transition-all"
                style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}
              >
                <Plus className="h-5 w-5" style={{ color: "rgba(167,139,250,0.7)" }} />
              </div>
              <p className="text-xs font-medium" style={{ color: "rgba(255,255,255,0.35)" }}>
                Add Directorate
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Global Alerts Panel */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <span className="section-header">System Alerts</span>
          <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
        </div>
        <GlobalAlertsPanel alerts={alerts} />
      </div>

      {/* Add Directorate Modal */}
      <AddDirectorateModal open={addModalOpen} onClose={() => setAddModalOpen(false)} />
    </div>
  );
}
