// Feature: birthday-photo-blog, Property 10: Card render always shows alt text and conditionally shows the title
// **Validates: Requirements 6.11, 6.12**
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import fc from 'fast-check'
import { TarjetaRecuerdo } from './tarjeta-recuerdo'
import type { RecuerdoViewModel } from '@/lib/sanity/types'

// jsdom lacks IntersectionObserver, which framer-motion's whileInView needs.
class NoopIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
;(globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver =
  NoopIntersectionObserver

afterEach(cleanup)

const text = fc
  .string({ minLength: 1, maxLength: 40 })
  .filter((s) => s.trim() !== '' && s === s.trim())

const recuerdoArb = fc.record({
  id: fc.uuid(),
  titulo: fc.oneof(fc.constant(undefined), fc.constant(''), text),
  alt: text,
  rotationDeg: fc.double({ min: -3, max: 3, noNaN: true }),
}).map(
  (r): RecuerdoViewModel => ({
    ...r,
    imageUrl: 'https://cdn.sanity.io/images/p/d/abc-100x100.jpg',
    mensaje: [],
  }),
)

describe('Property 10: TarjetaRecuerdo render', () => {
  it('always shows alt text, and shows the title iff defined and non-empty', () => {
    fc.assert(
      fc.property(recuerdoArb, (recuerdo) => {
        const { container, unmount } = render(
          <TarjetaRecuerdo recuerdo={recuerdo} onOpen={() => {}} />,
        )
        const img = container.querySelector('img')
        expect(img).not.toBeNull()
        expect(img!.getAttribute('alt')).toBe(recuerdo.alt)

        // The only visible text in the card is the title caption.
        const caption = container.querySelector('button')!.textContent
        if (recuerdo.titulo) {
          expect(caption).toBe(recuerdo.titulo)
        } else {
          expect(caption).toBe('')
        }
        unmount()
      }),
      { numRuns: 100 },
    )
  })
})
