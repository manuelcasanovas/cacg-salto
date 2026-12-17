"use client";

import Link from "next/link";
import { useState } from "react";
import { carrito, useCarrito } from "@/lib/cart";
import { estadoStock } from "@/lib/estado-stock";
import type { Producto } from "@/lib/tipos";
import { EtiquetaStock } from "./EtiquetaStock";

export function SelectorCompra({ producto }: { producto: Producto }) {
  const items = useCarrito();
  const [sku, setSku] = useState<string | null>(
    producto.variantes.length === 1 ? producto.variantes[0].sku : null,
  );
  const [cantidad, setCantidad] = useState(1);
  const [personalizacion, setPersonalizacion] = useState("");
  const [agregado, setAgregado] = useState(false);

  const variante = producto.variantes.find((v) => v.sku === sku);
  const enCarrito = items.filter((i) => i.sku === sku).reduce((n, i) => n + i.cantidad, 0);
  const maximo = variante ? (variante.aPedido ? 20 : Math.max(variante.stock - enCarrito, 0)) : 0;
  const unicoTalle = producto.variantes.length === 1;

  function agregar() {
    if (!variante || cantidad < 1 || cantidad > maximo) return;
    carrito.agregar({
      sku: variante.sku,
      slug: producto.slug,
      nombre: producto.nombre,
      talle: variante.talle,
      cantidad,
      personalizacion: personalizacion.trim() || undefined,
      precio: producto.precio,
      precioSocio: producto.precioSocio,
      imagen: producto.imagenes[0],
    });
    setAgregado(true);
    setCantidad(1);
    setPersonalizacion("");
  }

  return (
    <div className="mt-8 space-y-6">
      {!unicoTalle && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold uppercase tracking-wider text-verde-950">Talle</legend>
          <div className="flex flex-wrap gap-2">
            {producto.variantes.map((v) => {
              const est = estadoStock(v);
              const agotado = est === "agotado";
              return (
                <button
                  key={v.sku}
                  type="button"
                  disabled={agotado}
                  onClick={() => {
                    setSku(v.sku);
                    setCantidad(1);
                    setAgregado(false);
                  }}
                  aria-pressed={sku === v.sku}
                  className={`min-w-14 rounded-lg border-2 px-4 py-2.5 font-semibold transition ${
                    sku === v.sku
                      ? "border-verde-950 bg-verde-950 text-white"
                      : "border-verde-100 bg-white text-verde-950 hover:border-verde-500"
                  } disabled:cursor-not-allowed disabled:border-dashed disabled:bg-transparent disabled:text-tinta/30 disabled:line-through`}
                >
                  {v.talle}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {variante && (
        <div className="flex items-center gap-3 text-sm">
          <EtiquetaStock estado={estadoStock(variante)} />
          {!variante.aPedido && variante.stock > 0 && (
            <span className="text-tinta/60">
              {variante.stock} {variante.stock === 1 ? "disponible" : "disponibles"}
            </span>
          )}
          {variante.aPedido && <span className="text-tinta/60">Se fabrica por tanda.</span>}
        </div>
      )}

      {producto.personalizable && (
        <label className="block">
          <span className="mb-2 block text-sm font-semibold uppercase tracking-wider text-verde-950">
            Personalización <span className="font-normal normal-case text-tinta/50">(opcional)</span>
          </span>
          <input
            value={personalizacion}
            onChange={(e) => setPersonalizacion(e.target.value)}
            maxLength={40}
            placeholder="Ej: GARCÍA 10"
            className="w-full rounded-lg border-2 border-verde-100 bg-white px-4 py-2.5 outline-none focus:border-verde-500"
          />
        </label>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-lg border-2 border-verde-100 bg-white">
          <button
            type="button"
            onClick={() => setCantidad((c) => Math.max(1, c - 1))}
            className="px-4 py-2.5 text-lg font-bold text-verde-950"
            aria-label="Restar uno"
          >
            −
          </button>
          <span className="w-8 text-center font-semibold" aria-live="polite">
            {cantidad}
          </span>
          <button
            type="button"
            onClick={() => setCantidad((c) => Math.min(Math.max(maximo, 1), c + 1))}
            className="px-4 py-2.5 text-lg font-bold text-verde-950"
            aria-label="Sumar uno"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={agregar}
          disabled={!variante || maximo < 1}
          className="flex-1 rounded-full bg-verde-950 px-6 py-3.5 font-semibold text-white transition hover:bg-verde-escudo disabled:cursor-not-allowed disabled:bg-tinta/20"
        >
          {!variante ? "Elegí un talle" : maximo < 1 ? "Sin más stock disponible" : "Agregar al carrito"}
        </button>
      </div>

      {variante && !variante.aPedido && enCarrito > 0 && (
        <p className="text-xs text-tinta/60">Ya tenés {enCarrito} de este talle en el carrito.</p>
      )}

      {agregado && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-verde-100 p-4 text-verde-950" role="status">
          <span>¡Agregado al carrito!</span>
          <Link href="/tienda/carrito" className="font-semibold underline">
            Ver carrito →
          </Link>
        </div>
      )}
    </div>
  );
}
