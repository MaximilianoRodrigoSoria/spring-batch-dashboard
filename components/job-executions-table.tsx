"use client"

import { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Sparkline } from "@/components/sparkline"
import type { JobExecution } from "@/lib/types"
import { ExecutionTable } from "./execution-table" // Import ExecutionTable component

interface JobExecutionsTableProps {
  executions: JobExecution[]
  groupByJob: boolean
  onViewDetail: (execution: JobExecution) => void
}

export function JobExecutionsTable({ executions, groupByJob, onViewDetail }: JobExecutionsTableProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())

  const groupedExecutions = useMemo(() => {
    if (!groupByJob) return null

    const groups = new Map<string, JobExecution[]>()
    executions.forEach((exec) => {
      if (!groups.has(exec.jobName)) {
        groups.set(exec.jobName, [])
      }
      groups.get(exec.jobName)!.push(exec)
    })
    return groups
  }, [executions, groupByJob])

  const toggleGroup = (jobName: string) => {
    const newExpanded = new Set(expandedGroups)
    if (newExpanded.has(jobName)) {
      newExpanded.delete(jobName)
    } else {
      newExpanded.add(jobName)
    }
    setExpandedGroups(newExpanded)
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      COMPLETED: {
        variant: "default" as const,
        icon: "fa-check-circle",
        className: "bg-success text-success-foreground",
      },
      FAILED: {
        variant: "destructive" as const,
        icon: "fa-times-circle",
        className: "bg-destructive text-destructive-foreground",
      },
      STARTED: {
        variant: "default" as const,
        icon: "fa-hourglass-half",
        className: "bg-warning text-warning-foreground",
      },
      STOPPED: {
        variant: "secondary" as const,
        icon: "fa-stop-circle",
        className: "bg-secondary text-secondary-foreground",
      },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.STOPPED

    return (
      <Badge className={config.className}>
        <i className={`fas ${config.icon} mr-1`} />
        {status}
      </Badge>
    )
  }

  const calculateGroupMetrics = (groupExecutions: JobExecution[]) => {
    const total = groupExecutions.length
    const failed = groupExecutions.filter((e) => e.status === "FAILED").length
    const failureRate = total > 0 ? ((failed / total) * 100).toFixed(1) : "0"
    const lastExecution = groupExecutions[0]
    const avgDuration = groupExecutions.reduce((sum, e) => sum + (e.durationMinutes || 0), 0) / total

    return { total, failureRate, lastExecution, avgDuration }
  }

  if (groupByJob && groupedExecutions) {
    return (
      <div className="space-y-4">
        {Array.from(groupedExecutions.entries()).map(([jobName, groupExecutions]) => {
          const metrics = calculateGroupMetrics(groupExecutions)
          const isExpanded = expandedGroups.has(jobName)

          return (
            <Card key={jobName} className="border-border">
              <Collapsible open={isExpanded} onOpenChange={() => toggleGroup(jobName)}>
                <CollapsibleTrigger className="w-full">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <i
                          className={`fas ${isExpanded ? "fa-chevron-down" : "fa-chevron-right"} text-muted-foreground`}
                        />
                        <h3 className="text-lg font-semibold">{jobName}</h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Badge variant="outline">
                          <i className="fas fa-list mr-1" />
                          {metrics.total} ejecuciones
                        </Badge>
                        <Badge
                          variant="outline"
                          className={Number(metrics.failureRate) > 10 ? "border-destructive text-destructive" : ""}
                        >
                          <i className="fas fa-exclamation-triangle mr-1" />
                          {metrics.failureRate}% fallos
                        </Badge>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Última:</span>
                          {getStatusBadge(metrics.lastExecution.status)}
                        </div>
                        <Badge variant="outline">
                          <i className="fas fa-clock mr-1" />
                          {metrics.avgDuration.toFixed(1)} min promedio
                        </Badge>
                        <div className="w-32 h-8">
                          <Sparkline data={groupExecutions.slice(0, 20).reverse()} />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className="border-t border-border">
                    <ExecutionTable
                      executions={groupExecutions}
                      onViewDetail={onViewDetail}
                      getStatusBadge={getStatusBadge}
                    />
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          )
        })}
      </div>
    )
  }

  return (
    <Card className="border-border">
      <CardContent className="p-6">
        <ExecutionTable executions={executions} onViewDetail={onViewDetail} getStatusBadge={getStatusBadge} />
      </CardContent>
    </Card>
  )
}
