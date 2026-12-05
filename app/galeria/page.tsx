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
      <header className="mx-auto w-full max-w-6xl px-4 pb-4 pt-20 sm:px-6 sm:pt-24">
        <Link
          href="/"
          className="group inline-flex min-h-11 items-center gap-2 font-read text-sm font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <ArrowLeft
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-hover:-translate-x-1"
          />
          Volver al inicio
        </Link>
        <h1 className="font-display mt-4 text-balance text-3xl leading-tight text-ink sm:text-5xl">
          Todos nuestros recuerdos
        </h1>
        <div aria-hidden="true" className="mt-6 h-px w-24 bg-stone-300" />
      </header>
      <Galeria recuerdos={contenido.recuerdos} variante="completa" />
    </main>
  );
}