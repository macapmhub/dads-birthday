// Safe for Server and Client Components: only uses the NEXT_PUBLIC_* project
// details (never the read token from ./client).
import { createImageUrlBuilder } from '@sanity/image-url'
import type { SanityImage } from './types'

const builder = createImageUrlBuilder({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
})

/** Widths (px) used for responsive `srcSet`/`sizes` with `next/image`. */
export const IMAGE_WIDTHS = [320, 480, 640, 768, 1024, 1280, 1600] as const

/**
 * Base builder for an image. When the source has `crop`, the builder applies
 * it as a `rect` param; when it has `hotspot` and a width+height crop is
 * requested, it adds `fp-x`/`fp-y` focal point params (Requirements 14.2, 14.3).
 */
export function urlFor(source: SanityImage) {
  return builder.image(source).auto('format')
}

/** Display URL at a given width (optionally height), honoring hotspot and crop. */
export function imageUrl(
  source: SanityImage,
  options: { width?: number; height?: number; quality?: number } = {},
): string {
  const { width, height, quality = 80 } = options
  let b = urlFor(source).quality(quality)
  if (width) b = b.width(width)
  if (height) b = b.height(height).fit('crop')
  return b.url()
}

/**
 * Custom `next/image` loader: pass `src` as the Sanity image URL built by
 * `imageUrl`, and this appends the requested width so Next requests the
 * right size straight from the Sanity CDN.
 */
export function sanityImageLoader({
  src,
  width,
  quality,
}: {
  src: string
  width: number
  quality?: number
}): string {
  const url = new URL(src)
  url.searchParams.set('w', String(width))
  url.searchParams.set('q', String(quality ?? 80))
  url.searchParams.set('auto', 'format')
  return url.toString()
}

/** `srcSet` string with one entry per responsive width, for plain `<img>` use. */
export function imageSrcSet(
  source: SanityImage,
  widths: readonly number[] = IMAGE_WIDTHS,
): string {
  return widths.map((w) => `${imageUrl(source, { width: w })} ${w}w`).join(', ')
}
