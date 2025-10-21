"use client"

import { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Sparkline } from "@/components/sparkline"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/components/ui/pagination"
import type { JobExecution } from "@/lib/types"
import { ExecutionTable } from "./execution-table" // Import ExecutionTable component

interface JobExecutionsTableProps {
  executions: JobExecution[]
  groupByJob: boolean
  onViewDetail: (execution: JobExecution) => void
}

export function JobExecutionsTable({ executions, groupByJob, onViewDetail }: JobExecutionsTableProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 5 // Número de grupos por página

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

  const paginatedGroups = useMemo(() => {
    if (!groupedExecutions) return null
    const groupsArray = Array.from(groupedExecutions.entries())
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    return groupsArray.slice(startIndex, endIndex)
  }, [groupedExecutions, currentPage, pageSize])

  const totalPages = groupedExecutions ? Math.ceil(groupedExecutions.size / pageSize) : 0

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const renderPaginationItems = () => {
    const items = []
    const maxVisiblePages = 5

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              onClick={(e) => {
                e.preventDefault()
                handlePageChange(i)
              }}
              isActive={currentPage === i}
              href="#"
            >
              {i}
            </PaginationLink>
          </PaginationItem>
        )
      }
    } else {
      items.push(
        <PaginationItem key={1}>
          <PaginationLink
            onClick={(e) => {
              e.preventDefault()
              handlePageChange(1)
            }}
            isActive={currentPage === 1}
            href="#"
          >
            1
          </PaginationLink>
        </PaginationItem>
      )

      if (currentPage > 3) {
        items.push(
          <PaginationItem key="ellipsis-start">
            <PaginationEllipsis />
          </PaginationItem>
        )
      }

      const startPage = Math.max(2, currentPage - 1)
      const endPage = Math.min(totalPages - 1, currentPage + 1)

      for (let i = startPage; i <= endPage; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              onClick={(e) => {
                e.preventDefault()
                handlePageChange(i)
              }}
              isActive={currentPage === i}
              href="#"
            >
              {i}
            </PaginationLink>
          </PaginationItem>
        )
      }

      if (currentPage < totalPages - 2) {
        items.push(
          <PaginationItem key="ellipsis-end">
            <PaginationEllipsis />
          </PaginationItem>
        )
      }

      items.push(
        <PaginationItem key={totalPages}>
          <PaginationLink
            onClick={(e) => {
              e.preventDefault()
              handlePageChange(totalPages)
            }}
            isActive={currentPage === totalPages}
            href="#"
          >
            {totalPages}
          </PaginationLink>
        </PaginationItem>
      )
    }

    return items
  }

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
    const avgDuration = groupExecutions.reduce((sum, e) => sum + (e.duration || 0), 0) / total

    return { total, failureRate, lastExecution, avgDuration }
  }

  if (groupByJob && paginatedGroups) {
    return (
      <div className="space-y-4">
        {paginatedGroups.map(([jobName, groupExecutions]) => {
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

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <div className="text-sm text-muted-foreground">
              Mostrando {(currentPage - 1) * pageSize + 1} a{" "}
              {Math.min(currentPage * pageSize, groupedExecutions?.size || 0)} de {groupedExecutions?.size || 0} jobs
            </div>
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={(e) => {
                      e.preventDefault()
                      if (currentPage > 1) handlePageChange(currentPage - 1)
                    }}
                    href="#"
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
                {renderPaginationItems()}
                <PaginationItem>
                  <PaginationNext
                    onClick={(e) => {
                      e.preventDefault()
                      if (currentPage < totalPages) handlePageChange(currentPage + 1)
                    }}
                    href="#"
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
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
