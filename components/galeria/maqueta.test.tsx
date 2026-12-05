import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { PLACEHOLDER_RECUERDOS } from '@/lib/placeholders'
import type { Recuerdo } from '@/lib/sanity/types'
import { Galeria } from './galeria'

beforeEach(() => {
  // jsdom lacks IntersectionObserver, which framer-motion's whileInView needs.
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

const tarjetas = (c: HTMLElement) => c.querySelectorAll('button[data-recuerdo-id]')
const tituloModal = () => within(screen.getByRole('dialog')).getByRole('heading', { level: 2 }).textContent

describe('Galería con la maqueta de ejemplo', () => {
  it('destacada: muestra solo 5 tarjetas sin <img>, con "Foto pendiente", título y fecha', () => {
    const { container } = render(
      <Galeria recuerdos={PLACEHOLDER_RECUERDOS} limite={5} enlaceGaleria />,
    )
    expect(tarjetas(container)).toHaveLength(5)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getAllByText('Foto pendiente')).toHaveLength(5)
    expect(screen.getByText('Lorem ipsum dolor')).toBeTruthy()
    expect(screen.getByText('Lorem 2018')).toBeTruthy()
    expect(screen.queryByText('Magna aliqua')).toBeNull()
  })

  it('destacada: enlaza a /galeria', () => {
    render(<Galeria recuerdos={PLACEHOLDER_RECUERDOS} limite={5} enlaceGaleria />)
    expect(screen.getByRole('link', { name: /Ir a galería/ }).getAttribute('href')).toBe('/galeria')
  })

  it('completa: muestra los 8 recuerdos y no el enlace', () => {
    const { container } = render(<Galeria recuerdos={PLACEHOLDER_RECUERDOS} variante="completa" />)
    expect(tarjetas(container)).toHaveLength(8)
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('una foto pendiente se puede abrir y muestra su texto', () => {
    const { container } = render(<Galeria recuerdos={PLACEHOLDER_RECUERDOS} limite={5} />)
    fireEvent.click(tarjetas(container)[0])
    const dialog = screen.getByRole('dialog')
    expect(tituloModal()).toBe('Lorem ipsum dolor')
    expect(dialog.textContent).toContain('consectetur adipiscing elit')
    expect(dialog.textContent).toContain('Foto pendiente')
  })
})

describe('Modal: navegación entre recuerdos', () => {
  function abrirPrimero() {
    const { container } = render(<Galeria recuerdos={PLACEHOLDER_RECUERDOS} limite={5} />)
    fireEvent.click(tarjetas(container)[0])
  }

  it('las flechas circulares avanzan y retroceden, y dan la vuelta', () => {
    abrirPrimero()
    fireEvent.click(screen.getByRole('button', { name: 'Recuerdo siguiente' }))
    expect(tituloModal()).toBe('Consectetur adipiscing')
    fireEvent.click(screen.getByRole('button', { name: 'Recuerdo anterior' }))
    fireEvent.click(screen.getByRole('button', { name: 'Recuerdo anterior' }))
    expect(tituloModal()).toBe('Ut labore et dolore') // último de los 5 destacados
    fireEvent.click(screen.getByRole('button', { name: 'Recuerdo siguiente' }))
    expect(tituloModal()).toBe('Lorem ipsum dolor')
  })

  it('ArrowRight / ArrowLeft del teclado navegan y Escape cierra', async () => {
    abrirPrimero()
    fireEvent.keyDown(document, { key: 'ArrowRight' })
    expect(tituloModal()).toBe('Consectetur adipiscing')
    fireEvent.keyDown(document, { key: 'ArrowLeft' })
    expect(tituloModal()).toBe('Lorem ipsum dolor')
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('con un solo recuerdo no hay flechas', () => {
    const { container } = render(<Galeria recuerdos={[PLACEHOLDER_RECUERDOS[0]]} />)
    fireEvent.click(tarjetas(container)[0])
    expect(screen.queryByRole('button', { name: 'Recuerdo siguiente' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Recuerdo anterior' })).toBeNull()
  })
})

describe('Orden: reales antes que ejemplos', () => {
  it('un recuerdo real sin orden queda antes que los de ejemplo', () => {
    const real = {
      _id: 'real-1',
      titulo: 'Mi foto',
      imagen: { alt: 'x' },
      mensaje: [],
    } as unknown as Recuerdo
    const { container } = render(<Galeria recuerdos={[real, ...PLACEHOLDER_RECUERDOS]} variante="completa" />)
    expect(tarjetas(container)[0].getAttribute('data-recuerdo-id')).toBe('real-1')
  })
})

describe('Recuerdo real sin archivo de imagen', () => {
  it('muestra el cuadro "Foto pendiente" y sigue siendo clicable', () => {
    const sinFoto = {
      _id: 'r1',
      titulo: 'Sin foto',
      imagen: { alt: 'x' },
      mensaje: [],
    } as unknown as Recuerdo
    const { container } = render(<Galeria recuerdos={[sinFoto]} />)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('Foto pendiente')).toBeTruthy()
    fireEvent.click(tarjetas(container)[0])
    expect(screen.getByRole('dialog')).toBeTruthy()
  })
})