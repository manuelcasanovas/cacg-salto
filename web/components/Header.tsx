import Link from "next/link";
import { NAV } from "@/lib/club";
import { Escudo } from "./Escudo";
import { CarritoBoton } from "./CarritoBoton";
import { MenuMovil } from "./MenuMovil";

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-verde-950 text-white shadow-md">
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

        <MenuMovil />
      </div>
      <div className="franjas h-1.5 opacity-90" aria-hidden />
    </header>
  );
}
