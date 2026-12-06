// Feature: birthday-photo-blog, Property 16: Invalid or missing webhook signatures are always rejected without revalidating
// **Validates: Requirements 11.3**
import { beforeEach, describe, expect, it, vi } from 'vitest'
import fc from 'fast-check'
import { encodeSignatureHeader } from '@sanity/webhook'

const revalidateTag = vi.fn()
const revalidatePath = vi.fn()
vi.mock('next/cache', () => ({
  revalidateTag: (...args: unknown[]) => revalidateTag(...args),
  revalidatePath: (...args: unknown[]) => revalidatePath(...args),
}))

import { POST } from './route'

const SECRET = 'correct-secret'
const HEADER = 'sanity-webhook-signature'

function makeRequest(body: string, signature?: string): Request {
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  if (signature !== undefined) headers[HEADER] = signature
  return new Request('http://localhost/api/revalidate', { method: 'POST', headers, body })
}

const payloadArb = fc.oneof(
  fc.constantFrom('recuerdo', 'cancion', 'configuracionPagina', 'otro').map((t) => JSON.stringify({ _type: t })),
  fc.string({ minLength: 1 }),
)

describe('Property 16: invalid webhook signatures are rejected', () => {
  beforeEach(() => {
    revalidateTag.mockClear()
    revalidatePath.mockClear()
    process.env.SANITY_WEBHOOK_SECRET = SECRET
  })

  it('rejects missing signatures with 401', async () => {
    await fc.assert(
      fc.asyncProperty(payloadArb, async (body) => {
        const res = await POST(makeRequest(body))
        expect(res.status).toBe(401)
        expect(revalidateTag).not.toHaveBeenCalled()
      }),
      { numRuns: 100 },
    )
  })

  it('rejects malformed signatures with 401', async () => {
    await fc.assert(
      fc.asyncProperty(payloadArb, fc.string({ minLength: 1 }).filter((s) => s.trim() === s && !/[^\x20-\x7e]/.test(s)), async (body, sig) => {
        const res = await POST(makeRequest(body, sig))
        expect(res.status).toBe(401)
        expect(revalidateTag).not.toHaveBeenCalled()
      }),
      { numRuns: 100 },
    )
  })

  it('rejects signatures computed with a different secret with 401', async () => {
    await fc.assert(
      fc.asyncProperty(
        payloadArb,
        fc.string({ minLength: 1 }).filter((s) => s !== SECRET),
        async (body, otherSecret) => {
          const sig = await encodeSignatureHeader(body, Date.now(), otherSecret)
          const res = await POST(makeRequest(body, sig))
          expect(res.status).toBe(401)
          expect(revalidateTag).not.toHaveBeenCalled()
        },
      ),
      { numRuns: 100 },
    )
  })

  it('accepts a correctly signed request (sanity check)', async () => {
    const body = JSON.stringify({ _type: 'recuerdo' })
    const sig = await encodeSignatureHeader(body, Date.now(), SECRET)
    const res = await POST(makeRequest(body, sig))
    expect(res.status).toBe(200)
    expect(revalidateTag).toHaveBeenCalledTimes(1)
    // Revalidacion inmediata: sin servir contenido viejo mientras se actualiza.
    expect(revalidateTag).toHaveBeenCalledWith('recuerdos', { expire: 0 })
    // Y marca las dos paginas publicas.
    expect(revalidatePath).toHaveBeenCalledWith('/')
    expect(revalidatePath).toHaveBeenCalledWith('/galeria')
  })

  it('una firma invalida no revalida ni rutas ni etiquetas', async () => {
    const res = await POST(makeRequest(JSON.stringify({ _type: 'recuerdo' }), 'firma-falsa'))
    expect(res.status).toBe(401)
    expect(revalidateTag).not.toHaveBeenCalled()
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it('un tipo de documento desconocido se ignora sin revalidar', async () => {
    const body = JSON.stringify({ _type: 'otro' })
    const sig = await encodeSignatureHeader(body, Date.now(), SECRET)
    const res = await POST(makeRequest(body, sig))
    expect(res.status).toBe(200)
    expect(revalidateTag).not.toHaveBeenCalled()
    expect(revalidatePath).not.toHaveBeenCalled()
  })
})
