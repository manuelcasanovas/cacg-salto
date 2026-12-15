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

// El Apps Script espera hasta 20 s el bloqueo de la planilla: más que eso es que algo anda mal.
const TIMEOUT_MS = 25_000;

const MSJ_REINTENTAR = "No pudimos registrar el pedido. Probá de nuevo o escribinos por WhatsApp.";
const MSJ_TIMEOUT =
  "El sistema está tardando más de lo normal. Probá de nuevo en un momento: si el pedido ya había entrado, no se duplica.";

/** Errores del Apps Script que no tienen sentido para el comprador (configuración, cuotas de Google, etc.). */
const ERROR_INTERNO = /no autorizado|lock|timeout|exception|service|servicio|cuota|quota/i;

/** Respuesta de error del Apps Script. `cliente` (desde la versión con idempotencia) marca los errores para el comprador. */
type ErrorAppsScript = PedidoError & { cliente?: boolean };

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
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = (await res.json()) as PedidoConfirmado | ErrorAppsScript;
    if (!data.ok) {
      const esDelComprador = data.cliente ?? !ERROR_INTERNO.test(data.error);
      if (esDelComprador) return error(data.error, 409);
      console.error("El Apps Script rechazó el pedido:", data.error);
      return error(MSJ_REINTENTAR, 502);
    }
    return Response.json(data);
  } catch (e) {
    if (e instanceof DOMException && e.name === "TimeoutError") {
      console.error(`El Apps Script no respondió en ${TIMEOUT_MS / 1000} s`);
      return error(MSJ_TIMEOUT, 504);
    }
    console.error("Error enviando pedido al Apps Script:", e);
    return error(MSJ_REINTENTAR, 502);
  }
}
