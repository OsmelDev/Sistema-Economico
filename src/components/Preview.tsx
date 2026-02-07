import { FC } from "react";
import { useActions } from "../hoocks/use-actions";

interface PreviewProps {
  plato: {
    nombre: string;
    costo: string;
  };
}
const Preview: FC<PreviewProps> = ({ plato }) => {
  const { calcularPrecioVenta, calcularGanancia, calcularMargen } =
    useActions();
    
    const costo = parseFloat(plato.costo).toFixed(2)
    
  return (
    <div className="flex flex-col">
      <h4 className="font-bold">Previsualización:</h4>
      <div className="flex flex-col justify-between">
        <p className="text-xs ">
          <strong>Costo:</strong> $
          {costo === "NaN"? 0 : costo}
        </p>
        <p className="text-xs ">
          <strong>Precio de venta:</strong> $
          {calcularPrecioVenta(Number(plato.costo)).toFixed(2)}
        </p>
        <p className="text-xs ">
          <strong>Ganancia:</strong> $
          {calcularGanancia(Number(plato.costo)).toFixed(2)}
        </p>
        <p className="text-xs ">
          <strong>Margen real:</strong>{" "}
          {calcularMargen(
            parseFloat(plato.costo),
            calcularPrecioVenta(Number(plato.costo)),
          ).toFixed(1)}
          %
        </p>
      </div>
    </div>
  );
};

export default Preview;
