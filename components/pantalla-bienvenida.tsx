'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Heart, Sparkles } from 'lucide-react'
import { useReproductor } from '@/components/reproductor/reproductor-provider'

export const TEXTO_ENTRADA_POR_DEFECTO = 'Entrar a la galería'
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

export const ETIQUETA_POR_DEFECTO = 'Exposición Privada · En honor a Papá'
export const TITULO_POR_DEFECTO = 'Para el mejor Papá'
export const SUBTITULO_POR_DEFECTO =
  'Esta sala se preparó solo para ti. Sube el volumen y recorre, cuadro por cuadro, nuestros recuerdos favoritos.'
export const FIRMA_POR_DEFECTO = 'Con todo mi amor'

// La bienvenida sale en cada visita (cada vez que se carga o recarga el sitio). Que ya entraste
// se recuerda solo en memoria: al ir a /galeria y volver con el enlace no reaparece, pero al
// recargar o abrir el sitio de nuevo sí. No se guarda nada en el navegador.
let yaEntroEnEstaVisita = false
const listeners = new Set<() => void>()

function subscribe(callback: () => void): () => void {
  listeners.add(callback)
  return () => {
    listeners.delete(callback)
  }
}

function leerYaEntro(): boolean {
  return yaEntroEnEstaVisita
}

function guardarYaEntro(): void {
  yaEntroEnEstaVisita = true
  listeners.forEach((l) => l())
}

/** Simula una visita nueva (recarga). Solo para pruebas. */
export function reiniciarVisita(): void {
  yaEntroEnEstaVisita = false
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
      className={`fixed inset-0 z-50 flex overflow-y-auto bg-[#1B0A0D]/95 p-4 backdrop-blur-sm transition-opacity ease-out ${
        saliendo ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ transitionDuration: `${DURACION_DESVANECIMIENTO_MS}ms` }}
    >
      {/* Invitacion impresa en papel algodon; m-auto la centra y evita recortes en pantallas bajas. */}
      <div className="relative m-auto w-full max-w-lg bg-[#F6F1E7] p-2.5 text-center shadow-[0_24px_60px_rgba(0,0,0,0.6)] ring-1 ring-inset ring-[#B08D57]/50 sm:p-3">
        {/* Segundo filete dorado: doble marco fino */}
        <div className="border border-[#B08D57]/50 px-6 pb-8 pt-9 sm:px-12 sm:pb-12 sm:pt-12">
          <span
            aria-hidden="true"
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#B08D57]/60 bg-[#F6F1E7] text-[#8C6B32] shadow-sm"
          >
            <Heart className="h-6 w-6" strokeWidth={1.5} />
          </span>
          <p className="font-read mt-5 text-xs font-medium uppercase tracking-[0.2em] text-[#5C4D3C]">
            {etiqueta}
          </p>
          <h2 className="font-display mt-3 text-balance text-3xl italic leading-tight text-[#29221C] sm:text-4xl">
            {titulo}
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto my-5 flex items-center justify-center gap-3 text-[#B08D57]"
          >
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#B08D57]" />
            <Sparkles className="h-4 w-4" strokeWidth={1.5} />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#B08D57]" />
          </div>
          <p className="font-read text-balance text-sm leading-relaxed text-[#5C4D3C] sm:text-base">
            {subtitulo}
          </p>
          <p className="font-hand mt-5 text-2xl text-[#8C6B32] sm:text-3xl">{firma}</p>
          <button
            ref={botonRef}
            type="button"
            onClick={entrar}
            className="font-read mt-6 min-h-[48px] w-full max-w-full text-balance break-words rounded-sm bg-[#8C6B32] px-8 py-3.5 text-sm font-medium tracking-wide text-[#F6F1E7] shadow-md transition-all hover:bg-[#735626] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#8C6B32] sm:w-auto sm:text-base"
          >
            {texto}
          </button>
        </div>
      </div>
    </div>
  )
}

export default PantallaBienvenida