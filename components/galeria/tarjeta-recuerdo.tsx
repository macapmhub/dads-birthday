'use client'

import { useSyncExternalStore } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { MarcoClasico, BISEL_FOTO } from '@/components/marco-clasico'
import { sanityImageLoader } from '@/lib/sanity/image'
import type { RecuerdoViewModel } from '@/lib/sanity/types'
import { FotoPendiente } from './foto-pendiente'

export interface TarjetaRecuerdoProps {
  recuerdo: RecuerdoViewModel
  /** Called on activation; the element is passed so focus can return to it. */
  onOpen: (recuerdo: RecuerdoViewModel, trigger: HTMLButtonElement) => void
  /** Set true for above-the-fold cards; all others are lazy-loaded. */
  priority?: boolean
  /** Numero de catalogo (1, 2...). Si se indica, la cartela muestra "Obra N° 01". */
  numero?: number
}

/** Proporcion de la foto, reservada de antemano para evitar saltos de layout (6.14). */
export const FOTO_ASPECT = '4 / 3'
const SIZES = '(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw'

const noopSubscribe = () => () => {}

/** Cuadro de museo: marco dorado, paspartu marfil y cartela museografica debajo. */
export function TarjetaRecuerdo({ recuerdo, onOpen, priority = false, numero }: TarjetaRecuerdoProps) {
  // useReducedMotion ya vale true en el primer render del navegador, pero el servidor
  // no lo sabe. Durante la hidratacion se usa false para que ambos HTML coincidan; justo
  // despues se aplica la preferencia real.
  const prefiereReducir = useReducedMotion()
  const hidratado = useSyncExternalStore(noopSubscribe, () => true, () => false)
  const reduceMotion = hidratado && prefiereReducir
  const { titulo, alt, imageUrl, fechaFormateada } = recuerdo
  const hasTitle = typeof titulo === 'string' && titulo.trim() !== ''
  const etiquetaObra = numero !== undefined ? `Obra N° ${String(numero).padStart(2, '0')}` : null
  const hayCartela = hasTitle || Boolean(fechaFormateada) || etiquetaObra !== null

  return (
    <motion.button
      type="button"
      onClick={(e) => onOpen(recuerdo, e.currentTarget)}
      aria-label={hasTitle ? `Abrir recuerdo: ${titulo}` : `Abrir recuerdo: ${alt}`}
      data-recuerdo-id={recuerdo.id}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      // Con movimiento reducido el cuadro aparece de inmediato, sin desplazamiento.
      animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px 20% 0px' }}
      whileHover={reduceMotion ? undefined : { scale: 1.02 }}
      whileFocus={reduceMotion ? undefined : { scale: 1.02 }}
      transition={{ duration: reduceMotion ? 0 : 0.25, ease: 'easeOut' }}
      className="group relative block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#DFC28D]"
    >
      <MarcoClasico realce>
        <span
          className={`relative block w-full overflow-hidden bg-stone-200/90 ${BISEL_FOTO}`}
          style={{ aspectRatio: FOTO_ASPECT }}
        >
          {imageUrl ? (
            <Image
              loader={sanityImageLoader}
              src={imageUrl}
              alt={alt}
              fill
              sizes={SIZES}
              loading={priority ? 'eager' : 'lazy'}
              priority={priority}
              className="object-cover"
            />
          ) : (
            <FotoPendiente />
          )}
          {/* Brillo suave de luz puntual sobre el cuadro */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_0%,rgba(255,236,200,0.18),transparent_60%)] opacity-70 transition-opacity duration-300 group-hover:opacity-100"
          />
        </span>
      </MarcoClasico>

      {/* Cartela museografica colgada en la pared, bajo el cuadro. */}
      {hayCartela ? (
        <span className="mx-auto mt-5 block w-fit min-w-[55%] max-w-[92%] drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]">
          <span className="cartela-museo">
            <span className="cartela-museo__interior text-[#29221C]">
              {etiquetaObra ? (
                <span className="font-read block text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#7A5B27]">
                  {etiquetaObra}
                </span>
              ) : null}
              {hasTitle ? (
                <span className="font-read line-clamp-2 block text-sm font-medium leading-snug sm:text-base">
                  {titulo}
                </span>
              ) : null}
              {fechaFormateada ? (
                <span className="font-read block truncate text-xs tracking-wide text-[#5C4D3C] sm:text-sm">
                  {fechaFormateada}
                </span>
              ) : null}
            </span>
          </span>
        </span>
      ) : null}
    </motion.button>
  )
}

export default TarjetaRecuerdo
