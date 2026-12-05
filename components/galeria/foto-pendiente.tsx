import { Camera } from 'lucide-react'

/**
 * Cuadro gris que ocupa el lugar de una foto sin cargar. Llena su contenedor,
 * asi que conserva exactamente las proporciones de la foto real.
 */
export function FotoPendiente() {
  return (
    <span className="flex h-full w-full flex-col items-center justify-center gap-2 border border-stone-300/70 bg-stone-200/90 text-stone-400">
      <Camera aria-hidden="true" strokeWidth={1.5} className="h-8 w-8 sm:h-10 sm:w-10" />
      <span className="font-read text-xs tracking-wide">Foto pendiente</span>
    </span>
  )
}

export default FotoPendiente