import Image from "next/image";
import type { ReactNode } from "react";

/**
 * Encabezado de página. Con `foto`, lleva la misma foto de fondo que el hero de la home,
 * con las franjas verdes suaves por encima y un velo oscuro, pero con la altura de siempre.
 */
export function PageHero({
  kicker,
  titulo,
  foto,
  children,
}: {
  kicker: string;
  titulo: string;
  foto?: string;
  children?: ReactNode;
}) {
  return (
    <section
      className="relative overflow-hidden bg-verde-950 text-white"
    >
      {foto && <Image src={foto} alt="" fill priority sizes="100vw" className="object-cover" />}
      <div
        className={`absolute inset-0 ${foto ? "opacity-30" : ""}`}
        style={{
          backgroundImage: "repeating-linear-gradient(90deg,var(--color-verde-escudo) 0 40px,transparent 40px 80px)",
        }}
        aria-hidden
      />
      {foto && (
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-verde-950/40 to-verde-950/80" aria-hidden />
      )}
      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-32 md:pb-20 md:pt-36">
        <p className="font-display text-sm uppercase tracking-[0.3em] text-verde-300">{kicker}</p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase md:text-6xl">
          {titulo}
        </h1>
        {children && <div className="mt-4 max-w-2xl text-lg text-verde-100">{children}</div>}
      </div>
    </section>
  );
}

export function Seccion({ titulo, children, id }: { titulo?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-4 py-12">
      {titulo && (
        <h2 className="mb-6 font-display text-2xl font-bold uppercase text-verde-950 md:text-3xl">
          <span className="mr-3 inline-block h-6 w-1.5 translate-y-0.5 bg-verde-500 align-baseline" aria-hidden />
          {titulo}
        </h2>
      )}
      {children}
    </section>
  );
}
