import type { FilaProducto } from "./tipos";

/** Porcentaje de seña del modo demo (en producción sale de la pestaña Config). */
export const PORCENTAJE_SENA_DEMO = 50;
/** Horas para avisar la seña en el modo demo (en producción, Horas_Vencimiento de Config). */
export const HORAS_VENCIMIENTO_DEMO = 3;

/**
 * Catálogo de ejemplo para desarrollar sin la planilla (USE_MOCK=1 o sin APPS_SCRIPT_URL).
 * Precios y stock son INVENTADOS: los reales los carga el club en Google Sheets.
 */
function talles(
  base: Omit<FilaProducto, "sku" | "talle" | "stock">,
  prefijo: string,
  stock: Record<string, number>,
): FilaProducto[] {
  return Object.entries(stock).map(([talle, s]) => ({ ...base, sku: `${prefijo}-${talle.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "").toUpperCase()}`, talle, stock: s }));
}

export const MOCK_FILAS: FilaProducto[] = [
  ...talles(
    {
      producto: "Camiseta Titular 2026",
      slug: "camiseta-titular-2026",
      categoria: "Camisetas",
      precio: 45000,
      precioSocio: 40500,
      aPedido: false,
      personalizable: true,
      imagenUrl: "",
      descripcion: "La nueva armadura verdiblanca. Podés personalizarla con nombre y número.",
      orden: 1,
    },
    "CAM26",
    { S: 3, M: 8, L: 2, XL: 0, XXL: 1 },
  ),
  ...talles(
    {
      producto: "Camiseta Infantil 2026",
      slug: "camiseta-infantil-2026",
      categoria: "Camisetas",
      precio: 35000,
      precioSocio: 31500,
      aPedido: false,
      personalizable: true,
      imagenUrl: "",
      descripcion: "La misma camiseta de Primera, en talles para los más chicos.",
      orden: 2,
    },
    "CAMINF",
    { "8": 4, "10": 6, "12": 5, "14": 2 },
  ),
  ...talles(
    {
      producto: "Conjunto de Entrenamiento",
      slug: "conjunto-entrenamiento",
      categoria: "Indumentaria",
      precio: 70000,
      precioSocio: 63000,
      aPedido: true,
      personalizable: false,
      imagenUrl: "",
      descripcion: "Campera y pantalón. Se fabrica por tanda: se entrega al cerrar la encarga.",
      orden: 3,
    },
    "CONJ",
    { S: 0, M: 0, L: 0, XL: 0 },
  ),
  ...talles(
    {
      producto: "Gorra Oficial",
      slug: "gorra-oficial",
      categoria: "Accesorios",
      precio: 18000,
      precioSocio: 16200,
      aPedido: false,
      personalizable: false,
      imagenUrl: "",
      descripcion: "Gorra verde con el escudo bordado.",
      orden: 4,
    },
    "GORRA",
    { Único: 12 },
  ),
  ...talles(
    {
      producto: "Fragancia Oficial",
      slug: "fragancia-oficial",
      categoria: "Fragancias",
      precio: 25000,
      precioSocio: 22500,
      aPedido: false,
      personalizable: false,
      imagenUrl: "",
      descripcion: "Compañía se lleva en la piel. Tres propuestas, una misma identidad.",
      orden: 5,
    },
    "FRAG",
    { "Identidad 1": 4, "Identidad 2": 0, "Identidad 3": 7 },
  ),
];
