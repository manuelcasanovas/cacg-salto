import Image from "next/image";
import Link from "next/link";

const fotos = [
  { src: "/store/camiseta-titular.webp", alt: "Camiseta titular verde" },
  { src: "/store/short-blanco.webp", alt: "Short blanco" },
  { src: "/store/musculosa.webp", alt: "Musculosa Compañía Store" },
  { src: "/store/camiseta-alternativa.webp", alt: "Camiseta alternativa azul" },
  { src: "/store/alfombra-escudo.webp", alt: "Alfombra con el escudo CACG" },
  { src: "/store/camiseta-espalda.webp", alt: "Espalda de la camiseta titular" },
  { src: "/store/short-verde.webp", alt: "Short verde" },
  { src: "/store/musculosas.webp", alt: "Musculosas verdes y blancas" },
];

/** Cinta de fotos de productos que corre despacio de forma continua. Se pausa al pasar el mouse. */
export function CintaProductos() {
  return (
    <Link
      href="/tienda"
      aria-label="Ver el catálogo de Compañía Store"
      className="group relative block overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]"
    >
      {/* La lista va duplicada: al llegar a -50% la segunda copia queda donde empezó la primera y el bucle no se nota */}
      <div className="cinta flex w-max gap-4 py-2 group-hover:[animation-play-state:paused]">
        {[...fotos, ...fotos].map((f, i) => (
          <div
            key={i}
            aria-hidden={i >= fotos.length}
            className="relative h-56 w-44 shrink-0 overflow-hidden rounded-2xl bg-verde-950 shadow-md ring-1 ring-black/5 md:h-72 md:w-56"
          >
            <Image
              src={f.src}
              alt={i >= fotos.length ? "" : f.alt}
              fill
              sizes="(min-width: 768px) 224px, 176px"
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          </div>
        ))}
      </div>
    </Link>
  );
}
