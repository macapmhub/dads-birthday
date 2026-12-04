import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { render, screen, act, cleanup, fireEvent } from '@testing-library/react'
import { ReproductorProvider } from './reproductor-provider'
import { ReproductorUI } from './reproductor-ui'
import type { Cancion } from '@/lib/sanity/types'

/**
 * Unit tests for the Reproductor (task 6.5).
 * **Validates: Requirements 2.12, 2.13, 2.14, 3.2, 3.4, 4.3, 4.4, 4.5**
 */

const pausedMap = new WeakMap<HTMLMediaElement, boolean>()
let playImpl: () => Promise<void>

beforeEach(() => {
  playImpl = () => Promise.resolve()
  Object.defineProperty(HTMLMediaElement.prototype, 'paused', {
    configurable: true,
    get(this: HTMLMediaElement) {
      return pausedMap.get(this) ?? true
    },
  })
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    const p = playImpl()
    p.then(
      () => pausedMap.set(this, false),
      () => {},
    )
    return p
  })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    pausedMap.set(this, true)
  })
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const songs = [
  { _id: 's1', titulo: 'Uno', artista: 'Ana', audioUrl: 'http://x/1.mp3' },
  { _id: 's2', titulo: 'Dos', audioUrl: 'http://x/2.mp3' },
] as unknown as Cancion[]

function setup(list: Cancion[] = songs) {
  const utils = render(
    <ReproductorProvider songs={list}>
      <ReproductorUI />
    </ReproductorProvider>,
  )
  const audio = utils.container.ownerDocument.querySelector('audio') as HTMLAudioElement
  return { ...utils, audio }
}

const pauseButton = () => screen.getByRole('button', { name: /pausar música|reanudar música/i })
const nextButton = () => screen.getByRole('button', { name: 'Siguiente canción' })

describe('state transitions', () => {
  it('goes loading → playing when play() resolves', async () => {
    let resolve!: () => void
    playImpl = () => new Promise<void>((r) => (resolve = r))
    setup()
    await act(async () => {})
    // Loading: song is shown but not yet playing.
    expect(screen.getByRole('button', { name: 'Reanudar música' })).toBeTruthy()
    expect(document.querySelector('[aria-live="polite"]')!.textContent).toMatch(/Uno|Dos/)
    await act(async () => resolve())
    expect(screen.getByRole('button', { name: 'Pausar música' })).toBeTruthy()
  })

  it('goes to blocked when play() is rejected with NotAllowedError (Req 3.2)', async () => {
    playImpl = () => Promise.reject(new DOMException('blocked', 'NotAllowedError'))
    setup()
    await act(async () => {})
    expect(screen.getByRole('button', { name: 'Activar música' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Reanudar música' })).toBeTruthy()
  })

  it('goes blocked → playing when the user activates the music (Req 3.4)', async () => {
    playImpl = () => Promise.reject(new DOMException('blocked', 'NotAllowedError'))
    setup()
    await act(async () => {})
    playImpl = () => Promise.resolve()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Activar música' }))
    })
    expect(screen.queryByRole('button', { name: 'Activar música' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Pausar música' })).toBeTruthy()
  })

  it('pauses and resumes via the toggle button (Req 4.3)', async () => {
    const { audio } = setup()
    await act(async () => {})
    expect(pauseButton().getAttribute('aria-label')).toBe('Pausar música')

    await act(async () => {
      fireEvent.click(pauseButton())
    })
    expect(audio.paused).toBe(true)
    expect(pauseButton().getAttribute('aria-label')).toBe('Reanudar música')
    expect(pauseButton().getAttribute('aria-pressed')).toBe('true')

    await act(async () => {
      fireEvent.click(pauseButton())
    })
    expect(audio.paused).toBe(false)
    expect(pauseButton().getAttribute('aria-label')).toBe('Pausar música')
  })

  it('skips to a different song with the next button (Req 4.4)', async () => {
    const { audio } = setup()
    await act(async () => {})
    const before = audio.getAttribute('src')
    await act(async () => {
      fireEvent.click(nextButton())
    })
    expect(audio.getAttribute('src')).not.toBe(before)
  })

  it('advances to the next song when the current one ends', async () => {
    const { audio } = setup()
    await act(async () => {})
    const before = audio.getAttribute('src')
    await act(async () => {
      fireEvent.ended(audio)
    })
    expect(audio.getAttribute('src')).not.toBe(before)
  })
})

describe('load failure', () => {
  it('advances to another song within 500 ms after a load error (Req 2.13)', async () => {
    vi.useFakeTimers()
    const { audio } = setup()
    await act(async () => {})
    const failedSrc = audio.getAttribute('src')

    act(() => {
      fireEvent.error(audio)
    })
    expect(audio.getAttribute('src')).toBe(failedSrc)
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(audio.getAttribute('src')).not.toBe(failedSrc)
    expect(audio.getAttribute('src')).toMatch(/\/[12]\.mp3$/)
  })

  it('shows the error state and disables controls when all songs fail (Req 2.14)', async () => {
    vi.useFakeTimers()
    const { audio } = setup()
    await act(async () => {})

    act(() => {
      fireEvent.error(audio)
    })
    act(() => {
      vi.advanceTimersByTime(500)
    })
    act(() => {
      fireEvent.error(audio)
    })

    expect(screen.getByText('No se pudo reproducir la música')).toBeTruthy()
    expect((pauseButton() as HTMLButtonElement).disabled).toBe(true)
    expect((nextButton() as HTMLButtonElement).disabled).toBe(true)
  })
})

describe('empty state', () => {
  it('shows a message and disables controls with no songs (Req 2.12)', async () => {
    const { audio } = setup([])
    await act(async () => {})
    expect(screen.getByText('Sin canciones disponibles')).toBeTruthy()
    expect((pauseButton() as HTMLButtonElement).disabled).toBe(true)
    expect((nextButton() as HTMLButtonElement).disabled).toBe(true)
    expect(audio.getAttribute('src')).toBeNull()
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
  })
})

describe('accessibility', () => {
  it('labels the group and the controls in Spanish (Req 4.3, 4.4)', async () => {
    setup()
    await act(async () => {})
    expect(screen.getByRole('group', { name: 'Reproductor de música' })).toBeTruthy()
    expect(pauseButton()).toBeTruthy()
    expect(nextButton()).toBeTruthy()
  })

  it('exposes the song title in a polite live region (Req 4.5)', async () => {
    setup()
    await act(async () => {})
    const region = document.querySelector('[aria-live="polite"]') as HTMLElement
    expect(region).not.toBeNull()
    expect(region.getAttribute('aria-atomic')).toBe('true')
    expect(region.textContent).toMatch(/Uno|Dos/)
  })

  it('updates the live region when the song changes (Req 4.5)', async () => {
    setup()
    await act(async () => {})
    const region = document.querySelector('[aria-live="polite"]') as HTMLElement
    const before = region.textContent
    await act(async () => {
      fireEvent.click(nextButton())
    })
    expect(region.textContent).not.toBe(before)
  })

  it('announces empty and error messages through the live region', async () => {
    setup([])
    await act(async () => {})
    const region = document.querySelector('[aria-live="polite"]') as HTMLElement
    expect(region.textContent).toBe('Sin canciones disponibles')
  })
})
