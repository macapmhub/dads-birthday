import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { Recuerdo } from '@/lib/sanity/types'
import { buildViewModels } from './build-view-models'
import { Galeria } from './galeria'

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
})
afterEach(cleanup)

const recuerdo = (id: string, ref: string, crop?: Recuerdo['imagen'] extends infer I ? (I extends { crop?: infer C } ? C : never) : never): Recuerdo => ({
  _id: id,
  titulo: 'Mi foto',
  imagen: { asset: { _ref: ref }, alt: 'Una foto', ...(crop ? { crop } : {}) },
  mensaje: [],
})

describe('Modal: foto completa y sin franjas', () => {
  it('toma el tamaño real de la foto desde el asset (vertical y horizontal)', () => {
    const [h, v] = buildViewModels([
      recuerdo('h', 'image-abc-4000x3000-jpg'),
      recuerdo('v', 'image-def-3000x4000-png'),
    ])
    expect([h.imageWidth, h.imageHeight]).toEqual([4000, 3000])
    expect([v.imageWidth, v.imageHeight]).toEqual([3000, 4000])
  })

  it('aplica el recorte de Sanity al tamaño', () => {
    const [r] = buildViewModels([
      recuerdo('c', 'image-abc-1000x1000-jpg', { top: 0.1, bottom: 0.1, left: 0, right: 0.5 }),
    ])
    expect([r.imageWidth, r.imageHeight]).toEqual([500, 800])
  })

  it('el modal muestra la imagen entera (object-contain, sin altura fija) en una tarjeta compacta', () => {
    const { container } = render(<Galeria recuerdos={[recuerdo('v', 'image-def-3000x4000-png')]} />)
    fireEvent.click(container.querySelector('button[data-recuerdo-id]')!)
    const dialog = screen.getByRole('dialog')
    const img = dialog.querySelector('img')!
    expect(img.getAttribute('width')).toBe('3000')
    expect(img.getAttribute('height')).toBe('4000')
    expect(img.className).toContain('object-contain')
    expect(img.className).toContain('max-h-[55vh]')
    expect(img.className).toContain('w-auto')
    expect(img.className).not.toContain('object-cover')
    expect(dialog.className).toContain('w-[94vw]')
    expect(dialog.className).toContain('max-w-3xl')
    expect(dialog.querySelector('.max-h-\\[90vh\\].overflow-y-auto')).not.toBeNull()
    const titulo = dialog.querySelector('h2')!
    expect(titulo.className).toContain('font-display')
    expect(titulo.className).toContain('italic')
    expect(dialog.textContent).toContain('Ficha de la obra')
  })
})