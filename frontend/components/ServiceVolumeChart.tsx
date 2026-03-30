"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface ServiceVolumeChartProps {
  data: {
    incidents_closed: number;
    incidents_raised: number;
  };
}

export function ServiceVolumeChart({ data }: ServiceVolumeChartProps) {
  const chartData = [
    { name: "Incidents", Closed: data.incidents_closed, Raised: data.incidents_raised },
    { name: "Requests", Closed: 0, Raised: 0 },
    { name: "Changes", Closed: 0, Raised: 0 },
  ];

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
        <h3 className="text-sm font-semibold text-white">Service Volume Overview</h3>
      </div>
      <div className="p-4">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-1)" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="rgba(255,255,255,0.2)"
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke="rgba(255,255,255,0.2)"
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--tooltip-bg)",
                border: "1px solid var(--tooltip-border)",
                borderRadius: "12px",
                boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
                fontSize: 12,
                color: "var(--tooltip-text)",
              }}
              cursor={{ fill: "var(--border-row)" }}
            />
            <Legend
              formatter={(value) => (
                <span style={{ color: "var(--text-secondary)", fontSize: 11 }}>{value}</span>
              )}
            />
            <Bar dataKey="Closed" fill="#22c55e" radius={[4, 4, 0, 0]} opacity={0.85} />
            <Bar dataKey="Raised" fill="#7c3aed" radius={[4, 4, 0, 0]} opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
