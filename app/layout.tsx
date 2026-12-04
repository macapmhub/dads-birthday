import type { Metadata } from "next";
import { Caveat, Lora } from "next/font/google";
import { cacheTag } from "next/cache";
import "./globals.css";
import { ReproductorProvider } from "@/components/reproductor/reproductor-provider";
import { ReproductorUI } from "@/components/reproductor/reproductor-ui";
import { client } from "@/lib/sanity/client";
import { cancionesQuery, TAGS } from "@/lib/sanity/queries";
import type { Cancion } from "@/lib/sanity/types";

const handwritten = Caveat({
  variable: "--font-handwritten",
  subsets: ["latin"],
  display: "swap",
});

const reading = Lora({
  variable: "--font-reading",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "¡Feliz Cumpleaños Papá!",
  description: "Un regalo de cumpleaños lleno de recuerdos.",
  robots: { index: false, follow: false },
};

async function getCanciones(): Promise<Cancion[]> {
  "use cache";
  cacheTag(TAGS.canciones);
  try {
    return (await client.fetch<Cancion[]>(cancionesQuery)) ?? [];
  } catch {
    return [];
  }
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const songs = await getCanciones();
  return (
    <html
      lang="es"
      className={`${handwritten.variable} ${reading.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ReproductorProvider songs={songs}>
          <ReproductorUI />
          {children}
        </ReproductorProvider>
      </body>
    </html>
  );
}

