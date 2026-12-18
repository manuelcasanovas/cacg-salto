import Image, { type StaticImageData } from "next/image";
import { CLUB } from "@/lib/club";
import primera from "@/public/disciplinas/primera.webp";
import juveniles from "@/public/disciplinas/juveniles.webp";
import infantiles from "@/public/disciplinas/infantiles.webp";
import voley from "@/public/disciplinas/voley.webp";

type Disciplina = {
  nombre: string;
  texto: string;
  href: string;
  cuenta: string;
  foto: StaticImageData;
  /** Clases de la celda en la grilla (tamaño en el bento) */
  celda: string;
  /** Encuadre de la foto dentro de la tarjeta */
  encuadre: string;
  /** La foto es un logo: se muestra entero sobre fondo verde en vez de cubrir la tarjeta */
  esLogo?: boolean;
};

const disciplinas: Disciplina[] = [
  {
    nombre: "Primera y Sub-23",
    texto: "El fútbol mayor del club, en el Torneo Local de la Liga de Salto.",
    href: CLUB.links.instagram,
    cuenta: "@cacgsalto",
    foto: primera,
    celda: "md:row-span-2",
    encuadre: "object-[50%_75%]",
  },
  {
    nombre: "Juveniles",
    texto: "Las divisiones formativas que empujan desde abajo.",
    href: CLUB.links.juveniles,
    cuenta: "@juveniles_cacg",
    foto: juveniles,
    celda: "md:col-span-2",
    encuadre: "object-[50%_38%]",
  },
  {
    nombre: "Infantiles",
    texto: "Los más chicos dan sus primeros pasos con la verdiblanca.",
    href: CLUB.links.infantiles,
    cuenta: "@infantilescacg",
    foto: infantiles,
    celda: "",
    encuadre: "object-[50%_30%]",
  },
  {
    nombre: "Vóley",
    texto: "Compañía Vóley, los equipos de vóley del club.",
    href: CLUB.links.voley,
    cuenta: "@cacg.voley",
    foto: voley,
    celda: "",
    encuadre: "object-[50%_30%]",
  },
];

// Grilla "bento" de disciplinas: foto de fondo y, al pasar el mouse, el texto
// sube y aparece el enlace a Instagram (en pantallas táctiles se ve siempre).
export function Disciplinas() {
  return (
    <section id="disciplinas" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-12 pt-4">
      <h2 className="mb-6 font-display text-2xl font-bold uppercase text-verde-950 md:text-3xl">
        <span className="mr-3 inline-block h-6 w-1.5 translate-y-0.5 bg-verde-500 align-baseline" aria-hidden />
        Disciplinas
      </h2>

      <div className="grid auto-rows-[20rem] gap-4 md:auto-rows-[18rem] md:grid-cols-3">
        {disciplinas.map((d) => (
          <a
            key={d.nombre}
            href={d.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative isolate flex flex-col justify-end overflow-hidden rounded-2xl bg-verde-950 shadow-[0_0_0_1px_rgba(0,0,0,.04),0_2px_4px_rgba(0,0,0,.06),0_12px_24px_rgba(0,0,0,.08)] ${d.celda}`}
          >
            {d.esLogo ? (
              <div className="absolute inset-0 -z-10 grid place-items-center pb-24">
                <Image
                  src={d.foto}
                  alt=""
                  sizes="200px"
                  className="h-40 w-40 transition duration-500 group-hover:scale-105"
                />
              </div>
            ) : (
              <Image
                src={d.foto}
                alt=""
                fill
                placeholder="blur"
                sizes="(min-width: 768px) 66vw, 100vw"
                className={`-z-10 object-cover transition duration-500 group-hover:scale-105 ${d.encuadre}`}
              />
            )}
            {/* Degradé para que el texto se lea sobre la foto */}
            <div
              className="absolute inset-0 -z-10 bg-gradient-to-t from-verde-950/95 via-verde-950/35 to-transparent"
              aria-hidden
            />

            <div className="p-6 text-white transition duration-300 md:translate-y-8 md:group-hover:translate-y-0 md:group-focus-visible:translate-y-0">
              <h3 className="font-display text-2xl font-bold uppercase">{d.nombre}</h3>
              <p className="mt-1 max-w-md text-sm text-verde-100">{d.texto}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-verde-300 transition duration-300 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                Seguilos en {d.cuenta} <span className="transition group-hover:translate-x-1">→</span>
              </span>
            </div>
            <div className="pointer-events-none absolute inset-0 transition group-hover:bg-white/[0.04]" aria-hidden />
          </a>
        ))}
      </div>
    </section>
  );
}
