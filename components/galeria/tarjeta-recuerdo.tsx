'use client'

import { useSyncExternalStore } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { sanityImageLoader } from '@/lib/sanity/image'
import type { RecuerdoViewModel } from '@/lib/sanity/types'
import { FotoPendiente } from './foto-pendiente'

export interface TarjetaRecuerdoProps {
  recuerdo: RecuerdoViewModel
  /** Called on activation; the element is passed so focus can return to it. */
  onOpen: (recuerdo: RecuerdoViewModel, trigger: HTMLButtonElement) => void
  /** Set true for above-the-fold cards; all others are lazy-loaded. */
  priority?: boolean
}

/** Proporcion de la foto, reservada de antemano para evitar saltos de layout (6.14). */
export const FOTO_ASPECT = '4 / 3'
const SIZES = '(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw'

const noopSubscribe = () => () => {}

/** Tarjeta estilo foto Polaroid: marco blanco, pie amplio con titulo y fecha manuscritos. */
export function TarjetaRecuerdo({ recuerdo, onOpen, priority = false }: TarjetaRecuerdoProps) {
  // useReducedMotion ya vale 	rue en el primer render del navegador, pero el servidor
  // no lo sabe. Durante la hidratacion se usa alse para que ambos HTML coincidan; justo
  // despues se aplica la preferencia real.
  const prefiereReducir = useReducedMotion()
  const hidratado = useSyncExternalStore(noopSubscribe, () => true, () => false)
  const reduceMotion = hidratado && prefiereReducir
  const { titulo, alt, imageUrl, rotationDeg, fechaFormateada } = recuerdo
  const hasTitle = typeof titulo === 'string' && titulo.trim() !== ''

  return (
    <motion.button
      type="button"
      onClick={(e) => onOpen(recuerdo, e.currentTarget)}
      aria-label={hasTitle ? `Abrir recuerdo: ${titulo}` : `Abrir recuerdo: ${alt}`}
      data-recuerdo-id={recuerdo.id}
      // Rotation is static and always applied, even with reduced motion (6.9, 14.5).
      style={{ rotate: rotationDeg }}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      // Con movimiento reducido la tarjeta aparece de inmediato, sin desplazamiento.
      animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px 20% 0px' }}
      // La foto se endereza al pasar el cursor o enfocar.
      whileHover={reduceMotion ? undefined : { rotate: 0, scale: 1.03 }}
      whileFocus={reduceMotion ? undefined : { rotate: 0, scale: 1.03 }}
      transition={{ duration: reduceMotion ? 0 : 0.25, ease: 'easeOut' }}
      className="relative block w-full cursor-pointer border border-amber-900/15 bg-[#FCF9F2] p-3 text-left shadow-[0_8px_24px_rgba(120,80,40,0.08)] transition-shadow hover:shadow-[0_14px_32px_rgba(120,80,40,0.16)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:p-4"
    >
      {/* Cinta decorativa */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-14 -translate-x-1/2 -rotate-2 bg-amber-200/65 shadow-sm sm:w-16"
      />
      <span
        className="relative block w-full overflow-hidden bg-stone-200/90"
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
      </span>
      {/* Pie amplio de la Polaroid; conserva su alto aunque no haya titulo. */}
      <span className="mt-3 block min-h-[3.75rem] text-center sm:min-h-[4.5rem]">
        {hasTitle ? (
          <span className="font-hand line-clamp-2 block text-2xl leading-tight text-ink sm:text-3xl">
            {titulo}
          </span>
        ) : null}
        {fechaFormateada ? (
          <span className="font-hand block truncate text-lg leading-tight text-ink-soft sm:text-xl">
            {fechaFormateada}
          </span>
        ) : null}
      </span>
    </motion.button>
  )
}

export default TarjetaRecuerdo