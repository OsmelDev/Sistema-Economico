import { FC, SetStateAction } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Badge } from "../../ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { Order, OrderStatus, PaymentMethod } from "../../../lib/types";

interface ViewOrdersDialogProps {
  viewOrder: Order | null;
  setViewOrder: (value: SetStateAction<Order | null>) => void;
  statusColors: Record<OrderStatus, string>;
  paymentLabels: Record<PaymentMethod, string>;
  statusLabels: Record<OrderStatus, string>;
}

const ViewOrdersDialog: FC<ViewOrdersDialogProps> = ({
  viewOrder,
  setViewOrder,
  statusColors,
  statusLabels,
  paymentLabels,
}) => {
  return (
    <Dialog open={!!viewOrder} onOpenChange={() => setViewOrder(null)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            Detalle del Pedido
          </DialogTitle>
        </DialogHeader>
        {viewOrder && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 space-x-2 text-sm">
              <div>
                <p className="text-muted-foreground">Cliente</p>
                <p className="font-medium text-foreground">
                  {viewOrder.customerName}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Telefono</p>
                <p className="font-medium text-foreground">
                  {viewOrder.customerPhone}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Direccion</p>
                <p className="font-medium text-foreground">
                  {viewOrder.customerAddress}
                </p>
              </div>
              {viewOrder.costMessaging != 0 && (
                <div>
                  <p className="text-muted-foreground">Mensajeria</p>
                  <p className="font-medium text-foreground">
                    $ {viewOrder.costMessaging}
                  </p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Metodo de pago</p>
                <p className="font-medium text-foreground">
                  {paymentLabels[viewOrder.paymentMethod]}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Estado</p>
                <Badge
                  variant="outline"
                  className={statusColors[viewOrder.status]}
                >
                  {statusLabels[viewOrder.status]}
                </Badge>
              </div>
            </div>
            <div className="rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plato</TableHead>
                    <TableHead className="text-center">Cant.</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {viewOrder.items.map((item) => (
                    <TableRow key={item.dishId}>
                      <TableCell className="text-foreground">
                        {item.dishName}
                      </TableCell>
                      <TableCell className="text-center text-foreground">
                        {item.quantity}
                      </TableCell>

                      <TableCell className="text-right text-foreground">
                        S/ {item.subtotal.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="text-right font-bold text-foreground"
                    >
                      Total
                    </TableCell>
                    <TableCell className="text-right text-lg font-bold text-foreground">
                      S/ {viewOrder.total + viewOrder.costMessaging}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
            {viewOrder.notes && (
              <div>
                <p className="text-sm text-muted-foreground">Notas</p>
                <p className="text-sm text-foreground">{viewOrder.notes}</p>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ViewOrdersDialog;
