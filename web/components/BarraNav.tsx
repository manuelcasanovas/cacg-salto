"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { scrollArriba } from "./ScrollSuave";

/** Páginas que empiezan con un hero oscuro: ahí la barra arranca transparente, encima de la foto. */
const CON_HERO = ["/", "/tienda", "/socios"];

/**
 * Contenedor del header. Va fijo arriba: transparente sobre el hero y, al bajar
 * (o en páginas de fondo claro), con fondo verde oscuro para que se lean las letras.
 * Abajo tiene una línea fina que marca cuánto se avanzó en la página.
 */
export function BarraNav({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [bajo, setBajo] = useState(false);
  const progreso = useRef<HTMLDivElement>(null);
  const volviendo = useRef(false);
  const sobreHero = CON_HERO.includes(pathname);

  useEffect(() => {
    let cuadro = 0;
    const revisar = () => {
      cancelAnimationFrame(cuadro);
      cuadro = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const avance = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
        if (progreso.current) progreso.current.style.transform = `scaleX(${avance})`;
        setBajo(window.scrollY > 24);
      });
    };
    const alVolver = () => {
      volviendo.current = true;
    };
    revisar();
    window.addEventListener("scroll", revisar, { passive: true });
    window.addEventListener("resize", revisar);
    window.addEventListener("popstate", alVolver);
    return () => {
      cancelAnimationFrame(cuadro);
      window.removeEventListener("scroll", revisar);
      window.removeEventListener("resize", revisar);
      window.removeEventListener("popstate", alVolver);
    };
  }, []);

  // Al entrar a otra página se arranca arriba de todo, sin animación. Next a veces
  // posiciona la página nueva en una sección del medio (por ejemplo, en la tienda).
  // Con Atrás/Adelante se respeta la posición que guarda el navegador.
  const primera = useRef(true);
  useLayoutEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    if (volviendo.current) {
      volviendo.current = false;
      return;
    }
    if (window.location.hash) return;
    scrollArriba();
    const cuadro = requestAnimationFrame(scrollArriba);
    return () => cancelAnimationFrame(cuadro);
  }, [pathname]);

  const transparente = sobreHero && !bajo;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 text-white transition-colors duration-300 ${
          transparente ? "bg-transparent" : "bg-verde-950/90 shadow-md backdrop-blur-md"
        }`}
      >
        {children}
        <div
          ref={progreso}
          className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-white shadow-[0_0_6px_rgba(255,255,255,0.7)]"
          style={{ transform: "scaleX(0)" }}
          aria-hidden
        />
      </header>
      {/* En páginas sin hero, el contenido arranca debajo de la barra fija */}
      {!sobreHero && <div className="h-[68px]" aria-hidden />}
    </>
  );
}
