"use client";

import Link from "next/link";
import { useCarrito } from "@/lib/cart";

export function CarritoBoton() {
  const items = useCarrito();
  const cantidad = items.reduce((n, i) => n + i.cantidad, 0);
  return (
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
  );
}
