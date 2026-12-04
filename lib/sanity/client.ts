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
  useCdn: true, // CDN-backed API (Requirement 10.5)
  token: process.env.SANITY_API_READ_TOKEN, // read-only token (Requirement 10.5)
  perspective: 'published',
})
