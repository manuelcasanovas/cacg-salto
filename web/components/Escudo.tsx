import Image from "next/image";
import escudo from "@/public/escudo.png";

// Escudo oficial del club (recortado en círculo, fondo transparente).
// `sizes` debe aproximar el ancho mostrado, para no descargar más de lo necesario.
export function Escudo({
  className = "",
  sizes = "64px",
  preload = false,
}: {
  className?: string;
  sizes?: string;
  preload?: boolean;
}) {
  return (
    <Image
      src={escudo}
      alt="Escudo del Club Atlético Compañía General"
      className={className}
      sizes={sizes}
      preload={preload}
    />
  );
}
