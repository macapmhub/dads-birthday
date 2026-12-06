import Image from 'next/image'
import { Heart } from 'lucide-react'
import { PortableText } from '@portabletext/react'
import type { PortableTextComponents } from '@portabletext/react'
import { imageUrl } from '@/lib/sanity/image'
import type { ConfiguracionPagina } from '@/lib/sanity/types'
import { FotoPendiente } from '@/components/galeria/foto-pendiente'
import { portableTextComponents } from '@/components/portable-text-components'
import { BISEL_FOTO, MarcoClasico } from '@/components/marco-clasico'
import { dimensiones } from '@/components/galeria/build-view-models'

export const FIRMA_FINAL_POR_DEFECTO = 'Con todo mi amor, tu hija'

// Emoji de corazon (❤ ❤️ ♥ 💓..💟): se reemplazan por el icono Heart de lucide-react.
const CORAZON = /[\u2764\u2665]\uFE0F?|[\u{1F493}-\u{1F49F}]\uFE0F?/gu
const ICONO_CORAZON = 'h-[0.85em] w-[0.85em] fill-current text-[#7C2D12]'

const Corazon = ({ className = '' }: { className?: string }) => (
  <Heart aria-hidden="true" className={`inline-block align-[-0.1em] ${ICONO_CORAZON} ${className}`} />
)

type Bloque = { _type: string; _key?: string; children?: { _type: string; _key?: string; text?: string; marks?: string[] }[] }

const textoDe = (b: Bloque) => (b.children ?? []).map((c) => c.text ?? '').join('')

/** Parte los textos que traen emoji de corazon para insertar un objeto inline `corazon` en su lugar. */
function reemplazarCorazones(bloques: Bloque[]): Bloque[] {
  return bloques.map((b) => {
    if (b._type !== 'block' || !b.children) return b
    const children = b.children.flatMap((c, ci) => {
      if (c._type !== 'span' || !c.text || !new RegExp(CORAZON.source, 'u').test(c.text)) return [c]
      const partes = c.text.split(CORAZON)
      return partes.flatMap((t, i) => {
        const out: NonNullable<Bloque['children']> = []
        if (t) out.push({ ...c, _key: `${c._key ?? ci}-t${i}`, text: t })
        if (i < partes.length - 1) out.push({ _type: 'corazon', _key: `${c._key ?? ci}-h${i}` })
        return out
      })
    })
    return { ...b, children }
  })
}

const componentesCarta: PortableTextComponents = {
  ...portableTextComponents,
  types: { corazon: () => <Corazon /> },
}

type Props = {
  config: Pick<
    ConfiguracionPagina,
    'tituloSeccionInferior' | 'textoSeccionInferior' | 'imagenSeccionInferior'
  >
  /** Dibuja un cuadro gris "Foto pendiente" si no hay imagen (solo para la maqueta de ejemplo). */
  placeholderImagen?: boolean
  /** Firma manuscrita al pie. Si falta: el cierre "Con todo mi amor..." del texto de Sanity, o uno por defecto. */
  firma?: string
}

/** Final dedication section (Requirement 8). Server Component. */
export function SeccionFinal({ config, placeholderImagen = false, firma }: Props) {
  const { tituloSeccionInferior, textoSeccionInferior, imagenSeccionInferior } =
    config
  // 8.7: omit entirely when there is no text.
  if (!textoSeccionInferior || textoSeccionInferior.length === 0) return null

  const titulo = tituloSeccionInferior?.trim()
  const imagen = imagenSeccionInferior?.asset ? imagenSeccionInferior : undefined
  const alt =
    (imagen as { alt?: string } | undefined)?.alt || titulo || 'Imagen de la dedicatoria'
  // Tamano real de la foto (del id del asset) para mostrarla entera, sin recorte.
  const dims = imagen ? dimensiones(imagen) : {}

  // El emoji de corazon del titulo se reemplaza por el icono Heart.
  const tituloLimpio = titulo ? titulo.replace(CORAZON, '').trim() : ''
  const tituloConCorazon = Boolean(titulo) && tituloLimpio !== titulo

  // Si el texto de Sanity ya termina con "Con todo mi amor...", ese cierre se muestra como
  // firma manuscrita (sin repetirlo). Si no, se usa `firma` o la firma por defecto.
  const bloques = textoSeccionInferior as unknown as Bloque[]
  const ultimo = bloques[bloques.length - 1]
  const cierre = ultimo && /^\s*con todo mi amor/i.test(textoDe(ultimo)) ? ultimo : null
  const cuerpo = reemplazarCorazones(cierre ? bloques.slice(0, -1) : bloques)
  const firmaTexto = firma ?? (cierre ? textoDe(cierre).trim() : FIRMA_FINAL_POR_DEFECTO)

  // Dedicatoria: carta clasica con sello de lacre (.carta-dedicatoria, border-image 9-slice).
  // Sin alturas fijas: el papel crece con el texto.
  const carta = (
    <div className="carta-dedicatoria relative text-[#2C221E]">
      {/* Margen superior: el sello ocupa la esquina izquierda y el titulo queda debajo de el. */}
      <span className="font-read mb-2 block text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#7A5B27]">
        Dedicatoria
      </span>
      {titulo ? (
        <h2 className="font-display mb-6 text-balance text-3xl italic leading-tight text-[#2C221E] sm:text-4xl">
          {tituloLimpio}
          {tituloConCorazon ? <Corazon className="ml-2" /> : null}
        </h2>
      ) : null}
      <div className="font-read space-y-4 text-base leading-relaxed text-[#2C221E] sm:text-lg">
        <PortableText value={cuerpo as never} components={componentesCarta} />
      </div>
      <div className="mt-8 text-center">
        <span className="font-hand block text-3xl leading-tight text-[#7C2D12] sm:text-4xl">
          {firmaTexto}
        </span>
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
          <MarcoClasico>
            {imagen ? (
              // Foto completa, con su proporcion original (horizontal o vertical), sin recortes.
              <Image
                src={imageUrl(imagen, { width: 1200 })}
                alt={alt}
                width={dims.imageWidth ?? 1200}
                height={dims.imageHeight ?? 900}
                sizes="(min-width: 768px) 40vw, 90vw"
                className="block h-auto w-full"
              />
            ) : (
              <div
                className={`relative aspect-[3/4] w-full overflow-hidden bg-stone-200/90 ${BISEL_FOTO}`}
              >
                <FotoPendiente />
              </div>
            )}
          </MarcoClasico>
        </div>
      </div>
    </section>
  )
}