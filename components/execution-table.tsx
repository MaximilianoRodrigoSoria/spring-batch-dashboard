"use client"

import type React from "react"

import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { JobExecution } from "@/lib/types"

interface ExecutionTableProps {
  executions: JobExecution[]
  onViewDetail: (execution: JobExecution) => void
  getStatusBadge: (status: string) => React.ReactNode
}

export function ExecutionTable({ executions, onViewDetail, getStatusBadge }: ExecutionTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Job</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Inicio</TableHead>
            <TableHead>Duración</TableHead>
            <TableHead>Mensaje</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {executions.map((execution) => (
            <TableRow key={execution.id} className="hover:bg-muted/50">
              <TableCell className="font-mono text-sm">{execution.id}</TableCell>
              <TableCell className="font-medium">{execution.jobName}</TableCell>
              <TableCell>{getStatusBadge(execution.status)}</TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(execution.startTime), {
                  addSuffix: true,
                  locale: es,
                })}
              </TableCell>
              <TableCell className="text-sm">
                {execution.durationMinutes ? (
                  <span className="flex items-center gap-1">
                    <i className="fas fa-clock text-muted-foreground" />
                    {execution.durationMinutes.toFixed(2)} min
                  </span>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                {execution.exitMessage || "-"}
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm" onClick={() => onViewDetail(execution)}>
                  <i className="fas fa-eye mr-2" />
                  Ver detalles
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
