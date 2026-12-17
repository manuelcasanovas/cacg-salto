"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { estadoStock, pesos } from "@/lib/estado-stock";
import type { Producto } from "@/lib/tipos";
import { EtiquetaStock } from "./EtiquetaStock";
import { FotoProducto } from "./FotoProducto";

function slugCategoria(c: string) {
  return c.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\W+/g, "-");
}

function estadoProducto(p: Producto) {
  if (p.variantes.some((v) => v.aPedido)) return estadoStock({ stock: 0, aPedido: true });
  const stock = p.variantes.reduce((n, v) => n + Math.max(v.stock, 0), 0);
  return estadoStock({ stock, aPedido: false });
}

/** Todos los productos en una grilla, con un filtro opcional por categoría (?categoria=...). */
export function CatalogoFiltrable({ productos }: { productos: Producto[] }) {
  const params = useSearchParams();
  const categorias = [...new Set(productos.map((p) => p.categoria))];
  const pedida = params.get("categoria");
  const activa = categorias.find((c) => slugCategoria(c) === pedida) ?? null;
  const visibles = activa ? productos.filter((p) => p.categoria === activa) : productos;

  function elegir(c: string | null) {
    const url = new URL(window.location.href);
    if (c) url.searchParams.set("categoria", slugCategoria(c));
    else url.searchParams.delete("categoria");
    // Next sincroniza useSearchParams con replaceState sin volver a pedir la página.
    window.history.replaceState(null, "", url);
  }

  return (
    <>
      {categorias.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
          {[null, ...categorias].map((c) => {
            const elegida = c === activa;
            return (
              <button
                key={c ?? "todos"}
                type="button"
                onClick={() => elegir(c)}
                aria-pressed={elegida}
                className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${
                  elegida
                    ? "bg-verde-950 text-white ring-verde-950"
                    : "bg-white text-verde-950 ring-verde-100 hover:bg-verde-100"
                }`}
              >
                {c ?? "Todos"}
              </button>
            );
          })}
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibles.map((p) => (
          <Link
            key={p.slug}
            href={`/tienda/${p.slug}`}
            className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-verde-100 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <FotoProducto src={p.imagenes[0]} alt={p.nombre} />
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-bold uppercase leading-tight text-verde-950">{p.nombre}</h3>
                <EtiquetaStock estado={estadoProducto(p)} />
              </div>
              <p className="mt-3 text-2xl font-bold text-tinta">{pesos(p.precio)}</p>
              {p.precioSocio < p.precio && (
                <p className="text-sm font-semibold text-verde-500">Socios: {pesos(p.precioSocio)}</p>
              )}
              <p className="mt-2 text-xs text-tinta/60">Talles: {p.variantes.map((v) => v.talle).join(" · ")}</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
