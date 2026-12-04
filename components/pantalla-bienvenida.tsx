'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useReproductor } from '@/components/reproductor/reproductor-provider'

export const CLAVE_YA_ENTRO = 'regalo:ya-entro'
export const TEXTO_ENTRADA_POR_DEFECTO = 'Ver tu sorpresa'
/** Fade-out duration; must stay within 300-800 ms (Req 1.4). */
export const DURACION_DESVANECIMIENTO_MS = 500

export interface PantallaBienvenidaProps {
  textoPantallaBienvenida?: string | null
}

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

export function PantallaBienvenida({ textoPantallaBienvenida }: PantallaBienvenidaProps) {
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
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-paper px-4 transition-opacity ease-out ${
        saliendo ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ transitionDuration: `${DURACION_DESVANECIMIENTO_MS}ms` }}
    >
      <button
        ref={botonRef}
        type="button"
        onClick={entrar}
        className="font-hand min-h-11 max-w-full rounded-full bg-accent px-8 py-4 text-balance break-words text-3xl text-cream shadow-lg focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink md:text-4xl"
      >
        {texto}
      </button>
    </div>
  )
}

export default PantallaBienvenida
