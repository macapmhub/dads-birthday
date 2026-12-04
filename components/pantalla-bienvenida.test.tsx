import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import fc from 'fast-check'

vi.mock('@/components/reproductor/reproductor-provider', () => ({
  useReproductor: () => ({ startFromWelcome: vi.fn() }),
}))

import {
  PantallaBienvenida,
  CLAVE_YA_ENTRO,
  DURACION_DESVANECIMIENTO_MS,
} from './pantalla-bienvenida'

describe('PantallaBienvenida entry persistence', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    window.localStorage.clear()
  })

  /**
   * Feature: birthday-photo-blog, Property 1: Welcome-screen entry persists across reloads and tabs
   * **Validates: Requirements 1.9**
   */
  it('never shows the welcome screen on any load after entering once', () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.integer({ min: 1, max: 5 }),
        (texto, reloads) => {
          window.localStorage.clear()
          const first = render(<PantallaBienvenida textoPantallaBienvenida={texto} />)
          fireEvent.click(screen.getByRole('button'))
          act(() => {
            vi.advanceTimersByTime(DURACION_DESVANECIMIENTO_MS + 50)
          })
          expect(window.localStorage.getItem(CLAVE_YA_ENTRO)).toBe('1')
          first.unmount()

          for (let i = 0; i < reloads; i++) {
            const again = render(<PantallaBienvenida textoPantallaBienvenida={texto} />)
            expect(screen.queryByRole('dialog')).toBeNull()
            again.unmount()
          }
        },
      ),
      { numRuns: 100 },
    )
  })

  /**
   * Feature: birthday-photo-blog, Property 1 (other tab/window)
   * **Validates: Requirements 1.9**
   */
  it('hides an open welcome screen when another tab sets the flag', () => {
    fc.assert(
      fc.property(fc.string(), (texto) => {
        window.localStorage.clear()
        const view = render(<PantallaBienvenida textoPantallaBienvenida={texto} />)
        expect(screen.queryByRole('dialog')).not.toBeNull()
        act(() => {
          window.localStorage.setItem(CLAVE_YA_ENTRO, '1')
          window.dispatchEvent(new StorageEvent('storage', { key: CLAVE_YA_ENTRO }))
        })
        expect(screen.queryByRole('dialog')).toBeNull()
        view.unmount()
      }),
      { numRuns: 100 },
    )
  })
})
