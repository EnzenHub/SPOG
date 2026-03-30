"use client";

import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart,
} from "recharts";
import type { AvailabilityDataPoint } from "@/lib/types";

interface ProcessAvailabilityChartProps {
  data: AvailabilityDataPoint[];
  kpiTarget?: number;
  currentValue?: number;
}

export function ProcessAvailabilityChart({
  data,
  kpiTarget = 99.0,
}: ProcessAvailabilityChartProps) {
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-24 text-sm rounded-xl"
        style={{ color: "var(--text-faint)", background: "var(--surface-2)" }}
      >
        No trend data available
      </div>
    );
  }

  const minVal = Math.min(...data.map((d) => d.value), kpiTarget) - 1;
  const maxVal = Math.max(...data.map((d) => d.value), kpiTarget) + 0.5;

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={110}>
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
          <defs>
            <linearGradient id="availGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="month"
            tick={{ fontSize: 9, fill: "var(--text-faint)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[minVal, maxVal]}
            tick={{ fontSize: 9, fill: "var(--text-faint)" }}
            axisLine={false}
            tickLine={false}
            width={32}
          />
          <Tooltip
            contentStyle={{
              background: "var(--tooltip-bg)",
              border: "1px solid var(--tooltip-border)",
              borderRadius: "10px",
              fontSize: 11,
              color: "var(--tooltip-text)",
              padding: "6px 10px",
            }}
            itemStyle={{ color: "var(--tooltip-text)" }}
            labelStyle={{ color: "var(--tooltip-text)" }}
            formatter={(val: number) => [`${val.toFixed(2)}%`, "Availability"]}
          />
          <ReferenceLine
            y={kpiTarget}
            stroke="#f59e0b"
            strokeDasharray="4 2"
            strokeWidth={1.5}
            label={{ value: "KPI", fontSize: 9, fill: "#f59e0b", position: "right" }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#06b6d4"
            strokeWidth={2}
            fill="url(#availGradient)"
            dot={{ r: 3, fill: "#06b6d4", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#06b6d4", boxShadow: "0 0 8px #06b6d4" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
