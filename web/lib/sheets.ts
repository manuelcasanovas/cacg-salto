import { cacheLife } from "next/cache";
import { listaImagenes } from "./drive";
import { HORAS_VENCIMIENTO_DEMO, MOCK_FILAS, PORCENTAJE_SENA_DEMO } from "./mock-productos";
import type { FilaProducto, Producto } from "./tipos";

export function usaMock() {
  return process.env.USE_MOCK === "1" || !process.env.APPS_SCRIPT_URL;
}

type Catalogo = {
  filas: FilaProducto[];
  /** Puede faltar si el Apps Script publicado es anterior a este campo. */
  porcentajeSena?: number;
  /** Horas para avisar la seña antes de que el pedido se cancele. */
  horasVencimiento?: number;
};

/** Catálogo crudo de la pestaña Productos más la config pública (cacheado ~2 min, perfil "catalogo"). */
async function getCatalogo(): Promise<Catalogo> {
  "use cache";
  cacheLife("catalogo");

  if (usaMock()) {
    return { filas: MOCK_FILAS, porcentajeSena: PORCENTAJE_SENA_DEMO, horasVencimiento: HORAS_VENCIMIENTO_DEMO };
  }

  const url = new URL(process.env.APPS_SCRIPT_URL!);
  url.searchParams.set("action", "productos");
  url.searchParams.set("secret", process.env.APPS_SCRIPT_SECRET ?? "");
  const res = await pedirConReintento(url);
  if (!res.ok) throw new Error(`Apps Script respondió ${res.status}`);
  const data = (await res.json()) as {
    ok: boolean;
    productos?: FilaProducto[];
    porcentajeSena?: number;
    horasVencimiento?: number;
    error?: string;
  };
  if (!data.ok || !data.productos) throw new Error(data.error ?? "Respuesta inválida del Apps Script");
  const pct = Number(data.porcentajeSena);
  const horas = Number(data.horasVencimiento);
  return {
    filas: data.productos,
    porcentajeSena: pct > 0 && pct <= 100 ? pct : undefined,
    horasVencimiento: horas > 0 ? horas : undefined,
  };
}

/**
 * Pide el catálogo al Apps Script. Si la conexión con Google falla o tarda demasiado
 * (pasa de vez en cuando), reintenta una vez antes de darse por vencido.
 */
async function pedirConReintento(url: URL): Promise<Response> {
  for (let intento = 1; ; intento++) {
    try {
      return await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(12_000) });
    } catch (e) {
      if (intento >= 2) throw e;
      await new Promise((r) => setTimeout(r, 800));
    }
  }
}

/** Filas crudas de la pestaña Productos. */
export async function getFilas(): Promise<FilaProducto[]> {
  return (await getCatalogo()).filas;
}

/** Porcentaje de seña y plazo configurados en la planilla; cada uno undefined si no se pudo saber. */
export async function getCondicionesSena(): Promise<{ porcentajeSena?: number; horasVencimiento?: number }> {
  try {
    const { porcentajeSena, horasVencimiento } = await getCatalogo();
    return { porcentajeSena, horasVencimiento };
  } catch {
    return {};
  }
}

export function agrupar(filas: FilaProducto[]): Producto[] {
  const mapa = new Map<string, Producto>();
  for (const f of filas) {
    let p = mapa.get(f.slug);
    if (!p) {
      p = {
        slug: f.slug,
        nombre: f.producto,
        categoria: f.categoria,
        precio: f.precio,
        precioSocio: f.precioSocio > 0 ? f.precioSocio : f.precio,
        descripcion: f.descripcion,
        imagenes: [],
        personalizable: f.personalizable,
        orden: f.orden,
        variantes: [],
      };
      mapa.set(f.slug, p);
    }
    if (!p.descripcion && f.descripcion) p.descripcion = f.descripcion;
    if (p.imagenes.length === 0 && f.imagenUrl) p.imagenes = listaImagenes(f.imagenUrl);
    p.variantes.push({ sku: f.sku, talle: f.talle, stock: f.stock, aPedido: f.aPedido });
  }
  return [...mapa.values()].sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre));
}

export async function getProductos(): Promise<Producto[]> {
  return agrupar(await getFilas());
}

export async function getProducto(slug: string): Promise<Producto | undefined> {
  return (await getProductos()).find((p) => p.slug === slug);
}

export function stockTotal(p: Producto) {
  return p.variantes.reduce((n, v) => n + Math.max(v.stock, 0), 0);
}

export { estadoStock, pesos } from "./estado-stock";
