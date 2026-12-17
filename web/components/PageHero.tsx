import type { ReactNode } from "react";

export function PageHero({ kicker, titulo, children }: { kicker: string; titulo: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-verde-950 text-white">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "repeating-linear-gradient(90deg,var(--color-verde-escudo) 0 40px,transparent 40px 80px)",
        }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-6xl px-4 py-14 md:py-20">
        <p className="font-display text-sm uppercase tracking-[0.3em] text-verde-300">{kicker}</p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase md:text-6xl">{titulo}</h1>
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
