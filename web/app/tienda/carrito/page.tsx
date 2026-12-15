import type { Metadata } from "next";
import { Suspense } from "react";
import { Carrito } from "@/components/Carrito";
import { getPorcentajeSena } from "@/lib/sheets";

export const metadata: Metadata = { title: "Carrito", robots: { index: false } };

async function CarritoConSena() {
  return <Carrito porcentajeSena={await getPorcentajeSena()} />;
}

export default function CarritoPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-verde-100" />}>
        <CarritoConSena />
      </Suspense>
    </div>
  );
}
