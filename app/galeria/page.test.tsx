import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

const fetchMock = vi.hoisted(() => vi.fn())

vi.mock('next/cache', () => ({ cacheTag: vi.fn(), cacheLife: vi.fn() }))
vi.mock('@/lib/sanity/client', () => ({ client: { fetch: fetchMock } }))

import GaleriaPage from './page'

const real = [
  {
    _id: 'r1',
    titulo: 'Primer viaje',
    imagen: { asset: { _ref: 'image-abc123-800x600-jpg' }, alt: 'Playa al atardecer' },
    mensaje: [],
    fecha: '2024-05-01',
    orden: 1,
  },
]

const tarjetas = (c: HTMLElement) => c.querySelectorAll('button[data-recuerdo-id]')

beforeEach(() => {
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
  fetchMock.mockReset()
})
afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

describe('/galeria', () => {
  it('sin datos muestra los 8 recuerdos de ejemplo y el enlace para volver', async () => {
    fetchMock.mockRejectedValue(new Error('network down'))
    const { container } = render(await GaleriaPage())
    expect(tarjetas(container)).toHaveLength(8)
    expect(screen.getByRole('link', { name: /Volver a la sala principal/ }).getAttribute('href')).toBe('/')
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy()
  })

  it('con datos reales los muestra primero y completa con ejemplos grises', async () => {
    fetchMock.mockImplementation(async (q: string) => (/recuerdo/.test(q) ? real : null))
    const { container } = render(await GaleriaPage())
    expect(tarjetas(container)).toHaveLength(8)
    expect(tarjetas(container)[0].getAttribute('data-recuerdo-id')).toBe('r1')
    expect(screen.getByAltText('Playa al atardecer')).toBeTruthy()
    expect(screen.getAllByText('Foto pendiente')).toHaveLength(7)
  })

  it('con MOSTRAR_EJEMPLOS=false muestra solo los reales', async () => {
    vi.stubEnv('MOSTRAR_EJEMPLOS', 'false')
    fetchMock.mockImplementation(async (q: string) => (/recuerdo/.test(q) ? real : null))
    const { container } = render(await GaleriaPage())
    expect(tarjetas(container)).toHaveLength(1)
  })
})