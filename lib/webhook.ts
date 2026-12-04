// Sanity webhook handling for on-demand revalidation. Framework-agnostic so it can be tested
// without Next: the revalidation function is injected.
import { assertValidSignature } from '@sanity/webhook'
import { TAGS } from './sanity/queries'

export const SIGNATURE_HEADER = 'sanity-webhook-signature'

const TYPE_TO_TAG: Record<string, string> = {
  configuracionPagina: TAGS.pagina,
  recuerdo: TAGS.recuerdos,
  cancion: TAGS.canciones,
}

/** Maps a Sanity document `_type` to its cache tag, or undefined for unknown types. */
export function tagForType(type: unknown): string | undefined {
  return typeof type === 'string' && Object.hasOwn(TYPE_TO_TAG, type) ? TYPE_TO_TAG[type] : undefined
}

export interface RevalidateDeps {
  revalidate: (tag: string) => void
  secret?: string
}

/** Verifies the signature over the raw body, then revalidates the tag for the document type. */
export async function handleRevalidate(req: Request, deps: RevalidateDeps): Promise<Response> {
  const secret = deps.secret ?? process.env.SANITY_WEBHOOK_SECRET
  const signature = req.headers.get(SIGNATURE_HEADER)
  const body = await req.text()

  if (!secret || !signature) {
    return Response.json({ message: 'Invalid signature' }, { status: 401 })
  }
  try {
    await assertValidSignature(body, signature, secret)
  } catch {
    return Response.json({ message: 'Invalid signature' }, { status: 401 })
  }

  let type: unknown
  try {
    type = (JSON.parse(body) as { _type?: unknown })?._type
  } catch {
    return Response.json({ message: 'Ignored' }, { status: 200 })
  }

  const tag = tagForType(type)
  if (!tag) return Response.json({ message: 'Ignored' }, { status: 200 })

  try {
    deps.revalidate(tag)
  } catch {
    return Response.json({ message: 'Revalidation failed' }, { status: 500 })
  }
  return Response.json({ revalidated: true, tag }, { status: 200 })
}
