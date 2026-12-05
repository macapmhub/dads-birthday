import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Galeria } from "@/components/galeria/galeria";
import { resolverContenido } from "@/lib/contenido";
import { getConfiguracion, getRecuerdos } from "@/lib/sanity/fetchers";

export const metadata: Metadata = {
  title: "Galería de recuerdos",
  robots: { index: false, follow: false },
};

export default async function GaleriaPage() {
  const [config, recuerdos] = await Promise.all([getConfiguracion(), getRecuerdos()]);
  const contenido = resolverContenido(config, recuerdos);

  return (
    <main className="flex flex-1 flex-col overflow-x-clip">
      {/* Friso: moldura arquitectonica horizontal en lo alto de la pared. */}
      <div
        aria-hidden="true"
        className="h-3 w-full border-y border-[#4A3718] bg-gradient-to-b from-[#8C6B32] via-[#C5A059] to-[#4A3718] opacity-90 shadow-[0_6px_14px_rgba(0,0,0,0.45)] sm:h-4"
      />
      <header className="mx-auto w-full max-w-6xl px-4 pb-6 pt-16 sm:px-6 sm:pt-20">
        <Link
          href="/"
          className="group inline-flex min-h-11 items-center gap-2 font-read text-sm font-medium text-[#DFC28D] underline-offset-4 transition-colors hover:text-[#F5EFE6] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFC28D]"
        >
          <ArrowLeft
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-hover:-translate-x-1"
          />
          Volver a la sala principal
        </Link>
        <p className="font-read mt-6 text-xs font-medium uppercase tracking-[0.25em] text-[#DFC28D]">
          Colección Completa · Recuerdos en Exposición
        </p>
        <h1 className="font-display mt-3 text-balance text-3xl leading-tight text-[#F5EFE6] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:text-5xl">
          Catálogo de la exposición
        </h1>
        <div aria-hidden="true" className="mt-6 h-px w-28 bg-gradient-to-r from-[#B08D57] to-transparent" />
      </header>
      <Galeria recuerdos={contenido.recuerdos} variante="completa" />
    </main>
  );
}
