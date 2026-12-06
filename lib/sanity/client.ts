// SERVER ONLY: uses SANITY_API_READ_TOKEN (not NEXT_PUBLIC_*), so it must never
// be imported from a Client Component. Next.js does not inline non-public env
// vars into client bundles.
import { createClient } from 'next-sanity'

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? ''
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production'
export const apiVersion = '2025-01-01'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // Sin CDN: el webhook revalida justo al publicar y el CDN de Sanity puede tardar unos segundos
  // en actualizarse, con lo que la revalidacion podia volver a guardar el contenido antiguo.
  // El sitio tiene muy poco trafico y ademas cachea con 'use cache', asi que no hace falta el CDN.
  useCdn: false,
  token: process.env.SANITY_API_READ_TOKEN, // read-only token (Requirement 10.5)
  perspective: 'published',
})
