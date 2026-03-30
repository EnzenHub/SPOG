"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams, useRouter } from "next/navigation";
import { applicationsApi, incidentsApi } from "@/lib/api";
import { ArrowLeft, Search, RefreshCw, AlertTriangle, ChevronRight, Flame, Target, PauseCircle } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { Application, Incident } from "@/lib/types";
import { sortApplicationsByRag, sortIncidentsByRagThenPriority } from "@/lib/status-sort";

// ── RAG helpers ───────────────────────────────────────────────────────────────
const ragRowStyle: Record<string, { bg: string; border: string; hoverBg: string }> = {
  RED: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.3)", hoverBg: "rgba(239,68,68,0.14)" },
  AMBER: { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.3)", hoverBg: "rgba(245,158,11,0.14)" },
  GREEN: { bg: "rgba(34,197,94,0.05)", border: "rgba(34,197,94,0.2)", hoverBg: "rgba(34,197,94,0.1)" },
};

const ragDotStyle: Record<string, { bg: string; glow: string }> = {
  RED: { bg: "#ef4444", glow: "0 0 8px rgba(239,68,68,0.8)" },
  AMBER: { bg: "#f59e0b", glow: "0 0 8px rgba(245,158,11,0.8)" },
  GREEN: { bg: "#22c55e", glow: "0 0 8px rgba(34,197,94,0.8)" },
};

const ragLabel: Record<string, string> = {
  RED: "High Impact",
  AMBER: "Medium Impact",
  GREEN: "No Impact",
};

const priorityStyle: Record<string, { bg: string; border: string; color: string }> = {
  P1: { bg: "rgba(239,68,68,0.15)", border: "rgba(239,68,68,0.4)", color: "#f87171" },
  P2: { bg: "rgba(245,158,11,0.15)", border: "rgba(245,158,11,0.4)", color: "#fbbf24" },
  P3: { bg: "rgba(59,130,246,0.15)", border: "rgba(59,130,246,0.4)", color: "#60a5fa" },
  P4: { bg: "var(--border-row)", border: "var(--border-strong)", color: "var(--text-secondary)" },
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
  Closed: "var(--text-ultra-faint)",
};

// ── Main Page ─────────────────────────────────────────────────────────────────
function IncidentsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const preselectedIncidentId = searchParams.get("incident");
  const preselectedDirectorateId = searchParams.get("directorate");

  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(preselectedIncidentId);
  const [search, setSearch] = useState("");

  const { data: applications = [], isLoading: appsLoading, refetch } = useQuery({
    queryKey: ["applications", "with-rag"],
    queryFn: applicationsApi.withRagStatus,
    refetchInterval: 60_000,
  });

  // All active incidents for dashboard stats
  const { data: allActiveIncidents = [] } = useQuery({
    queryKey: ["incidents", "all-active"],
    queryFn: () => incidentsApi.list({ active_only: true }),
    refetchInterval: 60_000,
  });

  const { data: appIncidents = [], isLoading: incLoading } = useQuery({
    queryKey: ["incidents", "app", selectedAppId],
    queryFn: () =>
      selectedAppId ? incidentsApi.list({ application_id: selectedAppId }) : Promise.resolve([]),
    enabled: !!selectedAppId,
  });

  const { data: incidentDetail } = useQuery({
    queryKey: ["incident", selectedIncidentId],
    queryFn: () =>
      selectedIncidentId ? incidentsApi.get(selectedIncidentId) : Promise.resolve(null),
    enabled: !!selectedIncidentId,
  });

  useEffect(() => {
    if (!selectedAppId && applications.length > 0) {
      const ordered = sortApplicationsByRag(applications);
      const red = ordered.find((a: Application) => a.rag_status === "RED");
      const amber = ordered.find((a: Application) => a.rag_status === "AMBER");
      setSelectedAppId(red?.id ?? amber?.id ?? ordered[0]?.id ?? null);
    }
  }, [applications, selectedAppId]);

  const sortedAppIncidents = useMemo(
    () => sortIncidentsByRagThenPriority(appIncidents),
    [appIncidents]
  );

  useEffect(() => {
    if (sortedAppIncidents.length > 0 && !preselectedIncidentId) {
      setSelectedIncidentId(sortedAppIncidents[0].id);
    }
  }, [sortedAppIncidents, preselectedIncidentId]);

  const filteredApps = useMemo(
    () =>
      applications.filter((a: Application) =>
        a.name.toLowerCase().includes(search.toLowerCase())
      ),
    [applications, search]
  );

  const sortedApps = useMemo(() => sortApplicationsByRag(filteredApps), [filteredApps]);

  const statusCounts = appIncidents.reduce<Record<string, number>>((acc, inc: Incident) => {
    acc[inc.status] = (acc[inc.status] ?? 0) + 1;
    return acc;
  }, {});

  const formatDate = (d?: string) =>
    d
      ? new Date(d).toLocaleString("en-GB", {
          day: "2-digit", month: "short", year: "numeric",
          hour: "2-digit", minute: "2-digit",
        })
      : "—";

  const glassPanel = {
    background: "linear-gradient(135deg, var(--surface-1) 0%, var(--surface-2) 100%)",
    backdropFilter: "blur(24px)",
    border: "1px solid var(--border-subtle)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 var(--border-subtle)",
  };

  // ── Dashboard Stats ────────────────────────────────────────────────────────
  const criticalCount = useMemo(
    () => allActiveIncidents.filter((i: Incident) => i.priority === "P1" || i.priority === "P2").length,
    [allActiveIncidents]
  );

  // Build an app-id → name lookup from the applications list (avoids showing raw IDs)
  const appNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const a of applications as Application[]) {
      map[a.id] = a.name;
    }
    return map;
  }, [applications]);

  const hotspotApp = useMemo(() => {
    const counts: Record<string, { name: string; count: number }> = {};
    for (const inc of allActiveIncidents as Incident[]) {
      const key = inc.application_id;
      if (!key) continue;
      // Prefer name from applications list, then from incident field, then truncated ID
      const resolvedName =
        appNameMap[key] ??
        (inc.application_name && inc.application_name.trim() ? inc.application_name : null) ??
        key.slice(0, 8) + "…";
      if (!counts[key]) counts[key] = { name: resolvedName, count: 0 };
      counts[key].count += 1;
    }
    const entries = Object.values(counts);
    if (entries.length === 0) return null;
    return entries.reduce((best, cur) => (cur.count > best.count ? cur : best));
  }, [allActiveIncidents, appNameMap]);

  const agedPieData = useMemo(() => {
    const now = Date.now();
    const buckets = { fresh: 0, week: 0, month: 0, old: 0 };
    for (const inc of allActiveIncidents as Incident[]) {
      const raised = inc.raised_date ? new Date(inc.raised_date).getTime() : 0;
      if (!raised) continue;
      const days = (now - raised) / (1000 * 60 * 60 * 24);
      if (days < 7) buckets.fresh += 1;
      else if (days < 30) buckets.week += 1;
      else if (days < 90) buckets.month += 1;
      else buckets.old += 1;
    }
    return [
      { name: "< 7 days", value: buckets.fresh, color: "#4ade80" },
      { name: "7–30 days", value: buckets.week, color: "#fbbf24" },
      { name: "30–90 days", value: buckets.month, color: "#f87171" },
      { name: "> 90 days", value: buckets.old, color: "#c084fc" },
    ].filter((d) => d.value > 0);
  }, [allActiveIncidents]);

  const blockedCount = useMemo(
    () =>
      (allActiveIncidents as Incident[]).filter((i) =>
        ["Awaiting User Feedback", "Awaiting Change", "3rd Party"].includes(i.status)
      ).length,
    [allActiveIncidents]
  );

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() =>
            preselectedDirectorateId
              ? router.push(`/directorate/${preselectedDirectorateId}`)
              : router.push("/")
          }
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all flex-shrink-0"
          style={{ background: "var(--surface-1)", border: "1px solid var(--border-medium)", color: "var(--text-secondary)" }}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white tracking-tight">Incident Details</h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Impacted Applications &amp; Active Incidents
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 text-xs font-medium px-3.5 py-2 rounded-xl transition-all"
          style={{ background: "var(--surface-1)", border: "1px solid var(--border-medium)", color: "var(--text-secondary)" }}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* ── Dashboard Stats Row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">

        {/* 1 — Critical Priority */}
        <div
          className="rounded-2xl p-5 flex flex-col justify-between"
          style={{
            minHeight: 180,
            background: "linear-gradient(135deg, rgba(239,68,68,0.12) 0%, rgba(239,68,68,0.05) 100%)",
            border: "1px solid rgba(239,68,68,0.25)",
            boxShadow: "0 4px 24px rgba(239,68,68,0.1), inset 0 1px 0 var(--border-row)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.35)" }}
            >
              <Flame className="h-4 w-4" style={{ color: "#f87171" }} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#f87171" }}>Critical Priority</p>
          </div>
          <div>
            <p className="text-5xl font-bold text-white leading-none mt-4">{criticalCount}</p>
            <p className="text-xs mt-2" style={{ color: "var(--text-ultra-faint)" }}>P1 &amp; P2 active incidents</p>
          </div>
          {/* P1 vs P2 mini breakdown */}
          <div className="flex gap-3 mt-3">
            {(["P1", "P2"] as const).map((p) => {
              const c = (allActiveIncidents as Incident[]).filter((i) => i.priority === p).length;
              return (
                <div key={p} className="flex items-center gap-1.5">
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: priorityStyle[p].bg, border: `1px solid ${priorityStyle[p].border}`, color: priorityStyle[p].color }}
                  >
                    {p}
                  </span>
                  <span className="text-sm font-semibold text-white">{c}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2 — Hotspot Application */}
        <div
          className="rounded-2xl p-5 flex flex-col justify-between"
          style={{
            minHeight: 180,
            background: "linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(245,158,11,0.05) 100%)",
            border: "1px solid rgba(245,158,11,0.25)",
            boxShadow: "0 4px 24px rgba(245,158,11,0.1), inset 0 1px 0 var(--border-row)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(245,158,11,0.2)", border: "1px solid rgba(245,158,11,0.35)" }}
            >
              <Target className="h-4 w-4" style={{ color: "#fbbf24" }} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#fbbf24" }}>Hotspot Application</p>
          </div>
          <div className="mt-4 flex-1 flex flex-col justify-center">
            <p
              className="font-bold text-white leading-snug"
              style={{ fontSize: hotspotApp && hotspotApp.name.length > 20 ? "0.95rem" : "1.25rem", wordBreak: "break-word" }}
            >
              {hotspotApp ? hotspotApp.name : "—"}
            </p>
            {hotspotApp && (
              <div className="flex items-center gap-2 mt-2">
                <span
                  className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                  style={{ background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.35)", color: "#f87171" }}
                >
                  {hotspotApp.count} incidents
                </span>
              </div>
            )}
          </div>
          <p className="text-xs mt-3" style={{ color: "var(--text-ultra-faint)" }}>
            Most open incidents across all apps
          </p>
        </div>

        {/* 3 — Aged Incidents Pie Chart */}
        <div
          className="rounded-2xl p-5 flex flex-col"
          style={{
            minHeight: 180,
            background: agedPieData.length > 0
              ? "linear-gradient(135deg, rgba(251,191,36,0.10) 0%, rgba(251,191,36,0.04) 100%)"
              : "linear-gradient(135deg, var(--surface-1) 0%, var(--surface-2) 100%)",
            border: agedPieData.length > 0 ? "1px solid rgba(251,191,36,0.22)" : "1px solid var(--border-subtle)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.2), inset 0 1px 0 var(--border-row)",
            backdropFilter: "blur(20px)",
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "#fbbf24" }}>
            Incident Age Distribution
          </p>
          <p className="text-xs mb-2" style={{ color: "var(--text-ultra-faint)" }}>
            {allActiveIncidents.length} active — by time open
          </p>
          {agedPieData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-sm" style={{ color: "var(--text-faint)" }}>No active incidents</p>
            </div>
          ) : (
            <div style={{ flex: 1, minHeight: 120 }}>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie
                    data={agedPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={32}
                    outerRadius={52}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {agedPieData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--tooltip-bg)",
                      border: "1px solid var(--tooltip-border)",
                      borderRadius: 10,
                      fontSize: 11,
                      color: "var(--tooltip-text)",
                      padding: "8px 12px",
                    }}
                    itemStyle={{ color: "var(--tooltip-text)" }}
                    labelStyle={{ color: "var(--tooltip-text)", fontWeight: 600 }}
                    formatter={(value: number, name: string) => [`${value} incident${value !== 1 ? "s" : ""}`, name]}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={7}
                    wrapperStyle={{ fontSize: 10, color: "var(--text-secondary)", paddingTop: 4 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 4 — Incidents Awaiting Action */}
        <div
          className="rounded-2xl p-5 flex flex-col justify-between"
          style={{
            minHeight: 180,
            background: blockedCount > 0
              ? "linear-gradient(135deg, rgba(96,165,250,0.12) 0%, rgba(96,165,250,0.05) 100%)"
              : "linear-gradient(135deg, var(--surface-1) 0%, var(--surface-2) 100%)",
            border: blockedCount > 0 ? "1px solid rgba(96,165,250,0.25)" : "1px solid var(--border-subtle)",
            boxShadow: blockedCount > 0
              ? "0 4px 24px rgba(96,165,250,0.1), inset 0 1px 0 var(--border-row)"
              : "0 4px 24px rgba(0,0,0,0.2), inset 0 1px 0 var(--border-row)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background: blockedCount > 0 ? "rgba(96,165,250,0.2)" : "var(--border-row)",
                border: blockedCount > 0 ? "1px solid rgba(96,165,250,0.35)" : "1px solid var(--border-strong)",
              }}
            >
              <PauseCircle className="h-4 w-4" style={{ color: blockedCount > 0 ? "#60a5fa" : "var(--text-muted)" }} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: blockedCount > 0 ? "#60a5fa" : "var(--text-muted)" }}>
              Incidents Awaiting Action
            </p>
          </div>
          <div>
            <p className="text-5xl font-bold text-white leading-none mt-4">{blockedCount}</p>
            <p className="text-xs mt-2" style={{ color: "var(--text-ultra-faint)" }}>Awaiting action / 3rd party</p>
          </div>
          {/* Breakdown by blocked type */}
          <div className="flex flex-col gap-1 mt-3">
            {(["Awaiting User Feedback", "Awaiting Change", "3rd Party"] as const).map((s) => {
              const c = (allActiveIncidents as Incident[]).filter((i) => i.status === s).length;
              if (c === 0) return null;
              return (
                <div key={s} className="flex items-center justify-between">
                  <span className="text-xs truncate" style={{ color: "var(--text-muted)", maxWidth: "75%" }}>{s}</span>
                  <span className="text-xs font-bold" style={{ color: "#60a5fa" }}>{c}</span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Split Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
        {/* ── LEFT PANEL ── */}
        <div className="lg:col-span-2 flex flex-col gap-3 sticky top-20">
          <div className="flex flex-col rounded-2xl" style={{ ...glassPanel, overflow: "hidden", height: "calc(100vh - 110px)" }}>
            {/* Search header */}
            <div className="p-4" style={{ borderBottom: "1px solid var(--border-divider)" }}>
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-6 h-6 rounded-lg flex items-center justify-center"
                  style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)" }}
                >
                  <AlertTriangle className="h-3.5 w-3.5" style={{ color: "#fbbf24" }} />
                </div>
                <h2 className="text-sm font-semibold text-white">Impacted Applications</h2>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5" style={{ color: "var(--text-faint)" }} />
                <input
                  type="text"
                  placeholder="Search applications..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl text-white placeholder:text-gray-600"
                  style={{
                    background: "var(--border-row)",
                    border: "1px solid var(--border-medium)",
                  }}
                />
              </div>
              {/* Legend */}
              <div className="flex items-center gap-3 mt-2.5">
                {(["RED", "AMBER", "GREEN"] as const).map((rag) => (
                  <div key={rag} className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: ragDotStyle[rag].bg, boxShadow: ragDotStyle[rag].glow }}
                    />
                    <span className="text-xs" style={{ color: "var(--text-ultra-faint)" }}>{ragLabel[rag]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* App list — fixed height with own scrollbar */}
            <div className="custom-scrollbar" style={{ overflowY: "scroll", height: "420px" }}>
              {appsLoading ? (
                <div className="flex items-center justify-center h-32 text-sm" style={{ color: "var(--text-faint)" }}>
                  Loading...
                </div>
              ) : sortedApps.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-sm" style={{ color: "var(--text-faint)" }}>
                  No applications found
                </div>
              ) : (
                sortedApps.map((app: Application) => {
                  const rag = app.rag_status ?? "GREEN";
                  const rs = ragRowStyle[rag];
                  const isSelected = selectedAppId === app.id;
                  return (
                    <button
                      key={app.id}
                      onClick={() => { setSelectedAppId(app.id); setSelectedIncidentId(null); }}
                      className="w-full text-left px-4 py-3 flex items-center justify-between transition-all"
                      style={{
                        background: isSelected ? `${rs.bg}` : "transparent",
                        borderLeft: isSelected ? `3px solid ${ragDotStyle[rag].bg}` : "3px solid transparent",
                        boxShadow: isSelected ? `inset 0 0 20px ${rs.bg}` : "none",
                      }}
                      onMouseEnter={(e) => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = rs.hoverBg; }}
                      onMouseLeave={(e) => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ background: ragDotStyle[rag].bg, boxShadow: ragDotStyle[rag].glow }}
                        />
                        <span className="text-sm font-medium text-white truncate">{app.name}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                        {(app.open_incidents ?? 0) > 0 && (
                          <span
                            className="text-xs rounded-full px-2 py-0.5"
                            style={{ background: "var(--border-subtle)", border: "1px solid var(--border-strong)", color: "var(--text-secondary)" }}
                          >
                            {app.open_incidents}
                          </span>
                        )}
                        <ChevronRight className="h-3.5 w-3.5" style={{ color: "var(--text-faint)" }} />
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Mini bar chart */}
            {selectedAppId && Object.keys(statusCounts).length > 0 && (
              <div className="p-4" style={{ borderTop: "1px solid var(--border-divider)" }}>
                <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-ultra-faint)" }}>
                  Incidents by Status
                </p>
                <div className="space-y-1.5">
                  {Object.entries(statusCounts)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(([status, count]) => {
                      const max = Math.max(...Object.values(statusCounts));
                      const pct = (count / max) * 100;
                      return (
                        <div key={status} className="flex items-center gap-2">
                          <span className="text-xs w-28 truncate" style={{ color: "var(--text-muted)" }}>{status}</span>
                          <div className="flex-1 rounded-full h-1.5" style={{ background: "var(--border-row)" }}>
                            <div
                              className="h-1.5 rounded-full"
                              style={{ width: `${pct}%`, background: "linear-gradient(90deg, #7c3aed, #a78bfa)" }}
                            />
                          </div>
                          <span className="text-xs font-semibold w-4 text-right" style={{ color: "var(--text-secondary)" }}>{count}</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          {/* Incident list for selected app */}
          {selectedAppId && (
            <div className="rounded-2xl overflow-hidden" style={glassPanel}>
              <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--border-divider)" }}>
                <h2 className="text-sm font-semibold text-white">
                  {applications.find((a: Application) => a.id === selectedAppId)?.name ?? "Application"}{" "}
                  <span style={{ color: "var(--text-ultra-faint)" }}>— Incidents</span>
                </h2>
              </div>
              <div className="overflow-x-auto overflow-y-auto custom-scrollbar max-h-[420px]">
                {incLoading ? (
                  <div className="flex items-center justify-center h-24 text-sm" style={{ color: "var(--text-faint)" }}>
                    Loading incidents...
                  </div>
                ) : sortedAppIncidents.length === 0 ? (
                  <div className="flex items-center justify-center h-24 text-sm" style={{ color: "var(--text-faint)" }}>
                    No incidents for this application
                  </div>
                ) : (
                  <table className="w-full glass-table">
                    <thead>
                      <tr>
                        <th className="px-4 pt-4 pb-3 text-left">Incident</th>
                        <th className="px-3 pt-4 pb-3 text-left">Severity</th>
                        <th className="px-3 pt-4 pb-3 text-left">Resolution</th>
                        <th className="px-3 pt-4 pb-3 text-left">Description</th>
                        <th className="px-4 pt-4 pb-3 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedAppIncidents.map((inc: Incident) => {
                        const ps = priorityStyle[inc.priority] ?? priorityStyle.P4;
                        return (
                          <tr
                            key={inc.id}
                            onClick={() => setSelectedIncidentId(inc.id)}
                            className="cursor-pointer"
                            style={selectedIncidentId === inc.id ? { background: "rgba(124,58,237,0.08)" } : {}}
                          >
                            <td className="px-4 py-2.5 font-semibold text-sm" style={{ color: "#a78bfa" }}>
                              {inc.incident_id}
                            </td>
                            <td className="px-3 py-2.5">
                              <span
                                className="text-xs px-2 py-0.5 rounded-full font-bold"
                                style={{ background: ps.bg, border: `1px solid ${ps.border}`, color: ps.color }}
                              >
                                {inc.priority}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-sm" style={{ color: "var(--text-secondary)" }}>
                              {inc.resolution_time_hours != null ? `${inc.resolution_time_hours}h` : "—"}
                            </td>
                            <td className="px-3 py-2.5 text-sm max-w-[180px] truncate" style={{ color: "var(--text-secondary)" }}>
                              {inc.description}
                            </td>
                            <td className="px-4 py-2.5">
                              <span className="text-xs font-medium" style={{ color: statusColor[inc.status] ?? "var(--text-secondary)" }}>
                                {inc.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* Incident Detail */}
          {incidentDetail ? (
            <div className="flex-1 rounded-2xl overflow-hidden" style={glassPanel}>
              <div
                className="px-5 py-4 flex items-center justify-between"
                style={{ borderBottom: "1px solid var(--border-divider)" }}
              >
                <h2 className="text-sm font-semibold text-white">Incident Details</h2>
                <span
                  className="text-xs px-2.5 py-1 rounded-full font-bold"
                  style={{
                    background: priorityStyle[incidentDetail.priority]?.bg ?? "var(--border-row)",
                    border: `1px solid ${priorityStyle[incidentDetail.priority]?.border ?? "var(--border-strong)"}`,
                    color: priorityStyle[incidentDetail.priority]?.color ?? "var(--text-secondary)",
                  }}
                >
                  {incidentDetail.priority}
                </span>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
                <DetailRow label="Incident Number" value={incidentDetail.incident_id} />
                <DetailRow label="Severity" value={incidentDetail.severity} />
                <DetailRow label="Description" value={incidentDetail.description} fullWidth />
                {incidentDetail.impacted_business_processes && incidentDetail.impacted_business_processes.length > 0 && (
                  <DetailRow
                    label="Impacted Business Process"
                    value={incidentDetail.impacted_business_processes.join(", ")}
                    fullWidth
                  />
                )}
                <DetailRow
                  label="Impacted Application"
                  value={incidentDetail.application_name ?? incidentDetail.application_id}
                />
                {incidentDetail.impacted_directorates && incidentDetail.impacted_directorates.length > 0 && (
                  <DetailRow
                    label="Impacted Directorate"
                    value={incidentDetail.impacted_directorates.join(", ")}
                    fullWidth
                  />
                )}
                <DetailRow label="Incident Raised On" value={formatDate(incidentDetail.raised_date)} />
                {incidentDetail.resolved_date && (
                  <DetailRow label="Resolved On" value={formatDate(incidentDetail.resolved_date)} />
                )}
                <DetailRow
                  label="Status"
                  value={
                    <span style={{ color: statusColor[incidentDetail.status] ?? "var(--text-secondary)" }}>
                      {incidentDetail.status}
                    </span>
                  }
                />
                {incidentDetail.support_group && (
                  <DetailRow label="Assigned To" value={incidentDetail.support_group} />
                )}
                {incidentDetail.awaiting_user_reason && (
                  <DetailRow label="Awaiting User Reason" value={incidentDetail.awaiting_user_reason} />
                )}
                {incidentDetail.resolution_time_hours != null && (
                  <DetailRow label="Resolution Time" value={`${incidentDetail.resolution_time_hours} hours`} />
                )}
                {incidentDetail.rag_status && (
                  <DetailRow
                    label="RAG Status"
                    value={
                      <span className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: ragDotStyle[incidentDetail.rag_status]?.bg, boxShadow: ragDotStyle[incidentDetail.rag_status]?.glow }}
                        />
                        <span style={{ color: ragDotStyle[incidentDetail.rag_status]?.bg, fontWeight: 600 }}>
                          {incidentDetail.rag_status} — {incidentDetail.impact}
                        </span>
                      </span>
                    }
                  />
                )}
                {incidentDetail.work_log && (
                  <DetailRow label="Work Log" value={incidentDetail.work_log} fullWidth multiline />
                )}
              </div>
            </div>
          ) : (
            !selectedAppId && (
              <div className="flex-1 flex items-center justify-center rounded-2xl" style={{ ...glassPanel, minHeight: 200 }}>
                <div className="text-center">
                  <AlertTriangle className="h-10 w-10 mx-auto mb-3 opacity-20" style={{ color: "var(--text-muted)" }} />
                  <p className="text-sm" style={{ color: "var(--text-faint)" }}>
                    Select an application to view incidents
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  fullWidth = false,
  multiline = false,
}: {
  label: string;
  value: React.ReactNode;
  fullWidth?: boolean;
  multiline?: boolean;
}) {
  return (
    <div className={fullWidth ? "col-span-full" : ""}>
      <p
        className="text-xs font-semibold uppercase tracking-wider mb-1"
        style={{ color: "var(--text-faint)" }}
      >
        {label}
      </p>
      <p
        className={`text-sm text-white ${multiline ? "whitespace-pre-line" : ""}`}
        style={{ color: "var(--text-secondary)" }}
      >
        {value || "—"}
      </p>
    </div>
  );
}

export default function IncidentsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64 text-sm" style={{ color: "var(--text-muted)" }}>
        Loading...
      </div>
    }>
      <IncidentsPageContent />
    </Suspense>
  );
}
