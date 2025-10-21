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
  for (const jobName of jobNames) {
    const executionsCount = randomInt(3, 8);
    for (let j = 0; j < executionsCount; j++) {
      const status = randomStatus();
      const durationMs = status === 'RUNNING' ? randomInt(1000, 60000) : randomInt(5000, 5 * 60 * 1000);
      const startedAt = isoNowMinus(randomInt(1, 48) * 60 * 60 * 1000 + randomInt(0, 59) * 60 * 1000);
      const endedAt = status === 'RUNNING' ? null : new Date(Date.parse(startedAt) + durationMs).toISOString();

      const exec: JobExecution = {
        id: idCounter++,
        jobName,
        status,
        startTime: startedAt,
        endTime: endedAt,
        duration: status === 'RUNNING' ? null : durationMs,
        parameters: {
          date: new Date(startedAt).toISOString().split('T')[0],
          environment: j % 2 === 0 ? 'production' : 'staging',
          batchSize: randomInt(100, 1000)
        },
        steps: [
          {
            name: 'readStep',
            status: status === 'FAILED' ? 'FAILED' : 'COMPLETED',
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
            status: status === 'FAILED' ? 'FAILED' : 'COMPLETED',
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
            status: status === 'FAILED' ? 'FAILED' : 'COMPLETED',
            startTime: startedAt,
            endTime: endedAt,
            readCount: randomInt(90, 9900),
            writeCount: randomInt(90, 9900),
            commitCount: randomInt(10, 100),
            rollbackCount: 0,
            filterCount: 0,
          },
        ],
        exitCode: status === 'FAILED' ? 'FAILED' : status === 'COMPLETED' ? 'COMPLETED' : undefined,
        exitMessage: status === 'FAILED' ? 'Error processing batch data' : status === 'COMPLETED' ? 'Batch completed successfully' : undefined,
      };

      executions.push(exec);
    }
  }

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
      completed: randomInt(5, 15),
      failed: randomInt(0, 3),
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
