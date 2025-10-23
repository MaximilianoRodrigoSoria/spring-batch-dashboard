"use client"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { SpringBatchIcon } from "@/components/ui/icons"

interface HeaderProps {
  theme: "light" | "dark"
  onThemeToggle: () => void
  groupByJob: boolean
  onGroupToggle: () => void
  autoRefresh: boolean
  onAutoRefreshToggle: () => void
  refreshInterval: number
  onRefreshIntervalChange: (interval: number) => void
  onRefresh: () => void
}

export function Header({
  theme,
  onThemeToggle,
  groupByJob,
  onGroupToggle,
  autoRefresh,
  onAutoRefreshToggle,
  refreshInterval,
  onRefreshIntervalChange,
  onRefresh,
}: HeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <SpringBatchIcon className="text-primary-foreground w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-balance">Spring Batch Dashboard</h1>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch id="theme-toggle" checked={theme === "dark"} onCheckedChange={onThemeToggle} />
              <Label htmlFor="theme-toggle" className="text-sm">
                <i className={`fas ${theme === "dark" ? "fa-moon" : "fa-sun"} mr-1`} />
                {theme === "dark" ? "Oscuro" : "Claro"}
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch id="group-toggle" checked={groupByJob} onCheckedChange={onGroupToggle} />
              <Label htmlFor="group-toggle" className="text-sm">
                <i className="fas fa-layer-group mr-1" />
                Agrupar por Job
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch id="auto-refresh" checked={autoRefresh} onCheckedChange={onAutoRefreshToggle} />
              <Label htmlFor="auto-refresh" className="text-sm">
                <i className="fas fa-sync-alt mr-1" />
                Auto-refresh
              </Label>
            </div>

            {autoRefresh && (
              <Select value={String(refreshInterval)} onValueChange={(value) => onRefreshIntervalChange(Number(value))}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30s</SelectItem>
                  <SelectItem value="60">60s</SelectItem>
                  <SelectItem value="300">5m</SelectItem>
                </SelectContent>
              </Select>
            )}

            <Button onClick={onRefresh} variant="outline" size="sm">
              <i className="fas fa-sync mr-2" />
              Actualizar
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
