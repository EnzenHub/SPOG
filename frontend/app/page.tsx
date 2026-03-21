"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { metricsApi, alertsApi, incidentsApi } from "@/lib/api";
import { DirectorateCard } from "@/components/DirectorateCard";
import { GlobalAlertsPanel } from "@/components/GlobalAlertsPanel";
import { AddDirectorateModal } from "@/components/AddDirectorateModal";
import { MetricsCard } from "@/components/MetricsCard";
import { Activity, AlertCircle, BarChart2, Phone, Plus, RefreshCw, Flame, CheckCircle2, Clock, ExternalLink } from "lucide-react";
import type { OverallServiceDeskStats, Incident } from "@/lib/types";
import { sortDirectoratesByHealth } from "@/lib/status-sort";
import type { AvailabilityDataPoint } from "@/lib/types";
import Link from "next/link";

// ── CSAT circular gauge ────────────────────────────────────────────────────────
function CsatGauge({ score, reportMonth }: { score: number; reportMonth?: string }) {
  const color =
    score >= 90 ? "#4ade80" :
    score >= 75 ? "#fbbf24" :
    "#f87171";
  const glow =
    score >= 90 ? "rgba(34,197,94,0.45)" :
    score >= 75 ? "rgba(245,158,11,0.45)" :
    "rgba(239,68,68,0.45)";

  return (
    <div className="flex flex-col items-center justify-center flex-1 py-4 gap-2">
      <div
        className="w-24 h-24 rounded-full flex items-center justify-center"
        style={{
          background: `radial-gradient(circle, ${glow} 0%, rgba(0,0,0,0) 70%)`,
          border: `2.5px solid ${color}`,
          boxShadow: `0 0 24px ${glow}, inset 0 0 24px ${glow}30`,
        }}
      >
        <span
          className="stat-number text-2xl font-bold"
          style={{ color }}
        >
          {score.toFixed(0)}%
        </span>
      </div>
      {reportMonth && (
        <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
          {reportMonth}
        </p>
      )}
    </div>
  );
}

// ── Overall Service Desk Stats card ───────────────────────────────────────────
function ServiceDeskCard({ sd, activeIncidents, criticalCount }: {
  sd: OverallServiceDeskStats;
  activeIncidents: number;
  criticalCount: number;
}) {
  // RAG colour logic (mirrors directorate-level ProcessMetricsWidgets):
  // resolved_at_first_call → always green (positive metric)
  // yet_to_be_resolved     → amber if > 0, red if high relative to calls
  // passed_to_level_2      → amber if > 0
  // users_called_more_than_once → amber if > 0
  const fcr = sd.first_call_resolution_rate;
  const fcrColor  = fcr >= 70 ? "#4ade80" : fcr >= 40 ? "#fbbf24" : "#f87171";
  const ytrColor  = sd.yet_to_be_resolved === 0 ? "#4ade80"
    : sd.yet_to_be_resolved <= 5 ? "#fbbf24" : "#f87171";
  const p2Color   = sd.passed_to_level_2 === 0 ? "rgba(255,255,255,0.7)"
    : sd.passed_to_level_2 <= 5 ? "#fbbf24" : "#f87171";
  const mcColor   = sd.users_called_more_than_once === 0 ? "rgba(255,255,255,0.7)"
    : "#fbbf24";
  const incColor  = criticalCount > 0 ? "#f87171" : activeIncidents > 0 ? "#fbbf24" : "#4ade80";

  const glassStyle = {
    background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
    backdropFilter: "blur(24px) saturate(180%)",
    border: "1px solid rgba(255,255,255,0.08)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
  };

  function Row({ label, value, color }: { label: string; value: string | number; color?: string }) {
    return (
      <div className="flex items-center justify-between py-1.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
        <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{label}</span>
        <span className="text-xs font-semibold" style={{ color: color ?? "rgba(255,255,255,0.75)" }}>{value}</span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl flex flex-col overflow-hidden" style={glassStyle}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)" }}>
            <Phone className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.5)" }}>
            Overall Service Desk Stats
          </span>
        </div>
        {sd.process_count > 0 && (
          <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.25)", color: "rgba(167,139,250,0.8)" }}>
            {sd.process_count} processes
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="px-4 py-3 flex-1 flex flex-col justify-between">
        <div>
          <Row label="Calls to helpdesk"       value={sd.calls_to_helpdesk.toLocaleString()} />
          <Row label="Called more than once"   value={sd.users_called_more_than_once.toLocaleString()} color={mcColor} />
          <Row label="Resolved at first call"  value={`${sd.resolved_at_first_call.toLocaleString()} (${fcr}%)`} color={fcrColor} />
          <Row label="Passed to level 2"       value={sd.passed_to_level_2.toLocaleString()} color={p2Color} />
          <Row label="Yet to be resolved"      value={sd.yet_to_be_resolved.toLocaleString()} color={ytrColor} />
        </div>

        {/* Active incidents mini-badge */}
        <div className="flex items-center justify-between mt-3 pt-2.5" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" style={{ color: incColor }} />
            <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Active Incidents</span>
          </div>
          <span className="text-sm font-bold" style={{ color: incColor }}>
            {activeIncidents}
            {criticalCount > 0 && (
              <span className="text-[10px] font-semibold ml-1.5" style={{ color: "#f87171" }}>
                ({criticalCount} critical)
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Overall Availability Trend chart ──────────────────────────────────────────
function OverallAvailabilityTrend({ data }: { data: AvailabilityDataPoint[] }) {
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-28 text-sm rounded-xl"
        style={{ color: "rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.02)" }}
      >
        No availability trend data — upload process metrics to populate this chart.
      </div>
    );
  }

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values) - 0.5;
  const maxVal = Math.max(...values) + 0.3;
  const avgVal = values.reduce((a, b) => a + b, 0) / values.length;

  return (
    <ResponsiveContainer width="100%" height={130}>
      <AreaChart data={data} margin={{ top: 6, right: 8, bottom: 2, left: 0 }}>
        <defs>
          <linearGradient id="globalAvailGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="month"
          tick={{ fontSize: 9, fill: "rgba(255,255,255,0.3)" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[minVal, maxVal]}
          tick={{ fontSize: 9, fill: "rgba(255,255,255,0.3)" }}
          axisLine={false}
          tickLine={false}
          width={34}
          tickFormatter={(v: number) => `${v.toFixed(1)}`}
        />
        <Tooltip
          contentStyle={{
            background: "rgba(10,12,28,0.95)",
            border: "1px solid rgba(124,58,237,0.3)",
            borderRadius: "10px",
            fontSize: 11,
            color: "#fff",
            padding: "6px 10px",
          }}
          formatter={(val: number) => [`${val.toFixed(2)}%`, "Avg Availability"]}
        />
        <ReferenceLine
          y={avgVal}
          stroke="#f59e0b"
          strokeDasharray="4 2"
          strokeWidth={1.5}
          label={{ value: "Avg", fontSize: 9, fill: "#f59e0b", position: "right" }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#06b6d4"
          strokeWidth={2}
          fill="url(#globalAvailGradient)"
          dot={{ r: 3, fill: "#06b6d4", strokeWidth: 0 }}
          activeDot={{ r: 5, fill: "#06b6d4" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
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

  const { data: p1Incidents = [] } = useQuery({
    queryKey: ["incidents", "p1-global"],
    queryFn: () => incidentsApi.list({ priority: "P1", active_only: true }),
    refetchInterval: 60_000,
  });

  const directorates = dashboard?.directorates ?? [];
  const orderedDirectorates = useMemo(
    () => sortDirectoratesByHealth(dashboard?.directorates ?? []),
    [dashboard?.directorates]
  );
  const criticalCount = directorates.filter((d) => d.status === "CRITICAL").length;
  const warningCount  = directorates.filter((d) => d.status === "WARNING").length;
  const healthyCount  = directorates.filter((d) => d.status === "HEALTHY").length;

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

  const csatScore = metrics?.overall_csat ?? metrics?.global_csat ?? 0;
  const trendData  = metrics?.overall_availability_trend ?? [];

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

      {/* Summary Metrics Row — uptime card + service desk card + CSAT gauge */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        <MetricsCard
          title="Average Uptime"
          value={`${metrics?.average_uptime ?? 0}%`}
          icon={Activity}
          trend={`${healthyCount} directorates healthy`}
          trendColor="text-green-400"
          accentColor="rgba(34,197,94,0.7)"
        />

        {/* Overall Service Desk Stats */}
        {metrics?.overall_service_desk ? (
          <ServiceDeskCard
            sd={metrics.overall_service_desk}
            activeIncidents={metrics.active_incidents}
            criticalCount={criticalCount}
          />
        ) : (
          <MetricsCard
            title="Active Incidents"
            value={metrics?.active_incidents ?? 0}
            icon={AlertCircle}
            trend={criticalCount > 0 ? `${criticalCount} critical` : "No critical issues"}
            trendColor={criticalCount > 0 ? "text-red-400" : "text-green-400"}
            accentColor={criticalCount > 0 ? "rgba(239,68,68,0.7)" : "rgba(124,58,237,0.7)"}
          />
        )}

        {/* Overall CSAT Score — circular gauge matching directorate view */}
        <div
          className="rounded-2xl flex flex-col overflow-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
            backdropFilter: "blur(24px) saturate(180%)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
          }}
        >
          {/* Card header */}
          <div
            className="flex items-center gap-2 px-4 py-3"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
          >
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)" }}
            >
              <BarChart2 className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.5)" }}>
              Overall CSAT Score
            </span>
          </div>

          {/* Gauge */}
          <CsatGauge score={csatScore} reportMonth={metrics?.report_month} />
        </div>
      </div>

      {/* Overall Availability Trend */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <span className="section-header">Overall Availability Trend</span>
          <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
          <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
            Avg across all systems
          </span>
        </div>

        <div
          className="rounded-2xl p-5"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
          }}
        >
          <OverallAvailabilityTrend data={trendData} />
        </div>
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

      {/* P1 Incidents — Global */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4" style={{ color: "#f87171" }} />
            <span className="section-header">P1 Incidents — Global</span>
          </div>
          <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
          <span
            className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
            style={{
              background: p1Incidents.length > 0 ? "rgba(239,68,68,0.15)" : "rgba(255,255,255,0.05)",
              border: p1Incidents.length > 0 ? "1px solid rgba(239,68,68,0.35)" : "1px solid rgba(255,255,255,0.1)",
              color: p1Incidents.length > 0 ? "#f87171" : "rgba(255,255,255,0.35)",
            }}
          >
            {p1Incidents.length} active
          </span>
        </div>

        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
          }}
        >
          {p1Incidents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10" style={{ color: "rgba(255,255,255,0.25)" }}>
              <CheckCircle2 className="h-8 w-8 mb-2 opacity-40" style={{ color: "#4ade80" }} />
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>No active P1 incidents — all clear</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full glass-table">
                <thead>
                  <tr>
                    <th className="px-5 pt-4 pb-3 text-left">Incident</th>
                    <th className="px-3 pt-4 pb-3 text-left">Status</th>
                    <th className="px-3 pt-4 pb-3 text-left">Raised On</th>
                    <th className="px-3 pt-4 pb-3 text-left">Time Elapsed</th>
                    <th className="px-3 pt-4 pb-3 text-left">SLA Breach</th>
                    <th className="px-3 pt-4 pb-3 text-left">Assigned Team</th>
                    <th className="px-3 pt-4 pb-3 text-left">Application</th>
                    <th className="px-3 pt-4 pb-3 text-left">Business Process</th>
                    <th className="px-3 pt-4 pb-3 text-left">Directorate</th>
                    <th className="px-5 pt-4 pb-3 text-left">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {(p1Incidents as Incident[]).map((inc) => {
                    const raisedMs = inc.raised_date ? new Date(inc.raised_date).getTime() : 0;
                    const nowMs = Date.now();
                    const elapsedMs = raisedMs ? nowMs - raisedMs : 0;
                    const elapsedHrs = elapsedMs / (1000 * 60 * 60);
                    const SLA_HRS = 4;
                    const isBreach = elapsedHrs > SLA_HRS;
                    const isResolved = ["Resolved", "Closed"].includes(inc.status);

                    // Format elapsed time nicely
                    const fmtElapsed = (() => {
                      if (!raisedMs) return "—";
                      const totalMins = Math.floor(elapsedMs / 60000);
                      const hrs = Math.floor(totalMins / 60);
                      const mins = totalMins % 60;
                      if (hrs >= 24) {
                        const days = Math.floor(hrs / 24);
                        const remHrs = hrs % 24;
                        return `${days}d ${remHrs}h`;
                      }
                      return `${hrs}h ${mins}m`;
                    })();

                    const fmtDate = (d?: string) =>
                      d
                        ? new Date(d).toLocaleString("en-GB", {
                            day: "2-digit", month: "short", year: "numeric",
                            hour: "2-digit", minute: "2-digit",
                          })
                        : "—";

                    const statusColors: Record<string, string> = {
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

                    return (
                      <tr key={inc.id}>
                        {/* Incident ID */}
                        <td className="px-5 py-3">
                          <Link
                            href={`/incidents?incident=${inc.id}`}
                            className="flex items-center gap-1.5 font-semibold text-sm hover:underline"
                            style={{ color: "#a78bfa" }}
                          >
                            {inc.incident_id}
                            <ExternalLink className="h-3 w-3 opacity-50" />
                          </Link>
                        </td>

                        {/* Status */}
                        <td className="px-3 py-3">
                          <span className="text-xs font-medium" style={{ color: statusColors[inc.status] ?? "rgba(255,255,255,0.5)" }}>
                            {inc.status}
                          </span>
                        </td>

                        {/* Raised On */}
                        <td className="px-3 py-3 text-xs whitespace-nowrap" style={{ color: "rgba(255,255,255,0.5)" }}>
                          {fmtDate(inc.raised_date)}
                        </td>

                        {/* Time Elapsed */}
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3 w-3 flex-shrink-0" style={{ color: isBreach && !isResolved ? "#f87171" : "rgba(255,255,255,0.3)" }} />
                            <span
                              className="text-xs font-semibold"
                              style={{ color: isBreach && !isResolved ? "#f87171" : "rgba(255,255,255,0.6)" }}
                            >
                              {fmtElapsed}
                            </span>
                          </div>
                        </td>

                        {/* SLA Breach */}
                        <td className="px-3 py-3">
                          {isResolved ? (
                            <span
                              className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                              style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)", color: "#4ade80" }}
                            >
                              Resolved
                            </span>
                          ) : isBreach ? (
                            <span
                              className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                              style={{
                                background: "rgba(239,68,68,0.15)",
                                border: "1px solid rgba(239,68,68,0.4)",
                                color: "#f87171",
                                boxShadow: "0 0 8px rgba(239,68,68,0.25)",
                              }}
                            >
                              YES — Breached
                            </span>
                          ) : (
                            <span
                              className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                              style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)", color: "#4ade80" }}
                            >
                              Within SLA
                            </span>
                          )}
                        </td>

                        {/* Assigned Team */}
                        <td className="px-3 py-3 text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>
                          {inc.support_group ?? "—"}
                        </td>

                        {/* Application */}
                        <td className="px-3 py-3 text-xs font-medium" style={{ color: "rgba(255,255,255,0.75)" }}>
                          {inc.application_name ?? "—"}
                        </td>

                        {/* Business Process */}
                        <td className="px-3 py-3 text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
                          {inc.impacted_business_processes && inc.impacted_business_processes.length > 0
                            ? inc.impacted_business_processes.join(", ")
                            : "—"}
                        </td>

                        {/* Directorate */}
                        <td className="px-3 py-3 text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
                          {inc.impacted_directorates && inc.impacted_directorates.length > 0
                            ? inc.impacted_directorates.join(", ")
                            : "—"}
                        </td>

                        {/* Description */}
                        <td className="px-5 py-3 text-xs max-w-[220px] truncate" style={{ color: "rgba(255,255,255,0.45)" }}>
                          {inc.description}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add Directorate Modal */}
      <AddDirectorateModal open={addModalOpen} onClose={() => setAddModalOpen(false)} />
    </div>
  );
}
