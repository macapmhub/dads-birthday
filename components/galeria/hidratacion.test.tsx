import { afterEach, describe, expect, it, vi } from 'vitest'
import { waitFor } from '@testing-library/react'
import { act } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import type { RecuerdoViewModel } from '@/lib/sanity/types'

const motionPref = vi.hoisted(() => ({ reduce: true }))

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}))
vi.mock('framer-motion', async () => {
  const actual = await vi.importActual<typeof import('framer-motion')>('framer-motion')
  return { ...actual, useReducedMotion: () => motionPref.reduce }
})

import { TarjetaRecuerdo } from './tarjeta-recuerdo'

const recuerdo: RecuerdoViewModel = {
  id: 'r1',
  titulo: 'Playa',
  imageUrl: 'https://cdn.sanity.io/images/p/d/img-100x100.jpg',
  alt: 'Una playa',
  mensaje: [],
  rotationDeg: 3,
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

// Regresion: con "reducir movimiento" activo el cliente pintaba distinto al servidor.
describe('TarjetaRecuerdo: hidratación con movimiento reducido', () => {
  it('hidrata sin errores y deja la tarjeta visible y enderezada del desplazamiento', async () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return []
        }
      },
    )
    const errores = vi.spyOn(console, 'error').mockImplementation(() => {})

    const html = renderToString(<TarjetaRecuerdo recuerdo={recuerdo} onOpen={() => {}} />)
    // El servidor no conoce la preferencia: renderiza el estado inicial animable.
    expect(html).toContain('opacity:0')

    const contenedor = document.createElement('div')
    contenedor.innerHTML = html
    document.body.appendChild(contenedor)
    await act(async () => {
      hydrateRoot(contenedor, <TarjetaRecuerdo recuerdo={recuerdo} onOpen={() => {}} />)
    })

    const hidratacion = errores.mock.calls.filter((c) => /hydrat|did not match/i.test(String(c[0])))
    expect(hidratacion).toEqual([])
    const boton = contenedor.querySelector('button')!
    // La aparicion inmediata ocurre en el siguiente frame de animacion.
    await waitFor(() => expect(boton.style.opacity).not.toBe('0'))
    expect(boton.style.transform).not.toContain('translateY(24px)')
    // El cuadro de museo ya no se inclina (sin rotate).
    expect(boton.style.transform).not.toContain('rotate')
  })
})