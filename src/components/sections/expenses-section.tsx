import { useState, useMemo } from "react"
import { useAppStore } from "../../lib/store"
import type { Expense, ExpenseCategory } from "../../lib/types"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"
import { Plus, Pencil, Trash2, Search, Receipt } from "lucide-react"
import { toast } from "sonner"

const categoryLabels: Record<ExpenseCategory, string> = {
  directo: "Gasto Directo",
  fijo: "Gasto Fijo",
  indirecto: "Gasto Indirecto",
}

const categoryDescriptions: Record<ExpenseCategory, string> = {
  directo: "Insumos, materias primas, ingredientes relacionados a la produccion",
  fijo: "Alquiler, servicios, salarios, seguros - gastos recurrentes fijos",
  indirecto: "Mantenimiento, marketing, transporte, gastos administrativos",
}

const categoryColors: Record<ExpenseCategory, string> = {
  directo: "bg-primary/15 text-primary border-primary/30",
  fijo: "bg-accent/15 text-accent border-accent/30",
  indirecto: "bg-chart-3/15 text-chart-3 border-chart-3/30",
}

const emptyExpense = {
  description: "",
  amount: 0,
  category: "directo" as ExpenseCategory,
  date: new Date().toISOString().split("T")[0],
  recurring: false,
  notes: "",
}

export function ExpensesSection() {
  const expenses = useAppStore((s) => s.expenses)
  const addExpense = useAppStore((s) => s.addExpense)
  const updateExpense = useAppStore((s) => s.updateExpense)
  const deleteExpense = useAppStore((s) => s.deleteExpense)

  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyExpense)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("todos")

  const handleEdit = (expense: Expense) => {
    setEditingId(expense.id)
    setForm({
      description: expense.description,
      amount: expense.amount,
      category: expense.category,
      date: expense.date.split("T")[0],
      recurring: expense.recurring,
      notes: expense.notes,
    })
    setOpen(true)
  }

  const handleSubmit = () => {
    if (!form.description || form.amount <= 0) {
      toast.error("Ingresa descripcion y monto validos")
      return
    }
    if (editingId) {
      updateExpense(editingId, form)
      toast.success("Gasto actualizado")
    } else {
      addExpense(form)
      toast.success("Gasto registrado")
    }
    setForm(emptyExpense)
    setEditingId(null)
    setOpen(false)
  }

  const handleDelete = (id: string) => {
    deleteExpense(id)
    toast.success("Gasto eliminado")
  }

  const summary = useMemo(() => {
    const now = new Date()
    const thisMonth = expenses.filter((e) => {
      const d = new Date(e.date)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })

    const total = thisMonth.reduce((sum, e) => sum + e.amount, 0)
    const directos = thisMonth.filter((e) => e.category === "directo").reduce((sum, e) => sum + e.amount, 0)
    const fijos = thisMonth.filter((e) => e.category === "fijo").reduce((sum, e) => sum + e.amount, 0)
    const indirectos = thisMonth.filter((e) => e.category === "indirecto").reduce((sum, e) => sum + e.amount, 0)

    return { total, directos, fijos, indirectos }
  }, [expenses])

  const filteredExpenses = expenses
    .filter((e) => {
      const matchesSearch = e.description.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = categoryFilter === "todos" || e.category === categoryFilter
      return matchesSearch && matchesCategory
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const renderExpenseTable = (items: typeof filteredExpenses) => (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descripcion</TableHead>
                <TableHead>Monto</TableHead>
                <TableHead className="hidden sm:table-cell">Categoria</TableHead>
                <TableHead className="hidden md:table-cell">Fecha</TableHead>
                <TableHead className="hidden md:table-cell">Recurrente</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Receipt className="h-8 w-8" />
                      <p>No hay gastos registrados</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{expense.description}</p>
                        {expense.notes && (
                          <p className="text-xs text-muted-foreground">{expense.notes}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">S/ {expense.amount.toFixed(2)}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="outline" className={categoryColors[expense.category]}>
                        {categoryLabels[expense.category]}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {new Date(expense.date).toLocaleDateString("es-PE")}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {expense.recurring ? (
                        <Badge variant="secondary">Si</Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">No</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(expense)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(expense.id)}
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
  )

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Gastos</h2>
          <p className="text-sm text-muted-foreground">Control de gastos directos, fijos e indirectos</p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v)
            if (!v) {
              setEditingId(null)
              setForm(emptyExpense)
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nuevo Gasto
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">{editingId ? "Editar Gasto" : "Nuevo Gasto"}</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="expenseDesc">Descripcion</Label>
                <Input
                  id="expenseDesc"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Ej: Compra de pollo, Alquiler, Gas"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="expenseAmount">Monto (S/)</Label>
                  <Input
                    id="expenseAmount"
                    type="number"
                    step="0.01"
                    min={0}
                    value={form.amount || ""}
                    onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Categoria</Label>
                  <Select
                    value={form.category}
                    onValueChange={(v) => setForm({ ...form, category: v as ExpenseCategory })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(categoryLabels) as ExpenseCategory[]).map((c) => (
                        <SelectItem key={c} value={c}>
                          {categoryLabels[c]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {categoryDescriptions[form.category]}
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="expenseDate">Fecha</Label>
                  <Input
                    id="expenseDate"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div className="flex flex-col justify-end gap-2">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={form.recurring}
                      onCheckedChange={(v) => setForm({ ...form, recurring: v })}
                    />
                    <Label>Recurrente</Label>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="expenseNotes">Notas</Label>
                <Input
                  id="expenseNotes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Notas adicionales..."
                />
              </div>
              <Button onClick={handleSubmit} className="w-full">
                {editingId ? "Guardar Cambios" : "Registrar Gasto"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Monthly Summary */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-l-4 border-l-destructive">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total del Mes</p>
            <p className="text-xl font-bold text-foreground">S/ {summary.total.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-primary">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Gastos Directos</p>
            <p className="text-xl font-bold text-foreground">S/ {summary.directos.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-accent">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Gastos Fijos</p>
            <p className="text-xl font-bold text-foreground">S/ {summary.fijos.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-chart-3">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Gastos Indirectos</p>
            <p className="text-xl font-bold text-foreground">S/ {summary.indirectos.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar gastos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filtrar categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todas las categorias</SelectItem>
            {(Object.keys(categoryLabels) as ExpenseCategory[]).map((c) => (
              <SelectItem key={c} value={c}>
                {categoryLabels[c]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabs by Category */}
      <Tabs defaultValue="todos">
        <TabsList className="mb-4">
          <TabsTrigger value="todos">Todos</TabsTrigger>
          <TabsTrigger value="directo">Directos</TabsTrigger>
          <TabsTrigger value="fijo">Fijos</TabsTrigger>
          <TabsTrigger value="indirecto">Indirectos</TabsTrigger>
        </TabsList>
        <TabsContent value="todos">
          {renderExpenseTable(filteredExpenses)}
        </TabsContent>
        <TabsContent value="directo">
          {renderExpenseTable(filteredExpenses.filter((e) => e.category === "directo"))}
        </TabsContent>
        <TabsContent value="fijo">
          {renderExpenseTable(filteredExpenses.filter((e) => e.category === "fijo"))}
        </TabsContent>
        <TabsContent value="indirecto">
          {renderExpenseTable(filteredExpenses.filter((e) => e.category === "indirecto"))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
