"use client"

import { Card, CardContent } from "@/components/ui/card"
import type { Stats } from "@/lib/types"

interface SummaryCardsProps {
  stats: Stats
}

export function SummaryCards({ stats }: SummaryCardsProps) {
  const cards = [
    {
      title: "Total Ejecuciones",
      value: stats.total,
      icon: "fa-list-check",
      color: "text-purple-700 dark:text-purple-300",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
    {
      title: "Completados",
      value: stats.completed,
      icon: "fa-check-circle",
      color: "text-green-700 dark:text-green-300",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      title: "Fallidos",
      value: stats.failed,
      icon: "fa-times-circle",
      color: "text-red-700 dark:text-red-300",
      bgColor: "bg-red-100 dark:bg-red-900/20",
    },
    {
      title: "En Ejecución",
      value: stats.running,
      icon: "fa-spinner fa-spin",
      color: "text-blue-700 dark:text-blue-300",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      title: "Duración Promedio",
      value: `${(stats.avgDurationMinutes ?? 0).toFixed(1)} min`,
      icon: "fa-clock",
      color: "text-amber-700 dark:text-amber-300",
      bgColor: "bg-amber-100 dark:bg-amber-900/20",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card) => (
        <Card key={card.title} className="border-border">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">{card.title}</p>
                <p className="text-3xl font-bold">{card.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-lg ${card.bgColor} flex items-center justify-center`}>
                <i className={`fas ${card.icon} ${card.color} text-xl`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
