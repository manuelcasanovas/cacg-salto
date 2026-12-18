"use client";

import { useEffect, useRef, useState } from "react";
import { CLUB } from "@/lib/club";

const hitos = [
  {
    fecha: "1922",
    titulo: "Nace el club",
    texto:
      "Empleados del ferrocarril “F. C. Compañía General Buenos Aires” fundan el club el 2 de agosto. Primer presidente: Enrique Daubas.",
  },
  {
    fecha: "1923",
    titulo: "Del rojo al verde",
    texto: "Los primeros colores fueron rojo y blanco. A fines de 1923 llega el verde y blanco que nos identifica.",
  },
  {
    fecha: "1928",
    titulo: "Compañía General",
    texto: "Se suprime “Buenos Aires” del nombre. Ese año llega el Campeonato Primavera, invicto.",
  },
  {
    fecha: "1929 – 1939",
    titulo: "La década dorada",
    texto: "Siete títulos de Salto, el último invicto en 1939. El club ya sumaba 50 trofeos entre todas sus divisiones.",
  },
  {
    fecha: "1940s",
    titulo: "Fútbol, básquet y más",
    texto: "Campeón de Primera en 1947. Nacen el básquet, el ajedrez, el ciclismo y una biblioteca popular.",
  },
  {
    fecha: "1967 – 1972",
    titulo: "La sede propia",
    texto: "Piedra fundamental sobre calle Alvear en 1967, obra del arq. Miguel Lovisolo. Se inaugura en 1972.",
  },
  {
    fecha: "2022",
    titulo: "Centenario",
    texto: "Compañía cumple 100 años. ¡Campeón del Siglo!",
  },
];

// Línea de tiempo horizontal y compacta. Las tarjetas aparecen suavemente al
// entrar en la vista (ver .hito en globals.css).
export function Historia() {
  const pista = useRef<HTMLOListElement>(null);
  const [enInicio, setEnInicio] = useState(true);
  const [enFinal, setEnFinal] = useState(false);

  // Habilita o deshabilita cada flecha según dónde está la línea de tiempo.
  const actualizar = () => {
    const el = pista.current;
    if (!el) return;
    setEnInicio(el.scrollLeft <= 4);
    setEnFinal(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  };
  useEffect(() => {
    actualizar();
    window.addEventListener("resize", actualizar);
    return () => window.removeEventListener("resize", actualizar);
  }, []);

  // Cada clic avanza o retrocede exactamente un hito (ancho de tarjeta + separación).
  const mover = (dir: 1 | -1) => {
    const el = pista.current;
    const tarjeta = el?.querySelector("li");
    if (!el || !tarjeta) return;
    const paso = tarjeta.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || "0");
    el.scrollBy({ left: dir * paso, behavior: "smooth" });
  };

  return (
    <section id="historia" className="scroll-mt-20 bg-verde-950 py-14 text-white">
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-4">
        <div>
          <p className="font-display text-sm uppercase tracking-[0.3em] text-verde-300">#HistoriaLagarta</p>
          <h2 className="font-display text-2xl font-bold uppercase text-white md:text-3xl">Nuestra historia</h2>
        </div>
        <div className="flex shrink-0 gap-2">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => mover(d)}
              disabled={d < 0 ? enInicio : enFinal}
              aria-label={d < 0 ? "Ver hitos anteriores" : "Ver hitos siguientes"}
              className="grid h-10 w-10 place-items-center rounded-full border-2 border-white/80 text-white transition hover:bg-white hover:text-verde-950 disabled:pointer-events-none disabled:opacity-30"
            >
              {d < 0 ? "←" : "→"}
            </button>
          ))}
        </div>
      </div>

      <ol
        ref={pista}
        onScroll={actualizar}
        className="mx-auto mt-6 flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {hitos.map((h) => (
          <li key={h.titulo} className="hito relative w-64 shrink-0 snap-start pt-7">
            {/* Tramo de la línea y punto del hito */}
            <span className="absolute left-0 right-[-1rem] top-2.5 h-0.5 bg-verde-300" aria-hidden />
            <span
              className="absolute left-0 top-1 h-4 w-4 rounded-full border-[3px] border-verde-950 bg-verde-300"
              aria-hidden
            />
            <div className="h-full rounded-2xl bg-white p-5 shadow-lg shadow-black/20">
              <p className="font-display text-sm uppercase tracking-widest text-verde-500">{h.fecha}</p>
              <h3 className="font-display text-lg font-bold uppercase text-verde-950">{h.titulo}</h3>
              <p className="mt-1 text-sm text-tinta/75">{h.texto}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mx-auto mt-2 max-w-6xl px-4 text-sm text-white/75">
        ¿Querés saber más?{" "}
        <a
          href={CLUB.links.historiaLagarta}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-verde-300 underline-offset-2 hover:underline"
        >
          Leé la historia completa
        </a>{" "}
        o mirá las{" "}
        <a
          href={CLUB.links.fotosCentenario}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-verde-300 underline-offset-2 hover:underline"
        >
          fotos del centenario
        </a>
        .
      </p>
    </section>
  );
}
