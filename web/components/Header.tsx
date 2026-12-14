import Link from "next/link";
import { NAV } from "@/lib/club";
import { Escudo } from "./Escudo";
import { CarritoBoton } from "./CarritoBoton";

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-verde-900 text-white shadow-md">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <Escudo className="h-11 w-11 shrink-0" />
          <span className="truncate font-display text-lg font-bold uppercase leading-tight">
            Compañía
            <span className="block text-xs font-normal tracking-[0.2em] text-verde-300">General · Salto</span>
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-6 text-sm font-medium md:flex" aria-label="Principal">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="transition hover:text-verde-300">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto md:ml-4">
          <CarritoBoton />
        </div>

        <details className="group relative md:hidden">
          <summary
            className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-md hover:bg-verde-800 [&::-webkit-details-marker]:hidden"
            aria-label="Abrir menú"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </summary>
          <nav
            className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg bg-white text-verde-900 shadow-xl"
            aria-label="Menú móvil"
          >
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="block px-4 py-3 font-medium hover:bg-verde-100">
                {n.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
      <div className="franjas h-1.5 opacity-90" aria-hidden />
    </header>
  );
}
