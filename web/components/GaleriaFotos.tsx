"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { FotoProducto } from "./FotoProducto";

/**
 * Fotos de un producto: se pasan con las flechas, el teclado, las miniaturas
 * o deslizando con el dedo (scroll-snap horizontal).
 */
export function GaleriaFotos({ imagenes, nombre }: { imagenes: string[]; nombre: string }) {
  const [actual, setActual] = useState(0);
  const pista = useRef<HTMLDivElement>(null);
  const total = imagenes.length;

  if (total <= 1) {
    return (
      <div className="overflow-hidden rounded-2xl shadow-sm ring-1 ring-verde-100">
        <FotoProducto src={imagenes[0]} alt={nombre} prioridad sizes="(max-width: 768px) 100vw, 50vw" />
      </div>
    );
  }

  function ir(i: number) {
    const destino = (i + total) % total;
    const el = pista.current;
    if (el) el.scrollTo({ left: destino * el.clientWidth, behavior: "smooth" });
    setActual(destino);
  }

  function alDeslizar() {
    const el = pista.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== actual) setActual(i);
  }

  function teclas(e: KeyboardEvent) {
    if (e.key === "ArrowRight") ir(actual + 1);
    if (e.key === "ArrowLeft") ir(actual - 1);
  }

  const flecha =
    "absolute top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl font-bold text-verde-950 shadow-md ring-1 ring-verde-100 transition hover:bg-white";

  return (
    <div className="space-y-3">
      <div
        className="relative overflow-hidden rounded-2xl shadow-sm ring-1 ring-verde-100 outline-none focus-visible:ring-2 focus-visible:ring-verde-500"
        tabIndex={0}
        onKeyDown={teclas}
        role="region"
        aria-roledescription="carrusel"
        aria-label={`Fotos de ${nombre}`}
      >
        <div
          ref={pista}
          onScroll={alDeslizar}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {imagenes.map((src, i) => (
            <div key={src} className="w-full shrink-0 snap-center" aria-hidden={i !== actual}>
              <FotoProducto
                src={src}
                alt={`${nombre} — foto ${i + 1} de ${total}`}
                prioridad={i === 0}
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          ))}
        </div>
        <button type="button" onClick={() => ir(actual - 1)} className={`${flecha} left-3`} aria-label="Foto anterior">
          ‹
        </button>
        <button type="button" onClick={() => ir(actual + 1)} className={`${flecha} right-3`} aria-label="Foto siguiente">
          ›
        </button>
        <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white">
          {actual + 1} / {total}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {imagenes.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => ir(i)}
            aria-label={`Ver foto ${i + 1}`}
            aria-current={i === actual}
            className={`overflow-hidden rounded-lg ring-2 transition ${
              i === actual ? "ring-verde-950" : "ring-transparent opacity-70 hover:opacity-100"
            }`}
          >
            <FotoProducto compacto src={src} alt="" sizes="20vw" />
          </button>
        ))}
      </div>
    </div>
  );
}
