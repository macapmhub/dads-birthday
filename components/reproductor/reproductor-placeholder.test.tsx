import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

let status = 'empty'

vi.mock('./reproductor-provider', () => ({
  useReproductor: () => ({
    status,
    currentSong: null,
    startFromWelcome: () => {},
    togglePause: () => {},
    skipNext: () => {},
  }),
}))

import { ReproductorUI, TITULO_CANCION_PLACEHOLDER } from './reproductor-ui'

afterEach(cleanup)

describe('Reproductor: título de ejemplo', () => {
  it('sin canciones muestra "Melodía de cumpleaños" y mantiene el aviso accesible', () => {
    status = 'empty'
    const { container } = render(<ReproductorUI />)
    expect(TITULO_CANCION_PLACEHOLDER).toBe('Melodía de cumpleaños')
    expect(screen.getByText('Melodía de cumpleaños')).toBeTruthy()
    expect(container.querySelector('[aria-live="polite"]')!.textContent).toBe(
      'Sin canciones disponibles',
    )
  })

  it('con canciones muestra la etiqueta "Canción" y no el título de ejemplo', () => {
    status = 'playing'
    render(<ReproductorUI />)
    expect(screen.getByText('Canción')).toBeTruthy()
    expect(screen.queryByText('Melodía de cumpleaños')).toBeNull()
  })
})