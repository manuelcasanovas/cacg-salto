import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { CatalogoFiltrable } from "@/components/CatalogoFiltrable";
import { getProductos } from "@/lib/sheets";
import { CLUB } from "@/lib/club";
import type { Producto } from "@/lib/tipos";

export const metadata: Metadata = {
  title: "Tienda oficial",
  description: "Indumentaria oficial del Club Atlético Compañía General. Pedí online y retirá en la sede.",
};

async function Catalogo() {
  let productos: Producto[];
  try {
    productos = await getProductos();
  } catch (e) {
    // warn y no error: es una falla de red pasajera que ya se le explica al visitante
    console.warn("Catálogo no disponible:", e);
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

  return <CatalogoFiltrable productos={productos} />;
}

function CatalogoCargando() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-96 animate-pulse rounded-2xl bg-verde-100" />
      ))}
    </div>
  );
}

export default function TiendaPage() {
  return (
    <>
      <PageHero kicker="Compañía Store" titulo="Tienda oficial" foto="/hero.webp">
        Elegí tu talle, confirmá el pedido y señá el 50% por transferencia. Retirás en {CLUB.tienda.direccion}.
      </PageHero>

      <section className="border-b border-verde-100 bg-white">
        <ol className="mx-auto grid max-w-6xl gap-4 px-4 py-6 text-sm sm:grid-cols-3">
          {[
            ["1", "Armá tu pedido", "Elegí productos y talles."],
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

      <section className="mx-auto max-w-5xl px-6 py-12">
        <Suspense fallback={<CatalogoCargando />}>
          <Catalogo />
        </Suspense>
      </section>
    </>
  );
}
