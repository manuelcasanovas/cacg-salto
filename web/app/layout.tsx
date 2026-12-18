import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScrollSuave } from "@/components/ScrollSuave";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: {
    default: "Club Atlético Compañía General · Salto",
    template: "%s · Compañía General",
  },
  description:
    "Sitio oficial del Club Atlético Compañía General de Salto, Buenos Aires. Fundado en 1922. Historia, socios, disciplinas y tienda oficial.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${inter.variable} ${oswald.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <ScrollSuave />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
