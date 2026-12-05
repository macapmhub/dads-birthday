// Lecturas cacheadas de Sanity (solo servidor). Se revalidan por etiqueta (TAGS).
import { cacheTag } from 'next/cache'
import { client } from './client'
import { configuracionPaginaQuery, recuerdosQuery, TAGS } from './queries'
import type { ConfiguracionPagina, Recuerdo } from './types'

export async function getConfiguracion(): Promise<ConfiguracionPagina | null> {
  'use cache'
  cacheTag(TAGS.pagina)
  try {
    return (await client.fetch<ConfiguracionPagina | null>(configuracionPaginaQuery)) ?? null
  } catch {
    return null
  }
}

export async function getRecuerdos(): Promise<Recuerdo[]> {
  'use cache'
  cacheTag(TAGS.recuerdos)
  try {
    return (await client.fetch<Recuerdo[]>(recuerdosQuery)) ?? []
  } catch {
    return []
  }
}