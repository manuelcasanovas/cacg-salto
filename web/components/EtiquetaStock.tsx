const estilos = {
  "a-pedido": ["bg-sky-100 text-sky-800", "A pedido"],
  agotado: ["bg-red-100 text-red-700", "Agotado"],
  ultimas: ["bg-amber-100 text-amber-800", "¡Últimas unidades!"],
  disponible: ["bg-verde-100 text-verde-800", "Disponible"],
} as const;

export function EtiquetaStock({ estado }: { estado: keyof typeof estilos }) {
  const [clase, texto] = estilos[estado];
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${clase}`}>{texto}</span>;
}
