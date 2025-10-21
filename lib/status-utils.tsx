import { Badge } from "@/components/ui/badge"
import type { JobStatus } from "./types"

export interface StatusConfig {
  className: string
  icon: string
  label: string
  textColor: string
  bgColor: string
}

export const STATUS_CONFIGS: Record<JobStatus, StatusConfig> = {
  COMPLETED: {
    className: "bg-green-200 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-300 dark:border-green-700",
    icon: "fa-check-circle",
    label: "Completado",
    textColor: "text-green-700 dark:text-green-300",
    bgColor: "bg-green-100 dark:bg-green-900/20",
  },
  FAILED: {
    className: "bg-red-200 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-300 dark:border-red-700",
    icon: "fa-times-circle",
    label: "Fallido",
    textColor: "text-red-700 dark:text-red-300",
    bgColor: "bg-red-100 dark:bg-red-900/20",
  },
  RUNNING: {
    className: "bg-blue-200 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-300 dark:border-blue-700",
    icon: "fa-spinner fa-spin",
    label: "En Ejecución",
    textColor: "text-blue-700 dark:text-blue-300",
    bgColor: "bg-blue-100 dark:bg-blue-900/20",
  },
  STOPPED: {
    className: "bg-gray-200 text-gray-800 dark:bg-gray-700/30 dark:text-gray-300 border-gray-300 dark:border-gray-600",
    icon: "fa-stop-circle",
    label: "Detenido",
    textColor: "text-gray-700 dark:text-gray-300",
    bgColor: "bg-gray-100 dark:bg-gray-700/20",
  },
}

export function getStatusBadge(status: string) {
  const config = STATUS_CONFIGS[status as JobStatus] || STATUS_CONFIGS.STOPPED

  return (
    <Badge className={config.className}>
      <i className={`fas ${config.icon} mr-1`} />
      {status}
    </Badge>
  )
}

export function getStatusConfig(status: JobStatus): StatusConfig {
  return STATUS_CONFIGS[status] || STATUS_CONFIGS.STOPPED
}

