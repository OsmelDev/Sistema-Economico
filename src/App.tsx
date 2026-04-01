import "./App.css";
import { useState } from "react";
import { DashboardSection } from "./components/sections/dashboard-section";
import { OrdersSection } from "./components/sections/orders-section";
import { DishesSection } from "./components/sections/dishes-section";
import { InventorySection } from "./components/sections/inventory-section";
import { WorkersSection } from "./components/sections/workers-section";

import { SuppliersSection } from "./components/sections/suppliers-section";
import { AppSidebar } from "./components/app-sidebar";

export default function App() {
  const [activeSection, setActiveSection] = useState("dashboard");

  const renderSection = () => {
    switch (activeSection) {
      case "dashboard":
        return <DashboardSection />;
      case "pedidos":
        return <OrdersSection />;
      case "platos":
        return <DishesSection />;
      case "almacen":
        return <InventorySection />;
      case "trabajadores":
        return <WorkersSection />;
      case "proveedores":
        return <SuppliersSection />;
      default:
        return <DashboardSection />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar activeSection={activeSection} onNavigate={setActiveSection} />
      <main className="lg:pl-64">
        <div className="p-4 pt-16 lg:p-8 lg:pt-8">{renderSection()}</div>
      </main>
    </div>
  );
}
