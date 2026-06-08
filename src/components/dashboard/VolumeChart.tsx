"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { TimeseriesPoint } from "@/lib/types";

type VolumeChartProps = {
  data: TimeseriesPoint[];
};

const formatDay = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

export function VolumeChart({ data }: VolumeChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="humanFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="oklch(0.72 0.18 162)" stopOpacity={0.5} />
            <stop offset="95%" stopColor="oklch(0.72 0.18 162)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="botFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="oklch(0.704 0.191 22.216)" stopOpacity={0.5} />
            <stop offset="95%" stopColor="oklch(0.704 0.191 22.216)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 8%)" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDay}
          stroke="oklch(0.705 0.015 286.067)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          minTickGap={24}
        />
        <YAxis
          stroke="oklch(0.705 0.015 286.067)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={40}
        />
        <Tooltip
          contentStyle={{
            background: "oklch(0.18 0.006 285.885)",
            border: "1px solid oklch(1 0 0 / 12%)",
            borderRadius: "0.5rem",
            fontSize: "0.8rem",
          }}
          labelFormatter={(value) => formatDay(String(value))}
        />
        <Area
          type="monotone"
          dataKey="human"
          name="Humans"
          stackId="1"
          stroke="oklch(0.72 0.18 162)"
          fill="url(#humanFill)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="bot"
          name="Bots"
          stackId="1"
          stroke="oklch(0.704 0.191 22.216)"
          fill="url(#botFill)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
