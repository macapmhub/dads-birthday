import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import fc from 'fast-check'

vi.mock('@/components/reproductor/reproductor-provider', () => ({
  useReproductor: () => ({ startFromWelcome: vi.fn() }),
}))

import {
  PantallaBienvenida,
  DURACION_DESVANECIMIENTO_MS,
  reiniciarVisita,
} from './pantalla-bienvenida'

function entrar() {
  fireEvent.click(screen.getByRole('button'))
  act(() => {
    vi.advanceTimersByTime(DURACION_DESVANECIMIENTO_MS + 50)
  })
}

describe('PantallaBienvenida: sale en cada visita', () => {
  beforeEach(() => {
    reiniciarVisita()
    window.localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  /**
   * Cada visita nueva (carga o recarga del sitio) muestra la bienvenida,
   * aunque en una visita anterior ya se haya entrado.
   */
  it('shows the welcome screen on every new visit, even after entering before', () => {
    fc.assert(
      fc.property(fc.string(), fc.integer({ min: 1, max: 5 }), (texto, visitas) => {
        for (let i = 0; i < visitas; i++) {
          reiniciarVisita() // equivale a recargar la pagina
          const vista = render(<PantallaBienvenida textoPantallaBienvenida={texto} />)
          expect(screen.queryByRole('dialog')).not.toBeNull()
          entrar()
          expect(screen.queryByRole('dialog')).toBeNull()
          vista.unmount()
        }
      }),
      { numRuns: 100 },
    )
  }, 60_000)

  /**
   * Dentro de una misma visita (p. ej. ir a /galeria y volver con el enlace) el componente
   * se vuelve a montar, pero la bienvenida no debe reaparecer ni reiniciar la musica.
   */
  it('does not reappear when the page is re-mounted within the same visit', () => {
    fc.assert(
      fc.property(fc.string(), fc.integer({ min: 1, max: 5 }), (texto, remontajes) => {
        reiniciarVisita()
        const primera = render(<PantallaBienvenida textoPantallaBienvenida={texto} />)
        entrar()
        primera.unmount()

        for (let i = 0; i < remontajes; i++) {
          const otra = render(<PantallaBienvenida textoPantallaBienvenida={texto} />)
          expect(screen.queryByRole('dialog')).toBeNull()
          otra.unmount()
        }
      }),
      { numRuns: 100 },
    )
  }, 60_000)

  it('never writes anything to the browser storage', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    render(<PantallaBienvenida />)
    entrar()
    expect(setItem).not.toHaveBeenCalled()
    expect(window.localStorage.length).toBe(0)
    setItem.mockRestore()
  })
})