import { useState } from "react";
import { useAppStore } from "../../lib/store";
import type {
  Order,
  OrderStatus,
  PaymentMethod,
  OrderItem,
} from "../../lib/types";

import { toast } from "sonner";
import OrdersTable from "../newAppcomponents/Orders/OrdersTable";
import ViewOrdersDialog from "../newAppcomponents/Orders/ViewOrdersDialog";
import NewOrderDialog from "../newAppcomponents/Orders/NewOrderDialog";
import FiltersCompoent from "../newAppcomponents/Orders/Filters";

export interface form {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  notes: string;
  createdAt: string;
  messaging: boolean;
  costMessaging: number;
}

const statusLabels: Record<OrderStatus, string> = {
  pendiente: "Pendiente",
  preparando: "Preparando",
  en_camino: "En camino",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

const statusColors: Record<OrderStatus, string> = {
  pendiente: "bg-warning/15 text-warning-foreground border-warning/30",
  preparando: "bg-primary/15 text-primary border-primary/30",
  en_camino: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  entregado: "bg-success/15 text-success border-success/30",
  cancelado: "bg-destructive/15 text-destructive border-destructive/30",
};

const paymentLabels: Record<PaymentMethod, string> = {
  efectivo: "Efectivo",
  tarjeta: "Tarjeta",
  transferencia: "Transferencia",
  yape: "Yape",
  plin: "Plin",
};

const emptyOrder = {
  customerName: "",
  customerPhone: "",
  customerAddress: "",
  items: [] as OrderItem[],
  total: 0,
  status: "pendiente" as OrderStatus,
  paymentMethod: "efectivo" as PaymentMethod,
  notes: "",
  createdAt: "",
  messaging: false,
  costMessaging: 0,
};

export function OrdersSection() {
  const orders = useAppStore((s) => s.orders);
  const dishes = useAppStore((s) => s.dishes);
  const addOrder = useAppStore((s) => s.addOrder);
  const updateOrder = useAppStore((s) => s.updateOrder);
  const deleteOrder = useAppStore((s) => s.deleteOrder);

  const [open, setOpen] = useState(false);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [form, setForm] = useState(emptyOrder);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("todos");

  // Item builder
  const [selectedDishId, setSelectedDishId] = useState("");
  const [itemQty, setItemQty] = useState(1);

  const addItem = () => {
    const dish = dishes.find((d) => d.id === selectedDishId);
    if (!dish) {
      toast.error("Selecciona un plato valido");
      return;
    }
    const existing = form.items.find((i) => i.dishId === dish.id);
    let newItems: OrderItem[];
    if (existing) {
      newItems = form.items.map((i) =>
        i.dishId === dish.id
          ? {
              ...i,
              quantity: i.quantity + itemQty,
              subtotal: (i.quantity + itemQty) * i.unitPrice,
            }
          : i,
      );
    } else {
      newItems = [
        ...form.items,
        {
          dishId: dish.id,
          dishName: dish.name,
          quantity: itemQty,
          unitPrice: dish.price,
          subtotal: itemQty * dish.price,
        },
      ];
    }
    const total = newItems.reduce((sum, i) => sum + i.subtotal, 0);
    setForm({ ...form, items: newItems, total });
    setSelectedDishId("");
    setItemQty(1);
  };

  const removeItem = (dishId: string) => {
    const newItems = form.items.filter((i) => i.dishId !== dishId);
    const total = newItems.reduce((sum, i) => sum + i.subtotal, 0);
    setForm({ ...form, items: newItems, total });
  };

  const handleSubmit = () => {
    if (!form.customerName || !form.customerPhone || !form.customerAddress) {
      toast.error("Completa los datos del cliente");
      return;
    }
    if (form.items.length === 0) {
      toast.error("Agrega al menos un plato al pedido");
      return;
    }
    addOrder(form);
    setForm(emptyOrder);
    setOpen(false);
    toast.success("Pedido creado exitosamente");
  };

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    updateOrder(orderId, { status: newStatus });
    toast.success(`Estado actualizado a: ${statusLabels[newStatus]}`);
  };

  const handleDelete = (orderId: string) => {
    deleteOrder(orderId);
    toast.success("Pedido eliminado");
  };

  const filteredOrders = orders
    .filter((o) => {
      const matchesSearch =
        o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.customerPhone.includes(searchTerm)|| 
        o.createdAt.includes(searchTerm);
      const matchesStatus =
        statusFilter === "todos" || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Registros de Pedidos
          </h2>
          <p className="text-sm text-muted-foreground">
            Gestiona los pedidos de tus clientes
          </p>
        </div>
        <NewOrderDialog
          addItem={addItem}
          dishes={dishes}
          form={form}
          handleSubmit={handleSubmit}
          itemQty={itemQty}
          open={open}
          paymentLabels={paymentLabels}
          removeItem={removeItem}
          selectedDishId={selectedDishId}
          setForm={setForm}
          setItemQty={setItemQty}
          setOpen={setOpen}
          setSelectedDishId={setSelectedDishId}
        />
      </div>

      {/* Filters */}
      <FiltersCompoent
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        setStatusFilter={setStatusFilter}
        statusFilter={statusFilter}
        statusLabels={statusLabels}
      />

      {/* Orders Table */}
      <OrdersTable
        filteredOrders={filteredOrders}
        handleDelete={handleDelete}
        paymentLabels={paymentLabels}
        setViewOrder={setViewOrder}
        statusChange={handleStatusChange}
        statusColors={statusColors}
        statusLabels={statusLabels}
      />

      {/* View Order Dialog */}
      <ViewOrdersDialog
        paymentLabels={paymentLabels}
        setViewOrder={setViewOrder}
        statusColors={statusColors}
        statusLabels={statusLabels}
        viewOrder={viewOrder}
      />
    </div>
  );
}
