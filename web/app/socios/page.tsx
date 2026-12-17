import type { Metadata } from "next";
import { PageHero, Seccion } from "@/components/PageHero";
import { CLUB } from "@/lib/club";

export const metadata: Metadata = { title: "Socios" };

const pasos = [
  {
    n: "1",
    titulo: "Completá el formulario",
    texto: "Dejanos tus datos y la comisión te da de alta como socio.",
    href: CLUB.links.asociarse,
    cta: "Asociarme",
  },
  {
    n: "2",
    titulo: "Adherite al débito automático",
    texto: "Pagá la cuota todos los meses con Mercado Pago y olvidate de los vencimientos.",
    href: CLUB.links.debitoAutomatico,
    cta: "Adherir débito",
  },
  {
    n: "3",
    titulo: "Descargá la app",
    texto: "Tu carnet digital y el acceso al club desde el celular.",
    href: CLUB.links.appSocios,
    cta: "Ver en Google Play",
  },
];

const beneficios = [
  "Precio especial de socio en la indumentaria oficial de Compañía Store.",
  "Precios especiales en indumentaria para los deportistas del club.",
  "Acceso a las instalaciones y al camping del club.",
  "Ser parte de las decisiones y del crecimiento de Compañía.",
];

export default function SociosPage() {
  return (
    <>
      <PageHero kicker="Sumate" titulo="Quiero ser socio 💚">
        El club lo hacemos entre todos. Cada cuota se transforma en mejoras para la sede, el camping y nuestros
        deportistas.
      </PageHero>

      <Seccion titulo="Cómo asociarte">
        <div className="grid gap-5 md:grid-cols-3">
          {pasos.map((p) => (
            <div key={p.n} className="flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-verde-100">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-verde-950 font-display text-lg font-bold text-white">
                {p.n}
              </span>
              <h3 className="mt-4 font-display text-xl font-bold uppercase text-verde-950">{p.titulo}</h3>
              <p className="mt-1 flex-1 text-sm text-tinta/75">{p.texto}</p>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-block self-start rounded-full bg-verde-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-verde-escudo"
              >
                {p.cta} →
              </a>
            </div>
          ))}
        </div>
      </Seccion>

      <section className="bg-white">
        <Seccion titulo="Beneficios">
          <ul className="grid gap-3 md:grid-cols-2">
            {beneficios.map((b) => (
              <li key={b} className="flex gap-3 rounded-xl bg-verde-100/60 p-4">
                <span className="text-verde-500" aria-hidden>
                  ✔
                </span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-tinta/60">
            En la tienda online ingresá tu número de socio para ver el precio de socio. Se verifica que estés al día al
            confirmar la seña.
          </p>
        </Seccion>
      </section>
    </>
  );
}
