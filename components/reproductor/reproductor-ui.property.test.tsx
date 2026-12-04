// Feature: birthday-photo-blog, Property 5: Reproductor widget always shows the current song's title, and the artist only when present
// **Validates: Requirements 2.11**
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import fc from 'fast-check'
import type { CurrentSong } from './reproductor-provider'

let mockSong: CurrentSong | null = null

// The context is not exported, so the hook is stubbed to feed the widget a song.
vi.mock('./reproductor-provider', () => ({
  useReproductor: () => ({
    status: 'playing',
    currentSong: mockSong,
    startFromWelcome: () => {},
    togglePause: () => {},
    skipNext: () => {},
  }),
}))

import { ReproductorUI } from './reproductor-ui'

const text = fc.stringMatching(/^[A-Za-z0-9ÁÉÍÓÚáéíóúñ]{1,20}( [A-Za-z0-9]{1,10}){0,2}$/)

describe('Property 5: Reproductor widget display', () => {
  afterEach(cleanup)

  it('shows the title always, and the artist iff defined and non-empty', () => {
    fc.assert(
      fc.property(
        text,
        fc.oneof(fc.constant(undefined), fc.constant(''), text),
        (titulo, artista) => {
          mockSong = { id: 'x', titulo, artista }
          const { container, unmount } = render(<ReproductorUI />)
          const live = container.querySelector('[aria-live="polite"]')!
          const shown = live.textContent ?? ''

          expect(shown.startsWith(titulo)).toBe(true)
          if (artista) {
            expect(shown).toBe(`${titulo} · ${artista}`)
          } else {
            expect(shown).toBe(titulo)
            expect(live.querySelector('span')).toBeNull()
          }
          unmount()
        },
      ),
      { numRuns: 100 },
    )
  })
})
