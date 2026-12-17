import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHero, Seccion } from "@/components/PageHero";
import { FotoProducto } from "@/components/FotoProducto";
import { EtiquetaStock } from "@/components/EtiquetaStock";
import { estadoStock, getProductos, pesos, stockTotal } from "@/lib/sheets";
import { CLUB } from "@/lib/club";
import type { Producto } from "@/lib/tipos";

export const metadata: Metadata = {
  title: "Tienda oficial",
  description: "Indumentaria oficial del Club Atlético Compañía General. Pedí online y retirá en la sede.",
};

function estadoProducto(p: Producto) {
  if (p.variantes.some((v) => v.aPedido)) return estadoStock({ stock: 0, aPedido: true });
  return estadoStock({ stock: stockTotal(p), aPedido: false });
}

function slugCategoria(c: string) {
  return c.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\W+/g, "-");
}

async function Catalogo() {
  let productos: Producto[];
  try {
    productos = await getProductos();
  } catch (e) {
    console.error("Catálogo no disponible:", e);
    return (
      <p className="rounded-xl bg-amber-50 p-6 text-amber-900">
        El catálogo no está disponible en este momento. Probá en unos minutos o escribinos por{" "}
        <a className="font-semibold underline" href={`https://wa.me/${CLUB.whatsappTienda}`}>
          WhatsApp
        </a>
        .
      </p>
    );
  }

  if (productos.length === 0) {
    return <p className="text-tinta/70">Todavía no hay productos cargados.</p>;
  }

  const categorias = [...new Set(productos.map((p) => p.categoria))];

  return (
    <>
      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Categorías">
        {categorias.map((c) => (
          <a
            key={c}
            href={`#${slugCategoria(c)}`}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-verde-950 ring-1 ring-verde-100 hover:bg-verde-100"
          >
            {c}
          </a>
        ))}
      </nav>
      {categorias.map((c) => (
        <div key={c} id={slugCategoria(c)} className="mb-12 scroll-mt-24">
          <h2 className="mb-5 font-display text-2xl font-bold uppercase text-verde-950">{c}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {productos
              .filter((p) => p.categoria === c)
              .map((p) => (
                <Link
                  key={p.slug}
                  href={`/tienda/${p.slug}`}
                  className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-verde-100 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <FotoProducto src={p.imagenes[0]} alt={p.nombre} />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-lg font-bold uppercase leading-tight text-verde-950">
                        {p.nombre}
                      </h3>
                      <EtiquetaStock estado={estadoProducto(p)} />
                    </div>
                    <p className="mt-3 text-2xl font-bold text-tinta">{pesos(p.precio)}</p>
                    {p.precioSocio < p.precio && (
                      <p className="text-sm font-semibold text-verde-500">Socios: {pesos(p.precioSocio)}</p>
                    )}
                    <p className="mt-2 text-xs text-tinta/60">
                      Talles: {p.variantes.map((v) => v.talle).join(" · ")}
                    </p>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      ))}
    </>
  );
}

function CatalogoCargando() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-96 animate-pulse rounded-2xl bg-verde-100" />
      ))}
    </div>
  );
}

export default function TiendaPage() {
  return (
    <>
      <PageHero kicker="Compañía Store" titulo="Tienda oficial">
        Elegí tu talle, confirmá el pedido y señá el 50% por transferencia. Retirás en {CLUB.tienda.direccion}.
      </PageHero>

      <section className="border-b border-verde-100 bg-white">
        <ol className="mx-auto grid max-w-6xl gap-4 px-4 py-6 text-sm sm:grid-cols-3">
          {[
            ["1", "Armá tu pedido", "Elegí productos, talles y personalización."],
            ["2", "Señá el 50%", "Transferí en las horas siguientes, tocá “Ya transferí la seña” y mandá el comprobante por WhatsApp."],
            ["3", "Retirá en la sede", CLUB.tienda.horario],
          ].map(([n, t, d]) => (
            <li key={n} className="flex gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-verde-950 font-bold text-white">
                {n}
              </span>
              <span>
                <strong className="block text-verde-950">{t}</strong>
                <span className="text-tinta/70">{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <Seccion>
        <Suspense fallback={<CatalogoCargando />}>
          <Catalogo />
        </Suspense>
      </Seccion>
    </>
  );
}
