import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FotoProducto } from "@/components/FotoProducto";
import { SelectorCompra } from "@/components/SelectorCompra";
import { getProducto, getProductos, pesos } from "@/lib/sheets";

export async function generateStaticParams() {
  try {
    return (await getProductos()).map((p) => ({ slug: p.slug }));
  } catch {
    return [{ slug: "_" }];
  }
}

export async function generateMetadata(props: PageProps<"/tienda/[slug]">) {
  const { slug } = await props.params;
  const p = await getProducto(slug).catch(() => undefined);
  return { title: p ? p.nombre : "Producto" };
}

async function Detalle({ params }: Pick<PageProps<"/tienda/[slug]">, "params">) {
  const { slug } = await params;
  const p = await getProducto(slug);
  if (!p) notFound();

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="space-y-3">
        <div className="overflow-hidden rounded-2xl shadow-sm ring-1 ring-verde-100">
          <FotoProducto src={p.imagenes[0]} alt={p.nombre} prioridad sizes="(max-width: 768px) 100vw, 50vw" />
        </div>
        {p.imagenes.length > 1 && (
          <div className="grid grid-cols-4 gap-3">
            {p.imagenes.slice(1, 5).map((src, i) => (
              <div key={src} className="overflow-hidden rounded-lg ring-1 ring-verde-100">
                <FotoProducto compacto src={src} alt={`${p.nombre} — foto ${i + 2}`} sizes="25vw" />
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="font-display text-sm uppercase tracking-[0.25em] text-verde-500">{p.categoria}</p>
        <h1 className="mt-1 font-display text-4xl font-bold uppercase text-verde-950">{p.nombre}</h1>
        <p className="mt-4 text-3xl font-bold">{pesos(p.precio)}</p>
        {p.precioSocio < p.precio && (
          <p className="font-semibold text-verde-500">
            Precio socio al día: {pesos(p.precioSocio)}
          </p>
        )}
        {p.descripcion && <p className="mt-4 text-tinta/80">{p.descripcion}</p>}

        <SelectorCompra producto={p} />
      </div>
    </div>
  );
}

export default function ProductoPage(props: PageProps<"/tienda/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/tienda" className="mb-6 inline-block text-sm font-semibold text-verde-escudo hover:underline">
        ← Volver a la tienda
      </Link>
      <Suspense fallback={<div className="h-[32rem] animate-pulse rounded-2xl bg-verde-100" />}>
        <Detalle params={props.params} />
      </Suspense>
    </div>
  );
}
