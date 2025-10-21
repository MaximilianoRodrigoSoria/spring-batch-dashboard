// filepath: d:\laboratory\spring-batch-dashboard\lib\mock-data.ts

import { JobExecution, Stats } from './types';

const statuses = ['COMPLETED', 'FAILED', 'RUNNING', 'STOPPED'] as const;

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomStatus() {
  return statuses[randomInt(0, statuses.length - 1)];
}

function isoNowMinus(ms: number) {
  return new Date(Date.now() - ms).toISOString();
}

function createExecution(
  id: number,
  jobName: string,
  status: typeof statuses[number],
  hoursAgo: number
): JobExecution {
  const durationMs = status === 'RUNNING' ? randomInt(1000, 60000) : randomInt(5000, 5 * 60 * 1000);
  const startedAt = isoNowMinus(hoursAgo * 60 * 60 * 1000 + randomInt(0, 59) * 60 * 1000);
  const endedAt = status === 'RUNNING' ? null : new Date(Date.parse(startedAt) + durationMs).toISOString();

  return {
    id,
    jobName,
    status,
    startTime: startedAt,
    endTime: endedAt,
    duration: status === 'RUNNING' ? null : durationMs,
    parameters: {
      date: new Date(startedAt).toISOString().split('T')[0],
      environment: id % 2 === 0 ? 'production' : 'staging',
      batchSize: randomInt(100, 1000)
    },
    steps: [
      {
        name: 'readStep',
        status: status === 'FAILED' ? 'FAILED' : status === 'STOPPED' ? 'STOPPED' : 'COMPLETED',
        startTime: startedAt,
        endTime: endedAt,
        readCount: randomInt(100, 10000),
        writeCount: randomInt(90, 9900),
        commitCount: randomInt(10, 100),
        rollbackCount: status === 'FAILED' ? randomInt(1, 5) : 0,
        filterCount: randomInt(0, 100),
      },
      {
        name: 'processStep',
        status: status === 'FAILED' ? 'FAILED' : status === 'STOPPED' ? 'STOPPED' : 'COMPLETED',
        startTime: startedAt,
        endTime: endedAt,
        readCount: randomInt(100, 10000),
        writeCount: randomInt(90, 9900),
        commitCount: randomInt(10, 100),
        rollbackCount: 0,
        filterCount: randomInt(0, 50),
      },
      {
        name: 'writeStep',
        status: status === 'FAILED' ? 'FAILED' : status === 'STOPPED' ? 'STOPPED' : 'COMPLETED',
        startTime: startedAt,
        endTime: endedAt,
        readCount: randomInt(90, 9900),
        writeCount: randomInt(90, 9900),
        commitCount: randomInt(10, 100),
        rollbackCount: 0,
        filterCount: 0,
      },
    ],
    exitCode: status === 'FAILED' ? 'FAILED' : status === 'COMPLETED' ? 'COMPLETED' : status === 'STOPPED' ? 'STOPPED' : undefined,
    exitMessage:
      status === 'FAILED' ? 'Error processing batch data' :
      status === 'COMPLETED' ? 'Batch completed successfully' :
      status === 'STOPPED' ? 'Job stopped by user' :
      undefined,
  };
}

export function generateMockData(): { executions: JobExecution[]; stats: Stats } {
  const jobNames = [
    'batch001',
    'batch002',
    'batch003',
    'batch004',
    'batch005',
    'batch006',
    'batch007',
    'batch008',
    'batch009',
    'batch010'
  ];

  const executions: JobExecution[] = [];
  let idCounter = 1;

  // Generar registros específicos para cada estado
  // COMPLETED: La mayoría de los registros (60-70%)
  for (let i = 0; i < 35; i++) {
    const jobName = jobNames[randomInt(0, jobNames.length - 1)];
    executions.push(createExecution(idCounter++, jobName, 'COMPLETED', randomInt(1, 48)));
  }

  // FAILED: Algunos registros con error (15-20%)
  for (let i = 0; i < 10; i++) {
    const jobName = jobNames[randomInt(0, jobNames.length - 1)];
    executions.push(createExecution(idCounter++, jobName, 'FAILED', randomInt(1, 48)));
  }

  // RUNNING: Pocos registros en ejecución (5-10%)
  for (let i = 0; i < 4; i++) {
    const jobName = jobNames[randomInt(0, jobNames.length - 1)];
    executions.push(createExecution(idCounter++, jobName, 'RUNNING', randomInt(0, 2)));
  }

  // STOPPED: Algunos registros detenidos (5-10%)
  for (let i = 0; i < 3; i++) {
    const jobName = jobNames[randomInt(0, jobNames.length - 1)];
    executions.push(createExecution(idCounter++, jobName, 'STOPPED', randomInt(1, 24)));
  }

  // Ordenar por fecha de inicio (más reciente primero)
  executions.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

  // Calcular duración promedio en minutos (solo para ejecuciones completadas)
  const completedExecutions = executions.filter(e => e.duration !== null);
  const avgDurationMs = completedExecutions.length > 0 
    ? completedExecutions.reduce((sum, e) => sum + (e.duration || 0), 0) / completedExecutions.length
    : 0;
  const avgDurationMinutes = avgDurationMs / (1000 * 60);

  // Generar estadísticas diarias (últimos 7 días)
  const daily = [];
  const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dayName = days[date.getDay()];
    
    daily.push({
      date: dayName,
      completed: randomInt(10, 20),
      failed: randomInt(1, 5),
      running: randomInt(0, 3),
      stopped: randomInt(0, 2),
      avgDurationMinutes: Number((randomInt(20, 80) / 10).toFixed(2)),
    });
  }

  // Generar mapa de calor por hora (0-23)
  const byHourHeatmap = [];
  for (let hour = 0; hour < 24; hour++) {
    byHourHeatmap.push({
      hour,
      count: randomInt(0, 10),
    });
  }

  const stats: Stats = {
    total: executions.length,
    completed: executions.filter(e => e.status === 'COMPLETED').length,
    failed: executions.filter(e => e.status === 'FAILED').length,
    running: executions.filter(e => e.status === 'RUNNING').length,
    stopped: executions.filter(e => e.status === 'STOPPED').length,
    avgDurationMinutes,
    daily,
    byHourHeatmap,
  };

  return { executions, stats };
}

// No exportamos datos generados automáticamente para evitar problemas de hydration
// Los datos deben generarse solo en el cliente
