import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'

const startFromWelcome = vi.fn()
vi.mock('@/components/reproductor/reproductor-provider', () => ({
  useReproductor: () => ({ startFromWelcome }),
}))

import {
  PantallaBienvenida,
  TEXTO_ENTRADA_POR_DEFECTO,
  DURACION_DESVANECIMIENTO_MS,
  reiniciarVisita,
} from './pantalla-bienvenida'

describe('PantallaBienvenida unit tests', () => {
  beforeEach(() => {
    reiniciarVisita()
    document.documentElement.style.overflow = ''
    startFromWelcome.mockClear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('shows the overlay on a first visit (Req 1.1)', () => {
    render(<PantallaBienvenida />)
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByRole('button')).toBeTruthy()
  })

  it('uses the default text "Entrar a la galería" when none is configured (Req 1.3)', () => {
    expect(TEXTO_ENTRADA_POR_DEFECTO).toBe('Entrar a la galería')
    for (const valor of [undefined, null, '', '   ']) {
      const { unmount } = render(<PantallaBienvenida textoPantallaBienvenida={valor} />)
      expect(screen.getByRole('button').textContent).toBe('Entrar a la galería')
      unmount()
    }
  })

  it('shows the configured text when provided', () => {
    render(<PantallaBienvenida textoPantallaBienvenida="Pasa, mi amor" />)
    expect(screen.getByRole('button').textContent).toBe('Pasa, mi amor')
  })

  it('locks background scroll while visible and restores it after (Req 1.6)', () => {
    render(<PantallaBienvenida />)
    expect(document.documentElement.style.overflow).toBe('hidden')
    fireEvent.click(screen.getByRole('button'))
    act(() => {
      vi.advanceTimersByTime(DURACION_DESVANECIMIENTO_MS + 50)
    })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('does not show nor lock scroll when re-mounted after entering in the same visit', () => {
    const { unmount } = render(<PantallaBienvenida />)
    fireEvent.click(screen.getByRole('button'))
    act(() => {
      vi.advanceTimersByTime(DURACION_DESVANECIMIENTO_MS + 50)
    })
    unmount()
    render(<PantallaBienvenida />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('shows again after a new visit (reload)', () => {
    const { unmount } = render(<PantallaBienvenida />)
    fireEvent.click(screen.getByRole('button'))
    act(() => {
      vi.advanceTimersByTime(DURACION_DESVANECIMIENTO_MS + 50)
    })
    unmount()
    reiniciarVisita()
    render(<PantallaBienvenida />)
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it('focuses the entry button on show (Req 1.7)', () => {
    render(<PantallaBienvenida />)
    expect(document.activeElement).toBe(screen.getByRole('button'))
  })

  it('is a native button, so Enter and Space activate it (Req 1.8)', () => {
    render(<PantallaBienvenida />)
    const boton = screen.getByRole('button') as HTMLButtonElement
    expect(boton.tagName).toBe('BUTTON')
    expect(boton.type).toBe('button')
    expect(boton.disabled).toBe(false)
    expect(boton.hasAttribute('tabindex') && boton.tabIndex < 0).toBe(false)
  })

  it('activates via keyboard: Enter on keydown and Space on keyup (Req 1.8)', () => {
    // jsdom does not synthesize the click browsers fire for a focused native
    // button, so we emulate it per the HTML spec after confirming the key
    // events are not default-prevented by the component.
    for (const [tipo, tecla] of [
      ['keydown', 'Enter'],
      ['keyup', ' '],
    ] as const) {
      reiniciarVisita()
      startFromWelcome.mockClear()
      const { unmount } = render(<PantallaBienvenida />)
      const boton = screen.getByRole('button')
      const evento = new KeyboardEvent(tipo, { key: tecla, bubbles: true, cancelable: true })
      const noCancelado = boton.dispatchEvent(evento)
      expect(noCancelado).toBe(true)
      fireEvent.click(boton)
      expect(startFromWelcome).toHaveBeenCalledTimes(1)
      act(() => {
        vi.advanceTimersByTime(DURACION_DESVANECIMIENTO_MS + 50)
      })
      expect(screen.queryByRole('dialog')).toBeNull()
      unmount()
    }
  })

  it('works even when browser storage is blocked, because it never uses it', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    render(<PantallaBienvenida />)
    expect(screen.getByRole('dialog')).toBeTruthy()
    fireEvent.click(screen.getByRole('button'))
    act(() => {
      vi.advanceTimersByTime(DURACION_DESVANECIMIENTO_MS + 50)
    })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(startFromWelcome).toHaveBeenCalledTimes(1)
    expect(getItem).not.toHaveBeenCalled()
    expect(setItem).not.toHaveBeenCalled()
  })
})