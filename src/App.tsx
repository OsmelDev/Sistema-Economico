import { useState } from "react";
import "./App.css";
import { ModalConfirmacionExportacion } from "./components/ModalConfirmation";
import Preview from "./components/Preview";
import Table from "./components/Table";
import { useActions } from "./hoocks/use-actions";
import { SuccessModal } from "./components/SuccessModal";

function App() {
  const {
    nuevoPlato,
    setNuevoPlato,
    agregarPlato,
    exportarExcelConFormulasIngles,
  } = useActions();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const exportarConAdvertencia = () => {
    setShowConfirmModal(true);
  };

  const handleConfirmarExportacion = async () => {
    setShowConfirmModal(false);

    try {
      await exportarExcelConFormulasIngles();
      setShowSuccessModal(true);
    } catch (error: any) {
      console.error("Error al exportar:", error);
      alert("❌ Error al exportar: " + error.message);
    }
  };

  return (
    <div className="w-full h-screen bg-gray-900 text-white flex flex-col pt-8 items-center gap-2">
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-2xl text-blue-700">
          🍽️ Costos y Ganancia - Cocina
        </h1>
        <p className="subtitle">Cálculo con 65% de margen</p>
      </div>

      <div className="grid grid-cols-6 ">
        <div className=" shadow-lg  col-span-4 w-full  border border-gray-500/20 rounded-md px-1 py-2 flex flex-col gap-3">
          <h2 className="font-bold text-xl">➕ Agregar Nuevo Plato</h2>
          <div className="w-4/5  flex justify-between gap-4 h-8">
            <input
              type="text"
              placeholder="Nombre del plato"
              value={nuevoPlato.nombre}
              onChange={(e) =>
                setNuevoPlato({ ...nuevoPlato, nombre: e.target.value })
              }
              className="border border-gray-500 outline-none placeholder:text-sm pl-2 text-sm rounded-md"
            />
            <input
              type="number"
              placeholder="Costo real ($)"
              value={nuevoPlato.costo}
              onChange={(e) =>
                setNuevoPlato({ ...nuevoPlato, costo: e.target.value })
              }
              className="border border-gray-500 outline-none placeholder:text-sm pl-2 text-sm rounded-md"
              step="0.01"
              min="0"
            />
            <button
              onClick={agregarPlato}
              className=" bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transition-colors duration-300 transform hover:shadow-lg text-center px-4 rounded-md text-white "
            >
              Agregar
            </button>
          </div>
        </div>
        <div className="col-start-6 ">
          <Preview plato={nuevoPlato} />
        </div>
      </div>

      <Table exportarConAdvertencia={exportarConAdvertencia} />

      <ModalConfirmacionExportacion
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmarExportacion}
      />
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
      />
    </div>
  );
}

export default App;
