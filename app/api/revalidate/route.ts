import { revalidateTag } from 'next/cache'
import { handleRevalidate } from '../../../lib/webhook'

export async function POST(req: Request): Promise<Response> {
  return handleRevalidate(req, { revalidate: (tag) => revalidateTag(tag, 'max') })
}
