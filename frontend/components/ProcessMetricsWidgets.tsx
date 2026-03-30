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
        background: "linear-gradient(135deg, var(--surface-1) 0%, var(--surface-2) 100%)",
        backdropFilter: "blur(20px)",
        border: "1px solid var(--border-subtle)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.35), inset 0 1px 0 var(--border-row)",
      }}
    >
      {children}
    </div>
  );
}

function CardHead({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid var(--border-divider)" }}>
      <div
        className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)" }}
      >
        {icon}
      </div>
      <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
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
    highlight === "healthy" ? "var(--rag-green-text)" :
    highlight === "warning" ? "var(--rag-amber-text)" :
    highlight === "critical" ? "var(--rag-red-text)" :
    "var(--text-secondary)";

  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs" style={{ color: "var(--text-muted)" }}>{label}</span>
      <span className="text-xs font-semibold" style={{ color: valueColor }}>{value}</span>
    </div>
  );
}

export function ProcessMetricsWidgets({ metrics }: ProcessMetricsWidgetsProps) {
  const sd = metrics.service_desk_stats;
  const ms = metrics.monthly_stats;

  const csatColor =
    metrics.csat_score >= 90 ? "var(--rag-green-text)" :
    metrics.csat_score >= 75 ? "var(--rag-amber-text)" :
    "var(--rag-red-text)";

  const csatGlow =
    metrics.csat_score >= 90 ? "var(--rag-green-border)" :
    metrics.csat_score >= 75 ? "var(--rag-amber-border)" :
    "var(--rag-red-border)";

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
              className="w-20 h-20 rounded-full flex items-center justify-center stat-number text-xl font-bold"
              style={{ color: csatColor }}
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
              <p className="text-xs mt-2" style={{ color: "var(--text-ultra-faint)" }}>{metrics.report_month}</p>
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
                <p className="text-xs mb-0.5" style={{ color: "var(--text-ultra-faint)" }}>Director</p>
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{metrics.process_owner_name}</p>
              </div>
            ) : null}
            {metrics.process_owner_business ? (
              <div>
                <p className="text-xs mb-0.5" style={{ color: "var(--text-ultra-faint)" }}>Business Owner</p>
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{metrics.process_owner_business}</p>
              </div>
            ) : null}
            {!metrics.process_owner_name && !metrics.process_owner_business && (
              <p className="text-xs italic" style={{ color: "var(--text-faint)" }}>Not assigned</p>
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
              <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {metrics.performance_improvements}
              </p>
            ) : (
              <p className="text-sm italic" style={{ color: "var(--text-faint)" }}>No updates</p>
            )}
          </div>
        </GlassCard>

        <GlassCard>
          <CardHead icon={<GitPullRequest className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="Change Requests" />
          <div className="px-4 py-3">
            {metrics.change_requests ? (
              <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {metrics.change_requests}
              </p>
            ) : (
              <p className="text-sm italic" style={{ color: "var(--text-faint)" }}>No change requests</p>
            )}
          </div>
        </GlassCard>

        <GlassCard>
          <CardHead icon={<Lightbulb className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="Innovations" />
          <div className="px-4 py-3">
            {metrics.innovations ? (
              <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {metrics.innovations}
              </p>
            ) : (
              <p className="text-sm italic" style={{ color: "var(--text-faint)" }}>No innovations noted</p>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Row 3 */}
      {metrics.planned_system_changes && (
        <GlassCard>
          <CardHead icon={<Calendar className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />} title="Planned System Changes" />
          <div className="px-4 py-3">
            <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {metrics.planned_system_changes}
            </p>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
