"use client";

import { useSyncExternalStore } from "react";
import type { PedidoConfirmado } from "./tipos";

/**
 * Último pedido confirmado, guardado en el navegador para que el comprador no pierda
 * el número de pedido ni los datos de la seña si recarga la página antes de avisar por WhatsApp.
 * Se descarta solo cuando vence el plazo de la seña.
 */
export type UltimoPedido = {
  pedido: PedidoConfirmado;
  nombre: string;
  nroSocio: string;
  /** Momento de la confirmación (ms desde epoch). */
  fecha: number;
};

const KEY = "cacg-ultimo-pedido-v1";
const listeners = new Set<() => void>();
let cache: UltimoPedido | null | undefined;

function vigente(u: UltimoPedido) {
  const horas = u.pedido.horasVencimiento || 24;
  return Date.now() - u.fecha < horas * 3600 * 1000;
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
  guardar(u: Omit<UltimoPedido, "fecha">) {
    cache = { ...u, fecha: Date.now() };
    try {
      window.localStorage.setItem(KEY, JSON.stringify(cache));
    } catch {
      // Sin almacenamiento (modo privado lleno, etc.): queda solo en memoria.
    }
    avisar();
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
