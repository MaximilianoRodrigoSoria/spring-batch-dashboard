"use client"

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import type { JobExecution } from "@/lib/types"
import { getStatusBadge } from "@/lib/status-utils"

interface ExecutionDetailDrawerProps {
  execution: JobExecution | null
  open: boolean
  onClose: () => void
}

export function ExecutionDetailDrawer({ execution, open, onClose }: ExecutionDetailDrawerProps) {
  if (!execution) return null

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <i className="fas fa-info-circle text-primary" />
            Detalle de Ejecución
          </SheetTitle>
          <SheetDescription>
            ID: {execution.id} - {execution.jobName}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <Card className="border-border">
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Estado</p>
                  <div className="mt-1">{getStatusBadge(execution.status)}</div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Duración</p>
                  <p className="text-lg font-semibold mt-1">
                    {execution.duration ? `${(execution.duration / (1000 * 60)).toFixed(2)} min` : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Inicio</p>
                  <p className="text-sm mt-1">{new Date(execution.startTime).toLocaleString("es-AR")}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fin</p>
                  <p className="text-sm mt-1">
                    {execution.endTime ? new Date(execution.endTime).toLocaleString("es-AR") : "-"}
                  </p>
                </div>
              </div>

              {execution.exitMessage && (
                <div>
                  <p className="text-sm text-muted-foreground">Mensaje de Salida</p>
                  <p className="text-sm mt-1 p-3 bg-muted rounded-lg">{execution.exitMessage}</p>
                </div>
              )}

              {execution.parameters && Object.keys(execution.parameters).length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Parámetros</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(execution.parameters).map(([key, value]) => (
                      <Badge key={key} variant="outline">
                        {key}: {String(value)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Tabs defaultValue="steps" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="steps">
                <i className="fas fa-list mr-2" />
                Steps
              </TabsTrigger>
              <TabsTrigger value="context">
                <i className="fas fa-code mr-2" />
                Contexto
              </TabsTrigger>
              <TabsTrigger value="logs">
                <i className="fas fa-file-alt mr-2" />
                Logs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="steps" className="space-y-4">
              {execution.steps && execution.steps.length > 0 ? (
                execution.steps.map((step, index) => (
                  <Card key={index} className="border-border">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-semibold text-primary">{index + 1}</span>
                          </div>
                          <h4 className="font-semibold">{step.name}</h4>
                        </div>
                        {getStatusBadge(step.status)}
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-muted-foreground">Inicio:</span>
                          <span className="ml-2 font-medium">{new Date(step.startTime).toLocaleTimeString("es-AR")}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Leídos:</span>
                          <span className="ml-2 font-medium">{step.readCount ?? 0}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Escritos:</span>
                          <span className="ml-2 font-medium">{step.writeCount ?? 0}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Commits:</span>
                          <span className="ml-2 font-medium">{step.commitCount ?? 0}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Rollbacks:</span>
                          <span className="ml-2 font-medium">{step.rollbackCount ?? 0}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Filtrados:</span>
                          <span className="ml-2 font-medium">{step.filterCount ?? 0}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">No hay steps disponibles</p>
              )}
            </TabsContent>

            <TabsContent value="context">
              <Card className="border-border">
                <CardContent className="p-4">
                  <pre className="text-sm bg-muted p-4 rounded-lg overflow-x-auto">
                    {JSON.stringify({
                      id: execution.id,
                      jobName: execution.jobName,
                      status: execution.status,
                      exitCode: execution.exitCode,
                      parameters: execution.parameters
                    }, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logs">
              <Card className="border-border">
                <CardContent className="p-4">
                  <p className="text-center text-muted-foreground py-8">
                    <i className="fas fa-info-circle mr-2" />
                    Los logs no están disponibles en este momento
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  )
}
