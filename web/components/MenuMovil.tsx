"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { NAV } from "@/lib/club";

/**
 * Menú desplegable para celulares. El header vive en el layout y no se vuelve a montar al navegar,
 * así que el <details> se cierra a mano: al cambiar de página, al tocar afuera y con Escape.
 */
export function MenuMovil() {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    ref.current?.removeAttribute("open");
  }, [pathname]);

  useEffect(() => {
    function cerrarSiAfuera(e: PointerEvent) {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) ref.current.removeAttribute("open");
    }
    function cerrarConEscape(e: KeyboardEvent) {
      if (e.key === "Escape" && ref.current?.open) {
        ref.current.removeAttribute("open");
        ref.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", cerrarSiAfuera);
    document.addEventListener("keydown", cerrarConEscape);
    return () => {
      document.removeEventListener("pointerdown", cerrarSiAfuera);
      document.removeEventListener("keydown", cerrarConEscape);
    };
  }, []);

  return (
    <details ref={ref} className="group relative md:hidden">
      <summary
        className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-md hover:bg-verde-escudo [&::-webkit-details-marker]:hidden"
        aria-label="Abrir menú"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </summary>
      <nav
        className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg bg-white text-verde-950 shadow-xl"
        aria-label="Menú móvil"
      >
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => ref.current?.removeAttribute("open")}
            aria-current={pathname === n.href ? "page" : undefined}
            className="block px-4 py-3 font-medium hover:bg-verde-100"
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </details>
  );
}
