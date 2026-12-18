"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/** Instancia activa, para que otros componentes (la barra de navegación) puedan mover el scroll. */
let lenis: Lenis | null = null;

export function scrollArriba() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

/**
 * Desplazamiento con inercia en toda la página (rueda del mouse y trackpad).
 * En celulares se deja el scroll nativo, que ya es suave. Si la persona pidió
 * reducir el movimiento en su sistema, Lenis lo respeta solo.
 */
export function ScrollSuave() {
  useEffect(() => {
    lenis = new Lenis({
      autoRaf: true,
      lerp: 0.08,
      wheelMultiplier: 0.9,
      anchors: { offset: -72 },
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
