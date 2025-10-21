# Spring Batch Dashboard

Dashboard interactivo para monitorear y visualizar ejecuciones de jobs de Spring Batch, construido con Next.js, React y TypeScript.

## 📋 Descripción

Este proyecto es una aplicación web moderna que proporciona una interfaz visual para monitorear y analizar ejecuciones de jobs de Spring Batch. El dashboard ofrece:

- **Visualización en tiempo real** de ejecuciones de jobs
- **Estadísticas resumidas** con métricas clave (ejecuciones totales, exitosas, fallidas, en progreso)
- **Filtros avanzados** por nombre de job, estado, y rango de fechas
- **Vista detallada** de cada ejecución con información completa
- **Gráficos interactivos** para análisis de tendencias
- **Temas claro/oscuro** para mejor experiencia de usuario
- **Auto-refresh** configurable para actualizaciones automáticas
- **Agrupación por job** para mejor organización

## 🛠️ Tecnologías

- **Next.js 15** - Framework de React para producción
- **React 19** - Biblioteca de interfaz de usuario
- **TypeScript** - Tipado estático para JavaScript
- **Tailwind CSS 4** - Framework de CSS utility-first
- **Recharts** - Biblioteca de gráficos para React
- **Lucide React** - Iconos modernos
- **React Toastify** - Notificaciones toast
- **date-fns** - Utilidades para manejo de fechas

## 📁 Estructura del Proyecto

```
spring-batch-dashboard/
├── app/                      # Páginas de Next.js (App Router)
│   ├── globals.css          # Estilos globales
│   ├── layout.tsx           # Layout principal
│   └── page.tsx             # Página principal del dashboard
├── components/              # Componentes React
│   ├── ui/                  # Componentes UI reutilizables
│   ├── header.tsx           # Encabezado con controles
│   ├── summary-cards.tsx    # Tarjetas de resumen estadístico
│   ├── filter-panel.tsx     # Panel de filtros
│   ├── job-executions-table.tsx  # Tabla de ejecuciones
│   ├── charts-section.tsx   # Sección de gráficos
│   └── execution-detail-drawer.tsx  # Drawer de detalles
├── hooks/                   # Custom hooks de React
├── lib/                     # Utilidades y tipos
│   ├── mock-data.ts         # Datos de ejemplo (mock)
│   ├── types.ts             # Definiciones de tipos TypeScript
│   └── utils.ts             # Funciones utilitarias
├── public/                  # Archivos estáticos
└── styles/                  # Estilos adicionales
```

## 🚀 Instalación y Configuración

### Prerrequisitos

- **Node.js** 18.x o superior
- **npm**, **pnpm** o **yarn** como gestor de paquetes

### Pasos para levantar el proyecto

1. **Clonar el repositorio** (si aplica):
   ```bash
   git clone <url-del-repositorio>
   cd spring-batch-dashboard
   ```

2. **Instalar dependencias**:

   Con npm:
   ```bash
   npm install
   ```

   Con pnpm (recomendado):
   ```bash
   pnpm install
   ```

   Con yarn:
   ```bash
   yarn install
   ```

3. **Ejecutar en modo desarrollo**:

   Con npm:
   ```bash
   npm run dev
   ```

   Con pnpm:
   ```bash
   pnpm dev
   ```

   Con yarn:
   ```bash
   yarn dev
   ```

4. **Abrir en el navegador**:
   
   La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

## 📦 Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo en http://localhost:3000
- `npm run build` - Construye la aplicación para producción
- `npm run start` - Inicia el servidor de producción (requiere ejecutar `build` primero)

## 🎨 Características Principales

### Panel de Resumen
- Visualización de métricas clave en tarjetas interactivas
- Contadores de ejecuciones totales, exitosas, fallidas y en progreso
- Gráficos sparkline para visualización rápida de tendencias

### Filtros
- Filtro por nombre de job
- Filtro por estado (COMPLETED, FAILED, RUNNING, STOPPED)
- Filtro por rango de fechas
- Exportación de datos filtrados a CSV

### Tabla de Ejecuciones
- Vista detallada de todas las ejecuciones
- Opción de agrupar por job
- Información de duración, parámetros y estado
- Acceso rápido a detalles completos

### Drawer de Detalles
- Información completa de cada ejecución
- Timeline de steps
- Logs detallados (simulados)
- Métricas de rendimiento

### Gráficos
- Gráfico de éxito/fallo por hora
- Distribución de ejecuciones por job
- Análisis de tendencias

### Configuración
- Tema claro/oscuro
- Auto-refresh configurable (10s, 30s, 60s)
- Persistencia de preferencias en localStorage

## 🔧 Datos de Ejemplo

Actualmente el proyecto utiliza datos mockeados ubicados en `lib/mock-data.ts`. Para conectar con un backend real de Spring Batch:

1. Crear un servicio API en `lib/api.ts`
2. Reemplazar las importaciones de `mock-data.ts` con llamadas al API
3. Actualizar el efecto de auto-refresh para consumir el endpoint real

Ejemplo de estructura de API esperada:
```typescript
// GET /api/job-executions
{
  executions: JobExecution[],
  stats: Stats
}
```

## 🎯 Próximos Pasos

- [ ] Integración con API real de Spring Batch
- [ ] Autenticación y autorización
- [ ] Filtros adicionales y búsqueda avanzada
- [ ] Exportación de reportes en PDF
- [ ] Notificaciones en tiempo real con WebSockets
- [ ] Gestión de configuración de jobs

## 📝 Notas

- Este proyecto utiliza **datos simulados** para demostración
- El dashboard está optimizado para visualizar ejecuciones de Spring Batch
- Los temas y preferencias se guardan en `localStorage`
- Compatible con navegadores modernos (Chrome, Firefox, Safari, Edge)

## 🤝 Contribución

Las contribuciones son bienvenidas. Para cambios importantes, por favor abre un issue primero para discutir los cambios propuestos.

## 📄 Licencia

Este proyecto es privado y propietario.

---

Desarrollado con ❤️ usando Next.js y React
