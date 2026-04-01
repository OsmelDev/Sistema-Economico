import { useState } from "react"
import { useAppStore } from "../../lib/store"
import type { InventoryItem, InventoryUnit } from "../../lib/types"
import { Card, CardContent } from "../ui/card"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Badge } from "../ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table"
import { Plus, Pencil, Trash2, Search, Warehouse, AlertTriangle, DollarSign } from "lucide-react"
import { toast } from "sonner"

const units: InventoryUnit[] = ["kg", "g", "l", "ml", "unidad", "docena", "paquete"]

const emptyItem = {
  name: "",
  quantity: 0,
  unit: "unidad" as InventoryUnit,
  minStock: 0,
  costPerUnit: 0,
  supplierId: "",
}

export function InventorySection() {
  const inventory = useAppStore((s) => s.inventory)
  const suppliers = useAppStore((s) => s.suppliers)
  const addInventoryItem = useAppStore((s) => s.addInventoryItem)
  const updateInventoryItem = useAppStore((s) => s.updateInventoryItem)
  const deleteInventoryItem = useAppStore((s) => s.deleteInventoryItem)

  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyItem)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterLowStock, setFilterLowStock] = useState(false)

  const handleEdit = (item: InventoryItem) => {
    setEditingId(item.id)
    setForm({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      minStock: item.minStock,
      costPerUnit: item.costPerUnit,
      supplierId: item.supplierId,
    })
    setOpen(true)
  }

  const handleSubmit = () => {
    if (!form.name) {
      toast.error("Ingresa un nombre para el producto")
      return
    }
    if (editingId) {
      updateInventoryItem(editingId, form)
      toast.success("Producto actualizado")
    } else {
      addInventoryItem(form)
      toast.success("Producto agregado al almacen")
    }
    setForm(emptyItem)
    setEditingId(null)
    setOpen(false)
  }

  const handleDelete = (id: string) => {
    deleteInventoryItem(id)
    toast.success("Producto eliminado")
  }

  const filteredItems = inventory
    .filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesLowStock = filterLowStock ? item.quantity <= item.minStock : true
      return matchesSearch && matchesLowStock
    })
    .sort((a, b) => {
      const aLow = a.quantity <= a.minStock ? 0 : 1
      const bLow = b.quantity <= b.minStock ? 0 : 1
      return aLow - bLow
    })

  const lowStockCount = inventory.filter((i) => i.quantity <= i.minStock).length
  const totalValue = inventory.reduce((sum, i) => sum + i.quantity * i.costPerUnit, 0)

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Almacen</h2>
          <p className="text-sm text-muted-foreground">
            Control de inventario y stock de productos
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v)
            if (!v) {
              setEditingId(null)
              setForm(emptyItem)
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nuevo Producto
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">{editingId ? "Editar Producto" : "Nuevo Producto"}</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="itemName">Nombre del producto</Label>
                <Input
                  id="itemName"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ej: Arroz, Aceite, Pollo"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="itemQty">Cantidad</Label>
                  <Input
                    id="itemQty"
                    type="number"
                    step="0.01"
                    min={0}
                    value={form.quantity || ""}
                    onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Unidad</Label>
                  <Select value={form.unit} onValueChange={(v) => setForm({ ...form, unit: v as InventoryUnit })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((u) => (
                        <SelectItem key={u} value={u}>
                          {u}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="minStock">Stock minimo</Label>
                  <Input
                    id="minStock"
                    type="number"
                    step="0.01"
                    min={0}
                    value={form.minStock || ""}
                    onChange={(e) => setForm({ ...form, minStock: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="costPerUnit">Costo por unidad (S/)</Label>
                  <Input
                    id="costPerUnit"
                    type="number"
                    step="0.01"
                    min={0}
                    value={form.costPerUnit || ""}
                    onChange={(e) => setForm({ ...form, costPerUnit: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Proveedor</Label>
                  <Select value={form.supplierId} onValueChange={(v) => setForm({ ...form, supplierId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ninguno">Sin proveedor</SelectItem>
                      {suppliers.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleSubmit} className="w-full">
                {editingId ? "Guardar Cambios" : "Agregar Producto"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Warehouse className="h-10 w-10 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Total Productos</p>
              <p className="text-xl font-bold text-foreground">{inventory.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <AlertTriangle className="h-10 w-10 text-warning" />
            <div>
              <p className="text-xs text-muted-foreground">Stock Bajo</p>
              <p className="text-xl font-bold text-destructive">{lowStockCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <DollarSign className="h-10 w-10 text-primary"/>
            <div>
              <p className="text-xs text-muted-foreground">Valor del Inventario</p>
              <p className="text-xl font-bold text-foreground">$ {totalValue.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar productos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          variant={filterLowStock ? "default" : "outline"}
          onClick={() => setFilterLowStock(!filterLowStock)}
          className="gap-2"
        >
          <AlertTriangle className="h-4 w-4" />
          Stock Bajo ({lowStockCount})
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Cantidad</TableHead>
                  <TableHead className="hidden sm:table-cell">Stock Min.</TableHead>
                  <TableHead className="hidden md:table-cell">Costo Unit.</TableHead>
                  <TableHead className="hidden md:table-cell">Valor Total</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Warehouse className="h-8 w-8" />
                        <p>No hay productos en el almacen</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredItems.map((item) => {
                    const isLow = item.quantity <= item.minStock
                    const supplierName = suppliers.find((s) => s.id === item.supplierId)?.name
                    return (
                      <TableRow key={item.id} className={isLow ? "bg-destructive/5" : ""}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">{item.name}</p>
                            {supplierName && (
                              <p className="text-xs text-muted-foreground">{supplierName}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-foreground">
                          {item.quantity} {item.unit}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-foreground">
                          {item.minStock} {item.unit}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-foreground">
                          S/ {item.costPerUnit.toFixed(2)}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-foreground">
                          S/ {(item.quantity * item.costPerUnit).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {isLow ? (
                            <Badge variant="outline" className="bg-destructive/15 text-destructive border-destructive/30">
                              Bajo
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-success/15 text-success border-success/30">
                              OK
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleEdit(item)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleDelete(item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
