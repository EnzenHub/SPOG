"use client";

import type { ProcessMetricsData } from "@/lib/types";
import { User, Phone, BarChart2, Wrench, GitPullRequest, Lightbulb, Calendar } from "lucide-react";

interface ProcessMetricsWidgetsProps {
  metrics: ProcessMetricsData;
}

function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl overflow-hidden ${className}`}
      style={{
        background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)",
      }}
    >
      {children}
    </div>
  );
}

function CardHead({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
      <div
        className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)" }}
      >
        {icon}
      </div>
      <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.5)" }}>
        {title}
      </span>
    </div>
  );
}

function StatRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: "healthy" | "warning" | "critical";
}) {
  const valueColor =
    highlight === "healthy" ? "#4ade80" :
    highlight === "warning" ? "#fbbf24" :
    highlight === "critical" ? "#f87171" :
    "rgba(255,255,255,0.8)";

  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{label}</span>
      <span className="text-xs font-semibold" style={{ color: valueColor }}>{value}</span>
    </div>
  );
}

export function ProcessMetricsWidgets({ metrics }: ProcessMetricsWidgetsProps) {
  const sd = metrics.service_desk_stats;
  const ms = metrics.monthly_stats;

  const csatColor =
    metrics.csat_score >= 90 ? "#4ade80" :
    metrics.csat_score >= 75 ? "#fbbf24" :
    "#f87171";

  const csatGlow =
    metrics.csat_score >= 90 ? "rgba(34,197,94,0.4)" :
    metrics.csat_score >= 75 ? "rgba(245,158,11,0.4)" :
    "rgba(239,68,68,0.4)";

  return (
    <div className="space-y-4">
      {/* Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Service Desk */}
        <GlassCard>
          <CardHead icon={<Phone className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="Service Desk" />
          <div className="px-4 py-3 space-y-0.5">
            <StatRow label="Calls to helpdesk" value={sd.calls_to_helpdesk} />
            <StatRow label="Called more than once" value={sd.users_called_more_than_once} />
            <StatRow label="Resolved at first call" value={sd.resolved_at_first_call} highlight="healthy" />
            <StatRow label="Passed to level 2" value={sd.passed_to_level_2} />
            <StatRow label="Yet to be resolved" value={sd.yet_to_be_resolved} highlight={sd.yet_to_be_resolved > 0 ? "warning" : undefined} />
          </div>
        </GlassCard>

        {/* CSAT */}
        <GlassCard className="flex flex-col">
          <CardHead icon={<BarChart2 className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="CSAT Score" />
          <div className="flex flex-col items-center justify-center flex-1 py-4">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center stat-number text-xl font-bold text-white"
              style={{
                background: `radial-gradient(circle, ${csatGlow} 0%, rgba(0,0,0,0) 70%)`,
                border: `2px solid ${csatColor}`,
                boxShadow: `0 0 20px ${csatGlow}, inset 0 0 20px ${csatGlow}30`,
                color: csatColor,
              }}
            >
              {metrics.csat_score.toFixed(0)}%
            </div>
            {metrics.report_month && (
              <p className="text-xs mt-2" style={{ color: "rgba(255,255,255,0.35)" }}>{metrics.report_month}</p>
            )}
          </div>
        </GlassCard>

        {/* Monthly Stats */}
        <GlassCard>
          <CardHead icon={<BarChart2 className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="Monthly Stats" />
          <div className="px-4 py-3 space-y-0.5">
            <StatRow label="Authorised Users" value={ms.authorised_users.toLocaleString()} />
            <StatRow label="Users Logged In" value={ms.users_logged_in.toLocaleString()} />
            <StatRow label="User Transactions" value={ms.user_transactions.toLocaleString()} />
            <StatRow label="New Connections" value={ms.new_connections.toLocaleString()} />
          </div>
        </GlassCard>

        {/* Process Owner */}
        <GlassCard>
          <CardHead icon={<User className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="Process Owner" />
          <div className="px-4 py-3 space-y-3">
            {metrics.process_owner_name ? (
              <div>
                <p className="text-xs mb-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>Director</p>
                <p className="text-sm font-semibold text-white">{metrics.process_owner_name}</p>
              </div>
            ) : null}
            {metrics.process_owner_business ? (
              <div>
                <p className="text-xs mb-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>Business Owner</p>
                <p className="text-sm font-semibold text-white">{metrics.process_owner_business}</p>
              </div>
            ) : null}
            {!metrics.process_owner_name && !metrics.process_owner_business && (
              <p className="text-xs italic" style={{ color: "rgba(255,255,255,0.3)" }}>Not assigned</p>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard>
          <CardHead icon={<Wrench className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="Performance Improvements" />
          <div className="px-4 py-3">
            {metrics.performance_improvements ? (
              <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
                {metrics.performance_improvements}
              </p>
            ) : (
              <p className="text-sm italic" style={{ color: "rgba(255,255,255,0.3)" }}>No updates</p>
            )}
          </div>
        </GlassCard>

        <GlassCard>
          <CardHead icon={<GitPullRequest className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="Change Requests" />
          <div className="px-4 py-3">
            {metrics.change_requests ? (
              <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
                {metrics.change_requests}
              </p>
            ) : (
              <p className="text-sm italic" style={{ color: "rgba(255,255,255,0.3)" }}>No change requests</p>
            )}
          </div>
        </GlassCard>

        <GlassCard>
          <CardHead icon={<Lightbulb className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="Innovations" />
          <div className="px-4 py-3">
            {metrics.innovations ? (
              <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
                {metrics.innovations}
              </p>
            ) : (
              <p className="text-sm italic" style={{ color: "rgba(255,255,255,0.3)" }}>No innovations noted</p>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Row 3 */}
      {metrics.planned_system_changes && (
        <GlassCard>
          <CardHead icon={<Calendar className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="Planned System Changes" />
          <div className="px-4 py-3">
            <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
              {metrics.planned_system_changes}
            </p>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
