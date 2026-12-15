import { z } from "zod";
import { HORAS_VENCIMIENTO_DEMO, PORCENTAJE_SENA_DEMO } from "./mock-productos";
import type { FilaProducto, LineaPedido, PedidoConfirmado } from "./tipos";

z.config(z.locales.es());

const texto = (max: number) => z.string().trim().max(max);

export const PedidoSchema = z.object({
  cliente: z.object({
    nombre: texto(80).min(2, "Ingresá tu nombre"),
    telefono: texto(30).regex(/^[\d\s+()-]{6,30}$/, "Ingresá un teléfono válido"),
    nroSocio: texto(20).regex(/^[\w-]*$/, "N° de socio inválido").optional().default(""),
  }),
  items: z
    .array(
      z.object({
        sku: texto(40).min(1),
        cantidad: z.number().int().min(1).max(20),
        personalizacion: texto(40).optional().default(""),
      }),
    )
    .min(1, "El carrito está vacío")
    .max(30),
  notas: texto(300).optional().default(""),
  /** Honeypot: campo oculto que solo completan los bots. */
  website: z.string().max(0, "Pedido inválido").optional(),
  /** Clave que genera el navegador por intento de compra: si se reenvía, no se duplica el pedido. */
  idempotencia: z
    .string()
    .regex(/^[\w-]{8,64}$/, "Pedido inválido")
    .optional(),
});

export type PedidoEntrada = z.infer<typeof PedidoSchema>;

export const PagoSchema = z.object({
  pedidoId: z.string().regex(/^(CACG|DEMO)-\d{4,}$/, "Pedido inválido"),
  clave: z.string().regex(/^\w{16,64}$/, "Pedido inválido"),
});

/**
 * Réplica local de crearPedido_() del Apps Script, para modo demo (sin planilla).
 * En producción el cálculo lo hace el Apps Script con los datos de la planilla.
 */
export function calcularPedidoDemo(filas: FilaProducto[], body: PedidoEntrada): PedidoConfirmado {
  const porSku = new Map(filas.map((f) => [f.sku, f]));
  const esSocio = !!body.cliente.nroSocio;
  const acumulado = new Map<string, number>();

  const items: LineaPedido[] = body.items.map((it) => {
    const p = porSku.get(it.sku);
    if (!p) throw new Error(`Producto no disponible: ${it.sku}`);
    const total = (acumulado.get(p.sku) ?? 0) + it.cantidad;
    acumulado.set(p.sku, total);
    if (!p.aPedido && total > p.stock) {
      throw new Error(`Sin stock suficiente de ${p.producto} talle ${p.talle} (quedan ${Math.max(p.stock, 0)})`);
    }
    const precioUnit = esSocio && p.precioSocio > 0 ? p.precioSocio : p.precio;
    return {
      sku: p.sku,
      producto: p.producto,
      talle: p.talle,
      personalizacion: p.personalizable ? (it.personalizacion ?? "") : "",
      cantidad: it.cantidad,
      precioUnit,
      subtotal: precioUnit * it.cantidad,
    };
  });

  const total = items.reduce((s, l) => s + l.subtotal, 0);
  return {
    ok: true,
    pedidoId: `DEMO-${String(Math.floor(Math.random() * 9000) + 1000)}`,
    items,
    total,
    sena: Math.ceil((total * PORCENTAJE_SENA_DEMO) / 100),
    porcentajeSena: PORCENTAJE_SENA_DEMO,
    esSocio,
    alias: "ALIAS.DE.PRUEBA",
    cbu: "",
    titular: "Club Atlético Compañía General",
    horasVencimiento: HORAS_VENCIMIENTO_DEMO,
    claveWeb: "demo0000000000000000",
  };
}
