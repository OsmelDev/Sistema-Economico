import { useEffect, useState } from "react";
import { useAppStore } from "../../lib/store";
import type { Dish } from "../../lib/types";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Badge } from "../ui/badge";
import { Switch } from "../ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  UtensilsCrossed,
  Save,
} from "lucide-react";
import { toast } from "sonner";

interface EmptyDish {
  name: string;
  description: string;
  price: number;
  cost: number;
  category: string;
  margin: number;
  available: boolean;
  ingredients: string[] | [];
}

const emptyDish: EmptyDish = {
  name: "",
  description: "",
  price: 0,
  cost: 0,
  category: "",
  margin: 0,
  available: true,
  ingredients: [],
};

export function DishesSection() {
  const dishes = useAppStore((s) => s.dishes);
  const addDish = useAppStore((s) => s.addDish);
  const updateDish = useAppStore((s) => s.updateDish);
  const deleteDish = useAppStore((s) => s.deleteDish);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyDish);
  const [searchTerm, setSearchTerm] = useState("");
  const [ingredienteInput, setIngredienteInput] = useState("");

  const handleEdit = (dish: Dish) => {
    setEditingId(dish.id);
    setForm({
      name: dish.name,
      description: dish.description,
      price: dish.price,
      cost: dish.cost,
      category: dish.category,
      available: dish.available,
      margin: dish.margin,
      ingredients: dish.ingredients,
    });
    setOpen(true);
  };

  const handleSubmit = () => {
    if (!form.name || form.price <= 0) {
      toast.error("Ingresa nombre y precio validos");
      return;
    }
    if (editingId) {
      updateDish(editingId, form);
      toast.success("Plato actualizado");
    } else {
      addDish(form);
      toast.success("Plato creado exitosamente");
    }
    setForm(emptyDish);
    setEditingId(null);
    setOpen(false);
  };

  const handleDelete = (id: string) => {
    deleteDish(id);
    toast.success("Plato eliminado");
  };

  const toggleAvailable = (id: string, available: boolean) => {
    updateDish(id, { available });
    toast.success(available ? "Plato disponible" : "Plato no disponible");
  };

  const filteredDishes = dishes.filter(
    (d) =>
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const categories = [
    ...new Set(dishes.map((d) => d.category).filter(Boolean)),
  ];

  function calcularPrecioConMargen(costoTotal: number) {
    // Convertir margen porcentual a decimal y calcular divisor
    const divisor = 1 - form.margin / 100;

    // Fórmula: costoTotal ÷ (1 - margen%)
    const precio = costoTotal / divisor;

    // Redondear a 2 decimales o número entero
    return setForm({ ...form, price: Math.ceil(precio * 100) / 100 }); // Para 2 decimales
    // o return Math.ceil(precio); // Para redondear hacia arriba como el ejemplo
  }

  useEffect(() => {
    calcularPrecioConMargen(form.cost);
  }, [form.cost, form.margin]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Platos
          </h2>
          <p className="text-sm text-muted-foreground">
            Administra tu carta de platos y precios
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) {
              setEditingId(null);
              setForm(emptyDish);
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nuevo Plato
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">
                {editingId ? "Editar Plato" : "Nuevo Plato"}
              </DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2 w-50">
                <Label htmlFor="margen">Margen de Ganancia</Label>
                <Input
                  type="number"
                  id="margen"
                  value={form.margin}
                  onChange={(e) =>
                    setForm({ ...form, margin: Number(e.target.value) })
                  }
                  className="w-15"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="dishName">Nombre del plato</Label>
                <Input
                  id="dishName"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ej: Lomo Saltado"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="dishDesc">Descripcion</Label>
                <Input
                  id="dishDesc"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Descripcion corta del plato"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="dishCost">Costo (S/)</Label>
                  <Input
                    id="dishCost"
                    type="number"
                    step="0.01"
                    min={0}
                    value={form.cost || ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        cost: parseFloat(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="dishPrice">Precio de venta (S/)</Label>
                  <p>$ {form.price.toFixed(0)}</p>
                </div>
              </div>

              <div className="flex w-full gap-2 items-center">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="dishCategory">Categoria</Label>
                  <Input
                    id="dishCategory"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    placeholder="Ej: Platos de fondo, Entradas, Bebidas"
                    list="categories"
                  />
                  <datalist id="categories">
                    {categories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="ingredients">Ingredientes</Label>
                  <div className="flex gap-1">
                    <Input
                      id="ingredients"
                      type="text"
                      value={ingredienteInput}
                      onChange={(e) => setIngredienteInput(e.target.value)}
                    />
                    <Button
                      onClick={() => {
                        if (ingredienteInput.trim() !== "") {
                          setForm({
                            ...form,
                            ingredients: [
                              ...form.ingredients,
                              ingredienteInput.trim(),
                            ],
                          });
                          setIngredienteInput(""); // 👈 LIMPIAR input después de agregar
                        }
                      }}
                      className="ml-1 px-4 py-1 bg-orange-500 text-white rounded-lg"
                    >
                      <Save />
                    </Button>
                  </div>
                  <div className="mt-2 max-w-full">
                    {form.ingredients &&
                      form.ingredients.map((ing, index) => (
                        <span
                          key={index}
                          className="inline-block text-gray-200 bg-gray-400/30 rounded-full px-2 py-0.5 text-sm mr-2 mb-2"
                        >
                          {ing}
                          <button
                            onClick={() => {
                              setForm({
                                ...form,
                                ingredients: form.ingredients.filter(
                                  (_, i) => i !== index,
                                ),
                              });
                            }}
                            className="ml-2 text-red-500 hover:text-red-700"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  checked={form.available}
                  onCheckedChange={(v) => setForm({ ...form, available: v })}
                />
                <Label>Disponible</Label>
              </div>
              <Button onClick={handleSubmit} className="w-full">
                {editingId ? "Guardar Cambios" : "Crear Plato"}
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
            placeholder="Buscar platos..."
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
                  <TableHead>Plato</TableHead>
                  <TableHead className="hidden sm:table-cell">
                    Categoria
                  </TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead className="hidden md:table-cell">Costo</TableHead>
                  <TableHead className="hidden md:table-cell">Margen</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-center">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDishes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <UtensilsCrossed className="h-8 w-8" />
                        <p>No hay platos registrados</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDishes.map((dish) => {
                    const margin =
                      dish.price > 0
                        ? ((dish.price - dish.cost) / dish.price) * 100
                        : 0;
                    return (
                      <TableRow key={dish.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">
                              {dish.name}
                            </p>
                            {dish.description && (
                              <p className="text-xs text-muted-foreground">
                                {dish.description}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          {dish.category && (
                            <Badge variant="secondary">{dish.category}</Badge>
                          )}
                        </TableCell>
                        <TableCell className="font-semibold text-foreground">
                          S/ {dish.price.toFixed(2)}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-foreground">
                          S/ {dish.cost.toFixed(2)}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <span
                            className={
                              margin > 30
                                ? "text-success"
                                : margin > 15
                                  ? "text-warning"
                                  : "text-destructive"
                            }
                          >
                            {margin.toFixed(1)}%
                          </span>
                        </TableCell>
                        <TableCell className="flex h-13 items-center gap-2">
                          <p>
                            {" "}
                            {dish.available ? "Disponible" : "No Disponible"}
                          </p>
                          <Switch
                            checked={dish.available}
                            onCheckedChange={(v) => toggleAvailable(dish.id, v)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 cursor-pointer"
                              onClick={() => handleEdit(dish)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive cursor-pointer"
                              onClick={() => handleDelete(dish.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
