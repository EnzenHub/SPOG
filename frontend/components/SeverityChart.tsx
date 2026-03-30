"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface SeverityChartProps {
  data: {
    P1: number;
    P2: number;
    P3: number;
    P4: number;
  };
}

const COLORS = {
  P1: "#ef4444",
  P2: "#f59e0b",
  P3: "#3b82f6",
  P4: "#22c55e",
};

const GLOW_COLORS = {
  P1: "rgba(239,68,68,0.6)",
  P2: "rgba(245,158,11,0.6)",
  P3: "rgba(59,130,246,0.6)",
  P4: "rgba(34,197,94,0.6)",
};

export function SeverityChart({ data }: SeverityChartProps) {
  const chartData = [
    { name: "P1", value: data.P1 },
    { name: "P2", value: data.P2 },
    { name: "P3", value: data.P3 },
    { name: "P4", value: data.P4 },
  ].filter((item) => item.value > 0);

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: "linear-gradient(135deg, var(--surface-1) 0%, var(--surface-2) 100%)",
        backdropFilter: "blur(24px)",
        border: "1px solid var(--border-subtle)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 var(--border-subtle)",
      }}
    >
      <div className="px-5 py-4" style={{ borderBottom: "1px solid var(--border-divider)" }}>
        <h3 className="text-sm font-semibold text-white">Severity Distribution</h3>
      </div>
      <div className="p-4">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <defs>
              {Object.entries(GLOW_COLORS).map(([key, color]) => (
                <filter key={key} id={`glow-${key}`}>
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              ))}
            </defs>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
              strokeWidth={0}
            >
              {chartData.map((entry) => (
                <Cell
                  key={`cell-${entry.name}`}
                  fill={COLORS[entry.name as keyof typeof COLORS]}
                  opacity={0.9}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "var(--tooltip-bg)",
                border: "1px solid var(--tooltip-border)",
                borderRadius: "12px",
                boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
                fontSize: 12,
                color: "var(--tooltip-text)",
                padding: "8px 12px",
              }}
              formatter={(value: number, name: string) => [
                <span key="val" style={{ color: COLORS[name as keyof typeof COLORS], fontWeight: 700 }}>{value}</span>,
                <span key="name" style={{ color: "var(--text-secondary)" }}>{name}</span>,
              ]}
            />
            <Legend
              formatter={(value) => (
                <span style={{ color: "var(--text-secondary)", fontSize: 11 }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
