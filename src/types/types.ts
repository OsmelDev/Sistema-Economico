export interface ExcelData {
  "Nombre del plato": string;
  "Costo real ($)": number;
  "Precio venta 65% margen ($)": {
    t: string;
    f: string;
    v: number;
    s: { font: { bold: boolean; color: { rgb: string } } };
  };
  "Ganancia ($)": {
    t: string;
    f: string;
    v: number;
    s: { font: { bold: boolean; color: { rgb: string } } };
  };
  "Margen real %": {
    t: string;
    f: string;
    z: string;
    v: number;
    s: { font: { bold: boolean; color: { rgb: string } } };
  };
}

export interface ExcelDataTotals {
  "Nombre del plato": string;
  "Costo real ($)": {
    t: string;
    f: string; // Fórmula Excel: suma rango B2:B{n}
    v: number;
    s: { font: { bold: boolean } };
  } | number;
  "Precio venta 65% margen ($)": {
    t: string;
    f: string;
    v: number;
    s: { font: { bold: boolean; color: { rgb: string } } };
  };
  "Ganancia ($)": {
    t: string;
    f: string;
    v: number;
    s: { font: { bold: boolean; color: { rgb: string } } };
  };
  "Margen real %": {
    t: string;
    f: string;
    z: string;
    v: number;
    s: { font: { bold: boolean; color: { rgb: string } } };
  };
}


export interface PlatoTipe {
  id: number;
  nombre: string;
  costo: number;
}