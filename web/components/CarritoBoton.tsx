"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { carrito, useCarrito } from "@/lib/cart";
import { pesos } from "@/lib/estado-stock";

/**
 * Botón del carrito. En computadoras, al pasar el mouse (o al llegar con Tab)
 * se despliega una ventana con los productos agregados, el total y el acceso al carrito.
 * En celulares el botón lleva directo a la página del carrito.
 */
export function CarritoBoton() {
  const items = useCarrito();
  const pathname = usePathname();
  const cantidad = items.reduce((n, i) => n + i.cantidad, 0);
  const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const enCarrito = pathname === "/tienda/carrito";

  return (
    <div className="group/carrito relative">
      <Link
        href="/tienda/carrito"
        className="relative inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-verde-950 transition hover:bg-verde-100"
        aria-label={`Carrito, ${cantidad} productos`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M6 7h12l-1 13H7L6 7Z" strokeLinejoin="round" />
          <path d="M9 7a3 3 0 0 1 6 0" />
        </svg>
        <span className="hidden sm:inline">Carrito</span>
        {cantidad > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-verde-500 px-1 text-xs text-white">
            {cantidad}
          </span>
        )}
      </Link>

      {/* Ventana desplegable: el pt-3 hace de puente para que no se cierre al bajar el mouse */}
      {!enCarrito && (
        <div
          className="invisible absolute right-0 top-full z-50 hidden w-80 translate-y-1 pt-3 opacity-0 transition duration-200 group-focus-within/carrito:visible group-focus-within/carrito:translate-y-0 group-focus-within/carrito:opacity-100 group-hover/carrito:visible group-hover/carrito:translate-y-0 group-hover/carrito:opacity-100 md:block"
        >
          <div className="overflow-hidden rounded-2xl bg-white text-tinta shadow-2xl ring-1 ring-black/5">
            {items.length === 0 ? (
              <div className="p-6 text-center">
                <p className="font-display text-lg font-bold uppercase text-verde-950">Tu carrito está vacío</p>
                <p className="mt-1 text-sm text-tinta/60">Agregá productos desde la tienda.</p>
                <Link
                  href="/tienda"
                  className="mt-4 inline-block rounded-full bg-verde-950 px-5 py-2 text-sm font-semibold text-white hover:bg-verde-escudo"
                >
                  Ir a la tienda
                </Link>
              </div>
            ) : (
              <>
                <p className="border-b border-verde-100 px-4 py-3 text-xs font-semibold uppercase tracking-widest text-tinta/60">
                  {cantidad} {cantidad === 1 ? "producto" : "productos"}
                </p>
                <ul className="max-h-72 divide-y divide-verde-100 overflow-y-auto" data-lenis-prevent>
                  {items.map((i, idx) => (
                    <li key={`${i.sku}-${i.personalizacion ?? ""}`} className="flex gap-3 px-4 py-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-verde-100">
                        {i.imagen && <Miniatura src={i.imagen} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/tienda/${i.slug}`}
                          className="block truncate text-sm font-semibold text-verde-950 hover:underline"
                        >
                          {i.nombre}
                        </Link>
                        <p className="text-xs text-tinta/60">
                          Talle {i.talle} · {i.cantidad} × {pesos(i.precio)}
                        </p>
                        <p className="text-sm font-semibold">{pesos(i.precio * i.cantidad)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => carrito.quitar(idx)}
                        className="self-start text-tinta/40 hover:text-red-600"
                        aria-label={`Quitar ${i.nombre} del carrito`}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-verde-100 bg-crema/60 px-4 py-4">
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>{pesos(total)}</span>
                  </div>
                  <p className="text-xs text-tinta/60">Si sos socio, el precio de socio se aplica en el carrito.</p>
                  <Link
                    href="/tienda/carrito"
                    className="mt-3 block rounded-full bg-verde-950 px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-verde-escudo"
                  >
                    Ver carrito y confirmar
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Foto chica del producto; si Drive no responde, queda el fondo verde en vez del ícono de imagen rota. */
function Miniatura({ src }: { src: string }) {
  const [fallo, setFallo] = useState(false);
  if (fallo) return null;
  return <Image src={src} alt="" fill sizes="56px" className="object-cover" onError={() => setFallo(true)} />;
}
