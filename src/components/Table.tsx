import { FC } from "react";
import { useActions } from "../hoocks/use-actions";
import { useStore } from "../store/store";
import EmptyCell from "./EmptyCell";

interface TableProps{
  exportarConAdvertencia: () => void
}

const Table:FC<TableProps> = ({exportarConAdvertencia}) => {
  const {
    calcularPrecioVenta,
    calcularGanancia,
    calcularMargen,
    actualizarCosto,
    eliminarPlato,
    
  } = useActions();
  const {platos}=useStore()

  return (
    <div className="  text-black rounded-md shadow-lg p-1 border border-gray-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 ">
        <h2 className="text-md pl-2 font-bold text-gray-200 flex items-center gap-2">
          <span>📋</span>
          Lista de Platos
        </h2>
        <button
          onClick={exportarConAdvertencia}
          className={`bg-gradient-to-r   font-semibold py-2 px-4 rounded-lg ${platos.length === 0 ? "text-gray-800 from-gray-500 to-gray-600 cursor-not-allowed" : "text-white from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transition-colors duration-300 transform hover:shadow-lg"}  flex items-center gap-2 whitespace-nowrap text-xs`}
          disabled={platos.length === 0 }
        >
          📊 Exportar a Excel
        </button>
      </div>

      <div className="overflow-x-auto rounded-sm shadow-sm">
        <div className="max-h-[450px] overflow-y-auto">
          <table className="min-w-full divide-y rounded-lg  divide-gray-200">
            <thead className="bg-gradient-to-r from-blue-600 to-indigo-700 sticky top-0 z-20">
              <tr>
                <th className="px-4  text-left text-xs font-semibold text-white tracking-wider">
                  Nombre del plato
                </th>
                <th className="px-4 text-left text-xs font-semibold text-white  tracking-wider">
                  Costo real del plato ($)
                </th>
                <th className="px-4 py-0.5 text-left text-xs font-semibold text-white tracking-wider">
                  <p>Precio de venta con </p>
                  65% margen ($)
                </th>
                <th className="px-4 text-left text-xs font-semibold text-white  tracking-wider">
                  Ganancia ($)
                </th>
                <th className="px-4 text-left text-xs font-semibold text-white tracking-wider">
                  Margen real %
                </th>
                <th className="px-4 text-left text-xs font-semibold text-white  tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-100 overflow-y-auto">
              {platos.length > 0 ? (
                platos.map((plato) => {
                  const precioVenta = calcularPrecioVenta(plato.costo);
                  const ganancia = calcularGanancia(plato.costo);
                  const margen = calcularMargen(plato.costo, precioVenta);

                  return (
                    <tr
                      key={plato.id}
                      className="hover:bg-blue-50 transition-colors duration-150"
                    >
                      <td className="text-start whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900 pl-2">
                          {plato.nombre}
                        </span>
                      </td>
                      <td className="text-center border-x border-gray-200 whitespace-nowrap">
                        <input
                          type="number"
                          value={plato.costo}
                          onChange={(e) => {
                            actualizarCosto(plato.id, e.target.value);
                            calcularPrecioVenta(Number(e.target.value));
                          }}
                          className=" w-full py-1 rounded-xs outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-center font-medium text-gray-900"
                          step="0.01"
                          min="0"
                        />
                      </td>
                      <td className="text-center border-x border-gray-200 whitespace-nowrap">
                        ${calcularPrecioVenta(plato.costo)}
                      </td>
                      <td className="text-center border-x border-gray-200 whitespace-nowrap">
                        ${ganancia ? ganancia.toFixed(2) : "0.00"}
                      </td>
                      <td className="text-center border-x border-gray-200 whitespace-nowrap">
                        {margen.toFixed(1)}%
                      </td>
                      <td className="flex items-center justify-center">
                        <button
                          onClick={() => eliminarPlato(plato.id)}
                          className=" text-white transition-all duration-300 flex justify-center items-center gap-2 cursor-pointer"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <EmptyCell />
              )}
            </tbody>
            
            <tfoot className="sticky bottom-0 bg-gradient-to-r from-blue-600 to-indigo-700 border-t-2 border-blue-200">
              <tr>
                <td className="text-sm text-start  text-green-900 ">
                  <strong className="text-sm font-bold text-gray-900 pl-2">
                    TOTALES
                  </strong>
                </td>
                <td className="text-sm text-center  text-black ">
                  <strong>
                    $
                    {platos
                      ?.reduce((sum, p) => sum + (p.costo || 0), 0)
                      .toFixed(2)}
                  </strong>
                </td>
                <td className="text-sm text-center  text-black ">
                  <strong>
                    $
                    {platos
                      ?.reduce(
                        (sum, p) => sum + (calcularPrecioVenta(p.costo) || 0),
                        0,
                      )
                      .toFixed(2)}
                  </strong>
                </td>
                <td className="text-sm text-center  text-black ">
                  <strong>
                    $
                    {platos
                      ?.reduce(
                        (sum, p) => sum + (calcularGanancia(p.costo) || 0),
                        0,
                      )
                      .toFixed(2)}
                  </strong>
                </td>
                <td className="text-sm text-center  text-black  ">
                  <strong>
                    {(() => {
                      if (!platos) return;
                      const totalCosto = platos.reduce(
                        (sum, p) => sum + (p.costo || 0),
                        0,
                      );
                      const totalVenta = platos.reduce(
                        (sum, p) => sum + (calcularPrecioVenta(p.costo) || 0),
                        0,
                      );
                      return totalVenta > 0
                        ? (
                            ((totalVenta - totalCosto) / totalVenta) *
                            100
                          ).toFixed(1)
                        : "0.0";
                    })()}
                    %
                  </strong>
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Table;
