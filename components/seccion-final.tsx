import Image from 'next/image'
import { PortableText } from '@portabletext/react'
import { imageUrl } from '@/lib/sanity/image'
import type { ConfiguracionPagina } from '@/lib/sanity/types'
import { FotoPendiente } from '@/components/galeria/foto-pendiente'
import { portableTextComponents } from '@/components/portable-text-components'

type Props = {
  config: Pick<
    ConfiguracionPagina,
    'tituloSeccionInferior' | 'textoSeccionInferior' | 'imagenSeccionInferior'
  >
  /** Dibuja un cuadro gris "Foto pendiente" si no hay imagen (solo para la maqueta de ejemplo). */
  placeholderImagen?: boolean
}

/** Final dedication section (Requirement 8). Server Component. */
export function SeccionFinal({ config, placeholderImagen = false }: Props) {
  const { tituloSeccionInferior, textoSeccionInferior, imagenSeccionInferior } =
    config
  // 8.7: omit entirely when there is no text.
  if (!textoSeccionInferior || textoSeccionInferior.length === 0) return null

  const titulo = tituloSeccionInferior?.trim()
  const imagen = imagenSeccionInferior?.asset ? imagenSeccionInferior : undefined
  const alt =
    (imagen as { alt?: string } | undefined)?.alt || titulo || 'Imagen de la dedicatoria'

  // Carta: hoja de papel calido.
  const carta = (
    <div className="relative rounded-sm border border-amber-900/15 bg-[#FCF9F2] p-6 shadow-[0_8px_24px_rgba(120,80,40,0.08)] sm:p-10">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-8 h-5 w-16 -rotate-3 bg-amber-200/65 shadow-sm"
      />
      {titulo ? (
        <h2 className="font-display mb-6 text-balance text-3xl leading-tight text-ink sm:text-4xl">
          {titulo}
        </h2>
      ) : null}
      <div className="font-read space-y-4 text-base leading-relaxed text-ink sm:text-lg">
        <PortableText value={textoSeccionInferior} components={portableTextComponents} />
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
          <div className="rotate-1 border border-amber-900/15 bg-[#FCF9F2] p-3 pb-10 shadow-[0_8px_24px_rgba(120,80,40,0.08)] sm:p-4 sm:pb-12">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-200/90">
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
          </div>
        </div>
      </div>
    </section>
  )
}