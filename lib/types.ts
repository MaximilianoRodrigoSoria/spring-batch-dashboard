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
