import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { imageUrl } from './image'
import type { SanityImage } from './types'

const W = 2000
const H = 1500
const ref = `image-abc123def456-${W}x${H}-jpg`

const hotspotArb = fc.record({
  x: fc.double({ min: 0.05, max: 0.95, noNaN: true }),
  y: fc.double({ min: 0.05, max: 0.95, noNaN: true }),
  width: fc.double({ min: 0.1, max: 1, noNaN: true }),
  height: fc.double({ min: 0.1, max: 1, noNaN: true }),
})

const cropArb = fc.record({
  top: fc.double({ min: 0, max: 0.4, noNaN: true }),
  bottom: fc.double({ min: 0, max: 0.4, noNaN: true }),
  left: fc.double({ min: 0, max: 0.4, noNaN: true }),
  right: fc.double({ min: 0, max: 0.4, noNaN: true }),
})
  // The builder omits `rect` for an identity (all-zero) crop, so require a real crop.
  .filter((c) => c.top + c.bottom + c.left + c.right > 0.01)

const sourceArb = fc.record({
  hotspot: fc.option(hotspotArb, { nil: undefined }),
  crop: fc.option(cropArb, { nil: undefined }),
})

function params(source: SanityImage, opts: { width: number; height?: number }) {
  return new URL(imageUrl(source, opts)).searchParams
}

// Feature: birthday-photo-blog, Property 17: Sanity image URLs encode the source image's hotspot and crop
describe('Property 17: image URLs encode hotspot and crop', () => {
  it('encodes crop as a rect param, omitted when absent **Validates: Requirements 14.3**', () => {
    fc.assert(
      fc.property(sourceArb, (s) => {
        const p = params({ asset: { _ref: ref }, ...s }, { width: 800 })
        if (s.crop) {
          const left = Math.round(s.crop.left * W)
          const top = Math.round(s.crop.top * H)
          const expected = [
            left,
            top,
            Math.round(W - s.crop.right * W - left),
            Math.round(H - s.crop.bottom * H - top),
          ]
          expect(p.get('rect')?.split(',').map(Number)).toEqual(expected)
        } else {
          expect(p.has('rect')).toBe(false)
        }
      }),
      { numRuns: 100 },
    )
  })

  it('encodes hotspot by positioning the crop rect on it **Validates: Requirements 14.2**', () => {
    fc.assert(
      fc.property(fc.option(hotspotArb, { nil: undefined }), (hotspot) => {
        // Square output from a 4:3 source forces a horizontal window whose
        // position depends on the hotspot (centered when no hotspot is set).
        const p = params({ asset: { _ref: ref }, hotspot }, { width: 800, height: 800 })
        const [left, top, w, h] = p.get('rect')!.split(',').map(Number)
        const cx = (hotspot?.x ?? 0.5) * W
        const expectedLeft = Math.min(Math.max(Math.round(cx - H / 2), 0), W - H)
        expect(Math.abs(left - expectedLeft)).toBeLessThanOrEqual(1)
        expect([top, w, h]).toEqual([0, H, H])
      }),
      { numRuns: 100 },
    )
  })
})
