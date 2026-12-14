/**
 * Convierte un link de "Compartir" de Google Drive en una URL que funciona
 * dentro de <img>. Cualquier otra URL se devuelve sin cambios.
 *
 *   https://drive.google.com/file/d/ID/view?usp=sharing
 *   https://drive.google.com/open?id=ID
 *   https://drive.google.com/uc?id=ID&export=download
 *     -> https://drive.google.com/thumbnail?id=ID&sz=w1200
 */
export function urlImagen(url: string, ancho = 1200): string {
  const limpio = url.trim();
  if (!limpio) return "";
  const id =
    limpio.match(/drive\.google\.com\/file\/d\/([\w-]+)/)?.[1] ??
    (limpio.includes("drive.google.com") ? limpio.match(/[?&]id=([\w-]+)/)?.[1] : undefined);
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w${ancho}` : limpio;
}

/** Una celda puede tener varias fotos separadas por coma o salto de línea. */
export function listaImagenes(celda: string): string[] {
  return celda
    .split(/[,\n]/)
    .map((u) => urlImagen(u))
    .filter(Boolean);
}
