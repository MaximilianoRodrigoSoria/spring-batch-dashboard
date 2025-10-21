# Spring Batch Dashboard

Dashboard moderno y completo para monitorear y gestionar múltiples instancias de Spring Batch.

## 🚀 Características

### 📊 Dashboard Principal
- **Resumen de ejecuciones**: Visualiza el total de jobs completados, fallidos, en ejecución y detenidos
- **Filtros avanzados**: Filtra por nombre de job, estado, y rango de fechas
- **Tabla de ejecuciones**: Visualiza todas las ejecuciones con detalles completos
- **Gráficos y estadísticas**: Tendencias diarias y mapa de calor por horas
- **Vista detallada**: Información completa de cada ejecución incluyendo steps y métricas
- **Modo oscuro/claro**: Alterna entre temas según preferencia
- **Auto-refresh**: Actualización automática de datos en intervalos configurables

### 🖥️ Gestión de Servidores
- **Múltiples backends**: Conecta y gestiona varios servidores Spring Batch simultáneamente
- **Configuración sencilla**: Agrega servidores con nombre, descripción, URL base y token de autenticación opcional
- **Health checks**: Verifica el estado de cada servidor en tiempo real
- **Habilitar/Deshabilitar**: Activa o desactiva servidores sin eliminar su configuración
- **Persistencia local**: Todos los servidores se guardan en localStorage del navegador

## 📁 Estructura del Proyecto

```
spring-batch-dashboard/
├── app/
│   ├── page.tsx              # Página principal con tabs (Dashboard/Servidores)
│   ├── layout.tsx            # Layout global
│   └── globals.css           # Estilos globales
├── components/
│   ├── batch-servers-manager.tsx  # Componente de gestión de servidores
│   ├── header.tsx                 # Header con controles
│   ├── summary-cards.tsx          # Tarjetas de resumen
│   ├── filter-panel.tsx           # Panel de filtros
│   ├── job-executions-table.tsx   # Tabla de ejecuciones
│   ├── charts-section.tsx         # Sección de gráficos
│   ├── execution-detail-drawer.tsx # Drawer de detalles
│   └── ui/                        # Componentes UI reutilizables
├── lib/
│   ├── types.ts              # Definiciones de tipos TypeScript
│   ├── batch-api.ts          # Cliente API para Spring Batch
│   ├── mock-data.ts          # Datos de prueba
│   └── utils.ts              # Utilidades
├── docs/
│   └── spring-batch-endpoints.md  # Documentación completa de endpoints
└── public/                   # Assets estáticos
```

## 🔌 Endpoints del Backend

El dashboard espera que cada servidor Spring Batch implemente los siguientes endpoints REST. Para ver la documentación completa, consulta [docs/spring-batch-endpoints.md](docs/spring-batch-endpoints.md).

### Endpoints Principales

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/health` | Verifica el estado del servidor |
| GET | `/executions` | Obtiene todas las ejecuciones |
| GET | `/executions/{id}` | Obtiene detalles de una ejecución |
| GET | `/stats` | Obtiene estadísticas agregadas |
| GET | `/jobs` | Lista de jobs disponibles |
| POST | `/jobs/{name}/start` | Inicia un job manualmente |
| POST | `/executions/{id}/stop` | Detiene una ejecución |
| POST | `/executions/{id}/restart` | Reinicia una ejecución fallida |
| GET | `/executions/{id}/logs` | Obtiene logs de una ejecución |

### Ejemplo de Respuesta - GET /executions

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

## 🛠️ Instalación y Configuración

### Requisitos Previos
- Node.js 18+ o superior
- npm, yarn o pnpm

### Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd spring-batch-dashboard

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Compilar para producción
npm run build

# Ejecutar versión de producción
npm start
```

La aplicación estará disponible en `http://localhost:3000`

## 📝 Configuración de Servidores

### Agregar un Servidor Spring Batch

1. Abre el dashboard en tu navegador
2. Ve a la pestaña **Servidores**
3. Haz clic en **Agregar Servidor**
4. Completa el formulario:
   - **Nombre**: Identificador del servidor (ej: "Producción", "QA")
   - **Descripción**: Detalles adicionales
   - **URL Base**: URL completa del API (ej: `http://localhost:8080/api/batch`)
   - **Token de Autenticación**: JWT token si es necesario (opcional)
   - **Habilitado**: Activa o desactiva el servidor
5. Haz clic en **Agregar Servidor**

### Verificar Estado de un Servidor

- Haz clic en el botón de **refresh** (🔄) junto al servidor
- O usa **Verificar Todo** para verificar todos los servidores a la vez
- El badge mostrará:
  - 🟢 **Online**: Servidor disponible
  - 🔴 **Offline**: Servidor no disponible
  - ⚪ **Sin verificar**: No se ha verificado aún

## 💻 Uso Programático

### Ejemplo: Crear Cliente API

```typescript
import { BatchApiClient } from '@/lib/batch-api'
import type { BatchServer } from '@/lib/types'

// Configurar servidor
const server: BatchServer = {
  id: 'server-1',
  name: 'Producción',
  description: 'Servidor principal',
  baseUrl: 'http://localhost:8080/api/batch',
  enabled: true,
  createdAt: new Date().toISOString()
}

// Crear cliente
const client = new BatchApiClient(server)

// Obtener ejecuciones
const executions = await client.getExecutions({
  status: 'COMPLETED',
  page: 0,
  size: 20
})

// Obtener estadísticas
const stats = await client.getStats()

// Iniciar un job
const result = await client.startJob('importUsersJob', {
  parameters: {
    fileName: 'users.csv',
    date: '2025-01-15'
  }
})
```

### Ejemplo: Gestor de Múltiples Servidores

```typescript
import { BatchServerManager } from '@/lib/batch-api'

const manager = new BatchServerManager()

// Agregar servidores
manager.addServer(server1)
manager.addServer(server2)

// Verificar salud de todos
const healthStatus = await manager.checkAllHealth()

// Obtener ejecuciones de todos los servidores
const allExecutions = await manager.getAllExecutions()

// Estadísticas combinadas
const combinedStats = await manager.getCombinedStats()
```

## 🎨 Personalización

### Temas
El dashboard soporta modo claro y oscuro. El tema se guarda automáticamente en localStorage.

### Configuración de Auto-Refresh
Puedes configurar el intervalo de actualización automática desde el header:
- 10 segundos
- 30 segundos
- 60 segundos
- 5 minutos

## 🔒 Seguridad

### Autenticación
Si tu backend requiere autenticación, puedes configurar un token JWT en la configuración del servidor. El token se enviará en el header `Authorization: Bearer <token>` en cada petición.

### CORS
Asegúrate de configurar CORS en tu backend Spring Batch:

```java
@Configuration
public class CorsConfig {
    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.addAllowedOrigin("http://localhost:3000"); // URL del dashboard
        config.addAllowedMethod("*");
        config.addAllowedHeader("*");
        config.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        
        return new CorsFilter(source);
    }
}
```

## 🧪 Modo de Desarrollo

En modo desarrollo, el dashboard usa datos simulados (`lib/mock-data.ts`). Para conectar a servidores reales:

1. Agrega tus servidores en la pestaña **Servidores**
2. Asegúrate de que los endpoints estén implementados
3. Verifica la conexión con el botón de health check

## 📦 Tecnologías Utilizadas

- **Next.js 14**: Framework React con App Router
- **TypeScript**: Tipado estático
- **Tailwind CSS**: Estilos utilitarios
- **shadcn/ui**: Componentes UI
- **Recharts**: Gráficos y visualizaciones
- **React Toastify**: Notificaciones
- **Lucide React**: Iconos

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

## 📞 Soporte

Para reportar bugs o solicitar features, por favor abre un issue en el repositorio.

---

**Desarrollado con ❤️ para la comunidad Spring Batch**
