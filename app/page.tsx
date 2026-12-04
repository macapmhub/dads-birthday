import { cacheTag } from "next/cache";
import { Galeria } from "@/components/galeria/galeria";
import { Hero } from "@/components/hero";
import { PantallaBienvenida } from "@/components/pantalla-bienvenida";
import { SeccionFinal } from "@/components/seccion-final";
import { client } from "@/lib/sanity/client";
import { configuracionPaginaQuery, recuerdosQuery, TAGS } from "@/lib/sanity/queries";
import type { ConfiguracionPagina, Recuerdo } from "@/lib/sanity/types";

async function getConfiguracion(): Promise<ConfiguracionPagina | null> {
  "use cache";
  cacheTag(TAGS.pagina);
  try {
    return (await client.fetch<ConfiguracionPagina | null>(configuracionPaginaQuery)) ?? null;
  } catch {
    return null;
  }
}

async function getRecuerdos(): Promise<Recuerdo[]> {
  "use cache";
  cacheTag(TAGS.recuerdos);
  try {
    return (await client.fetch<Recuerdo[]>(recuerdosQuery)) ?? [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const [config, recuerdos] = await Promise.all([getConfiguracion(), getRecuerdos()]);

  return (
    <>
      <PantallaBienvenida textoPantallaBienvenida={config?.textoPantallaBienvenida} />
      <main className="flex flex-1 flex-col bg-paper">
        <Hero tituloPrincipal={config?.tituloPrincipal} subtitulo={config?.subtitulo} />
        <Galeria recuerdos={recuerdos} />
        <SeccionFinal config={config ?? {}} />
      </main>
    </>
  );
}
