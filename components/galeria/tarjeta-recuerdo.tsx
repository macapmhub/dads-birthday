'use client'

import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { sanityImageLoader } from '@/lib/sanity/image'
import type { RecuerdoViewModel } from '@/lib/sanity/types'

export interface TarjetaRecuerdoProps {
  recuerdo: RecuerdoViewModel
  /** Called on activation; the element is passed so focus can return to it. */
  onOpen: (recuerdo: RecuerdoViewModel, trigger: HTMLButtonElement) => void
  /** Set true for above-the-fold cards; all others are lazy-loaded. */
  priority?: boolean
}

// Print-style photo aspect ratio reserved up front to avoid layout shift (6.14).
const ASPECT_RATIO = '4 / 5'
const SIZES = '(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw'

export function TarjetaRecuerdo({ recuerdo, onOpen, priority = false }: TarjetaRecuerdoProps) {
  const reduceMotion = useReducedMotion()
  const { titulo, alt, imageUrl, rotationDeg } = recuerdo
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
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      whileHover={reduceMotion ? undefined : { scale: 1.04 }}
      whileFocus={reduceMotion ? undefined : { scale: 1.04 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="block w-full cursor-pointer border-0 bg-white p-2 pb-3 text-left shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-500 sm:p-3 sm:pb-4"
    >
      <span
        className="relative block w-full overflow-hidden bg-neutral-200"
        style={{ aspectRatio: ASPECT_RATIO }}
      >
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
      </span>
      {hasTitle ? (
        <span className="mt-2 block truncate text-center text-sm text-neutral-700">
          {titulo}
        </span>
      ) : null}
    </motion.button>
  )
}

export default TarjetaRecuerdo
