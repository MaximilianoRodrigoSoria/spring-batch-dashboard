// filepath: d:\laboratory\spring-batch-dashboard\lib\types.ts

export type JobStatus = 'COMPLETED' | 'FAILED' | 'RUNNING' | 'STOPPED';

export interface JobExecution {
  id: number;
  jobName: string;
  status: JobStatus;
  startTime: string;
  endTime: string | null;
  duration: number | null;
  parameters: Record<string, any>;
  steps: StepExecution[];
  exitCode?: string;
  exitMessage?: string;
}

export interface StepExecution {
  name: string;
  status: JobStatus;
  startTime: string;
  endTime: string | null;
  readCount?: number;
  writeCount?: number;
  commitCount?: number;
  rollbackCount?: number;
  filterCount?: number;
}

export interface DailyStats {
  date: string;
  completed: number;
  failed: number;
  running: number;
  stopped: number;
  avgDurationMinutes: number;
}

export interface HourHeatmap {
  hour: number;
  count: number;
}

export interface Stats {
  total: number;
  completed: number;
  failed: number;
  running: number;
  stopped: number;
  avgDurationMinutes: number;
  daily: DailyStats[];
  byHourHeatmap: HourHeatmap[];
}

export interface FilterState {
  jobName: string;
  status: JobStatus | 'ALL';
  startDate: string;
  endDate: string;
}

export interface BatchServer {
  id: string;
  name: string;
  description: string;
  baseUrl: string;
  enabled: boolean;
  authToken?: string;
  createdAt: string;
  lastHealthCheck?: {
    status: 'UP' | 'DOWN';
    timestamp: string;
    version?: string;
  };
}

export interface JobInfo {
  name: string;
  description: string;
  lastExecution?: string;
  totalExecutions: number;
  successRate: number;
}

export interface ApiResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface JobStartRequest {
  parameters: Record<string, any>;
}

export interface JobStartResponse {
  executionId: number;
  jobName: string;
  status: JobStatus;
  startTime: string;
  message: string;
}

export interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
}

export interface ExecutionLogs {
  executionId: number;
  logs: LogEntry[];
}
