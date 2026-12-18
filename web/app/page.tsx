import Image from "next/image";
import Link from "next/link";
import { CintaProductos } from "@/components/CintaProductos";
import { Disciplinas } from "@/components/Disciplinas";
import { Escudo } from "@/components/Escudo";
import { Historia } from "@/components/Historia";
import { Lagarto } from "@/components/Lagarto";
import { Seccion } from "@/components/PageHero";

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
    href: "/#historia",
    titulo: "Más de 100 años",
    texto: "Desde los talleres del ferrocarril en 1922 hasta hoy. Conocé nuestra historia.",
  },
];

export default function Home() {
  return (
    <>
      <section className="relative flex min-h-svh flex-col overflow-hidden bg-verde-950 text-white">
        {/* Foto de la bandera del club a pantalla completa */}
        <Image src="/hero.webp" alt="" fill priority sizes="100vw" className="object-cover" />
        {/* Franjas verdes suaves por encima y un velo oscuro para que se lea el texto */}
        <div
          className="absolute inset-0 opacity-30"
          style={{ backgroundImage: "repeating-linear-gradient(90deg,var(--color-verde-escudo) 0 60px,transparent 60px 120px)" }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-verde-950/40 to-verde-950/80" aria-hidden />
        <div className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 pb-16 pt-28 md:grid-cols-[1fr_auto] md:pt-24">
          <div>
            <p className="font-display text-sm uppercase tracking-[0.3em] text-verde-300">Desde 1922</p>
            <h1 className="mt-6 -ml-[0.05em] font-display text-5xl font-bold uppercase leading-none md:text-7xl">
              Club Atlético
              <br />
              <span className="text-verde-300">Compañía</span> General
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/tienda"
                className="rounded-full border-2 border-white bg-white px-6 py-3 font-semibold text-verde-950 transition hover:bg-verde-100"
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
          {/* El drop-shadow va en el contenedor para que la sombra no gire con el escudo */}
          <div className="mx-auto drop-shadow-2xl">
            <Escudo
              preload
              sizes="(min-width: 768px) 288px, 224px"
              className="h-56 w-56 rounded-full ring-2 ring-white/20 animate-[spin_12s_linear_infinite] motion-reduce:animate-none md:h-72 md:w-72"
            />
          </div>
        </div>
        <div className="franjas relative h-2" aria-hidden />
      </section>

      <div className="relative isolate overflow-hidden py-12">
        {/* Silueta del lagarto, símbolo del club, como sombra de fondo */}
        <Lagarto className="pointer-events-none absolute left-1/2 top-1/2 -z-10 w-[190%] max-w-none -translate-x-1/2 -translate-y-[42%] rotate-[-90deg] md:rotate-[-6deg] text-verde-500 opacity-50 md:h-[115%] md:w-auto" />
      <section className="mx-auto max-w-6xl px-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accesos.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="group rounded-2xl border border-verde-100 bg-white/60 p-6 shadow-sm backdrop-blur-[1px] transition hover:-translate-y-1 hover:shadow-lg"
            >
              <h2 className="font-display text-xl font-bold uppercase text-verde-950">{a.titulo}</h2>
              <p className="mt-2 text-sm text-tinta/70">{a.texto}</p>
              <span className="mt-4 inline-block text-sm font-semibold text-verde-500 group-hover:translate-x-1 transition">
                Ver más →
              </span>
            </Link>
          ))}
        </div>
      </section>
      </div>

      <Disciplinas />

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 text-center sm:grid-cols-3">
          {[
            ["1922", "Año de fundación"],
            ["Verdiblanco", "Desde fines de 1923"],
            ["100+", "Años de historia"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="font-display text-5xl font-bold text-verde-950">{n}</p>
              <p className="mt-1 text-sm uppercase tracking-widest text-tinta/60">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <Historia />

      <Seccion>
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-verde-950 md:text-3xl">
              <span className="mr-3 inline-block h-6 w-1.5 translate-y-0.5 bg-verde-500 align-baseline" aria-hidden />
              Compañía Store
            </h2>
            <p className="mt-2 max-w-2xl text-lg text-tinta/80">
              La indumentaria oficial del club, ahora con pedidos online. Elegí tu talle, señá el 50% y retirá en la sede.
            </p>
          </div>
          <Link
            href="/tienda"
            className="inline-block shrink-0 self-start rounded-full bg-verde-950 px-6 py-3 font-semibold text-white transition hover:bg-verde-escudo md:self-auto"
          >
            Ver catálogo
          </Link>
        </div>
        <CintaProductos />
      </Seccion>
    </>
  );
}
