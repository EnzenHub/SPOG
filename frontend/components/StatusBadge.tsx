import { cn } from "@/lib/utils";
import type { HealthStatus } from "@/lib/types";

interface StatusBadgeProps {
  status: HealthStatus;
  className?: string;
  size?: "sm" | "md";
}

const statusConfig = {
  HEALTHY: {
    label: "HEALTHY",
    className: "badge-healthy",
    dot: "bg-green-400",
  },
  WARNING: {
    label: "WARNING",
    className: "badge-warning",
    dot: "bg-amber-400",
  },
  CRITICAL: {
    label: "CRITICAL",
    className: "badge-critical",
    dot: "bg-red-400",
  },
};

export function StatusBadge({ status, className, size = "md" }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold uppercase tracking-wider",
        size === "sm" ? "px-2 py-0.5 text-[9px]" : "px-2.5 py-1 text-[10px]",
        config.className,
        className
      )}
    >
      <span className={cn("rounded-full flex-shrink-0 animate-pulse", size === "sm" ? "w-1 h-1" : "w-1.5 h-1.5", config.dot)} />
      {config.label}
    </span>
  );
}
