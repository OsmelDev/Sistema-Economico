import { useState } from "react"
import { useAppStore } from "../../lib/store"
import type { Worker } from "../../lib/types"
import { Card, CardContent } from "../ui/card"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Badge } from "../ui/badge"
import { Switch } from "../ui/switch"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table"
import { Plus, Pencil, Trash2, Search, Users, DollarSign } from "lucide-react"
import { toast } from "sonner"

const emptyWorker = {
  name: "",
  role: "",
  phone: "",
  email: "",
  salary: 0,
  startDate: new Date().toISOString().split("T")[0],
  active: true,
}

const commonRoles = ["Cocinero", "Repartidor", "Cajero", "Administrador", "Ayudante de cocina", "Limpieza"]

export function WorkersSection() {
  const workers = useAppStore((s) => s.workers)
  const addWorker = useAppStore((s) => s.addWorker)
  const updateWorker = useAppStore((s) => s.updateWorker)
  const deleteWorker = useAppStore((s) => s.deleteWorker)

  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyWorker)
  const [searchTerm, setSearchTerm] = useState("")

  const handleEdit = (worker: Worker) => {
    setEditingId(worker.id)
    setForm({
      name: worker.name,
      role: worker.role,
      phone: worker.phone,
      email: worker.email,
      salary: worker.salary,
      startDate: worker.startDate,
      active: worker.active,
    })
    setOpen(true)
  }

  const handleSubmit = () => {
    if (!form.name || !form.role) {
      toast.error("Ingresa nombre y cargo del trabajador")
      return
    }
    if (editingId) {
      updateWorker(editingId, form)
      toast.success("Trabajador actualizado")
    } else {
      addWorker(form)
      toast.success("Trabajador registrado")
    }
    setForm(emptyWorker)
    setEditingId(null)
    setOpen(false)
  }

  const handleDelete = (id: string) => {
    deleteWorker(id)
    toast.success("Trabajador eliminado")
  }

  const filteredWorkers = workers.filter(
    (w) =>
      w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const activeCount = workers.filter((w) => w.active).length
  const totalSalaries = workers.filter((w) => w.active).reduce((sum, w) => sum + w.salary, 0)

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Trabajadores</h2>
          <p className="text-sm text-muted-foreground">Registro y gestion de personal</p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v)
            if (!v) {
              setEditingId(null)
              setForm(emptyWorker)
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nuevo Trabajador
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">{editingId ? "Editar Trabajador" : "Nuevo Trabajador"}</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="workerName">Nombre completo</Label>
                <Input
                  id="workerName"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nombre y apellidos"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="workerRole">Cargo</Label>
                <Input
                  id="workerRole"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="Ej: Cocinero, Repartidor"
                  list="roles"
                />
                <datalist id="roles">
                  {commonRoles.map((r) => (
                    <option key={r} value={r} />
                  ))}
                </datalist>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="workerPhone">Telefono</Label>
                  <Input
                    id="workerPhone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="999 999 999"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="workerEmail">Email</Label>
                  <Input
                    id="workerEmail"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="correo@ejemplo.com"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="workerSalary">Salario Diario ($)</Label>
                  <Input
                    id="workerSalary"
                    type="number"
                    step="0.01"
                    min={0}
                    value={form.salary || ""}
                    onChange={(e) => setForm({ ...form, salary: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="workerStart">Fecha de inicio</Label>
                  <Input
                    id="workerStart"
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  checked={form.active}
                  onCheckedChange={(v) => setForm({ ...form, active: v })}
                />
                <Label>Activo</Label>
              </div>
              <Button onClick={handleSubmit} className="w-full">
                {editingId ? "Guardar Cambios" : "Registrar Trabajador"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Users className="h-10 w-10 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Total Trabajadores</p>
              <p className="text-xl font-bold text-foreground">{workers.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="h-5 w-5 rounded-full bg-success" />
            <div>
              <p className="text-xs text-muted-foreground">Activos</p>
              <p className="text-xl font-bold text-foreground">{activeCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <DollarSign className="h-10 w-10 text-primary"/>
            <div>
              <p className="text-xs text-muted-foreground">Planilla Diaria</p>
              <p className="text-xl font-bold text-foreground">$ {totalSalaries.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar trabajadores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Nombre</TableHead>
                  <TableHead>Cargo</TableHead>
                  <TableHead className="hidden sm:table-cell">Telefono</TableHead>
                  <TableHead className="hidden md:table-cell">Salario</TableHead>
                  <TableHead className="hidden lg:table-cell">Inicio</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right pr-4">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWorkers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Users className="h-8 w-8" />
                        <p>No hay trabajadores registrados</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredWorkers.map((worker) => (
                    <TableRow key={worker.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground pl-2">{worker.name}</p>
                          {worker.email && (
                            <p className="text-xs text-muted-foreground pl-2">{worker.email}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{worker.role}</Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-foreground">{worker.phone}</TableCell>
                      <TableCell className="hidden md:table-cell font-semibold text-foreground">
                        $ {worker.salary.toFixed(2)}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-muted-foreground">
                        {new Date(worker.startDate).toLocaleDateString("es-PE")}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            worker.active
                              ? "bg-success/15 text-success border-success/30"
                              : "bg-muted text-muted-foreground border-border"
                          }
                        >
                          {worker.active ? "Activo" : "Inactivo"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEdit(worker)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(worker.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
