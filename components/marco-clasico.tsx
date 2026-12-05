import type { ReactNode } from 'react'

/** Borde fino del paspartu alrededor de la fotografia. */
export const BISEL_FOTO = 'ring-1 ring-inset ring-[#B08D57]/50'

/** Realce de luz calida del cuadro cuando el contenedor padre (`group`) recibe hover o foco. */
const REALCE =
  'transition-[filter] duration-300 ' +
  'group-hover:[filter:drop-shadow(0_18px_28px_rgba(0,0,0,0.55))_drop-shadow(0_0_22px_rgba(223,194,141,0.4))] ' +
  'group-focus-visible:[filter:drop-shadow(0_18px_28px_rgba(0,0,0,0.55))_drop-shadow(0_0_22px_rgba(223,194,141,0.4))]'

/**
 * Marco artistico (clase `.marco-museo-ornamentado`, definida en globals.css) con paspartu
 * marfil interior. El marco se adapta a cualquier proporcion de foto sin deformar las esquinas.
 */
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
    <span className={`marco-museo-ornamentado block ${realce ? REALCE : ''} ${className}`}>
      <span className="block bg-[#F6F1E7] p-2 sm:p-3">{children}</span>
    </span>
  )
}
