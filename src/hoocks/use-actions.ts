import { useState } from "react";
import { ExcelDataTotals } from "../types/types";
import { save } from '@tauri-apps/plugin-dialog';
import { writeFile } from '@tauri-apps/plugin-fs';
import * as XLSX from "xlsx";
import { useStore } from "../store/store";

export const useActions = () => {
  const {setPlatos, platos}=useStore()

  const [nuevoPlato, setNuevoPlato] = useState({
    nombre: "",
    costo: "",
  });

  const agregarPlato = () => {
    if (!nuevoPlato.nombre.trim() || !nuevoPlato.costo) {
      alert("Por favor ingresa nombre y costo");
      return;
    }

    const nuevoId = !platos ? 1 : Math.max(...platos.map((p) => p.id)) + 1;

    if (!platos) {
      setPlatos([
        {
          id: nuevoId,
          nombre: nuevoPlato.nombre,
          costo: parseFloat(nuevoPlato.costo),
        },
      ]);
    } else {
      setPlatos([
        ...platos,
        {
          id: nuevoId,
          nombre: nuevoPlato.nombre,
          costo: parseFloat(nuevoPlato.costo),
        },
      ]);
    }

    setNuevoPlato({ nombre: "", costo: "" });
  };

 
  const exportarExcelSimple = async () => {
    try {
      if (!platos) return;

      const datosExcel = platos.map((plato) => {
        const precioVenta = calcularPrecioVenta(plato.costo);
        const ganancia = calcularGanancia(plato.costo);
        const margen = calcularMargen(plato.costo, precioVenta);

        return {
          "Nombre del plato": plato.nombre,
          "Costo real ($)": plato.costo,
          "Precio venta 65% margen ($)": precioVenta,
          "Ganancia ($)": ganancia,
          "Margen real %": parseFloat(margen.toFixed(1)) + "%",
          "Fórmula Precio": "CEILING(Costo/0.35,50)",
          "Fórmula Ganancia": "Precio Venta - Costo",
          "Fórmula Margen": "(Precio Venta - Costo) / Precio Venta",
        };
      });

      const ws = XLSX.utils.json_to_sheet(datosExcel);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Datos Calculados");

      const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const filePath = await save({
        filters: [{ name: "Excel", extensions: ["xlsx"] }],
        defaultPath: "Costo_Ganancia_Simple.xlsx",
      });

      if (filePath) {
        const uint8Array = new Uint8Array(excelBuffer);
        await writeFile(filePath, uint8Array);
        alert(
          "✅ Excel simple exportado (valores calculados, sin fórmulas dinámicas)",
        );
      }
    } catch (error) {
      console.error("Error en exportación simple:", error);
      alert("❌ Error crítico al exportar");
    }
  };

  const exportarExcelConFormulasIngles = async () => {
    try {
      // Preparar datos con fórmulas en inglés (CORREGIDO)
      
      const datosParaExcel: ExcelDataTotals[] = platos.map(
        (plato, index) => {
          const row = index + 2; // +2 porque fila 1 es encabezado
          const precioVenta = calcularPrecioVenta(plato.costo);
          const ganancia = calcularGanancia(plato.costo);
          const margen = calcularMargen(plato.costo, precioVenta);

          return {
            "Nombre del plato": plato.nombre,
            "Costo real ($)": plato.costo,
            "Precio venta 65% margen ($)": {
              t: "n", // tipo número
              f: `IF(B${row}="","",CEILING(B${row}/0.35,50))`, // Fórmula para Excel
              v: precioVenta, // Valor por defecto (si Excel no calcula)
              s: { font: { color: { rgb: "007000" }, bold: true } },
            },
            "Ganancia ($)": {
              t: "n",
              f: `C${row}-B${row}`, // Excel restará C2 - B2, etc.
              v: ganancia,
              s: { font: { color: { rgb: "000070" }, bold: true } },
            },
            "Margen real %": {
              t: "n",
              f: `(D${row}-B${row})/D${row}`, // Fórmula para Excel
              z: "0.0%", // Formato porcentaje
              v: margen / 100, // Valor por defecto
              s: { font: { color: { rgb: "700070" }, bold: true } },
            },
          };
        },
      );

      // Agregar fila de totales CON FÓRMULAS EXCEL
      const lastRow = platos.length + 2;

      const filaTotales = {
        "Nombre del plato": "TOTALES",
        "Costo real ($)": {
          t: "n",
          f: `SUM(B2:B${lastRow - 1})`, // Fórmula Excel: suma rango B2:B{n}
          v: platos.reduce((sum, p) => sum + (p.costo || 0), 0),
          s: { font: { bold: true } },
        },
        "Precio venta 65% margen ($)": {
          t: "n",
          f: `SUM(C2:C${lastRow - 1})`, // Fórmula Excel: suma rango D2:D{n}
          v: platos.reduce(
            (sum, p) => sum + (calcularPrecioVenta(p.costo) || 0),
            0,
          ),
          s: { font: { bold: true, color: { rgb: "007000" } } },
        },
        "Ganancia ($)": {
          t: "n",
          f: `SUM(D2:D${lastRow - 1})`, // Fórmula Excel: suma rango F2:F{n}
          v: platos.reduce(
            (sum, p) => sum + (calcularGanancia(p.costo) || 0),
            0,
          ),
          s: { font: { bold: true, color: { rgb: "000070" } } },
        },
        "Margen real %": {
          t: "n",
          f: `AVERAGE(E2:E${lastRow - 1})`, // Fórmula Excel: promedio rango H2:H{n}
          z: "0.0%",
          v: (() => {
            const totalCosto = platos.reduce(
              (sum, p) => sum + (p.costo || 0),
              0,
            );
            const totalVenta = platos.reduce(
              (sum, p) => sum + (calcularPrecioVenta(p.costo) || 0),
              0,
            );
            return totalVenta > 0 ? (totalVenta - totalCosto) / totalVenta : 0;
          })(),
          s: { font: { bold: true, color: { rgb: "700070" } } },
        },
      };

      datosParaExcel.push(filaTotales);

      // Crear hoja de trabajo CON soporte para fórmulas
      const ws = XLSX.utils.json_to_sheet(datosParaExcel, {
        cellStyles: true,
        cellDates: true,
        // cellFormula: true, // ¡IMPORTANTE!
        // cellNF: false,
      });

      // Verificar que las fórmulas se están asignando correctamente
      Object.keys(ws).forEach((key) => {
        if (ws[key] && ws[key].f) {
          console.log(`Celda ${key}: Fórmula = "${ws[key].f}"`);
        }
      });

      // Aplicar estilos
      Object.keys(ws).forEach((key) => {
        const col = key.charAt(0);
        const cell = ws[key];

        if (cell && (col === "C" || col === "E" || col === "G")) {
          // Columnas de referencia (fórmulas como texto)
          cell.s = {
            fill: { fgColor: { rgb: "F9F9F9" } },
            font: {
              color: { rgb: "555555" },
              italic: true,
              name: "Courier New",
              sz: 10,
            },
            border: {
              top: { style: "dotted", color: { rgb: "CCCCCC" } },
              bottom: { style: "dotted", color: { rgb: "CCCCCC" } },
              left: { style: "dotted", color: { rgb: "CCCCCC" } },
              right: { style: "dotted", color: { rgb: "CCCCCC" } },
            },
          };
        }

        // Resaltar celdas con fórmulas reales
        if (cell && cell.f && (col === "D" || col === "F" || col === "H")) {
          cell.s = {
            ...cell.s,
            fill: { fgColor: { rgb: "F0FFF0" } },
            border: {
              top: { style: "thin", color: { rgb: "4CAF50" } },
              bottom: { style: "thin", color: { rgb: "4CAF50" } },
              left: { style: "thin", color: { rgb: "4CAF50" } },
              right: { style: "thin", color: { rgb: "4CAF50" } },
            },
          };
        }
      });

      // Ajustar anchos de columnas
      const wscols = [
        { wch: 25 }, // A: Nombre
        { wch: 15 }, // B: Costo
        { wch: 35 }, // C: Fórmula Precio (texto)
        { wch: 25 }, // D: Precio Venta (con fórmula Excel)
        { wch: 30 }, // E: Fórmula Ganancia (texto)
        { wch: 18 }, // F: Ganancia (con fórmula Excel)
        { wch: 25 }, // G: Fórmula Margen (texto)
        { wch: 15 }, // H: Margen % (con fórmula Excel)
      ];
      ws["!cols"] = wscols;

      // Crear hoja de ayuda/información
      const ayudaData = [
        ["🎯 CÓMO USAR ESTE ARCHIVO EXCEL", "", "", ""],
        ["", "", "", ""],
        [
          "📌 PASO 1:",
          "Abrir archivo",
          "Si Excel muestra advertencia:",
          'Hacer clic en "Habilitar edición"',
        ],
        [
          "📌 PASO 2:",
          "Actualizar fórmulas",
          "Menú: Fórmulas →",
          'Click en "Calcular hoja" (F9)',
        ],
        [
          "📌 PASO 3:",
          "Verificar fórmulas",
          "Columnas D, F, H:",
          "Deben mostrar fórmulas activas",
        ],
        ["", "", "", ""],
        ["🔧 SOLUCIÓN DE PROBLEMAS:", "", "", ""],
        [
          "Problema:",
          "Las fórmulas aparecen como texto",
          "Solución:",
          '1. Seleccionar columna\n2. Ir a Datos → Texto a columnas\n3. Click en "Siguiente" → "Finalizar"',
        ],
        [
          "Problema:",
          "Excel muestra #¿NOMBRE?",
          "Solución:",
          "Las funciones están en inglés:\nIF, CEILING, SUM, AVERAGE",
        ],
        [
          "Problema:",
          "No se calculan los valores",
          "Solución:",
          '1. Fórmulas → Opciones de cálculo\n2. Seleccionar "Automático"',
        ],
        ["", "", "", ""],
        ["📖 FÓRMULAS UTILIZADAS (inglés):", "", "", ""],
        ["Precio Venta:", '=IF(costo="","",CEILING(costo/0.35,50))', "", ""],
        ["Ganancia:", "=precio_venta - costo", "", ""],
        [
          "Margen %:",
          "=(precio_venta - costo) / precio_venta",
          "Formato:",
          "Porcentaje con 1 decimal",
        ],
        ["", "", "", ""],
        ["💡 CONSEJOS:", "", "", ""],
        [
          "•",
          "Columnas C, E, G:",
          "Contienen fórmulas como TEXTO",
          "Para copiar/pegar",
        ],
        [
          "•",
          "Columnas D, F, H:",
          "Contienen fórmulas EXCEL",
          "Se calculan automáticamente",
        ],
        [
          "•",
          "Fila TOTALES:",
          "Usa funciones SUM y AVERAGE",
          "Actualiza con los datos",
        ],
      ];

      const wsAyuda = XLSX.utils.aoa_to_sheet(ayudaData);

      // Ajustar anchos en hoja de ayuda
      wsAyuda["!cols"] = [
        { wch: 5 }, // A: Iconos
        { wch: 25 }, // B: Título
        { wch: 30 }, // C: Descripción
        { wch: 40 }, // D: Solución/Detalle
      ];

      // Estilizar hoja de ayuda
      wsAyuda["A1"].s = {
        font: { bold: true, size: 16, color: { rgb: "0066CC" } },
        alignment: { horizontal: "center" },
      };

      // Combinar celdas para título
      wsAyuda["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }, // A1:D1
      ];

      // Crear libro
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "📊 Ventas");
      XLSX.utils.book_append_sheet(wb, wsAyuda, "🆘 Ayuda e Instrucciones");

      // Exportar CON configuración para fórmulas
      const excelBuffer = XLSX.write(wb, {
        bookType: "xlsx",
        type: "array",
        // cellFormula: true, // CRÍTICO: Habilitar fórmulas
        cellStyles: true, // Habilitar estilos
        bookSST: true, // Mejor manejo de strings
        compression: true, // Comprimir archivo
      });

      // Solicitar ubicación para guardar
      const filePath = await save({
        filters: [
          {
            name: "Excel con Fórmulas",
            extensions: ["xlsx"],
          },
        ],
        defaultPath: `Costo_Ganancia_Fórmulas_${new Date().toISOString().slice(0, 10)}.xlsx`,
        title: "Guardar Excel con fórmulas automáticas",
      });

      if (filePath) {
        const uint8Array = new Uint8Array(excelBuffer);
        await writeFile(filePath, uint8Array);
      }
    } catch (error) {
      console.error("❌ Error detallado al exportar con fórmulas:", error);

      // Intentar exportación simple
      const continuar = confirm(
        "No se pudieron agregar fórmulas automáticas.\n\n" +
          "¿Deseas exportar solo los valores calculados?\n\n" +
          "OK: Exportar valores\n" +
          "Cancelar: No exportar",
      );

      if (continuar) {
        await exportarExcelSimple();
      }
    }
  };

  const ceiling = (number: number, significance: number) => {
    if (number === 0) return 0;
    return Math.ceil(number / significance) * significance;
  };

  const calcularPrecioVenta = (costo: number) => {
    if (!costo && costo !== 0) return 0;
    const precioBase = parseFloat(String(costo)) / 0.35;
    return ceiling(precioBase, 50);
  };

  const calcularGanancia = (costo: number) => {
    if (!costo && costo !== 0) return 0;
    const precioVenta = calcularPrecioVenta(costo);
    return precioVenta - parseFloat(String(costo));
  };

  const calcularMargen = (costo: number, precioVenta: number) => {
    if (!costo || costo === 0) return 0;
    return ((precioVenta - costo) / precioVenta) * 100;
  };

  const actualizarCosto = (id: number, nuevoCosto: string) => {
    if (!platos) return;
   
    setPlatos(
      platos.map((plato) =>
        plato.id === id
          ? { ...plato, costo: parseFloat(nuevoCosto) || 0 }
          : plato,
      ),
    );
  };

  const eliminarPlato = (id: number) => {
    if (!platos) return;
    setPlatos(platos.filter((plato) => plato.id !== id));
  };

  return {
    platos,
    setPlatos,
    nuevoPlato,
    setNuevoPlato,
    agregarPlato,
    calcularGanancia,
    calcularMargen,
    actualizarCosto,
    eliminarPlato,
    calcularPrecioVenta,
    exportarExcelConFormulasIngles
  };
};
