import { PagoSchema } from "@/lib/pedido";
import { usaMock } from "@/lib/sheets";
import type { PagoInformado, PedidoError } from "@/lib/tipos";

// El comprador avisa que transfirió la seña: el pedido pasa a PAGO_INFORMADO y deja de vencer.
// Solo funciona con la clave que se le dio a su navegador al crear el pedido.

const VENTANA_MS = 10 * 60 * 1000;
const MAX_AVISOS = 10;
const intentos = new Map<string, number[]>();

function limitado(ip: string) {
  const ahora = Date.now();
  const recientes = (intentos.get(ip) ?? []).filter((t) => ahora - t < VENTANA_MS);
  recientes.push(ahora);
  intentos.set(ip, recientes);
  if (intentos.size > 5000) intentos.clear();
  return recientes.length > MAX_AVISOS;
}

const MSJ_REINTENTAR = "No pudimos registrar el aviso. Probá de nuevo o escribinos por WhatsApp.";

function error(mensaje: string, status: number) {
  return Response.json({ ok: false, error: mensaje } satisfies PedidoError, { status });
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return error("Pedido inválido", 400);
  }
  const parsed = PagoSchema.safeParse(json);
  if (!parsed.success) return error(parsed.error.issues[0]?.message ?? "Pedido inválido", 400);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limitado(ip)) return error("Demasiados intentos seguidos. Esperá unos minutos o escribinos por WhatsApp.", 429);

  const { pedidoId, clave } = parsed.data;
  if (usaMock()) {
    return Response.json({ ok: true, pedidoId, estado: "PAGO_INFORMADO" } satisfies PagoInformado);
  }

  try {
    const res = await fetch(process.env.APPS_SCRIPT_URL!, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "informarPago", pedidoId, clave, secret: process.env.APPS_SCRIPT_SECRET }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(25_000),
    });
    const data = (await res.json()) as PagoInformado | (PedidoError & { cliente?: boolean });
    if (!data.ok) {
      if (data.cliente) return error(data.error, 409);
      console.error("El Apps Script rechazó el aviso de pago:", data.error);
      return error(MSJ_REINTENTAR, 502);
    }
    return Response.json(data);
  } catch (e) {
    console.error("Error avisando el pago al Apps Script:", e);
    return error(MSJ_REINTENTAR, 502);
  }
}
