import Link from "next/link";
import { Escudo } from "@/components/Escudo";
import { Seccion } from "@/components/PageHero";
import { CLUB } from "@/lib/club";

const accesos = [
  {
    href: "/tienda",
    titulo: "Tienda oficial",
    texto: "Camisetas, conjuntos, gorras y fragancias. Pedí online y retirá en la sede.",
  },
  {
    href: "/socios",
    titulo: "Hacete socio",
    texto: "Sumate a la familia verdiblanca y accedé a beneficios exclusivos.",
  },
  {
    href: "/historia",
    titulo: "Más de 100 años",
    texto: "Desde los talleres del ferrocarril en 1922 hasta hoy. Conocé nuestra historia.",
  },
  {
    href: "/club",
    titulo: "Disciplinas",
    texto: "Fútbol de Primera, Sub-23, juveniles, infantiles y vóley.",
  },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-verde-900 text-white">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: "repeating-linear-gradient(90deg,#fff 0 60px,transparent 60px 120px)" }}
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-[1fr_auto] md:py-24">
          <div>
            <p className="font-display text-sm uppercase tracking-[0.3em] text-verde-300">
              Salto · Buenos Aires · Desde 1922
            </p>
            <h1 className="mt-3 font-display text-5xl font-bold uppercase leading-none md:text-7xl">
              Club Atlético
              <br />
              <span className="text-verde-300">Compañía</span> General
            </h1>
            <p className="mt-6 max-w-xl text-lg text-verde-100">
              Compañía se lleva en la piel. Más de un siglo de fútbol, barrio y familia verdiblanca.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/tienda"
                className="rounded-full bg-white px-6 py-3 font-semibold text-verde-900 transition hover:bg-verde-100"
              >
                Ir a la tienda
              </Link>
              <Link
                href="/socios"
                className="rounded-full border-2 border-white/70 px-6 py-3 font-semibold transition hover:bg-white/10"
              >
                Quiero ser socio
              </Link>
            </div>
          </div>
          <Escudo className="mx-auto h-56 w-56 drop-shadow-2xl md:h-72 md:w-72" />
        </div>
        <div className="franjas h-2" aria-hidden />
      </section>

      <Seccion>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {accesos.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="group rounded-2xl border border-verde-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <h2 className="font-display text-xl font-bold uppercase text-verde-900">{a.titulo}</h2>
              <p className="mt-2 text-sm text-tinta/70">{a.texto}</p>
              <span className="mt-4 inline-block text-sm font-semibold text-verde-500 group-hover:translate-x-1 transition">
                Ver más →
              </span>
            </Link>
          ))}
        </div>
      </Seccion>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 text-center sm:grid-cols-3">
          {[
            ["1922", "Año de fundación"],
            ["Verdiblanco", "Desde fines de 1923"],
            ["100+", "Años de historia"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="font-display text-5xl font-bold text-verde-800">{n}</p>
              <p className="mt-1 text-sm uppercase tracking-widest text-tinta/60">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <Seccion titulo="Compañía Store">
        <div className="grid gap-6 rounded-2xl bg-verde-800 p-8 text-white md:grid-cols-2 md:items-center">
          <div>
            <p className="text-lg">
              La indumentaria oficial del club, ahora con pedidos online. Elegí tu talle, señá el 50% y retirá en la sede.
            </p>
            <p className="mt-4 text-sm text-verde-300">
              📍 {CLUB.tienda.direccion}
              <br />🕐 {CLUB.tienda.horario}
            </p>
          </div>
          <div className="md:text-right">
            <Link
              href="/tienda"
              className="inline-block rounded-full bg-white px-6 py-3 font-semibold text-verde-900 hover:bg-verde-100"
            >
              Ver catálogo
            </Link>
          </div>
        </div>
      </Seccion>
    </>
  );
}
