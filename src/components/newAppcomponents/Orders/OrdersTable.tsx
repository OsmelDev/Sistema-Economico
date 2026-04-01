import { FC, SetStateAction } from 'react'
import { Card, CardContent } from '../../ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger } from '../../ui/select'
import { Badge } from '../../ui/badge'
import { Button } from '../../ui/button'
import { Eye, Trash2 } from 'lucide-react'
import { Order, OrderStatus, PaymentMethod } from '../../../lib/types'

interface OrdersTableProps{
    filteredOrders: Order[]
    statusChange: (orderId: string, newStatus: OrderStatus) => void
    statusColors: Record<OrderStatus, string>
    paymentLabels: Record<PaymentMethod, string>
    statusLabels: Record<OrderStatus, string>
    setViewOrder: (value: SetStateAction<Order | null>) => void
    handleDelete: (orderId: string) => void
}

const OrdersTable:FC<OrdersTableProps> = ({filteredOrders, statusChange,statusColors,statusLabels,setViewOrder,paymentLabels,handleDelete}) => {
  return (
    <Card className='p-2'>
    <CardContent className="p-0 ">
      <div className="overflow-x-auto px-2" >
        <Table >
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead className="hidden sm:table-cell">
                Telefono
              </TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="hidden md:table-cell">Pago</TableHead>
              <TableHead className="hidden lg:table-cell">Fecha</TableHead>
              <TableHead className="hidden lg:table-cell">Mensajeria</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-8 text-center text-muted-foreground"
                >
                  No hay pedidos registrados
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) =>  <TableRow key={order.id}>
              <TableCell className="font-medium text-foreground">
                {order.customerName}
              </TableCell>
              <TableCell className="hidden sm:table-cell text-foreground">
                {order.customerPhone}
              </TableCell>
              <TableCell className="font-semibold text-foreground">
                $ {order.total.toFixed(2)}
              </TableCell>
              <TableCell>
                <Select
                  value={order.status}
                  onValueChange={(v) =>
                    statusChange(order.id, v as OrderStatus)
                  }
                
                >
                  <SelectTrigger className="h-7 w-20 border-0 p-0">
                    <Badge
                      variant="outline"
                      className={statusColors[order.status]}
                    >
                      {statusLabels[order.status]}
                    </Badge>
                  </SelectTrigger>
                  <SelectContent >
                    {(Object.keys(statusLabels) as OrderStatus[]).map(
                      (s) => (
                        <SelectItem key={s} value={s}>
                          {statusLabels[s]}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="hidden md:table-cell text-foreground">
                {paymentLabels[order.paymentMethod]}
              </TableCell>
              <TableCell className="hidden lg:table-cell text-muted-foreground">
                {new Date(order.createdAt).toLocaleDateString("es-PE", {
                  day: "numeric",
                  month: "long",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </TableCell>
              <TableCell className="hidden lg:table-cell text-muted-foreground">
               {order.costMessaging != 0 ? `$ ${order.costMessaging}` : "No"}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 hover:bg-gray-300 hover:text-gray-950"
                    onClick={() => setViewOrder(order)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-gray-300"
                    onClick={() => handleDelete(order.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>)
            )}
          </TableBody>
        </Table>
      </div>
    </CardContent>
  </Card>
  )
}

export default OrdersTable