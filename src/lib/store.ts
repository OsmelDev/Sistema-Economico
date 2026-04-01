import { create } from "zustand"
import { persist } from "zustand/middleware"
import type {
  Order,
  Dish,
  InventoryItem,
  Worker,
  Expense,
  Supplier,
} from "./types"

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

interface AppState {
  // Orders
  orders: Order[]
  addOrder: (order: Omit<Order, "id" | "updatedAt">) => void
  updateOrder: (id: string, order: Partial<Order>) => void
  deleteOrder: (id: string) => void

  // Dishes
  dishes: Dish[]
  addDish: (dish: Omit<Dish, "id" | "createdAt">) => void
  updateDish: (id: string, dish: Partial<Dish>) => void
  deleteDish: (id: string) => void

  // Inventory
  inventory: InventoryItem[]
  addInventoryItem: (item: Omit<InventoryItem, "id" | "lastUpdated">) => void
  updateInventoryItem: (id: string, item: Partial<InventoryItem>) => void
  deleteInventoryItem: (id: string) => void

  // Workers
  workers: Worker[]
  addWorker: (worker: Omit<Worker, "id">) => void
  updateWorker: (id: string, worker: Partial<Worker>) => void
  deleteWorker: (id: string) => void

  // Expenses
  expenses: Expense[]
  addExpense: (expense: Omit<Expense, "id">) => void
  updateExpense: (id: string, expense: Partial<Expense>) => void
  deleteExpense: (id: string) => void

  // Suppliers
  suppliers: Supplier[]
  addSupplier: (supplier: Omit<Supplier, "id">) => void
  updateSupplier: (id: string, supplier: Partial<Supplier>) => void
  deleteSupplier: (id: string) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Orders
      orders: [],
      addOrder: (order) =>
        set((state) => ({
          orders: [
            ...state.orders,
            {
              ...order,
              id: generateId(),
              // createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        })),
      updateOrder: (id, order) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id ? { ...o, ...order, updatedAt: new Date().toISOString() } : o
          ),
        })),
      deleteOrder: (id) =>
        set((state) => ({ orders: state.orders.filter((o) => o.id !== id) })),

      // Dishes
      dishes: [],
      addDish: (dish) =>
        set((state) => ({
          dishes: [
            ...state.dishes,
            { ...dish, id: generateId(), createdAt: new Date().toISOString() },
          ],
        })),
      updateDish: (id, dish) =>
        set((state) => ({
          dishes: state.dishes.map((d) => (d.id === id ? { ...d, ...dish } : d)),
        })),
      deleteDish: (id) =>
        set((state) => ({ dishes: state.dishes.filter((d) => d.id !== id) })),

      // Inventory
      inventory: [],
      addInventoryItem: (item) =>
        set((state) => ({
          inventory: [
            ...state.inventory,
            { ...item, id: generateId(), lastUpdated: new Date().toISOString() },
          ],
        })),
      updateInventoryItem: (id, item) =>
        set((state) => ({
          inventory: state.inventory.map((i) =>
            i.id === id ? { ...i, ...item, lastUpdated: new Date().toISOString() } : i
          ),
        })),
      deleteInventoryItem: (id) =>
        set((state) => ({
          inventory: state.inventory.filter((i) => i.id !== id),
        })),

      // Workers
      workers: [],
      addWorker: (worker) =>
        set((state) => ({
          workers: [...state.workers, { ...worker, id: generateId() }],
        })),
      updateWorker: (id, worker) =>
        set((state) => ({
          workers: state.workers.map((w) => (w.id === id ? { ...w, ...worker } : w)),
        })),
      deleteWorker: (id) =>
        set((state) => ({ workers: state.workers.filter((w) => w.id !== id) })),

      // Expenses
      expenses: [],
      addExpense: (expense) =>
        set((state) => ({
          expenses: [...state.expenses, { ...expense, id: generateId() }],
        })),
      updateExpense: (id, expense) =>
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.id === id ? { ...e, ...expense } : e
          ),
        })),
      deleteExpense: (id) =>
        set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) })),

      // Suppliers
      suppliers: [],
      addSupplier: (supplier) =>
        set((state) => ({
          suppliers: [...state.suppliers, { ...supplier, id: generateId() }],
        })),
      updateSupplier: (id, supplier) =>
        set((state) => ({
          suppliers: state.suppliers.map((s) =>
            s.id === id ? { ...s, ...supplier } : s
          ),
        })),
      deleteSupplier: (id) =>
        set((state) => ({
          suppliers: state.suppliers.filter((s) => s.id !== id),
        })),
    }),
    {
      name: "food-delivery-app-storage",
    }
  )
)
