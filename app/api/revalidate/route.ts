import { revalidatePath, revalidateTag } from 'next/cache'
import { handleRevalidate } from '../../../lib/webhook'

// Webhook de Sanity: al publicar en /studio actualiza las paginas publicas al instante.
// - revalidateTag con { expire: 0 }: descarta el contenido viejo ya, asi la primera visita despues
//   de publicar muestra el cambio (con 'max' la primera visita aun veia lo antiguo).
// - revalidatePath: marca ademas las dos paginas publicas, como respaldo.
// La firma del webhook se valida en lib/webhook.ts con SANITY_WEBHOOK_SECRET.
export async function POST(req: Request): Promise<Response> {
  return handleRevalidate(req, {
    revalidate: (tag) => {
      revalidateTag(tag, { expire: 0 })
      revalidatePath('/')
      revalidatePath('/galeria')
    },
  })
}
