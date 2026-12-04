import { describe, it, expect, afterEach } from 'vitest'
import { render, act, cleanup } from '@testing-library/react'
import fc from 'fast-check'
import { ReproductorProvider, useReproductor } from './reproductor-provider'
import type { Cancion } from '@/lib/sanity/types'

/**
 * Feature: birthday-photo-blog, Property 4: Pause/resume preserves playback position
 * **Validates: Requirements 2.8, 2.9**
 */

// jsdom does not implement media playback: simulate paused state, keeping currentTime untouched.
const proto = HTMLMediaElement.prototype as unknown as Record<string, unknown>
const originals = {
  play: proto.play,
  pause: proto.pause,
  load: proto.load,
}
const pausedMap = new WeakMap<HTMLMediaElement, boolean>()
Object.defineProperty(HTMLMediaElement.prototype, 'paused', {
  configurable: true,
  get(this: HTMLMediaElement) {
    return pausedMap.get(this) ?? true
  },
})
proto.play = function (this: HTMLMediaElement) {
  pausedMap.set(this, false)
  return Promise.resolve()
}
proto.pause = function (this: HTMLMediaElement) {
  pausedMap.set(this, true)
}
proto.load = function () {}

const songs = [
  { _id: 's1', titulo: 'Uno', audioUrl: 'http://x/1.mp3' },
  { _id: 's2', titulo: 'Dos', audioUrl: 'http://x/2.mp3' },
] as unknown as Cancion[]

let api: ReturnType<typeof useReproductor> | null = null
function Probe() {
  api = useReproductor()
  return null
}

afterEach(() => {
  cleanup()
  api = null
})

describe('Property 4: pause/resume preserves playback position', () => {
  it('pausing then resuming leaves currentTime unchanged', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.double({ min: 0, max: 36000, noNaN: true }),
        async (position) => {
          const { container, unmount } = render(
            <ReproductorProvider songs={songs}>
              <Probe />
            </ReproductorProvider>,
          )
          const audio = container.ownerDocument.querySelector('audio') as HTMLAudioElement
          await act(async () => {})
          expect(api!.status).toBe('playing')

          audio.currentTime = position
          const before = audio.currentTime

          await act(async () => {
            api!.togglePause()
          })
          expect(api!.status).toBe('paused')
          expect(audio.currentTime).toBe(before)

          await act(async () => {
            api!.togglePause()
          })
          expect(api!.status).toBe('playing')
          expect(audio.currentTime).toBe(before)
          unmount()
        },
      ),
      { numRuns: 100 },
    )
  })
})

// Restore prototypes for isolation if the module is reused.
void originals
