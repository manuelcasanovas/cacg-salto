import Link from "next/link";
import { NAV } from "@/lib/club";
import { BarraNav } from "./BarraNav";
import { Escudo } from "./Escudo";
import { CarritoBoton } from "./CarritoBoton";
import { MenuMovil } from "./MenuMovil";

export function Header() {
  return (
    <BarraNav>
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <Escudo className="h-11 w-11 shrink-0" />
          <span className="truncate font-display text-lg font-bold uppercase leading-tight">
            Compañía
            <span className="block text-xs font-normal tracking-[0.2em] text-verde-300">General · Salto</span>
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-7 text-sm font-medium md:flex" aria-label="Principal">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="relative py-1 text-white/75 transition-colors hover:text-white after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-white/80 after:transition-transform after:duration-300 hover:after:scale-x-100"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto md:ml-4">
          <CarritoBoton />
        </div>

        <MenuMovil />
      </div>
    </BarraNav>
  );
}
