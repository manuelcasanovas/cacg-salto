"use client";

import Image from "next/image";
import { useState } from "react";
import { Escudo } from "./Escudo";

/**
 * Foto del producto o, si todavía no tiene, un placeholder con el escudo.
 * Mientras la foto carga se ve un brillo que recorre el recuadro; al llegar,
 * aparece suavemente (de desenfocada a nítida) en vez de saltar de golpe.
 */
export function FotoProducto({
  src,
  alt,
  prioridad = false,
  sizes = "(max-width: 768px) 100vw, 33vw",
  compacto = false,
}: {
  src?: string;
  alt: string;
  prioridad?: boolean;
  sizes?: string;
  compacto?: boolean;
}) {
  const [cargada, setCargada] = useState(false);

  if (!src) {
    return (
      <div className="relative grid aspect-square w-full place-items-center overflow-hidden bg-verde-950">
        <div
          className="absolute inset-0"
          style={{ backgroundImage: "repeating-linear-gradient(90deg,var(--color-verde-escudo) 0 30px,transparent 30px 60px)" }}
          aria-hidden
        />
        <Escudo sizes="200px" className="relative h-1/2 w-1/2 opacity-90" />
        {!compacto && (
          <span className="absolute bottom-3 text-xs uppercase tracking-widest text-verde-300">Foto próximamente</span>
        )}
      </div>
    );
  }
  return (
    <div className={`relative aspect-square w-full overflow-hidden bg-verde-100 ${cargada ? "" : "cargando-foto"}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={prioridad}
        onLoad={() => setCargada(true)}
        onError={() => setCargada(true)}
        className={`object-cover transition-[opacity,filter,transform] duration-700 ease-out motion-reduce:transition-none ${
          cargada ? "scale-100 opacity-100 blur-0" : "scale-[1.03] opacity-0 blur-md"
        }`}
      />
    </div>
  );
}
