import type { Metadata } from "next";
import { PageHero, Seccion } from "@/components/PageHero";
import { CLUB } from "@/lib/club";

export const metadata: Metadata = { title: "El club" };

const disciplinas = [
  {
    nombre: "Fútbol · Primera",
    texto: "Compite en el Torneo Local de la Liga de Salto.",
    href: CLUB.links.instagram,
  },
  {
    nombre: "Fútbol · Sub-23",
    texto: "El semillero que empuja a la Primera, también en el Torneo Local.",
    href: CLUB.links.instagram,
  },
  {
    nombre: "Juveniles",
    texto: "Divisiones formativas del club. Seguilos en @juveniles_cacg.",
    href: CLUB.links.juveniles,
  },
  {
    nombre: "Infantiles",
    texto: "Los más chicos dan sus primeros pasos con la verdiblanca. @infantilescacg",
    href: CLUB.links.infantiles,
  },
  {
    nombre: "Vóley",
    texto: "Equipos de vóley del club. Seguilos en @cacg.voley.",
    href: CLUB.links.voley,
  },
];

const instalaciones = [
  {
    nombre: "Sede social",
    texto:
      "Sobre calle Alvear, inaugurada en 1972: salón, gimnasio, vestuarios, biblioteca, teatro y canchas de bochas.",
  },
  {
    nombre: "Estadio",
    texto: "La cancha de fútbol del club, a pocas cuadras de la sede.",
  },
  {
    nombre: "Camping",
    texto:
      "Nuestra segunda casa. Sigue creciendo gracias al trabajo y la colaboración de socios y voluntarios.",
  },
  {
    nombre: "Compañía Store",
    texto: `${CLUB.tienda.direccion}. ${CLUB.tienda.horario}.`,
  },
];

export default function ClubPage() {
  return (
    <>
      <PageHero kicker="El club" titulo="Disciplinas e instalaciones">
        Fútbol, vóley y un lugar de encuentro para toda la familia en Salto.
      </PageHero>

      <Seccion titulo="Disciplinas">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {disciplinas.map((d) => (
            <a
              key={d.nombre}
              href={d.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl bg-white p-6 shadow-sm ring-1 ring-verde-100 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="font-display text-xl font-bold uppercase text-verde-900">{d.nombre}</h3>
              <p className="mt-1 text-sm text-tinta/75">{d.texto}</p>
              <span className="mt-3 inline-block text-sm font-semibold text-verde-500">Instagram →</span>
            </a>
          ))}
        </div>
      </Seccion>

      <section className="bg-white">
        <Seccion titulo="Instalaciones">
          <div className="grid gap-4 md:grid-cols-2">
            {instalaciones.map((i) => (
              <div key={i.nombre} className="rounded-2xl border-l-8 border-verde-700 bg-verde-100/50 p-6">
                <h3 className="font-display text-xl font-bold uppercase text-verde-900">{i.nombre}</h3>
                <p className="mt-1 text-tinta/80">{i.texto}</p>
              </div>
            ))}
          </div>
        </Seccion>
      </section>

      <Seccion titulo="Contacto">
        <div className="flex flex-wrap gap-3">
          <a
            href={`https://wa.me/${CLUB.whatsappTienda}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-verde-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-verde-700"
          >
            WhatsApp de la tienda
          </a>
          <a
            href={CLUB.links.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border-2 border-verde-800 px-5 py-2.5 text-sm font-semibold text-verde-800 hover:bg-verde-100"
          >
            Instagram @cacgsalto
          </a>
          <a
            href={CLUB.links.linktree}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border-2 border-verde-800 px-5 py-2.5 text-sm font-semibold text-verde-800 hover:bg-verde-100"
          >
            Todos los enlaces
          </a>
        </div>
      </Seccion>
    </>
  );
}
