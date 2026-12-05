import Image from 'next/image'
import { PortableText } from '@portabletext/react'
import { imageUrl } from '@/lib/sanity/image'
import type { ConfiguracionPagina } from '@/lib/sanity/types'
import { FotoPendiente } from '@/components/galeria/foto-pendiente'
import { portableTextComponents } from '@/components/portable-text-components'
import { BISEL_FOTO, MarcoClasico } from '@/components/marco-clasico'

export const FIRMA_FINAL_POR_DEFECTO = 'Con todo mi amor'

type Props = {
  config: Pick<
    ConfiguracionPagina,
    'tituloSeccionInferior' | 'textoSeccionInferior' | 'imagenSeccionInferior'
  >
  /** Dibuja un cuadro gris "Foto pendiente" si no hay imagen (solo para la maqueta de ejemplo). */
  placeholderImagen?: boolean
  /** Firma manuscrita al pie de la dedicatoria. */
  firma?: string
}

/** Final dedication section (Requirement 8). Server Component. */
export function SeccionFinal({
  config,
  placeholderImagen = false,
  firma = FIRMA_FINAL_POR_DEFECTO,
}: Props) {
  const { tituloSeccionInferior, textoSeccionInferior, imagenSeccionInferior } =
    config
  // 8.7: omit entirely when there is no text.
  if (!textoSeccionInferior || textoSeccionInferior.length === 0) return null

  const titulo = tituloSeccionInferior?.trim()
  const imagen = imagenSeccionInferior?.asset ? imagenSeccionInferior : undefined
  const alt =
    (imagen as { alt?: string } | undefined)?.alt || titulo || 'Imagen de la dedicatoria'

  // Dedicatoria curatorial: placa de papel marfil antiguo con firma manuscrita.
  const carta = (
    <div className="relative border border-[#B08D57]/40 bg-[#F6F1E7] p-6 text-[#29221C] shadow-xl sm:p-10">
      <span className="font-read mb-3 block text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#7A5B27]">
        Dedicatoria
      </span>
      {titulo ? (
        <h2 className="font-display mb-6 text-balance text-3xl italic leading-tight text-[#29221C] sm:text-4xl">
          {titulo}
        </h2>
      ) : null}
      <div className="font-read space-y-4 text-base leading-relaxed text-[#29221C] sm:text-lg">
        <PortableText value={textoSeccionInferior} components={portableTextComponents} />
      </div>
      <div className="mt-8 border-t border-[#B08D57]/40 pt-4 text-right">
        <span className="font-hand block text-3xl text-[#8C6B32] sm:text-4xl">{firma}</span>
      </div>
    </div>
  )

  // 8.6: no image -> single centered block, no empty space.
  if (!imagen && !placeholderImagen) {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
        {carta}
      </section>
    )
  }

  // 8.3 / 8.4: carta a la izquierda (7 col) y foto a la derecha (5 col) en escritorio;
  // en movil la carta va primero y la foto debajo.
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-7">{carta}</div>
        <div className="mx-auto w-full max-w-sm md:col-span-5 md:max-w-none">
          <MarcoClasico className="sm:p-4">
            <div
              className={`relative aspect-[3/4] w-full overflow-hidden bg-stone-200/90 ${BISEL_FOTO}`}
            >
              {imagen ? (
                <Image
                  src={imageUrl(imagen, { width: 1200 })}
                  alt={alt}
                  fill
                  sizes="(min-width: 768px) 40vw, 90vw"
                  className="object-cover"
                />
              ) : (
                <FotoPendiente />
              )}
            </div>
          </MarcoClasico>
        </div>
      </div>
    </section>
  )
}