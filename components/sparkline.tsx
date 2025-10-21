"use client"

import { LineChart, Line, ResponsiveContainer } from "recharts"
import type { JobExecution } from "@/lib/types"

interface SparklineProps {
  data: JobExecution[]
}

export function Sparkline({ data }: SparklineProps) {
  const chartData = data.map((exec) => ({
    value: exec.durationMinutes || 0,
    status: exec.status,
  }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={chartData}>
        <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
