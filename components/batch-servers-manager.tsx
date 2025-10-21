"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, Server, CheckCircle, XCircle, RefreshCw, Download, Upload } from "lucide-react"
import type { BatchServer } from "@/lib/types"
import { toast } from "react-toastify"
import { getDatabase, migrateFromLocalStorage } from "@/lib/database"

export function BatchServersManager() {
  const [servers, setServers] = useState<BatchServer[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingServer, setEditingServer] = useState<BatchServer | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    baseUrl: "",
    enabled: true,
    authToken: "",
  })

  // Cargar servidores desde IndexedDB
  useEffect(() => {
    const loadServers = async () => {
      try {
        // Primero, migrar desde localStorage si es necesario
        const migrated = await migrateFromLocalStorage()
        if (migrated > 0) {
          toast.success(`Se migraron ${migrated} servidor(es) a la base de datos local`)
        }

        // Cargar servidores desde IndexedDB
        const db = getDatabase()
        const loadedServers = await db.getAllServers()
        setServers(loadedServers)
      } catch (error) {
        console.error("Error loading servers:", error)
        toast.error("Error al cargar los servidores")
      }
    }

    loadServers()
  }, [])

  // Recargar servidores desde la base de datos
  const reloadServers = async () => {
    try {
      const db = getDatabase()
      const loadedServers = await db.getAllServers()
      setServers(loadedServers)
    } catch (error) {
      console.error("Error reloading servers:", error)
      toast.error("Error al recargar los servidores")
    }
  }

  // Resetear formulario
  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      baseUrl: "",
      enabled: true,
      authToken: "",
    })
    setEditingServer(null)
  }

  // Abrir diálogo para nuevo servidor
  const handleNew = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  // Abrir diálogo para editar servidor
  const handleEdit = (server: BatchServer) => {
    setEditingServer(server)
    setFormData({
      name: server.name,
      description: server.description,
      baseUrl: server.baseUrl,
      enabled: server.enabled,
      authToken: server.authToken || "",
    })
    setIsDialogOpen(true)
  }

  // Guardar servidor (crear o actualizar)
  const handleSave = async () => {
    // Validaciones
    if (!formData.name.trim()) {
      toast.error("El nombre es requerido")
      return
    }
    if (!formData.baseUrl.trim()) {
      toast.error("La URL base es requerida")
      return
    }

    // Validar formato de URL
    try {
      new URL(formData.baseUrl)
    } catch {
      toast.error("La URL base no es válida")
      return
    }

    try {
      const db = getDatabase()

      if (editingServer) {
        // Actualizar servidor existente
        const updatedServer: BatchServer = {
          ...editingServer,
          name: formData.name,
          description: formData.description,
          baseUrl: formData.baseUrl,
          enabled: formData.enabled,
          authToken: formData.authToken || undefined,
        }
        await db.updateServer(updatedServer)
        toast.success("Servidor actualizado")
      } else {
        // Crear nuevo servidor
        const newServer: BatchServer = {
          id: `server-${Date.now()}`,
          name: formData.name,
          description: formData.description,
          baseUrl: formData.baseUrl,
          enabled: formData.enabled,
          authToken: formData.authToken || undefined,
          createdAt: new Date().toISOString(),
        }
        await db.addServer(newServer)
        toast.success("Servidor agregado")
      }

      await reloadServers()
      setIsDialogOpen(false)
      resetForm()
    } catch (error) {
      console.error("Error saving server:", error)
      toast.error("Error al guardar el servidor")
    }
  }

  // Eliminar servidor
  const handleDelete = async (serverId: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar este servidor?")) {
      try {
        const db = getDatabase()
        await db.deleteServer(serverId)
        await reloadServers()
        toast.success("Servidor eliminado")
      } catch (error) {
        console.error("Error deleting server:", error)
        toast.error("Error al eliminar el servidor")
      }
    }
  }

  // Alternar estado habilitado/deshabilitado
  const handleToggleEnabled = async (serverId: string) => {
    try {
      const server = servers.find(s => s.id === serverId)
      if (!server) return

      const db = getDatabase()
      const updatedServer = { ...server, enabled: !server.enabled }
      await db.updateServer(updatedServer)
      await reloadServers()
    } catch (error) {
      console.error("Error toggling server:", error)
      toast.error("Error al cambiar el estado del servidor")
    }
  }

  // Verificar salud de un servidor
  const handleCheckHealth = async (server: BatchServer) => {
    toast.info(`Verificando estado de ${server.name}...`)
    
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }
      if (server.authToken) {
        headers['Authorization'] = `Bearer ${server.authToken}`
      }

      const response = await fetch(`${server.baseUrl}/health`, { headers })
      
      if (response.ok) {
        const data = await response.json()
        const updatedServer = {
          ...server,
          lastHealthCheck: {
            status: 'UP' as const,
            timestamp: new Date().toISOString(),
            version: data.version,
          },
        }
        const db = getDatabase()
        await db.updateServer(updatedServer)
        await reloadServers()
        toast.success(`${server.name} está disponible`)
      } else {
        throw new Error(`HTTP ${response.status}`)
      }
    } catch (error) {
      const updatedServer = {
        ...server,
        lastHealthCheck: {
          status: 'DOWN' as const,
          timestamp: new Date().toISOString(),
        },
      }
      const db = getDatabase()
      await db.updateServer(updatedServer)
      await reloadServers()
      toast.error(`${server.name} no está disponible`)
    }
  }

  // Verificar salud de todos los servidores
  const handleCheckAllHealth = async () => {
    toast.info("Verificando estado de todos los servidores...")
    for (const server of servers.filter(s => s.enabled)) {
      await handleCheckHealth(server)
    }
  }

  // Exportar servidores a JSON
  const handleExport = async () => {
    try {
      const db = getDatabase()
      const jsonData = await db.exportServers()
      
      // Crear archivo y descargar
      const blob = new Blob([jsonData], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `batch-servers-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      toast.success("Servidores exportados exitosamente")
    } catch (error) {
      console.error("Error exporting servers:", error)
      toast.error("Error al exportar los servidores")
    }
  }

  // Importar servidores desde JSON
  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const jsonData = await file.text()
      const db = getDatabase()
      const count = await db.importServers(jsonData, true) // merge = true
      
      await reloadServers()
      toast.success(`Se importaron ${count} servidor(es)`)
    } catch (error) {
      console.error("Error importing servers:", error)
      toast.error("Error al importar los servidores")
    }

    // Limpiar input
    event.target.value = ''
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Servidores Batch
            </CardTitle>
            <CardDescription>
              Gestiona las conexiones a tus backends de Spring Batch
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
            <Button variant="outline" size="sm" onClick={() => document.getElementById('import-file')?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              Importar
            </Button>
            <input
              id="import-file"
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={handleImport}
            />
            <Button variant="outline" size="sm" onClick={handleCheckAllHealth}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Verificar Todo
            </Button>
            <Button size="sm" onClick={handleNew}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Servidor
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {servers.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Server className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg mb-2">No hay servidores configurados</p>
            <p className="text-sm mb-4">
              Agrega tu primer servidor Spring Batch para comenzar
            </p>
            <Button onClick={handleNew}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Servidor
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Estado</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>URL Base</TableHead>
                <TableHead>Última Verificación</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {servers.map((server) => (
                <TableRow key={server.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={server.enabled}
                        onCheckedChange={() => handleToggleEnabled(server.id)}
                      />
                      {server.lastHealthCheck ? (
                        server.lastHealthCheck.status === "UP" ? (
                          <Badge variant="default" className="bg-green-500">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Online
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle className="h-3 w-3 mr-1" />
                            Offline
                          </Badge>
                        )
                      ) : (
                        <Badge variant="outline">Sin verificar</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{server.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {server.description}
                  </TableCell>
                  <TableCell>
                    <code className="text-xs bg-muted px-2 py-1 rounded">
                      {server.baseUrl}
                    </code>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {server.lastHealthCheck
                      ? new Date(server.lastHealthCheck.timestamp).toLocaleString()
                      : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCheckHealth(server)}
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(server)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(server.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingServer ? "Editar Servidor" : "Agregar Servidor"}
              </DialogTitle>
              <DialogDescription>
                Configura la conexión a tu backend de Spring Batch
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Nombre *</Label>
                <Input
                  id="name"
                  placeholder="Ej: Servidor Producción"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  placeholder="Ej: Servidor principal de producción"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={2}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="baseUrl">URL Base *</Label>
                <Input
                  id="baseUrl"
                  placeholder="http://localhost:8080/api/batch"
                  value={formData.baseUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, baseUrl: e.target.value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  La URL base del API REST de tu servidor Spring Batch
                </p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="authToken">Token de Autenticación (opcional)</Label>
                <Input
                  id="authToken"
                  type="password"
                  placeholder="Bearer token..."
                  value={formData.authToken}
                  onChange={(e) =>
                    setFormData({ ...formData, authToken: e.target.value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Token JWT para autenticación (si es requerido)
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="enabled"
                  checked={formData.enabled}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, enabled: checked })
                  }
                />
                <Label htmlFor="enabled">Servidor habilitado</Label>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false)
                  resetForm()
                }}
              >
                Cancelar
              </Button>
              <Button onClick={handleSave}>
                {editingServer ? "Guardar Cambios" : "Agregar Servidor"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
