'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Heart } from 'lucide-react'
import { useReproductor } from '@/components/reproductor/reproductor-provider'

export const CLAVE_YA_ENTRO = 'regalo:ya-entro'
export const TEXTO_ENTRADA_POR_DEFECTO = 'Abrir mi carta'
/** Fade-out duration; must stay within 300-800 ms (Req 1.4). */
export const DURACION_DESVANECIMIENTO_MS = 500

export interface PantallaBienvenidaProps {
  /** Texto del boton de entrada (viene de Sanity). */
  textoPantallaBienvenida?: string | null
  etiqueta?: string
  titulo?: string
  subtitulo?: string
  firma?: string
}

export const ETIQUETA_POR_DEFECTO = 'Un regalo hecho con cariño'
export const TITULO_POR_DEFECTO = 'Para el mejor Papá'
export const SUBTITULO_POR_DEFECTO =
  'Sube el volumen y tómate un momento para recorrer algunos de nuestros recuerdos favoritos.'
export const FIRMA_POR_DEFECTO = 'Con todo mi amor'

const listeners = new Set<() => void>()

function subscribe(callback: () => void): () => void {
  listeners.add(callback)
  window.addEventListener('storage', callback) // other tabs/windows (Req 1.9)
  return () => {
    listeners.delete(callback)
    window.removeEventListener('storage', callback)
  }
}

function leerYaEntro(): boolean {
  return false
  try {
    return window.localStorage.getItem(CLAVE_YA_ENTRO) === '1'
  } catch {
    return false // storage unavailable: treat as unset
  }
}

function guardarYaEntro(): void {
  try {
    window.localStorage.setItem(CLAVE_YA_ENTRO, '1')
  } catch {
    // ignore: the overlay is still dismissed through local state
  }
  listeners.forEach((l) => l())
}

// Server and hydration render treat the visitor as "not entered", so the overlay
// covers the page in the server HTML and no content flashes before it.
const getServerSnapshot = () => false

type Fase = 'activa' | 'saliendo' | 'cerrada'

export function PantallaBienvenida({
  textoPantallaBienvenida,
  etiqueta = ETIQUETA_POR_DEFECTO,
  titulo = TITULO_POR_DEFECTO,
  subtitulo = SUBTITULO_POR_DEFECTO,
  firma = FIRMA_POR_DEFECTO,
}: PantallaBienvenidaProps) {
  const { startFromWelcome } = useReproductor()
  const yaEntro = useSyncExternalStore(subscribe, leerYaEntro, getServerSnapshot)
  const [fase, setFase] = useState<Fase>('activa')
  const botonRef = useRef<HTMLButtonElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const visible = fase === 'saliendo' || (fase === 'activa' && !yaEntro)

  // Lock background scroll while visible (Req 1.6).
  useEffect(() => {
    if (!visible) return
    const html = document.documentElement
    const previo = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = previo
    }
  }, [visible])

  // Focus the entry button when the overlay is shown (Req 1.7).
  const mostrarActiva = fase === 'activa' && visible
  useEffect(() => {
    if (mostrarActiva) botonRef.current?.focus()
  }, [mostrarActiva])

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    [],
  )

  if (!visible) return null

  const saliendo = fase === 'saliendo'
  const texto = textoPantallaBienvenida?.trim() || TEXTO_ENTRADA_POR_DEFECTO

  function entrar() {
    if (fase !== 'activa') return
    setFase('saliendo')
    guardarYaEntro()
    startFromWelcome() // inside the user gesture (Req 3.3)
    timerRef.current = setTimeout(() => setFase('cerrada'), DURACION_DESVANECIMIENTO_MS)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bienvenida"
      className={`fixed inset-0 z-50 flex overflow-y-auto bg-paper p-4 transition-opacity ease-out ${
        saliendo ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ transitionDuration: `${DURACION_DESVANECIMIENTO_MS}ms` }}
    >
      {/* Sobre de carta; m-auto lo centra y evita recortes en pantallas bajas. */}
      <div className="relative m-auto w-full max-w-lg overflow-hidden rounded-sm border border-amber-900/15 bg-[#FCF9F2] text-center shadow-[0_12px_32px_rgba(120,80,40,0.18)]">
        {/* Solapa triangular con el sello de lacre en la punta */}
        <div aria-hidden="true" className="relative h-24 w-full sm:h-32">
          <svg
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <polygon points="0,0 100,0 50,40" fill="#EFE6D8" />
            <polyline
              points="0,0 50,40 100,0"
              fill="none"
              stroke="rgb(120 53 15 / 0.2)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span className="absolute bottom-0 left-1/2 flex h-14 w-14 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-[#9A3412] text-[#FCF9F2] shadow-md ring-4 ring-[#9A3412]/25">
            <Heart className="h-6 w-6" fill="currentColor" />
          </span>
        </div>

        <div className="px-6 pb-8 pt-12 sm:px-12 sm:pb-12">
          <p className="font-read text-xs font-medium uppercase tracking-[0.2em] text-ink-soft">
            {etiqueta}
          </p>
          <h2 className="font-display mt-3 text-balance text-3xl leading-tight text-ink sm:text-4xl">
            {titulo}
          </h2>
          <div aria-hidden="true" className="mx-auto my-5 h-px w-16 bg-amber-900/20" />
          <p className="font-read text-balance text-sm leading-relaxed text-ink-soft sm:text-base">
            {subtitulo}
          </p>
          <p className="font-hand mt-5 text-2xl text-amber-800 sm:text-3xl">{firma}</p>
          <button
            ref={botonRef}
            type="button"
            onClick={entrar}
            className="font-read mt-6 min-h-[48px] w-full max-w-full text-balance break-words rounded-full bg-[#9A3412] px-8 py-3.5 text-sm font-medium tracking-wide text-[#FCF9F2] shadow-sm transition-all hover:bg-[#7C2D12] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-amber-800 sm:w-auto sm:text-base"
          >
            {texto}
          </button>
        </div>
      </div>
    </div>
  )
}

export default PantallaBienvenida