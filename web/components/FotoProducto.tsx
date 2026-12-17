import Image from "next/image";
import { Escudo } from "./Escudo";

/** Foto del producto o, si todavía no tiene, un placeholder con el escudo. */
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
    <div className="relative aspect-square w-full overflow-hidden bg-white">
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" priority={prioridad} />
    </div>
  );
}
