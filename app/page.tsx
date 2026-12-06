import { Galeria } from "@/components/galeria/galeria";
import { Hero } from "@/components/hero";
import { PantallaBienvenida } from "@/components/pantalla-bienvenida";
import { SeccionFinal } from "@/components/seccion-final";
import { RECUERDOS_DESTACADOS, resolverContenido } from "@/lib/contenido";
import { getConfiguracion, getRecuerdos } from "@/lib/sanity/fetchers";

export default async function Home() {
  const [config, recuerdos] = await Promise.all([getConfiguracion(), getRecuerdos()]);
  const contenido = resolverContenido(config, recuerdos);

  return (
    <>
      <PantallaBienvenida
        textoPantallaBienvenida={contenido.textoBienvenida}
        {...contenido.bienvenida}
      />
      <main className="flex flex-1 flex-col overflow-x-clip">
        <Hero tituloPrincipal={contenido.tituloPrincipal} subtitulo={contenido.subtitulo} />
        <Galeria
          recuerdos={contenido.recuerdos}
          limite={RECUERDOS_DESTACADOS}
          enlaceGaleria
        />
        <SeccionFinal
          config={contenido.seccionFinal}
          placeholderImagen={contenido.placeholderImagenFinal}
        />
      </main>
    </>
  );
}