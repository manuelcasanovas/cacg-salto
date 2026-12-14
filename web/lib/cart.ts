"use client";

import { useSyncExternalStore } from "react";

export type ItemCarrito = {
  sku: string;
  slug: string;
  nombre: string;
  talle: string;
  cantidad: number;
  personalizacion?: string;
  precio: number;
  precioSocio: number;
  imagen?: string;
};

const KEY = "cacg-carrito-v1";
const listeners = new Set<() => void>();
const EMPTY: ItemCarrito[] = [];
let cache: ItemCarrito[] | null = null;

function leer(): ItemCarrito[] {
  if (typeof window === "undefined") return EMPTY;
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as ItemCarrito[]) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function guardar(items: ItemCarrito[]) {
  cache = items;
  window.localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCarrito() {
  return useSyncExternalStore(subscribe, leer, () => EMPTY);
}

function mismaLinea(a: ItemCarrito, b: Pick<ItemCarrito, "sku" | "personalizacion">) {
  return a.sku === b.sku && (a.personalizacion ?? "") === (b.personalizacion ?? "");
}

export const carrito = {
  agregar(item: ItemCarrito) {
    const items = leer();
    const existente = items.find((i) => mismaLinea(i, item));
    guardar(
      existente
        ? items.map((i) =>
            mismaLinea(i, item) ? { ...i, cantidad: Math.min(i.cantidad + item.cantidad, 20) } : i,
          )
        : [...items, item],
    );
  },
  cambiarCantidad(index: number, cantidad: number) {
    const items = leer();
    if (cantidad <= 0) {
      guardar(items.filter((_, i) => i !== index));
    } else {
      guardar(items.map((it, i) => (i === index ? { ...it, cantidad: Math.min(cantidad, 20) } : it)));
    }
  },
  quitar(index: number) {
    guardar(leer().filter((_, i) => i !== index));
  },
  vaciar() {
    guardar(EMPTY);
  },
};
