import { useState } from "react"
import { useAppStore } from "../../lib/store"
import type { Supplier } from "../../lib/types"
import { Card, CardContent } from "../ui/card"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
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
import { Plus, Pencil, Trash2, Search, Truck, Phone, Mail } from "lucide-react"
import { toast } from "sonner"

const emptySupplier = {
  name: "",
  contactName: "",
  phone: "",
  email: "",
  address: "",
  products: "",
  notes: "",
}

export function SuppliersSection() {
  const suppliers = useAppStore((s) => s.suppliers)
  const addSupplier = useAppStore((s) => s.addSupplier)
  const updateSupplier = useAppStore((s) => s.updateSupplier)
  const deleteSupplier = useAppStore((s) => s.deleteSupplier)

  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptySupplier)
  const [searchTerm, setSearchTerm] = useState("")

  const handleEdit = (supplier: Supplier) => {
    setEditingId(supplier.id)
    setForm({
      name: supplier.name,
      contactName: supplier.contactName,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      products: supplier.products,
      notes: supplier.notes,
    })
    setOpen(true)
  }

  const handleSubmit = () => {
    if (!form.name) {
      toast.error("Ingresa el nombre del proveedor")
      return
    }
    if (editingId) {
      updateSupplier(editingId, form)
      toast.success("Proveedor actualizado")
    } else {
      addSupplier(form)
      toast.success("Proveedor registrado")
    }
    setForm(emptySupplier)
    setEditingId(null)
    setOpen(false)
  }

  const handleDelete = (id: string) => {
    deleteSupplier(id)
    toast.success("Proveedor eliminado")
  }

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.products.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.contactName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Proveedores</h2>
          <p className="text-sm text-muted-foreground">Directorio de proveedores de insumos</p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v)
            if (!v) {
              setEditingId(null)
              setForm(emptySupplier)
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nuevo Proveedor
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">
                {editingId ? "Editar Proveedor" : "Nuevo Proveedor"}
              </DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="supplierName">Nombre de la empresa</Label>
                <Input
                  id="supplierName"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ej: Distribuidora San Miguel"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="contactName">Persona de contacto</Label>
                <Input
                  id="contactName"
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  placeholder="Nombre del contacto"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="supplierPhone">Telefono</Label>
                  <Input
                    id="supplierPhone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="999 999 999"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="supplierEmail">Email</Label>
                  <Input
                    id="supplierEmail"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="correo@proveedor.com"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="supplierAddress">Direccion</Label>
                <Input
                  id="supplierAddress"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Direccion del proveedor"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="supplierProducts">Productos que suministra</Label>
                <Input
                  id="supplierProducts"
                  value={form.products}
                  onChange={(e) => setForm({ ...form, products: e.target.value })}
                  placeholder="Ej: Carnes, Verduras, Bebidas"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="supplierNotes">Notas</Label>
                <Input
                  id="supplierNotes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Notas adicionales..."
                />
              </div>
              <Button onClick={handleSubmit} className="w-full">
                {editingId ? "Guardar Cambios" : "Registrar Proveedor"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar proveedores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Supplier Cards for mobile, Table for desktop */}
      <div className="hidden lg:block">
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table >
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Empresa</TableHead>
                    <TableHead >Correo</TableHead>
                    <TableHead>Contacto</TableHead>
                    <TableHead>Telefono</TableHead>
                    <TableHead>Productos</TableHead>
                    <TableHead className="text-right pr-4">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSuppliers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-8 text-center">
                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                          <Truck className="h-8 w-8" />
                          <p>No hay proveedores registrados</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSuppliers.map((supplier) => (
                      <TableRow key={supplier.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground pl-2">{supplier.name}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground"> {supplier.email ? (
                              <p className="text-xs text-muted-foreground font-bold">{supplier.email}</p>
                            ):" - "}</TableCell>
                        <TableCell className="text-foreground">{supplier.contactName}</TableCell>
                        <TableCell className="text-foreground">{supplier.phone}</TableCell>
                        <TableCell className="max-w-xs text-foreground">
                          <p className="truncate">{supplier.products}</p>
                        </TableCell>
                        <TableCell className="text-right pr-2">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleEdit(supplier)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleDelete(supplier.id)}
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

      {/* Mobile Card View */}
      <div className="flex flex-col gap-3 lg:hidden">
        {filteredSuppliers.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
              <Truck className="h-8 w-8" />
              <p>No hay proveedores registrados</p>
            </CardContent>
          </Card>
        ) : (
          filteredSuppliers.map((supplier) => (
            <Card key={supplier.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{supplier.name}</h3>
                    {supplier.contactName && (
                      <p className="text-sm text-muted-foreground">{supplier.contactName}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleEdit(supplier)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(supplier.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-3 flex flex-col gap-1.5">
                  {supplier.phone && (
                    <div className="flex items-center gap-2 text-sm text-foreground">
                      <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                      {supplier.phone}
                    </div>
                  )}
                  {supplier.email && (
                    <div className="flex items-center gap-2 text-sm text-foreground">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                      {supplier.email}
                    </div>
                  )}
                  {supplier.products && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Productos: {supplier.products}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
