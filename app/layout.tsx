import type { Metadata } from "next";
import { Caveat, Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import { cacheLife, cacheTag } from "next/cache";
import "./globals.css";
import { ReproductorProvider } from "@/components/reproductor/reproductor-provider";
import { ReproductorUI } from "@/components/reproductor/reproductor-ui";
import { client } from "@/lib/sanity/client";
import { cancionesQuery, TAGS } from "@/lib/sanity/queries";
import type { Cancion } from "@/lib/sanity/types";
import type { CSSProperties } from "react";
import { resolverApariencia } from "@/lib/apariencia";
import { FondoSala } from "@/components/fondo-sala";
import { getConfiguracion } from "@/lib/sanity/fetchers";

// Notas manuscritas breves y firmas.
const handwritten = Caveat({
  variable: "--font-handwritten",
  subsets: ["latin"],
  display: "swap",
});

// Textos largos y lectura comoda.
const reading = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

// Titulos principales.
const display = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "¡Feliz Cumpleaños Papá!",
  description: "Un regalo de cumpleaños lleno de recuerdos.",
  robots: { index: false, follow: false },
};

async function getCanciones(): Promise<Cancion[]> {
  "use cache";
  cacheLife({ revalidate: 60 }); // ISR: ver lib/sanity/fetchers.ts
  cacheTag(TAGS.canciones);
  try {
    return (await client.fetch<Cancion[]>(cancionesQuery)) ?? [];
  } catch {
    return [];
  }
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [songs, config] = await Promise.all([getCanciones(), getConfiguracion()]);
  // Fondo y marco editables desde /studio; sin ellos se usan los de por defecto (globals.css).
  const apariencia = resolverApariencia(config) as CSSProperties;
  return (
    <html
      lang="es"
      className={`${handwritten.variable} ${reading.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-clip" style={apariencia}>
        {/* Pared fija detras de todo: imagen de Sanity si hay, o la pared Burdeos por defecto. */}
        <FondoSala fondo={(apariencia as Record<string, string | undefined>)["--fondo-pared"]} />
        <ReproductorProvider songs={songs}>
          <ReproductorUI />
          {children}
        </ReproductorProvider>
      </body>
    </html>
  );
}