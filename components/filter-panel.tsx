"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { toast } from "react-toastify"
import type { FilterState, JobExecution } from "@/lib/types"

interface FilterPanelProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  executions: JobExecution[]
}

export function FilterPanel({ filters, onFiltersChange, executions }: FilterPanelProps) {
  const [localFilters, setLocalFilters] = useState(filters)

  // Sincronizar filtros locales cuando cambien los filtros externos
  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  const handleApply = () => {
    onFiltersChange(localFilters)
    toast.success("Filtros aplicados correctamente")
  }

  const handleClear = () => {
    const clearedFilters: FilterState = {
      jobName: "",
      status: "ALL",
      startDate: "",
      endDate: "",
    }
    setLocalFilters(clearedFilters)
    onFiltersChange(clearedFilters)
    toast.info("Filtros limpiados")
  }

  const handleExportCSV = () => {
    const headers = ["ID", "Job Name", "Status", "Start Time", "End Time", "Duration (min)", "Exit Message"]
    const rows = executions.map((exec) => [
      exec.id,
      exec.jobName,
      exec.status,
      exec.startTime,
      exec.endTime || "",
      exec.duration ? (exec.duration / (1000 * 60)).toFixed(2) : "",
      exec.exitMessage || "",
    ])

    const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `spring-batch-executions-${new Date().toISOString()}.csv`
    link.click()

    toast.success("CSV exportado correctamente")
  }

  return (
    <Card className="border-border">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <i className="fas fa-filter text-primary" />
            <h2 className="text-lg font-semibold">Filtros</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="jobName">Nombre del Job</Label>
              <Input
                id="jobName"
                placeholder="Buscar por nombre..."
                value={localFilters.jobName}
                onChange={(e) => setLocalFilters({ ...localFilters, jobName: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <Select
                value={localFilters.status}
                onValueChange={(value) => {
                  const newFilters = { ...localFilters, status: value as FilterState['status'] };
                  setLocalFilters(newFilters);
                  onFiltersChange(newFilters);
                  toast.success(`Filtro de estado aplicado: ${value === 'ALL' ? 'Todos' : value}`);
                }}
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="Todos los estados" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Todos</SelectItem>
                  <SelectItem value="COMPLETED">Completado</SelectItem>
                  <SelectItem value="FAILED">Fallido</SelectItem>
                  <SelectItem value="RUNNING">En Ejecución</SelectItem>
                  <SelectItem value="STOPPED">Detenido</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate">Fecha Inicio</Label>
              <Input
                id="startDate"
                type="datetime-local"
                value={localFilters.startDate || ""}
                onChange={(e) =>
                  setLocalFilters({
                    ...localFilters,
                    startDate: e.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">Fecha Fin</Label>
              <Input
                id="endDate"
                type="datetime-local"
                value={localFilters.endDate || ""}
                onChange={(e) =>
                  setLocalFilters({
                    ...localFilters,
                    endDate: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button onClick={handleApply}>
              <i className="fas fa-check mr-2" />
              Aplicar
            </Button>
            <Button onClick={handleClear} variant="outline">
              <i className="fas fa-eraser mr-2" />
              Limpiar
            </Button>
            <Button onClick={handleExportCSV} variant="outline">
              <i className="fas fa-file-csv mr-2" />
              Exportar CSV
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
