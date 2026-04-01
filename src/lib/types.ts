export type OrderStatus = "pendiente" | "preparando" | "en_camino" | "entregado" | "cancelado"
export type PaymentMethod = "efectivo" | "tarjeta" | "transferencia" | "yape" | "plin"
export type ExpenseCategory = "directo" | "fijo" | "indirecto"
export type InventoryUnit = "kg" | "g" | "l" | "ml" | "unidad" | "docena" | "paquete"

export interface OrderItem {
  dishId: string
  dishName: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export interface Order {
  id: string
  customerName: string
  customerPhone: string
  customerAddress: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  paymentMethod: PaymentMethod
  notes: string
  createdAt: string
  updatedAt: string
  costMessaging:number
}

export interface Dish {
  id: string
  name: string
  description: string
  price: number
  cost: number
  category: string
  available: boolean
  margin:number
  ingredients: string[] | []
  createdAt: string
}

export interface InventoryItem {
  id: string
  name: string
  quantity: number
  unit: InventoryUnit
  minStock: number
  costPerUnit: number
  supplierId: string
  lastUpdated: string
}

export interface Worker {
  id: string
  name: string
  role: string
  phone: string
  email: string
  salary: number
  startDate: string
  active: boolean
}

export interface Expense {
  id: string
  description: string
  amount: number
  category: ExpenseCategory
  date: string
  recurring: boolean
  notes: string
}

export interface Supplier {
  id: string
  name: string
  contactName: string
  phone: string
  email: string
  address: string
  products: string
  notes: string
}
