import Link from "next/link";
import { CLUB, NAV } from "@/lib/club";
import { Escudo } from "./Escudo";

export function Footer() {
  return (
    <footer className="mt-auto bg-verde-950 text-verde-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-3">
        <div className="flex items-start gap-4">
          <Escudo className="h-16 w-16 shrink-0" />
          <div>
            <p className="font-display text-lg font-bold uppercase text-white">{CLUB.nombre}</p>
            <p className="text-sm text-verde-300">
              {CLUB.ciudad} · Desde 1922
            </p>
          </div>
        </div>

        <div>
          <p className="mb-3 font-display text-sm uppercase tracking-widest text-verde-300">Secciones</p>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="text-sm">
          <p className="mb-3 font-display uppercase tracking-widest text-verde-300">Seguinos</p>
          <ul className="space-y-2">
            <li>
              <a href={CLUB.links.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Instagram @cacgsalto
              </a>
            </li>
            <li>
              <a href={CLUB.links.instagramTienda} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Tienda @cacgstore
              </a>
            </li>
            <li>
              <a href={`https://wa.me/${CLUB.whatsappTienda}`} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                WhatsApp de la tienda
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-verde-escudo py-4 text-center text-xs text-verde-300">
        #cacgsalto · #daleverde 💚
      </div>
    </footer>
  );
}
