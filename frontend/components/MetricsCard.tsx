import { LucideIcon } from "lucide-react";

interface MetricsCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: string;
  trendColor?: string;
  className?: string;
  accentColor?: string;
}

export function MetricsCard({
  title,
  value,
  icon: Icon,
  trend,
  trendColor = "text-gray-400",
  className,
  accentColor = "rgba(124,58,237,0.6)",
}: MetricsCardProps) {
  return (
    <div
      className={`glass-card rounded-2xl p-5 relative overflow-hidden group ${className ?? ""}`}
    >
      {/* Background glow orb */}
      <div
        className="absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-30"
        style={{ background: accentColor }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <p className="section-header">{title}</p>
          {Icon && (
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: `${accentColor}20`, border: `1px solid ${accentColor}30` }}
            >
              <Icon className="h-4 w-4" style={{ color: accentColor }} />
            </div>
          )}
        </div>

        <div className="stat-number text-3xl text-white mb-1">{value}</div>

        {trend && (
          <p className={`text-xs mt-1.5 flex items-center gap-1 ${trendColor}`}>
            {trend}
          </p>
        )}
      </div>

      {/* Bottom accent line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px opacity-40"
        style={{ background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)` }}
      />
    </div>
  );
}
