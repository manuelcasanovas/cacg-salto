import type { Metadata } from "next";
import { Carrito } from "@/components/Carrito";

export const metadata: Metadata = { title: "Carrito", robots: { index: false } };

export default function CarritoPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Carrito />
    </div>
  );
}
