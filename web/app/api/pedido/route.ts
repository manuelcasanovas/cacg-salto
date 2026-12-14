import { PedidoSchema, calcularPedidoDemo } from "@/lib/pedido";
import { MOCK_FILAS } from "@/lib/mock-productos";
import { usaMock } from "@/lib/sheets";
import type { PedidoConfirmado, PedidoError } from "@/lib/tipos";

// Rate limit simple en memoria (por instancia): 5 pedidos cada 10 minutos por IP.
const VENTANA_MS = 10 * 60 * 1000;
const MAX_PEDIDOS = 5;
const intentos = new Map<string, number[]>();

function limitado(ip: string) {
  const ahora = Date.now();
  const recientes = (intentos.get(ip) ?? []).filter((t) => ahora - t < VENTANA_MS);
  recientes.push(ahora);
  intentos.set(ip, recientes);
  if (intentos.size > 5000) intentos.clear();
  return recientes.length > MAX_PEDIDOS;
}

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

  const parsed = PedidoSchema.safeParse(json);
  if (!parsed.success) {
    return error(parsed.error.issues[0]?.message ?? "Datos inválidos", 400);
  }
  const { website: _honeypot, ...pedido } = parsed.data; // eslint-disable-line @typescript-eslint/no-unused-vars

  // Solo cuentan los pedidos válidos: un error de tipeo no bloquea al comprador.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limitado(ip)) return error("Demasiados pedidos seguidos. Esperá unos minutos o escribinos por WhatsApp.", 429);

  if (usaMock()) {
    try {
      return Response.json(calcularPedidoDemo(MOCK_FILAS, parsed.data));
    } catch (e) {
      return error((e as Error).message, 409);
    }
  }

  try {
    // El Apps Script responde con un 302 a googleusercontent; fetch lo sigue con GET y trae el JSON.
    const res = await fetch(process.env.APPS_SCRIPT_URL!, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...pedido, secret: process.env.APPS_SCRIPT_SECRET }),
      redirect: "follow",
      cache: "no-store",
    });
    const data = (await res.json()) as PedidoConfirmado | PedidoError;
    if (!data.ok) return error(data.error, 409);
    return Response.json(data);
  } catch (e) {
    console.error("Error enviando pedido al Apps Script:", e);
    return error("No pudimos registrar el pedido. Probá de nuevo o escribinos por WhatsApp.", 502);
  }
}
