// Lecturas cacheadas de Sanity (solo servidor). Se revalidan por etiqueta (TAGS).
// ISR: con cacheComponents el `export const revalidate` de las paginas no esta permitido; el
// equivalente es cacheLife dentro de cada funcion 'use cache'. revalidate: 60 significa que, pasado
// un minuto, la siguiente visita sirve el HTML guardado al instante y lo regenera en segundo plano.
// El webhook de Sanity (app/api/revalidate) lo actualiza de inmediato al publicar.
import { cacheLife, cacheTag } from 'next/cache'
import { client } from './client'
import { configuracionPaginaQuery, recuerdosQuery, TAGS } from './queries'
import type { ConfiguracionPagina, Recuerdo } from './types'

export async function getConfiguracion(): Promise<ConfiguracionPagina | null> {
  'use cache'
  cacheLife({ revalidate: 60 })
  cacheTag(TAGS.pagina)
  try {
    return (await client.fetch<ConfiguracionPagina | null>(configuracionPaginaQuery)) ?? null
  } catch {
    return null
  }
}

export async function getRecuerdos(): Promise<Recuerdo[]> {
  'use cache'
  cacheLife({ revalidate: 60 })
  cacheTag(TAGS.recuerdos)
  try {
    return (await client.fetch<Recuerdo[]>(recuerdosQuery)) ?? []
  } catch {
    return []
  }
}
