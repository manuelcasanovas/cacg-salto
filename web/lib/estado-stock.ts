// Utilidades sin dependencias de servidor: se usan tanto en server como en client components.

export function estadoStock(v: { stock: number; aPedido: boolean }) {
  if (v.aPedido) return "a-pedido" as const;
  if (v.stock <= 0) return "agotado" as const;
  if (v.stock <= 2) return "ultimas" as const;
  return "disponible" as const;
}

export const pesos = (n: number) =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);
