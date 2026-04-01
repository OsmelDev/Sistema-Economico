import { useAppStore } from "../../lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Package,
  AlertTriangle,
  Download,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { useMemo } from "react";
import { Button } from "../ui/button";
import * as XLSX from "xlsx";
import { writeFile } from "@tauri-apps/plugin-fs";
import { message, save } from "@tauri-apps/plugin-dialog";

function isToday(dateStr: string) {
  const date = new Date(dateStr);
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

function isThisWeek(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  return date >= startOfWeek && date <= now;
}

function isThisMonth(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  return (
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

const CHART_COLORS = [
  "oklch(0.55 0.18 250)",
  "oklch(0.68 0.16 165)",
  "oklch(0.7 0.15 50)",
  "oklch(0.65 0.2 300)",
  "oklch(0.6 0.18 100)",
];

const ORDER_STATUSES = [
  { name: "Pendiente", key: "pendiente" },
  { name: "Preparando", key: "preparando" },
  { name: "En camino", key: "en_camino" },
  { name: "Entregado", key: "entregado" },
  { name: "Cancelado", key: "cancelado" },
];

export function DashboardSection() {
  const orders = useAppStore((s) => s.orders);
  const inventory = useAppStore((s) => s.inventory);
  const dishes = useAppStore((s) => s.dishes);

  const stats = useMemo(() => {
    const filterByPeriod = (dateStr: string, period: string) => {
      if (period === "dia") return isToday(dateStr);
      if (period === "semana") return isThisWeek(dateStr);
      return isThisMonth(dateStr);
    };

    const getStats = (period: string) => {
      const completedOrders = orders.filter(
        (o) => filterByPeriod(o.createdAt, period) && o.status === "entregado",
      );

      let totalSales = 0;
      let totalDishCost = 0;

      completedOrders.forEach((order) => {
        totalSales += order.total;
        order.items.forEach((item) => {
          const dish = dishes.find((d) => d.id === item.dishId);
          if (dish && dish.cost) {
            totalDishCost += dish.cost * item.quantity;
          }
        });
      });

      const periodOrders = orders.filter((o) =>
        filterByPeriod(o.createdAt, period),
      );
      const totalOrders = periodOrders.length;
      const deliveredOrders = periodOrders.filter(
        (o) => o.status === "entregado",
      ).length;
      const cancelledOrders = periodOrders.filter(
        (o) => o.status === "cancelado",
      ).length;
      const pendingOrders = periodOrders.filter(
        (o) =>
          o.status === "pendiente" ||
          o.status === "preparando" ||
          o.status === "en_camino",
      ).length;

      return {
        totalSales,
        totalDishCost,
        profit: totalSales - totalDishCost,
        totalOrders,
        deliveredOrders,
        cancelledOrders,
        pendingOrders,
      };
    };

    return {
      dia: getStats("dia"),
      semana: getStats("semana"),
      mes: getStats("mes"),
    };
  }, [orders, dishes]);

  const lowStockItems = inventory.filter(
    (item) => item.quantity <= item.minStock,
  );

  const statusDistribution = useMemo(() => {
    const statusCounts: Record<string, number> = {};
    orders.forEach((o) => {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    });
    const statusLabels: Record<string, string> = {
      pendiente: "Pendiente",
      preparando: "Preparando",
      en_camino: "En camino",
      entregado: "Entregado",
      cancelado: "Cancelado",
    };
    return Object.entries(statusCounts).map(([key, value]) => ({
      name: statusLabels[key] || key,
      value,
    }));
  }, [orders]);

  const topDishes = useMemo(() => {
    const dishSales: Record<
      string,
      { name: string; count: number; revenue: number }
    > = {};
    orders
      .filter((o) => o.status !== "cancelado")
      .forEach((order) => {
        order.items.forEach((item) => {
          if (!dishSales[item.dishId]) {
            dishSales[item.dishId] = {
              name: item.dishName,
              count: 0,
              revenue: 0,
            };
          }
          dishSales[item.dishId].count += item.quantity;
          dishSales[item.dishId].revenue += item.subtotal;
        });
      });
    return Object.values(dishSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [orders]);

  const weeklyTrend = useMemo(() => {
    const days = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"];
    const now = new Date();
    const result = [];

    // Encontrar el lunes de esta semana
    const monday = new Date(now);
    const day = now.getDay(); // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
    const diff = day === 0 ? 6 : day - 1; // Días para retroceder al lunes
    monday.setDate(now.getDate() - diff);
    monday.setHours(0, 0, 0, 0);

    // Generar días de lunes a domingo
    for (let i = 0; i < 7; i++) {
      const currentDay = new Date(monday);
      currentDay.setDate(monday.getDate() + i);

      const dayOrders = orders.filter(
        (o) =>
          new Date(o.createdAt).toDateString() === currentDay.toDateString() &&
          o.status === "entregado",
      );

      result.push({
        day: days[currentDay.getDay()],
        ventas: dayOrders.reduce((sum, o) => sum + o.total, 0),
      });
    }

    return result;
  }, [orders, dishes]);

  const renderPeriodContent = (period: "dia" | "semana" | "mes") => {
    const s = stats[period];
    return (
      <div className="flex flex-col gap-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Card className="border-l-4 border-l-primary h-36">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ventas</p>
                <p className="text-2xl font-bold text-foreground">
                  $ {s.totalSales.toFixed(2)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-accent h-36">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent/10">
                <TrendingUp className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ganancia Neta</p>
                <p
                  className={`text-2xl font-bold ${s.profit >= 0 ? "text-accent" : "text-destructive"}`}
                >
                  $ {s.profit.toFixed(2)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-chart-3 h-36">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-chart-3/10">
                <ShoppingCart className="h-5 w-5 text-chart-3" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pedidos</p>
                <p className="text-2xl font-bold text-foreground">
                  {s.totalOrders}
                </p>
                <p className="text-xs text-muted-foreground">
                  {s.deliveredOrders} entregados / {s.cancelledOrders}{" "}
                  cancelados
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-foreground">
              Estado de Pedidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer
                width="100%"
                height="100%"
                minHeight={undefined}
              >
                <BarChart
                  data={ORDER_STATUSES.map((status) => ({
                    name: status.name,
                    value:
                      statusDistribution.find((s) => s.name === status.name)
                        ?.value || 0,
                  }))}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.91 0.005 250)"
                  />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar
                    dataKey="value"
                    fill={CHART_COLORS[0]}
                    radius={[4, 4, 0, 0]}
                    name="Cantidad"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-foreground">
              Tendencia Semanal de Ventas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyTrend}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.91 0.005 250)"
                  />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(v: number | undefined) =>
                      `$ ${(v ?? 0).toFixed(2)}`
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="ventas"
                    stroke={CHART_COLORS[0]}
                    strokeWidth={2}
                    dot={{ fill: CHART_COLORS[0], r: 4 }}
                    name="Ventas"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-foreground">
                Platos Mas Vendidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topDishes.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {topDishes.map((dish, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {i + 1}
                        </span>
                        <span className="text-sm font-medium text-foreground">
                          {dish.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">
                         $ {dish.revenue.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {dish.count} vendidos
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Sin ventas registradas
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
                <AlertTriangle className="h-4 w-4 text-warning" />
                Stock Bajo
              </CardTitle>
            </CardHeader>
            <CardContent>
              {lowStockItems.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {lowStockItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-lg bg-warning/5 px-4 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <Package className="h-4 w-4 text-warning" />
                        <span className="text-sm font-medium text-foreground">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-destructive">
                          {item.quantity} {item.unit}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Min: {item.minStock} {item.unit}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  {inventory.length === 0
                    ? "Sin items en almacen"
                    : "Todo el stock esta bien"}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const exportToExcel = async () => {
    try {
      const wb = XLSX.utils.book_new();

      const resumenData = [
        ["Métrica", "Hoy", "Esta Semana", "Este Mes"],
        [
          "Ventas ($)",
          stats.dia.totalSales,
          stats.semana.totalSales,
          stats.mes.totalSales,
        ],
        [
          "Costo de Platos ($)",
          stats.dia.totalDishCost,
          stats.semana.totalDishCost,
          stats.mes.totalDishCost,
        ],
        [
          "Ganancia Neta ($)",
          stats.dia.profit,
          stats.semana.profit,
          stats.mes.profit,
        ],
        [
          "Total Pedidos",
          stats.dia.totalOrders,
          stats.semana.totalOrders,
          stats.mes.totalOrders,
        ],
        [
          "Pedidos Entregados",
          stats.dia.deliveredOrders,
          stats.semana.deliveredOrders,
          stats.mes.deliveredOrders,
        ],
        [
          "Pedidos Pendientes",
          stats.dia.pendingOrders,
          stats.semana.pendingOrders,
          stats.mes.pendingOrders,
        ],
        [
          "Pedidos Cancelados",
          stats.dia.cancelledOrders,
          stats.semana.cancelledOrders,
          stats.mes.cancelledOrders,
        ],
      ];

      const resumenSheet = XLSX.utils.aoa_to_sheet(resumenData);
      XLSX.utils.book_append_sheet(wb, resumenSheet, "Resumen General");

      const platosData = [
        ["#", "Plato", "Cantidad", "Ingresos ($)"],
        ...topDishes.map((dish, idx) => [
          idx + 1,
          dish.name,
          dish.count,
          dish.revenue,
        ]),
      ];
      const platosSheet = XLSX.utils.aoa_to_sheet(platosData);
      XLSX.utils.book_append_sheet(wb, platosSheet, "Platos Vendidos");

      const excelData = XLSX.write(wb, {
        type: "buffer", 
        bookType: "xlsx",
      }) as Uint8Array;

      const fecha = new Date().toISOString().split("T")[0];
      const filePath = await save({
        title: "Guardar resumen",
        defaultPath: `resumen-${fecha}.xlsx`,
        filters: [
          {
            name: "Archivo Excel",
            extensions: ["xlsx"],
          },
        ],
      });

      if (filePath) {
        await writeFile(filePath, excelData);
        console.log("✅ Archivo guardado exitosamente en:", filePath);

        await message("Resumen guardado correctamente", {
          title: "Éxito",
          kind: "info",
        });
      }
    } catch (error) {
      console.error("❌ Error al exportar a Excel:", error);
      await message(`Error: ${error}`, { title: "Error", kind: "error" });
    }
  };

  return (
    <div>
      <div className="flex justify-between">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Dashboard
          </h2>
          <p className="text-sm text-muted-foreground">
            Resumen financiero y operativo de tu negocio
          </p>
        </div>
        <Button onClick={exportToExcel} className="gap-2">
          <Download className="h-4 w-4" />
          Exportar a Excel
        </Button>
      </div>

      <Tabs defaultValue="dia" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="dia">Hoy</TabsTrigger>
          <TabsTrigger value="semana">Esta Semana</TabsTrigger>
          <TabsTrigger value="mes">Este Mes</TabsTrigger>
        </TabsList>
        <TabsContent value="dia">{renderPeriodContent("dia")}</TabsContent>
        <TabsContent value="semana">
          {renderPeriodContent("semana")}
        </TabsContent>
        <TabsContent value="mes">{renderPeriodContent("mes")}</TabsContent>
      </Tabs>
    </div>
  );
}
