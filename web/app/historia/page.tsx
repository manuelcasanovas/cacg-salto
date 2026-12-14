import type { Metadata } from "next";
import { PageHero, Seccion } from "@/components/PageHero";
import { CLUB } from "@/lib/club";

export const metadata: Metadata = { title: "Historia" };

const hitos = [
  {
    fecha: "2 de agosto de 1922",
    titulo: "Nace el club",
    texto:
      "Empleados de la estación local del ferrocarril “F. C. Compañía General Buenos Aires” fundan el Club Atlético Compañía General Buenos Aires. Primer presidente: Enrique Daubas.",
  },
  {
    fecha: "1923",
    titulo: "Del rojo al verde",
    texto:
      "Los primeros colores fueron rojo y blanco a rayas verticales. A fines de 1923 el club adopta el verde y blanco que lo identifica hasta hoy.",
  },
  {
    fecha: "1928",
    titulo: "Compañía General",
    texto:
      "Se suprime “Buenos Aires” del nombre y queda Club Atlético Compañía General. Ese mismo año llega el Campeonato Primavera, invicto.",
  },
  {
    fecha: "1929 – 1939",
    titulo: "La década dorada",
    texto:
      "Campeón de Salto en 1929, 1931, 1934, 1935, 1936, 1937 y 1939 (invicto), además del Primavera 1933. Para 1939 el club ya sumaba 50 trofeos entre todas sus divisiones.",
  },
  {
    fecha: "1940s",
    titulo: "Fútbol, básquet y más",
    texto:
      "Títulos en Primera (1947) y en divisiones inferiores. Nace el básquet (1943), y el club suma ajedrez, ciclismo y una biblioteca popular.",
  },
  {
    fecha: "1967 – 1972",
    titulo: "La sede propia",
    texto:
      "El 2 de diciembre de 1967 se coloca la piedra fundamental de la sede sobre calle Alvear, proyectada por el arquitecto Miguel Lovisolo, ex jugador de inferiores. Se inaugura el 4 de noviembre de 1972.",
  },
  {
    fecha: "2022",
    titulo: "Centenario",
    texto: "Compañía cumple 100 años. ¡Campeón del Siglo!",
  },
];

const figuras = [
  { nombre: "Enrique García", texto: "Autor del “gol más rápido de Salto”, el 18 de octubre de 1942." },
  { nombre: "Raúl “Ñato” Conti", texto: "Surgido de la cantera del club, llegó a la reserva de River Plate." },
  { nombre: "Guillermo Cepeda", texto: "Mediocampista y también campeón de ajedrez del club." },
  { nombre: "Abel Marchisio", texto: "55 goles en el campeonato de 6.ª división de 1945." },
];

export default function HistoriaPage() {
  return (
    <>
      <PageHero kicker="#HistoriaLagarta" titulo="Más de un siglo verdiblanco">
        Nacimos entre vías y talleres del ferrocarril. Crecimos con el pueblo.
      </PageHero>

      <Seccion titulo="Línea de tiempo">
        <ol className="relative space-y-8 border-l-4 border-verde-300 pl-8">
          {hitos.map((h) => (
            <li key={h.titulo} className="relative">
              <span
                className="absolute -left-[42px] top-1 h-5 w-5 rounded-full border-4 border-crema bg-verde-700"
                aria-hidden
              />
              <p className="font-display text-sm uppercase tracking-widest text-verde-500">{h.fecha}</p>
              <h3 className="font-display text-xl font-bold uppercase text-verde-900">{h.titulo}</h3>
              <p className="mt-1 max-w-3xl text-tinta/80">{h.texto}</p>
            </li>
          ))}
        </ol>
      </Seccion>

      <section className="bg-white">
        <Seccion titulo="Figuras de nuestra historia">
          <div className="grid gap-4 sm:grid-cols-2">
            {figuras.map((f) => (
              <div key={f.nombre} className="rounded-xl border border-verde-100 p-5">
                <p className="font-display text-lg font-bold uppercase text-verde-800">{f.nombre}</p>
                <p className="text-sm text-tinta/75">{f.texto}</p>
              </div>
            ))}
          </div>
        </Seccion>
      </section>

      <Seccion titulo="Comisión fundadora (1922)">
        <p className="max-w-3xl text-tinta/80">
          Presidente Enrique Daubas · Secretario F. Fretes · Prosecretario J. Posca · Tesorero S. Grillo · Protesorero
          S. Reynoso · Vocales M. Di Santo, I. Álvarez y J. Telechea · Capitán del equipo J. Cañete.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={CLUB.links.historiaLagarta}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-verde-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-verde-700"
          >
            Leer #HistoriaLagarta, por Aldo Compeano
          </a>
          <a
            href={CLUB.links.fotosCentenario}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border-2 border-verde-800 px-5 py-2.5 text-sm font-semibold text-verde-800 hover:bg-verde-100"
          >
            Fotos de la fiesta del centenario
          </a>
          <a
            href={CLUB.links.subirFotos}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border-2 border-verde-800 px-5 py-2.5 text-sm font-semibold text-verde-800 hover:bg-verde-100"
          >
            Compartí tus fotos de Compañía
          </a>
        </div>
      </Seccion>
    </>
  );
}
