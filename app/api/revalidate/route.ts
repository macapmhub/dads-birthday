import { revalidateTag } from 'next/cache'
import { handleRevalidate } from '../../../lib/webhook'

// { expire: 0 }: el contenido viejo se descarta al instante, asi la primera visita despues de
// publicar en /studio ya muestra el cambio. Con 'max' (stale-while-revalidate) la primera visita
// seguia viendo lo antiguo y el cambio recien aparecia en la segunda.
export async function POST(req: Request): Promise<Response> {
  return handleRevalidate(req, { revalidate: (tag) => revalidateTag(tag, { expire: 0 }) })
}
