"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { carrito, useCarrito } from "@/lib/cart";
import { CLUB } from "@/lib/club";
import { pesos } from "@/lib/estado-stock";
import type { PagoInformado, PedidoConfirmado, PedidoError } from "@/lib/tipos";
import { ultimoPedido, useUltimoPedido, venceEl, type UltimoPedido } from "@/lib/ultimo-pedido";
import { linkWhatsApp, mensajePedido } from "@/lib/whatsapp";
import { FotoProducto } from "./FotoProducto";

/** Clave única por intento de compra. randomUUID solo existe en contextos seguros (https o localhost). */
function nuevaClave() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** "15:40" si es hoy; "lunes 15/12 a las 09:10" si no. */
function cuando(ms: number) {
  const d = new Date(ms);
  const hora = d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false });
  if (d.toDateString() === new Date().toDateString()) return `las ${hora}`;
  const dia = d.toLocaleDateString("es-AR", { weekday: "long", day: "2-digit", month: "2-digit" });
  return `el ${dia} a las ${hora}`;
}

/**
 * @param porcentajeSena porcentaje configurado en la planilla. Si no se conoce, el monto
 *   de la seña se muestra recién al confirmar (lo calcula el Apps Script).
 * @param horasVencimiento plazo para transferir y avisar la seña, si se conoce.
 */
export function Carrito({ porcentajeSena, horasVencimiento }: { porcentajeSena?: number; horasVencimiento?: number }) {
  const items = useCarrito();
  const ultimo = useUltimoPedido();
  const [verUltimo, setVerUltimo] = useState(false);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [nroSocio, setNroSocio] = useState("");
  const [notas, setNotas] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Se reutiliza la misma clave mientras no cambien los datos: si la respuesta se pierde y el
  // comprador reintenta, el Apps Script devuelve el pedido ya creado en vez de duplicarlo.
  const intento = useRef<{ payload: string; clave: string } | null>(null);

  if (ultimo && (items.length === 0 || verUltimo)) {
    return (
      <PedidoListo
        {...ultimo}
        onVolver={items.length > 0 ? () => setVerUltimo(false) : undefined}
      />
    );
  }

  const esSocio = nroSocio.trim().length > 0;
  const total = items.reduce((s, i) => s + (esSocio ? i.precioSocio : i.precio) * i.cantidad, 0);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    const website = (new FormData(e.currentTarget).get("website") as string) ?? "";
    const cuerpo = {
      cliente: { nombre, telefono, nroSocio: nroSocio.trim() },
      items: items.map((i) => ({ sku: i.sku, cantidad: i.cantidad, personalizacion: i.personalizacion ?? "" })),
      notas,
      website,
    };
    const payload = JSON.stringify(cuerpo);
    if (intento.current?.payload !== payload) intento.current = { payload, clave: nuevaClave() };
    try {
      const res = await fetch("/api/pedido", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...cuerpo, idempotencia: intento.current.clave }),
      });
      // 502/504: no sabemos si el pedido llegó a grabarse, así que se conserva la clave para reintentar.
      if (res.status !== 502 && res.status !== 504) intento.current = null;
      const data = (await res.json()) as PedidoConfirmado | PedidoError;
      if (!data.ok) {
        setError(data.error);
        return;
      }
      ultimoPedido.guardar({ pedido: data, nombre, nroSocio: nroSocio.trim() });
      carrito.vaciar();
      window.scrollTo({ top: 0 });
    } catch {
      setError("No pudimos conectar. Revisá tu conexión y probá de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-verde-100">
        <h1 className="font-display text-3xl font-bold uppercase text-verde-950">Tu carrito está vacío</h1>
        <p className="mt-2 text-tinta/70">Mirá la indumentaria oficial y armá tu pedido.</p>
        <Link
          href="/tienda"
          className="mt-6 inline-block rounded-full bg-verde-950 px-6 py-3 font-semibold text-white hover:bg-verde-escudo"
        >
          Ir a la tienda
        </Link>
      </div>
    );
  }

  return (
    <>
      {ultimo && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <span>
            Tenés un pedido reciente: <strong>{ultimo.pedido.pedidoId}</strong>.{" "}
            {ultimo.pagoInformado
              ? "Ya nos avisaste el pago."
              : `Acordate de transferir la seña y avisarnos antes de ${cuando(venceEl(ultimo))}.`}
          </span>
          <button type="button" onClick={() => setVerUltimo(true)} className="font-semibold underline">
            Ver datos de la seña
          </button>
        </div>
      )}
      <h1 className="mb-6 font-display text-4xl font-bold uppercase text-verde-950">Tu pedido</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-3">
          {items.map((i, idx) => (
            <li
              key={`${i.sku}-${i.personalizacion ?? ""}`}
              className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-verde-100"
            >
              <div className="w-24 shrink-0 overflow-hidden rounded-lg">
                <FotoProducto compacto sizes="96px" src={i.imagen} alt={i.nombre} />
              </div>
              <div className="flex flex-1 flex-col">
                <Link href={`/tienda/${i.slug}`} className="font-display text-lg font-bold uppercase text-verde-950 hover:underline">
                  {i.nombre}
                </Link>
                <p className="text-sm text-tinta/70">
                  Talle {i.talle}
                  {i.personalizacion && <> · “{i.personalizacion}”</>}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                  <div className="flex items-center rounded-lg border border-verde-100">
                    <button
                      type="button"
                      className="px-3 py-1 font-bold text-verde-950"
                      onClick={() => carrito.cambiarCantidad(idx, i.cantidad - 1)}
                      aria-label={`Restar uno de ${i.nombre}`}
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">{i.cantidad}</span>
                    <button
                      type="button"
                      className="px-3 py-1 font-bold text-verde-950"
                      onClick={() => carrito.cambiarCantidad(idx, i.cantidad + 1)}
                      aria-label={`Sumar uno de ${i.nombre}`}
                    >
                      +
                    </button>
                  </div>
                  <span className="font-semibold">{pesos((esSocio ? i.precioSocio : i.precio) * i.cantidad)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => carrito.quitar(idx)}
                className="self-start text-tinta/40 hover:text-red-600"
                aria-label={`Quitar ${i.nombre}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={enviar} className="h-fit space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-verde-100">
          <h2 className="font-display text-xl font-bold uppercase text-verde-950">Tus datos</h2>
          <Campo label="Nombre y apellido" value={nombre} onChange={setNombre} required autoComplete="name" />
          <Campo
            label="Teléfono / WhatsApp"
            value={telefono}
            onChange={setTelefono}
            required
            type="tel"
            autoComplete="tel"
            placeholder="2474 15..."
          />
          <Campo
            label="N° de socio (opcional)"
            value={nroSocio}
            onChange={setNroSocio}
            hint="Con tu número ves el precio de socio. Se verifica que estés al día al confirmar la seña."
          />
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-verde-950">Notas (opcional)</span>
            <textarea
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              maxLength={300}
              rows={2}
              className="w-full rounded-lg border-2 border-verde-100 px-3 py-2 outline-none focus:border-verde-500"
            />
          </label>
          {/* Honeypot anti-bots: invisible para personas */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

          <div className="border-t border-verde-100 pt-4">
            <div className="flex justify-between text-lg font-bold">
              <span>Total{esSocio && " (socio)"}</span>
              <span>{pesos(total)}</span>
            </div>
            {porcentajeSena ? (
              <div className="flex justify-between text-sm text-tinta/70">
                <span>Seña {porcentajeSena}% para reservar</span>
                <span>{pesos(Math.ceil((total * porcentajeSena) / 100))}</span>
              </div>
            ) : (
              <p className="text-sm text-tinta/70">El monto de la seña te lo mostramos al confirmar.</p>
            )}
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="w-full rounded-full bg-verde-950 px-6 py-3.5 font-semibold text-white transition hover:bg-verde-escudo disabled:opacity-60"
          >
            {enviando ? "Enviando pedido…" : "Confirmar pedido"}
          </button>
          <p className="text-center text-xs text-tinta/60">
            Después te mostramos los datos para transferir la seña. Tenés{" "}
            {horasVencimiento ? `${horasVencimiento} horas` : "unas horas"} para transferir y avisarnos desde la web;
            si no, el pedido se cancela solo.
          </p>
        </form>
      </div>
    </>
  );
}

function Campo({
  label,
  value,
  onChange,
  hint,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-verde-950">{label}</span>
      <input
        {...rest}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border-2 border-verde-100 px-3 py-2 outline-none focus:border-verde-500"
      />
      {hint && <span className="mt-1 block text-xs text-tinta/60">{hint}</span>}
    </label>
  );
}

function PedidoListo({
  pedido,
  nombre,
  nroSocio,
  fecha,
  pagoInformado,
  onVolver,
}: UltimoPedido & { onVolver?: () => void }) {
  const [copiado, setCopiado] = useState<string | null>(null);
  const [avisando, setAvisando] = useState(false);
  const [errorAviso, setErrorAviso] = useState<string | null>(null);
  const vence = venceEl({ pedido, nombre, nroSocio, fecha });
  // Se actualiza cada minuto para mostrar el aviso de vencido sin recargar.
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setAhora(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const vencido = !pagoInformado && ahora > vence;

  async function avisarPago() {
    if (!pedido.claveWeb) return;
    const ok = window.confirm(
      `¿Ya transferiste la seña de ${pesos(pedido.sena)}${pedido.alias ? ` al alias ${pedido.alias}` : ""}?`,
    );
    if (!ok) return;
    setErrorAviso(null);
    setAvisando(true);
    try {
      const res = await fetch("/api/pedido/pago", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pedidoId: pedido.pedidoId, clave: pedido.claveWeb }),
      });
      const data = (await res.json()) as PagoInformado | PedidoError;
      if (!data.ok) {
        setErrorAviso(data.error);
        return;
      }
      ultimoPedido.marcarPagoInformado();
    } catch {
      setErrorAviso("No pudimos conectar. Revisá tu conexión y probá de nuevo.");
    } finally {
      setAvisando(false);
    }
  }
  const wa = linkWhatsApp(mensajePedido(pedido, nombre, nroSocio));

  async function copiar(valor: string) {
    try {
      await navigator.clipboard.writeText(valor);
      setCopiado(valor);
    } catch {
      // Navegadores sin permiso de portapapeles: el dato queda a la vista para copiarlo a mano.
    }
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-sm ring-1 ring-verde-100">
      <p className="text-4xl" aria-hidden>
        💚
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold uppercase text-verde-950">¡Pedido recibido!</h1>
      <p className="mt-1 text-tinta/70">
        Número de pedido: <strong className="text-verde-950">{pedido.pedidoId}</strong>
      </p>

      <ul className="mt-6 divide-y divide-verde-100 border-y border-verde-100">
        {pedido.items.map((i) => (
          <li key={`${i.sku}-${i.personalizacion}`} className="flex justify-between gap-3 py-2 text-sm">
            <span>
              {i.cantidad}× {i.producto} ({i.talle}){i.personalizacion && ` — ${i.personalizacion}`}
            </span>
            <span className="font-semibold">{pesos(i.subtotal)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-between text-lg font-bold">
        <span>Total{pedido.esSocio && " (precio socio)"}</span>
        <span>{pesos(pedido.total)}</span>
      </div>

      <div className="mt-6 rounded-xl bg-verde-100 p-5">
        <p className="font-display text-lg font-bold uppercase text-verde-950">
          Transferí la seña de {pesos(pedido.sena)}
        </p>
        <dl className="mt-3 space-y-2 text-sm">
          {[
            ["Alias", pedido.alias],
            ["CBU", pedido.cbu],
            ["Titular", pedido.titular],
          ]
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3">
                <dt className="text-tinta/70">{k}</dt>
                <dd className="flex items-center gap-2 font-mono font-semibold">
                  {v}
                  {k !== "Titular" && (
                    <button
                      type="button"
                      onClick={() => copiar(v)}
                      className="rounded bg-white px-2 py-0.5 font-sans text-xs text-verde-950 ring-1 ring-verde-300"
                    >
                      {copiado === v ? "¡Copiado!" : "Copiar"}
                    </button>
                  )}
                </dd>
              </div>
            ))}
        </dl>
      </div>

      {pagoInformado ? (
        <div className="mt-4 rounded-lg border-l-4 border-verde-500 bg-verde-100/60 p-4 text-sm text-verde-950" role="status">
          <p className="font-semibold">✔ Nos avisaste el pago {cuando(pagoInformado)}.</p>
          <p className="mt-1">
            Tu pedido queda reservado y ya no se cancela solo. Verificamos la transferencia en el horario de la tienda (
            {CLUB.tienda.horario}). Mandanos el comprobante por WhatsApp así lo encontramos más rápido.
          </p>
        </div>
      ) : (
        <>
          <div
            className={`mt-4 rounded-lg border-l-4 p-4 text-sm ${
              vencido ? "border-red-400 bg-red-50 text-red-900" : "border-amber-400 bg-amber-50 text-amber-900"
            }`}
          >
            {vencido ? (
              <p>
                <strong>Se venció el plazo para avisar la seña.</strong> Si ya transferiste, tocá igual el botón; si el
                pedido ya se canceló, escribinos por WhatsApp con el comprobante y lo reactivamos si queda stock.
              </p>
            ) : (
              <>
                <p className="font-semibold">
                  Tenés hasta {cuando(vence)} ({pedido.horasVencimiento} hs) para transferir y avisarnos.
                </p>
                <p className="mt-1">
                  Cuando transfieras, tocá <strong>“Ya transferí la seña”</strong>: tu pedido queda reservado hasta que
                  verifiquemos el pago, aunque sea fuera del horario de la tienda. Si no nos avisás a tiempo, el pedido
                  se cancela solo y las prendas vuelven a la venta.
                </p>
              </>
            )}
          </div>
          {pedido.claveWeb && (
            <button
              type="button"
              onClick={avisarPago}
              disabled={avisando}
              className="mt-6 w-full rounded-full bg-verde-950 px-6 py-3.5 font-semibold text-white transition hover:bg-verde-escudo disabled:opacity-60"
            >
              {avisando ? "Avisando…" : "Ya transferí la seña"}
            </button>
          )}
          {errorAviso && (
            <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
              {errorAviso}
            </p>
          )}
        </>
      )}

      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className={`${pedido.claveWeb && !pagoInformado ? "mt-3" : "mt-6"} flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 font-semibold text-white hover:brightness-95`}
      >
        Enviar pedido y comprobante por WhatsApp
      </a>
      {nroSocio && (
        <p className="mt-3 text-center text-xs text-tinta/60">
          Aplicamos el precio de socio. Lo verificamos al confirmar la seña.
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold text-verde-escudo">
        {onVolver ? (
          <button type="button" onClick={onVolver} className="hover:underline">
            Volver al carrito
          </button>
        ) : (
          <Link href="/tienda" className="hover:underline">
            Seguir mirando la tienda
          </Link>
        )}
        <button
          type="button"
          onClick={() => {
            const aviso = pagoInformado
              ? `¿Ocultar los datos del pedido ${pedido.pedidoId}?`
              : `Todavía no nos avisaste el pago del pedido ${pedido.pedidoId}. ¿Ocultar igual estos datos?`;
            if (window.confirm(aviso)) {
              ultimoPedido.borrar();
            }
          }}
          className="text-tinta/60 hover:underline"
        >
          Ocultar este pedido
        </button>
      </div>
    </div>
  );
}
