import { Dispatch, FC, SetStateAction } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../ui/dialog";
import { Button } from "../../ui/button";
import { Plus, X } from "lucide-react";
import { Label } from "../../ui/label";
import { Input } from "../../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Switch } from "../../ui/switch";
import {
  Dish,
  PaymentMethod,
} from "../../../lib/types";
import { form } from "../../sections/orders-section";

interface NewOrderDialogProps {
  form: form;
  setForm: Dispatch<SetStateAction<form>>;
  setOpen: Dispatch<SetStateAction<boolean>>;
  open: boolean;
  setSelectedDishId: Dispatch<SetStateAction<string>>;
  selectedDishId: string;
  dishes: Dish[];
  setItemQty: Dispatch<SetStateAction<number>>;
  itemQty: number;
  addItem: () => void;
  removeItem: (dishId: string) => void;
  handleSubmit: () => void;
  paymentLabels: Record<PaymentMethod, string>;
}

const NewOrderDialog: FC<NewOrderDialogProps> = ({
  form,
  setForm,
  setOpen,
  open,
  setSelectedDishId,
  selectedDishId,
  dishes,
  setItemQty,
  itemQty,
  addItem,
  removeItem,
  handleSubmit,
  paymentLabels,
}) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo Pedido
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-foreground">Nuevo Pedido</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="customerName">Nombre del cliente</Label>
              <Input
                id="customerName"
                value={form.customerName}
                onChange={(e) =>
                  setForm({ ...form, customerName: e.target.value })
                }
                placeholder="Nombre completo"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="customerPhone">Telefono</Label>
              <Input
                id="customerPhone"
                value={form.customerPhone}
                onChange={(e) =>
                  setForm({ ...form, customerPhone: e.target.value })
                }
                placeholder="999 999 999"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="expenseDate">Fecha de entrega</Label>
              <Input
                id="expenseDate"
                type="datetime-local"
                value={form.createdAt ? form.createdAt.slice(0, 16) : ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    createdAt: e.target.value.slice(0, 16),
                  })
                }
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="customerAddress">Direccion de entrega</Label>
            <Input
              id="customerAddress"
              value={form.customerAddress}
              onChange={(e) =>
                setForm({ ...form, customerAddress: e.target.value })
              }
              placeholder="Direccion completa"
            />
          </div>

          {/* Add items */}
          <div className="rounded-lg border border-border p-4">
            <h4 className="mb-3 text-sm font-semibold text-foreground">
              Agregar platos
            </h4>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Label htmlFor="dishSelect">Plato</Label>
                <Select
                  value={selectedDishId}
                  onValueChange={setSelectedDishId}
                >
                  <SelectTrigger id="dishSelect">
                    <SelectValue placeholder="Seleccionar plato" />
                  </SelectTrigger>
                  <SelectContent>
                    {dishes
                      .filter((d) => d.available)
                      .map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name} - S/ {d.price.toFixed(2)}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-24">
                <Label htmlFor="qty">Cantidad</Label>
                <Input
                  id="qty"
                  type="number"
                  min={1}
                  value={itemQty}
                  onChange={(e) => setItemQty(parseInt(e.target.value) || 1)}
                />
              </div>
              <Button type="button" onClick={addItem} variant="secondary">
                Agregar
              </Button>
            </div>

            {form.items.length > 0 && (
              <div className="mt-4 flex flex-col gap-2">
                {form.items.map((item) => (
                  <div
                    key={item.dishId}
                    className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2"
                  >
                    <div>
                      <span className="text-sm font-medium text-foreground">
                        {item.dishName}
                      </span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        x{item.quantity} = S/ {item.subtotal.toFixed(2)}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => removeItem(item.dishId)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                <div className="mt-2 text-right text-lg font-bold text-foreground">
                  Total: S/ {form.total.toFixed(2)}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2 ">
              <Label>Metodo de pago</Label>
              <Select
                value={form.paymentMethod}
                onValueChange={(v) =>
                  setForm({ ...form, paymentMethod: v as PaymentMethod })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(paymentLabels) as PaymentMethod[]).map((m) => (
                    <SelectItem key={m} value={m}>
                      {paymentLabels[m]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex gap-2">
                <Label>Mensajeria</Label>
                <Switch
                  checked={form.messaging}
                  onCheckedChange={(v) => setForm({ ...form, messaging: v })}
                />
              </div>

              {form.messaging && (
                <div className="flex flex-col gap-2 ">
                  <Input
                    id="mensajeria"
                    type="number"
                    value={form.costMessaging}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        costMessaging: Number(e.target.value),
                      })
                    }
                    placeholder="Importe Mensajeria"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="notes">Notas</Label>
              <Input
                id="notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Instrucciones especiales..."
              />
            </div>
          </div>

          <Button onClick={handleSubmit} className="w-full">
            Crear Pedido
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NewOrderDialog;
