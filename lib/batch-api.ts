import type { 
  BatchServer, 
  JobExecution, 
  Stats, 
  JobInfo, 
  ApiResponse, 
  JobStartRequest, 
  JobStartResponse,
  ExecutionLogs 
} from './types';

/**
 * Cliente API para comunicarse con backends de Spring Batch
 */
export class BatchApiClient {
  private server: BatchServer;

  constructor(server: BatchServer) {
    this.server = server;
  }

  private async fetch<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.server.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.server.authToken) {
      headers['Authorization'] = `Bearer ${this.server.authToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error fetching ${url}:`, error);
      throw error;
    }
  }

  /**
   * Verifica el estado del servidor batch
   */
  async checkHealth() {
    return this.fetch<{
      status: 'UP' | 'DOWN';
      timestamp: string;
      version?: string;
    }>('/health');
  }

  /**
   * Obtiene todas las ejecuciones de jobs
   */
  async getExecutions(params?: {
    page?: number;
    size?: number;
    status?: string;
    jobName?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const queryParams = new URLSearchParams();
    
    if (params?.page !== undefined) queryParams.append('page', params.page.toString());
    if (params?.size !== undefined) queryParams.append('size', params.size.toString());
    if (params?.status) queryParams.append('status', params.status);
    if (params?.jobName) queryParams.append('jobName', params.jobName);
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);

    const query = queryParams.toString();
    const endpoint = `/executions${query ? `?${query}` : ''}`;
    
    return this.fetch<ApiResponse<JobExecution>>(endpoint);
  }

  /**
   * Obtiene los detalles de una ejecución específica
   */
  async getExecutionDetails(executionId: number) {
    return this.fetch<JobExecution>(`/executions/${executionId}`);
  }

  /**
   * Obtiene estadísticas agregadas
   */
  async getStats(params?: {
    startDate?: string;
    endDate?: string;
  }) {
    const queryParams = new URLSearchParams();
    
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);

    const query = queryParams.toString();
    const endpoint = `/stats${query ? `?${query}` : ''}`;
    
    return this.fetch<Stats>(endpoint);
  }

  /**
   * Obtiene la lista de jobs disponibles
   */
  async getJobs() {
    return this.fetch<JobInfo[]>('/jobs');
  }

  /**
   * Inicia un job manualmente
   */
  async startJob(jobName: string, request: JobStartRequest) {
    return this.fetch<JobStartResponse>(`/jobs/${jobName}/start`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  /**
   * Detiene una ejecución en curso
   */
  async stopExecution(executionId: number) {
    return this.fetch<{ executionId: number; status: string; message: string }>(
      `/executions/${executionId}/stop`,
      { method: 'POST' }
    );
  }

  /**
   * Reinicia una ejecución fallida
   */
  async restartExecution(executionId: number) {
    return this.fetch<JobStartResponse>(
      `/executions/${executionId}/restart`,
      { method: 'POST' }
    );
  }

  /**
   * Obtiene los logs de una ejecución
   */
  async getExecutionLogs(executionId: number, params?: {
    level?: string;
    limit?: number;
  }) {
    const queryParams = new URLSearchParams();
    
    if (params?.level) queryParams.append('level', params.level);
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());

    const query = queryParams.toString();
    const endpoint = `/executions/${executionId}/logs${query ? `?${query}` : ''}`;
    
    return this.fetch<ExecutionLogs>(endpoint);
  }
}

/**
 * Gestor de múltiples servidores batch
 */
export class BatchServerManager {
  private servers: Map<string, BatchApiClient> = new Map();

  /**
   * Agrega un servidor batch
   */
  addServer(server: BatchServer): BatchApiClient {
    const client = new BatchApiClient(server);
    this.servers.set(server.id, client);
    return client;
  }

  /**
   * Elimina un servidor batch
   */
  removeServer(serverId: string): boolean {
    return this.servers.delete(serverId);
  }

  /**
   * Obtiene un cliente API para un servidor específico
   */
  getClient(serverId: string): BatchApiClient | undefined {
    return this.servers.get(serverId);
  }

  /**
   * Obtiene todos los clientes registrados
   */
  getAllClients(): Map<string, BatchApiClient> {
    return this.servers;
  }

  /**
   * Verifica el estado de todos los servidores
   */
  async checkAllHealth(): Promise<Map<string, { status: 'UP' | 'DOWN'; error?: string }>> {
    const results = new Map<string, { status: 'UP' | 'DOWN'; error?: string }>();
    
    for (const [serverId, client] of this.servers.entries()) {
      try {
        await client.checkHealth();
        results.set(serverId, { status: 'UP' });
      } catch (error) {
        results.set(serverId, { 
          status: 'DOWN', 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    }
    
    return results;
  }

  /**
   * Obtiene todas las ejecuciones de todos los servidores
   */
  async getAllExecutions(params?: {
    page?: number;
    size?: number;
    status?: string;
    jobName?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{ serverId: string; executions: JobExecution[] }[]> {
    const results: { serverId: string; executions: JobExecution[] }[] = [];
    
    for (const [serverId, client] of this.servers.entries()) {
      try {
        const response = await client.getExecutions(params);
        results.push({ 
          serverId, 
          executions: response.content 
        });
      } catch (error) {
        console.error(`Error fetching executions from ${serverId}:`, error);
      }
    }
    
    return results;
  }

  /**
   * Obtiene estadísticas combinadas de todos los servidores
   */
  async getCombinedStats(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<Stats> {
    const statsArray: Stats[] = [];
    
    for (const client of this.servers.values()) {
      try {
        const stats = await client.getStats(params);
        statsArray.push(stats);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    }

    if (statsArray.length === 0) {
      return {
        total: 0,
        completed: 0,
        failed: 0,
        running: 0,
        stopped: 0,
        avgDurationMinutes: 0,
        daily: [],
        byHourHeatmap: [],
      };
    }

    // Combinar estadísticas
    const combined: Stats = {
      total: statsArray.reduce((sum, s) => sum + s.total, 0),
      completed: statsArray.reduce((sum, s) => sum + s.completed, 0),
      failed: statsArray.reduce((sum, s) => sum + s.failed, 0),
      running: statsArray.reduce((sum, s) => sum + s.running, 0),
      stopped: statsArray.reduce((sum, s) => sum + s.stopped, 0),
      avgDurationMinutes: 
        statsArray.reduce((sum, s) => sum + s.avgDurationMinutes, 0) / statsArray.length,
      daily: this.combineDailyStats(statsArray.map(s => s.daily)),
      byHourHeatmap: this.combineHourHeatmap(statsArray.map(s => s.byHourHeatmap)),
    };

    return combined;
  }

  private combineDailyStats(dailyStatsArrays: any[][]): any[] {
    const combined = new Map<string, any>();
    
    for (const dailyStats of dailyStatsArrays) {
      for (const stat of dailyStats) {
        const existing = combined.get(stat.date);
        if (existing) {
          existing.completed += stat.completed;
          existing.failed += stat.failed;
          existing.running += stat.running;
          existing.stopped += stat.stopped;
          existing.avgDurationMinutes = 
            (existing.avgDurationMinutes + stat.avgDurationMinutes) / 2;
        } else {
          combined.set(stat.date, { ...stat });
        }
      }
    }
    
    return Array.from(combined.values()).sort((a, b) => 
      a.date.localeCompare(b.date)
    );
  }

  private combineHourHeatmap(heatmapArrays: any[][]): any[] {
    const combined = new Map<number, number>();
    
    for (const heatmap of heatmapArrays) {
      for (const entry of heatmap) {
        const existing = combined.get(entry.hour) || 0;
        combined.set(entry.hour, existing + entry.count);
      }
    }
    
    return Array.from(combined.entries()).map(([hour, count]) => ({
      hour,
      count,
    })).sort((a, b) => a.hour - b.hour);
  }
}
