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
        background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
        backdropFilter: "blur(24px)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <h3 className="text-sm font-semibold text-white">Service Volume Overview</h3>
      </div>
      <div className="p-4">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="rgba(255,255,255,0.2)"
              tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke="rgba(255,255,255,0.2)"
              tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "rgba(10,12,28,0.95)",
                border: "1px solid rgba(124,58,237,0.3)",
                borderRadius: "12px",
                boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
                fontSize: 12,
                color: "#fff",
              }}
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
            />
            <Legend
              formatter={(value) => (
                <span style={{ color: "rgba(255,255,255,0.55)", fontSize: 11 }}>{value}</span>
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
