"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { SummaryCards } from "@/components/summary-cards"
import { FilterPanel } from "@/components/filter-panel"
import { JobExecutionsTable } from "@/components/job-executions-table"
import { ChartsSection } from "@/components/charts-section"
import { ExecutionDetailDrawer } from "@/components/execution-detail-drawer"
import { BatchServersManager } from "@/components/batch-servers-manager"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { generateMockData } from "@/lib/mock-data"
import type { JobExecution, Stats, FilterState } from "@/lib/types"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function DashboardPage() {
  const [theme, setTheme] = useState<"light" | "dark">("dark")
  const [groupByJob, setGroupByJob] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [refreshInterval, setRefreshInterval] = useState(30)
  const [filters, setFilters] = useState<FilterState>({
    jobName: "",
    status: "ALL",
    startDate: "",
    endDate: "",
  })
  
  // Generar datos solo en el cliente para evitar problemas de hydration
  const [executions, setExecutions] = useState<JobExecution[]>([])
  const [stats, setStats] = useState<Stats>({
    total: 0,
    completed: 0,
    failed: 0,
    running: 0,
    stopped: 0,
    avgDurationMinutes: 0,
    daily: [],
    byHourHeatmap: [],
  })
  const [isDataLoaded, setIsDataLoaded] = useState(false)
  const [selectedExecution, setSelectedExecution] = useState<JobExecution | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Cargar datos iniciales solo en el cliente
  useEffect(() => {
    const mockData = generateMockData()
    setExecutions(mockData.executions)
    setStats(mockData.stats)
    setIsDataLoaded(true)
  }, [])

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark")
      document.documentElement.classList.remove("light")
    } else {
      document.documentElement.classList.add("light")
      document.documentElement.classList.remove("dark")
    }
    localStorage.setItem("theme", theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem("groupByJob", String(groupByJob))
  }, [groupByJob])

  useEffect(() => {
    if (autoRefresh && isDataLoaded) {
      const interval = setInterval(() => {
        // Simulate data refresh
        const mockData = generateMockData()
        setExecutions(mockData.executions)
        setStats(mockData.stats)
      }, refreshInterval * 1000)
      return () => clearInterval(interval)
    }
  }, [autoRefresh, refreshInterval, isDataLoaded])

  const handleViewDetail = (execution: JobExecution) => {
    setSelectedExecution(execution)
    setDrawerOpen(true)
  }

  const filteredExecutions = executions.filter((exec) => {
    if (filters.jobName && !exec.jobName.toLowerCase().includes(filters.jobName.toLowerCase())) {
      return false
    }
    if (filters.status && filters.status !== "ALL" && exec.status !== filters.status) {
      return false
    }
    if (filters.startDate && new Date(exec.startTime) < new Date(filters.startDate)) {
      return false
    }
    if (filters.endDate && new Date(exec.startTime) > new Date(filters.endDate)) {
      return false
    }
    return true
  })

  return (
    <div className="min-h-screen bg-background">
      <Header
        theme={theme}
        onThemeToggle={() => setTheme(theme === "dark" ? "light" : "dark")}
        groupByJob={groupByJob}
        onGroupToggle={() => setGroupByJob(!groupByJob)}
        autoRefresh={autoRefresh}
        onAutoRefreshToggle={() => setAutoRefresh(!autoRefresh)}
        refreshInterval={refreshInterval}
        onRefreshIntervalChange={setRefreshInterval}
        onRefresh={() => {
          const mockData = generateMockData()
          setExecutions(mockData.executions)
          setStats(mockData.stats)
        }}
      />

      <main className="container mx-auto px-4 py-6 space-y-6">
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="servers">Servidores</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6 mt-6">
            <SummaryCards stats={stats} />
            <FilterPanel filters={filters} onFiltersChange={setFilters} executions={filteredExecutions} />
            <JobExecutionsTable executions={filteredExecutions} groupByJob={groupByJob} onViewDetail={handleViewDetail} />
            <ChartsSection stats={stats} />
          </TabsContent>

          <TabsContent value="servers" className="mt-6">
            <BatchServersManager />
          </TabsContent>
        </Tabs>
      </main>

      <ExecutionDetailDrawer execution={selectedExecution} open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme}
      />
    </div>
  )
}
