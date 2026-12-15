"use client";

import { useSyncExternalStore } from "react";
import type { PedidoConfirmado } from "./tipos";

/**
 * Último pedido confirmado, guardado en el navegador para que el comprador no pierda
 * el número de pedido ni los datos de la seña si recarga la página antes de avisar por WhatsApp.
 * Se descarta solo cuando vence el plazo de la seña, o unos días después si ya avisó el pago.
 */
export type UltimoPedido = {
  pedido: PedidoConfirmado;
  nombre: string;
  nroSocio: string;
  /** Momento de la confirmación (ms desde epoch). */
  fecha: number;
  /** Momento en que avisó desde la web que transfirió la seña. */
  pagoInformado?: number;
};

/** Con el pago avisado, el pedido ya no vence: los datos se guardan unos días para consultarlos. */
const DIAS_CON_PAGO = 7;

/** Momento en que vence el plazo para avisar la seña (ms desde epoch). */
export function venceEl(u: UltimoPedido) {
  return u.fecha + (u.pedido.horasVencimiento || 3) * 3600 * 1000;
}

const KEY = "cacg-ultimo-pedido-v1";
const listeners = new Set<() => void>();
let cache: UltimoPedido | null | undefined;

function vigente(u: UltimoPedido) {
  if (u.pagoInformado) return Date.now() - u.pagoInformado < DIAS_CON_PAGO * 24 * 3600 * 1000;
  // Un rato de gracia después del vencimiento, para que vea el aviso de pedido vencido.
  return Date.now() < venceEl(u) + 12 * 3600 * 1000;
}

function escribir(u: UltimoPedido) {
  cache = u;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(u));
  } catch {
    // Sin almacenamiento (modo privado lleno, etc.): queda solo en memoria.
  }
  avisar();
}

function leer(): UltimoPedido | null {
  if (typeof window === "undefined") return null;
  if (cache !== undefined) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const u = raw ? (JSON.parse(raw) as UltimoPedido) : null;
    cache = u && u.pedido?.pedidoId && vigente(u) ? u : null;
    if (!cache && raw) window.localStorage.removeItem(KEY);
  } catch {
    cache = null;
  }
  return cache;
}

function avisar() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = undefined;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useUltimoPedido() {
  return useSyncExternalStore(subscribe, leer, () => null);
}

export const ultimoPedido = {
  guardar(u: Omit<UltimoPedido, "fecha" | "pagoInformado">) {
    escribir({ ...u, fecha: Date.now() });
  },
  marcarPagoInformado() {
    const u = leer();
    if (u && !u.pagoInformado) escribir({ ...u, pagoInformado: Date.now() });
  },
  borrar() {
    cache = null;
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      // nada
    }
    avisar();
  },
};
