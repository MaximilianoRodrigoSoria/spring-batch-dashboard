# Documentación de Endpoints - Spring Batch Backend

Este documento define los endpoints REST que cada backend de Spring Batch debe implementar para integrarse con el dashboard.

## Base URL
Cada instancia de Spring Batch debe configurarse con su propia base URL, por ejemplo:
- `http://localhost:8080/api/batch`
- `https://batch-server-1.example.com/api/batch`

---

## Endpoints Requeridos

### 1. Health Check
**GET** `/health`

Verifica el estado del servidor batch.

**Response:**
```json
{
  "status": "UP",
  "timestamp": "2025-01-15T10:30:00Z",
  "version": "1.0.0"
}
```

---

### 2. Obtener Todas las Ejecuciones de Jobs
**GET** `/executions`

Retorna todas las ejecuciones de jobs con paginación opcional.

**Query Parameters:**
- `page` (opcional): Número de página (default: 0)
- `size` (opcional): Tamaño de página (default: 100)
- `status` (opcional): Filtrar por estado (COMPLETED, FAILED, RUNNING, STOPPED)
- `jobName` (opcional): Filtrar por nombre de job
- `startDate` (opcional): Filtrar desde fecha (ISO 8601)
- `endDate` (opcional): Filtrar hasta fecha (ISO 8601)

**Response:**
```json
{
  "content": [
    {
      "id": 1,
      "jobName": "importUsersJob",
      "status": "COMPLETED",
      "startTime": "2025-01-15T10:00:00Z",
      "endTime": "2025-01-15T10:05:30Z",
      "duration": 330000,
      "parameters": {
        "fileName": "users.csv",
        "date": "2025-01-15"
      },
      "steps": [
        {
          "name": "readStep",
          "status": "COMPLETED",
          "startTime": "2025-01-15T10:00:00Z",
          "endTime": "2025-01-15T10:05:30Z",
          "readCount": 1000,
          "writeCount": 950,
          "commitCount": 10,
          "rollbackCount": 0,
          "filterCount": 50
        }
      ],
      "exitCode": "COMPLETED",
      "exitMessage": "Job completed successfully"
    }
  ],
  "totalElements": 150,
  "totalPages": 2,
  "page": 0,
  "size": 100
}
```

---

### 3. Obtener Detalles de una Ejecución
**GET** `/executions/{executionId}`

Retorna los detalles completos de una ejecución específica.

**Path Parameters:**
- `executionId`: ID de la ejecución

**Response:**
```json
{
  "id": 1,
  "jobName": "importUsersJob",
  "status": "COMPLETED",
  "startTime": "2025-01-15T10:00:00Z",
  "endTime": "2025-01-15T10:05:30Z",
  "duration": 330000,
  "parameters": {
    "fileName": "users.csv",
    "date": "2025-01-15"
  },
  "steps": [
    {
      "name": "readStep",
      "status": "COMPLETED",
      "startTime": "2025-01-15T10:00:00Z",
      "endTime": "2025-01-15T10:05:30Z",
      "readCount": 1000,
      "writeCount": 950,
      "commitCount": 10,
      "rollbackCount": 0,
      "filterCount": 50
    }
  ],
  "exitCode": "COMPLETED",
  "exitMessage": "Job completed successfully"
}
```

---

### 4. Obtener Estadísticas
**GET** `/stats`

Retorna estadísticas agregadas de todas las ejecuciones.

**Query Parameters:**
- `startDate` (opcional): Filtrar desde fecha (ISO 8601)
- `endDate` (opcional): Filtrar hasta fecha (ISO 8601)

**Response:**
```json
{
  "total": 150,
  "completed": 120,
  "failed": 15,
  "running": 10,
  "stopped": 5,
  "avgDurationMinutes": 5.5,
  "daily": [
    {
      "date": "2025-01-15",
      "completed": 25,
      "failed": 3,
      "running": 2,
      "stopped": 1,
      "avgDurationMinutes": 5.2
    }
  ],
  "byHourHeatmap": [
    {
      "hour": 0,
      "count": 5
    },
    {
      "hour": 1,
      "count": 3
    }
  ]
}
```

---

### 5. Obtener Lista de Jobs Disponibles
**GET** `/jobs`

Retorna la lista de jobs configurados en el batch.

**Response:**
```json
[
  {
    "name": "importUsersJob",
    "description": "Importa usuarios desde archivo CSV",
    "lastExecution": "2025-01-15T10:00:00Z",
    "totalExecutions": 45,
    "successRate": 95.5
  },
  {
    "name": "exportReportsJob",
    "description": "Exporta reportes mensuales",
    "lastExecution": "2025-01-14T22:00:00Z",
    "totalExecutions": 30,
    "successRate": 100.0
  }
]
```

---

### 6. Iniciar un Job Manualmente
**POST** `/jobs/{jobName}/start`

Inicia la ejecución de un job específico.

**Path Parameters:**
- `jobName`: Nombre del job a ejecutar

**Request Body:**
```json
{
  "parameters": {
    "fileName": "users.csv",
    "date": "2025-01-15"
  }
}
```

**Response:**
```json
{
  "executionId": 151,
  "jobName": "importUsersJob",
  "status": "RUNNING",
  "startTime": "2025-01-15T11:00:00Z",
  "message": "Job started successfully"
}
```

---

### 7. Detener un Job en Ejecución
**POST** `/executions/{executionId}/stop`

Detiene una ejecución en curso.

**Path Parameters:**
- `executionId`: ID de la ejecución a detener

**Response:**
```json
{
  "executionId": 151,
  "status": "STOPPED",
  "message": "Job stop requested"
}
```

---

### 8. Reintentar un Job Fallido
**POST** `/executions/{executionId}/restart`

Reinicia una ejecución fallida.

**Path Parameters:**
- `executionId`: ID de la ejecución a reiniciar

**Response:**
```json
{
  "executionId": 152,
  "originalExecutionId": 151,
  "jobName": "importUsersJob",
  "status": "RUNNING",
  "startTime": "2025-01-15T11:30:00Z",
  "message": "Job restarted successfully"
}
```

---

### 9. Obtener Logs de una Ejecución
**GET** `/executions/{executionId}/logs`

Retorna los logs de una ejecución específica.

**Path Parameters:**
- `executionId`: ID de la ejecución

**Query Parameters:**
- `level` (opcional): Filtrar por nivel (INFO, WARN, ERROR)
- `limit` (opcional): Número máximo de líneas (default: 1000)

**Response:**
```json
{
  "executionId": 1,
  "logs": [
    {
      "timestamp": "2025-01-15T10:00:00Z",
      "level": "INFO",
      "message": "Starting job execution"
    },
    {
      "timestamp": "2025-01-15T10:00:05Z",
      "level": "INFO",
      "message": "Processing batch 1 of 10"
    }
  ]
}
```

---

## Códigos de Estado HTTP

- `200 OK`: Operación exitosa
- `201 Created`: Recurso creado exitosamente
- `400 Bad Request`: Parámetros inválidos
- `404 Not Found`: Recurso no encontrado
- `500 Internal Server Error`: Error del servidor
- `503 Service Unavailable`: Servicio no disponible

---

## Autenticación (Opcional)

Si se requiere autenticación, se recomienda usar:
- **Basic Auth**: Para desarrollo
- **JWT Bearer Token**: Para producción

**Header Example:**
```
Authorization: Bearer <token>
```

---

## CORS

El backend debe configurar CORS para permitir peticiones desde el dashboard:

```java
@Configuration
public class CorsConfig {
    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.addAllowedOrigin("*");
        config.addAllowedMethod("*");
        config.addAllowedHeader("*");
        // ...
    }
}
```

---

## Notas de Implementación

1. Todas las fechas deben estar en formato ISO 8601 (UTC)
2. Los IDs de ejecución deben ser únicos y secuenciales
3. Los endpoints deben soportar paginación para grandes volúmenes de datos
4. Se recomienda implementar rate limiting para proteger el servidor
5. Los parámetros de jobs deben validarse antes de la ejecución
