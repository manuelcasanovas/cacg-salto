/** Una fila de la pestaña Productos tal como la devuelve el Apps Script. */
export type FilaProducto = {
  sku: string;
  producto: string;
  slug: string;
  categoria: string;
  talle: string;
  precio: number;
  precioSocio: number;
  stock: number;
  aPedido: boolean;
  personalizable: boolean;
  imagenUrl: string;
  descripcion: string;
  orden: number;
};

export type Variante = {
  sku: string;
  talle: string;
  stock: number;
  aPedido: boolean;
};

/** Producto agrupado (todas las variantes/talles de un mismo slug). */
export type Producto = {
  slug: string;
  nombre: string;
  categoria: string;
  precio: number;
  precioSocio: number;
  descripcion: string;
  imagenes: string[];
  personalizable: boolean;
  orden: number;
  variantes: Variante[];
};

export type LineaPedido = {
  sku: string;
  producto: string;
  talle: string;
  personalizacion: string;
  cantidad: number;
  precioUnit: number;
  subtotal: number;
};

export type PedidoConfirmado = {
  ok: true;
  pedidoId: string;
  items: LineaPedido[];
  total: number;
  sena: number;
  porcentajeSena: number;
  esSocio: boolean;
  alias: string;
  cbu: string;
  titular: string;
  horasVencimiento: number;
  /** Clave del pedido para avisar el pago desde este navegador (falta en el modo demo antiguo). */
  claveWeb?: string;
};

/** Respuesta de /api/pedido/pago. */
export type PagoInformado = { ok: true; pedidoId: string; estado: string };

export type PedidoError = { ok: false; error: string };
