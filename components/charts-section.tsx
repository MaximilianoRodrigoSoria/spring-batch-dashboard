"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import type { Stats } from "@/lib/types"
import { useEffect, useState } from "react"

interface ChartsSectionProps {
  stats: Stats
}

const COLORS = {
  completed: "#22c55e", // Verde pastel
  failed: "#ef4444", // Rojo pastel
  running: "#3b82f6", // Azul pastel
  stopped: "#6b7280", // Gris pastel
  primary: "hsl(221, 83%, 53%)", // Azul Material
  secondary: "hsl(291, 64%, 42%)", // Púrpura Material
}

export function ChartsSection({ stats }: ChartsSectionProps) {
  const [animatedStats, setAnimatedStats] = useState(stats)
  const [isAnimating, setIsAnimating] = useState(false)
  const [successRateData, setSuccessRateData] = useState([
    { date: "Lun", "msb-ce-concil": 95, "msb-spf-concil": 92, "msb-universal-com": 88, "sc-adminprocess": 97 },
    { date: "Mar", "msb-ce-concil": 93, "msb-spf-concil": 94, "msb-universal-com": 90, "sc-adminprocess": 96 },
    { date: "Mié", "msb-ce-concil": 97, "msb-spf-concil": 91, "msb-universal-com": 85, "sc-adminprocess": 98 },
    { date: "Jue", "msb-ce-concil": 94, "msb-spf-concil": 93, "msb-universal-com": 89, "sc-adminprocess": 95 },
    { date: "Vie", "msb-ce-concil": 96, "msb-spf-concil": 95, "msb-universal-com": 91, "sc-adminprocess": 99 },
    { date: "Sáb", "msb-ce-concil": 92, "msb-spf-concil": 90, "msb-universal-com": 87, "sc-adminprocess": 94 },
    { date: "Dom", "msb-ce-concil": 98, "msb-spf-concil": 96, "msb-universal-com": 93, "sc-adminprocess": 97 },
  ])

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true)

      setAnimatedStats((prev) => ({
        ...prev,
        total: prev.total + Math.floor(Math.random() * 3),
        completed: prev.completed + Math.floor(Math.random() * 2),
        failed: prev.failed + (Math.random() > 0.8 ? 1 : 0),
        running: Math.max(1, prev.running + Math.floor(Math.random() * 3 - 1)),
        daily: prev.daily.map((day, idx) => {
          if (idx === prev.daily.length - 1) {
            return {
              ...day,
              completed: day.completed + Math.floor(Math.random() * 2),
              failed: day.failed + (Math.random() > 0.9 ? 1 : 0),
              running: Math.max(0, day.running + Math.floor(Math.random() * 2 - 1)),
              stopped: Math.max(0, day.stopped + (Math.random() > 0.9 ? 1 : 0)),
              avgDurationMinutes: Number((day.avgDurationMinutes + (Math.random() - 0.5) * 0.2).toFixed(2)),
            }
          }
          return day
        }),
        byHourHeatmap: prev.byHourHeatmap.map((hour) => ({
          ...hour,
          count: Math.max(0, hour.count + Math.floor(Math.random() * 2 - 0.5)),
        })),
      }))

      setSuccessRateData((prev) =>
        prev.map((day) => ({
          ...day,
          "msb-ce-concil": Math.min(100, Math.max(85, day["msb-ce-concil"] + (Math.random() - 0.5) * 3)),
          "msb-spf-concil": Math.min(100, Math.max(85, day["msb-spf-concil"] + (Math.random() - 0.5) * 3)),
          "msb-universal-com": Math.min(100, Math.max(80, day["msb-universal-com"] + (Math.random() - 0.5) * 4)),
          "sc-adminprocess": Math.min(100, Math.max(90, day["sc-adminprocess"] + (Math.random() - 0.5) * 2)),
        })),
      )

      setTimeout(() => setIsAnimating(false), 500)
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className={`border-border transition-all duration-500 ${isAnimating ? "ring-2 ring-primary/20" : ""}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <i className="fas fa-chart-bar text-primary" />
            Ejecuciones por Estado (Diarias)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={animatedStats.daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" style={{ fontSize: "12px" }} />
              <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: "12px" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Bar dataKey="completed" fill={COLORS.completed} name="Completados" animationDuration={800} />
              <Bar dataKey="running" fill={COLORS.running} name="En Ejecución" animationDuration={800} />
              <Bar dataKey="stopped" fill={COLORS.stopped} name="Detenidos" animationDuration={800} />
              <Bar dataKey="failed" fill={COLORS.failed} name="Fallidos" animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className={`border-border transition-all duration-500 ${isAnimating ? "ring-2 ring-primary/20" : ""}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <i className="fas fa-chart-line text-primary" />
            Duración Promedio (Diaria)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={animatedStats.daily}>
              <defs>
                <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.8} />
                  <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" style={{ fontSize: "12px" }} />
              <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: "12px" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Area
                type="monotone"
                dataKey="avgDurationMinutes"
                stroke={COLORS.primary}
                strokeWidth={3}
                fill="url(#colorDuration)"
                name="Duración (min)"
                animationDuration={800}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card
        className={`border-border lg:col-span-2 transition-all duration-500 ${isAnimating ? "ring-2 ring-primary/20" : ""}`}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <i className="fas fa-percentage text-primary" />
            Tasa de Éxito por Job (%)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={successRateData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" style={{ fontSize: "12px" }} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: "12px" }}
                domain={[80, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(value: number) => `${value.toFixed(1)}%`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="msb-ce-concil"
                stroke={COLORS.primary}
                strokeWidth={3}
                dot={{ r: 5 }}
                activeDot={{ r: 7 }}
                animationDuration={800}
              />
              <Line
                type="monotone"
                dataKey="msb-spf-concil"
                stroke={COLORS.completed}
                strokeWidth={3}
                dot={{ r: 5 }}
                activeDot={{ r: 7 }}
                animationDuration={800}
              />
              <Line
                type="monotone"
                dataKey="msb-universal-com"
                stroke={COLORS.secondary}
                strokeWidth={3}
                dot={{ r: 5 }}
                activeDot={{ r: 7 }}
                animationDuration={800}
              />
              <Line
                type="monotone"
                dataKey="sc-adminprocess"
                stroke={COLORS.running}
                strokeWidth={3}
                dot={{ r: 5 }}
                activeDot={{ r: 7 }}
                animationDuration={800}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
