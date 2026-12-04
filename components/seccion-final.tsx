import Image from 'next/image'
import { PortableText } from '@portabletext/react'
import { imageUrl } from '@/lib/sanity/image'
import type { ConfiguracionPagina } from '@/lib/sanity/types'

type Props = {
  config: Pick<
    ConfiguracionPagina,
    'tituloSeccionInferior' | 'textoSeccionInferior' | 'imagenSeccionInferior'
  >
}

/** Final dedication section (Requirement 8). Server Component. */
export function SeccionFinal({ config }: Props) {
  const { tituloSeccionInferior, textoSeccionInferior, imagenSeccionInferior } =
    config
  // 8.7: omit entirely when there is no text.
  if (!textoSeccionInferior || textoSeccionInferior.length === 0) return null

  const titulo = tituloSeccionInferior?.trim()
  const imagen = imagenSeccionInferior?.asset ? imagenSeccionInferior : undefined
  const alt =
    (imagen as { alt?: string } | undefined)?.alt || titulo || 'Imagen de la dedicatoria'

  const texto = (
    <div>
      {titulo ? (
        <h2 className="font-hand mb-6 text-4xl text-accent md:text-5xl">
          {titulo}
        </h2>
      ) : null}
      <div className="font-read space-y-4 text-lg leading-relaxed text-ink">
        <PortableText value={textoSeccionInferior} />
      </div>
    </div>
  )

  // 8.6: no image -> single centered block, no empty space.
  if (!imagen) {
    return (
      <section className="mx-auto max-w-2xl px-6 py-16 text-center">
        {texto}
      </section>
    )
  }

  // 8.3 / 8.4: text left, image right and slightly lower on desktop; stacked on mobile.
  return (
    <section className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-2 md:items-start">
      {texto}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm shadow-lg md:mt-16">
        <Image
          src={imageUrl(imagen, { width: 1200 })}
          alt={alt}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
    </section>
  )
}
