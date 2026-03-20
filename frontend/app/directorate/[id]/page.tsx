"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { directoratesApi, metricsApi, incidentsApi } from "@/lib/api";
import { DepartmentCard } from "@/components/DepartmentCard";
import { ApplicationCard } from "@/components/ApplicationCard";
import { SeverityChart } from "@/components/SeverityChart";
import { ServiceVolumeChart } from "@/components/ServiceVolumeChart";
import { IncidentTable } from "@/components/IncidentTable";
import { ProcessFlowBar } from "@/components/ProcessFlowBar";
import { ProcessAvailabilityChart } from "@/components/ProcessAvailabilityChart";
import { ProcessMetricsWidgets } from "@/components/ProcessMetricsWidgets";
import { StatusBadge } from "@/components/StatusBadge";
import {
  ArrowLeft, TrendingUp, AlertTriangle, ChevronDown, ChevronUp, ExternalLink,
} from "lucide-react";
import type { BusinessProcess } from "@/lib/types";

function GlassSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl overflow-hidden ${className}`}
      style={{
        background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
        backdropFilter: "blur(24px)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      {children}
    </div>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="section-header">{label}</span>
      <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
    </div>
  );
}

export default function DirectoratePage() {
  const params = useParams();
  const router = useRouter();
  const directorateId = params.id as string;
  const [expandedProcess, setExpandedProcess] = useState<string | null>(null);

  const { data: directorate, isLoading: dirLoading } = useQuery({
    queryKey: ["directorate", directorateId],
    queryFn: () => directoratesApi.get(directorateId),
  });

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["metrics", "directorate", directorateId],
    queryFn: () => metricsApi.directorate(directorateId),
    refetchInterval: 60_000,
  });

  const { data: incidents = [] } = useQuery({
    queryKey: ["incidents", "directorate", directorateId],
    queryFn: () => incidentsApi.byDirectorate(directorateId, true),
    refetchInterval: 60_000,
  });

  if (dirLoading || !directorate) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Loading...</div>
      </div>
    );
  }

  /** Supplied with directorate metrics payload (same DB round-trip as charts); no separate /applications list. */
  const departmentApplications = metrics?.applications ?? [];

  const businessProcesses: BusinessProcess[] = metrics?.business_processes ?? [];
  const featuredProcess = businessProcesses.find((bp) => bp.metrics) ?? businessProcesses[0] ?? null;
  const toggleProcess = (id: string) => setExpandedProcess((prev) => (prev === id ? null : id));

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* ── Header ── */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push("/")}
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all flex-shrink-0"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-white tracking-tight">{directorate.name}</h1>
            {directorate.status && <StatusBadge status={directorate.status} />}
          </div>
          <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)", letterSpacing: "0.08em" }}>
            REAL TIME IT OPERATIONS SNAPSHOT
          </p>
        </div>
        <Link
          href={`/incidents?directorate=${directorateId}`}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all flex-shrink-0"
          style={{
            background: "linear-gradient(135deg, rgba(124,58,237,0.8) 0%, rgba(109,40,217,0.9) 100%)",
            border: "1px solid rgba(167,139,250,0.3)",
            boxShadow: "0 4px 15px rgba(124,58,237,0.3)",
          }}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          View Incidents
          <ExternalLink className="h-3 w-3 opacity-70" />
        </Link>
      </div>

      {/* ── SECTION A: System & Process Availability ── */}
      <GlassSection>
        <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">System &amp; Process Availability</h2>
            {featuredProcess?.metrics?.report_month && (
              <span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
                {featuredProcess.metrics.report_month}
              </span>
            )}
          </div>
        </div>

        <div className="p-5 space-y-4">
          {metricsLoading ? (
            <div className="flex flex-col items-center justify-center py-14 gap-3">
              <div
                className="h-8 w-8 rounded-full border-2 border-violet-500/30 border-t-violet-400 animate-spin"
                aria-hidden
              />
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
                Loading process availability…
              </p>
            </div>
          ) : businessProcesses.length > 0 ? (
            <>
              <ProcessFlowBar processes={businessProcesses} />

              {businessProcesses.map((bp) => {
                const kpiColor =
                  bp.kpi_status === "Above KPI" ? "#4ade80" :
                  bp.kpi_status === "Meets KPI" ? "#fbbf24" : "#f87171";
                const kpiBorder =
                  bp.kpi_status === "Above KPI" ? "rgba(34,197,94,0.3)" :
                  bp.kpi_status === "Meets KPI" ? "rgba(245,158,11,0.3)" : "rgba(239,68,68,0.3)";

                return (
                  <div
                    key={bp.id}
                    className="rounded-xl overflow-hidden"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
                  >
                    <button
                      className="w-full flex items-center justify-between px-4 py-3 transition-colors text-left"
                      style={{ color: "inherit" }}
                      onClick={() => toggleProcess(bp.id)}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.04)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
                    >
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-semibold text-sm text-white">{bp.name}</span>
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded-full"
                          style={{ background: `${kpiBorder}30`, border: `1px solid ${kpiBorder}`, color: kpiColor }}
                        >
                          {bp.availability_percent.toFixed(2)}%
                        </span>
                        {bp.metrics?.report_month && (
                          <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                            — {bp.metrics.report_month}
                          </span>
                        )}
                      </div>
                      {expandedProcess === bp.id ? (
                        <ChevronUp className="h-4 w-4 flex-shrink-0" style={{ color: "rgba(255,255,255,0.35)" }} />
                      ) : (
                        <ChevronDown className="h-4 w-4 flex-shrink-0" style={{ color: "rgba(255,255,255,0.35)" }} />
                      )}
                    </button>

                    {expandedProcess === bp.id && (
                      <div className="p-4 space-y-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                          <div className="lg:col-span-2">
                            <p className="text-xs mb-2" style={{ color: "rgba(255,255,255,0.35)" }}>Availability Trend</p>
                            {bp.metrics?.availability_trend && bp.metrics.availability_trend.length > 0 ? (
                              <ProcessAvailabilityChart
                                data={bp.metrics.availability_trend}
                                kpiTarget={bp.kpi_target}
                              />
                            ) : (
                              <p className="text-xs italic" style={{ color: "rgba(255,255,255,0.3)" }}>No trend data</p>
                            )}
                          </div>
                          <div className="flex flex-col items-center justify-center gap-2">
                            <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Process Availability</p>
                            <div
                              className="stat-number text-4xl font-bold"
                              style={{ color: kpiColor, textShadow: `0 0 20px ${kpiBorder}` }}
                            >
                              {bp.availability_percent.toFixed(1)}%
                            </div>
                            <span
                              className="text-xs px-3 py-1 rounded-full font-semibold"
                              style={{ background: `${kpiBorder}20`, border: `1px solid ${kpiBorder}`, color: kpiColor }}
                            >
                              {bp.kpi_status}
                            </span>
                          </div>
                        </div>
                        {bp.metrics && <ProcessMetricsWidgets metrics={bp.metrics} />}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          ) : (
            <p className="text-sm italic" style={{ color: "rgba(255,255,255,0.3)" }}>
              No business processes found. Upload mapping data to populate this section.
            </p>
          )}
        </div>
      </GlassSection>

      {/* ── SECTION B: Business Areas & Applications ── */}
      <div className="space-y-6">
        <div>
          <SectionHeader label="Business Areas / Departments — Month-to-date Availability" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {directorate?.departments?.map((department) => (
              <DepartmentCard key={department.id} department={department} />
            ))}
          </div>
        </div>

        <div>
          <SectionHeader label="Applications — Month-to-date Availability" />
          {metricsLoading && departmentApplications.length === 0 ? (
            <div className="flex items-center justify-center py-10 text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
              Loading applications…
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {departmentApplications.slice(0, 12).map((application) => (
                <ApplicationCard key={application.id} application={application} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── SECTION C: Incidents & Analytics ── */}
      <div className="space-y-4">
        <SectionHeader label="Incidents &amp; Analytics" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <IncidentTable incidents={incidents} title="Active Incidents" directorateId={directorateId} />

          <div className="space-y-6">
            {metrics && <SeverityChart data={metrics.severity_distribution} />}

            {/* Overall Health Card */}
            <div
              className="rounded-2xl p-6 relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(79,70,229,0.15) 100%)",
                backdropFilter: "blur(24px)",
                border: "1px solid rgba(124,58,237,0.35)",
                boxShadow: "0 8px 32px rgba(124,58,237,0.15), inset 0 1px 0 rgba(255,255,255,0.1)",
              }}
            >
              <div
                className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-20"
                style={{ background: "rgba(124,58,237,0.8)" }}
              />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.6)" }}>
                    OVERALL HEALTH
                  </span>
                  <TrendingUp className="h-4.5 w-4.5" style={{ width: 18, height: 18, color: "rgba(167,139,250,0.8)" }} />
                </div>
                <div className="stat-number text-5xl font-bold text-white mb-1">
                  {metrics != null ? `${metrics.overall_health.toFixed(0)}%` : metricsLoading ? "…" : "—"}
                </div>
                <div className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>Last 30 days</div>
              </div>
            </div>
          </div>
        </div>

        {metrics && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ServiceVolumeChart data={metrics.service_volume} />

            {/* Incident Summary */}
            <GlassSection>
              <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                <h3 className="text-sm font-semibold text-white">Incident Summary</h3>
              </div>
              <div className="p-5 grid grid-cols-2 gap-4">
                <SummaryBox label="Total Raised" value={metrics.service_volume.incidents_raised} color="#ffffff" />
                <SummaryBox label="Closed" value={metrics.service_volume.incidents_closed} color="#4ade80" />
                <SummaryBox
                  label="Open / Active"
                  value={metrics.open_incidents}
                  color={metrics.open_incidents > 0 ? "#fbbf24" : "#4ade80"}
                />
                <SummaryBox
                  label="P1 Critical"
                  value={metrics.severity_distribution.P1}
                  color={metrics.severity_distribution.P1 > 0 ? "#f87171" : "#4ade80"}
                />
              </div>
            </GlassSection>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryBox({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div
      className="rounded-xl p-4 text-center transition-all"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div className="stat-number text-2xl font-bold mb-0.5" style={{ color }}>
        {value}
      </div>
      <div className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>{label}</div>
    </div>
  );
}
