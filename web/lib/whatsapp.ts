import { CLUB } from "./club";
import { pesos } from "./estado-stock";
import type { PedidoConfirmado } from "./tipos";

export function mensajePedido(p: PedidoConfirmado, nombre: string, nroSocio?: string) {
  const lineas = p.items.map(
    (i) =>
      `• ${i.cantidad}x ${i.producto} (${i.talle})${i.personalizacion ? ` — ${i.personalizacion}` : ""}: ${pesos(i.subtotal)}`,
  );
  return [
    `¡Hola Compañía Store! 💚 Soy ${nombre}.`,
    `Hice el pedido *${p.pedidoId}* en la web:`,
    "",
    ...lineas,
    "",
    `*Total: ${pesos(p.total)}*`,
    `Seña ${p.porcentajeSena}%: ${pesos(p.sena)}`,
    nroSocio ? `N° de socio: ${nroSocio}` : "",
    "",
    "Te adjunto el comprobante de la seña.",
  ]
    .filter((l, i, arr) => !(l === "" && arr[i - 1] === ""))
    .join("\n");
}

export function linkWhatsApp(texto: string) {
  return `https://wa.me/${CLUB.whatsappTienda}?text=${encodeURIComponent(texto)}`;
}
