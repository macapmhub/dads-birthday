import type { ReactNode } from 'react'

/**
 * Moldura de cuadro antiguo en CSS puro: borde bronce, aro oscuro exterior, filete dorado
 * y sombra interior (relieve) mas la sombra que proyecta sobre la pared.
 */
export const MARCO_CLASES =
  'border-[8px] border-[#8C6B32] ring-2 ring-[#4A3718] ' +
  'shadow-[0_14px_28px_rgba(0,0,0,0.45),inset_0_0_0_1px_#C5A059,inset_0_0_12px_rgba(74,55,24,0.55)]'

/** Realce de luz calida cuando el cuadro recibe el foco (hover / focus del grupo). */
export const MARCO_REALCE =
  'transition-shadow duration-300 group-hover:shadow-[0_18px_36px_rgba(0,0,0,0.5),0_0_36px_rgba(223,194,141,0.35),inset_0_0_0_1px_#DFC28D,inset_0_0_12px_rgba(74,55,24,0.45)] group-focus-visible:shadow-[0_18px_36px_rgba(0,0,0,0.5),0_0_36px_rgba(223,194,141,0.35),inset_0_0_0_1px_#DFC28D,inset_0_0_12px_rgba(74,55,24,0.45)]'

/** Borde fino del paspartu alrededor de la fotografia. */
export const BISEL_FOTO = 'ring-1 ring-inset ring-[#B08D57]/50'

export function MarcoClasico({
  children,
  className = '',
  realce = false,
}: {
  children: ReactNode
  className?: string
  /** Si el contenedor padre es un `group`, el marco se ilumina con hover/focus. */
  realce?: boolean
}) {
  return (
    <span
      className={`block bg-[#F6F1E7] p-3 ${MARCO_CLASES} ${realce ? MARCO_REALCE : ''} ${className}`}
    >
      {children}
    </span>
  )
}
