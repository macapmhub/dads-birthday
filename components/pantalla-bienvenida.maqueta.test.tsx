import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

vi.mock('@/components/reproductor/reproductor-provider', () => ({
  useReproductor: () => ({ startFromWelcome: vi.fn() }),
}))

import {
  ETIQUETA_POR_DEFECTO,
  FIRMA_POR_DEFECTO,
  PantallaBienvenida,
  SUBTITULO_POR_DEFECTO,
  TITULO_POR_DEFECTO,
} from './pantalla-bienvenida'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('Pantalla de bienvenida: tarjeta postal', () => {
  it('muestra los textos de ejemplo y un único botón de entrada', () => {
    render(<PantallaBienvenida textoPantallaBienvenida="Abrir regalo" />)
    expect(screen.getByText(ETIQUETA_POR_DEFECTO)).toBeTruthy()
    expect(screen.getByRole('heading', { name: TITULO_POR_DEFECTO })).toBeTruthy()
    expect(screen.getByText(SUBTITULO_POR_DEFECTO)).toBeTruthy()
    expect(screen.getByText(FIRMA_POR_DEFECTO)).toBeTruthy()
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getByRole('button').textContent).toBe('Abrir regalo')
  })

  it('los textos decorativos se pueden reemplazar', () => {
    render(<PantallaBienvenida titulo="Para Juan" firma="Tu familia" />)
    expect(screen.getByRole('heading', { name: 'Para Juan' })).toBeTruthy()
    expect(screen.getByText('Tu familia')).toBeTruthy()
  })
})
describe('Pantalla de bienvenida: sobre de carta', () => {
  it('dibuja la solapa triangular, el sello de lacre con corazón y el botón "Abrir mi carta"', () => {
    const { container } = render(<PantallaBienvenida />)
    expect(container.querySelector('svg polygon')!.getAttribute('fill')).toBe('#EFE6D8')
    const sello = container.querySelector('.bg-\\[\\#9A3412\\].rounded-full:not(button)')
    expect(sello).not.toBeNull()
    expect(sello!.querySelector('svg')).not.toBeNull()
    expect(screen.getByRole('button').textContent).toBe('Abrir mi carta')
    expect(screen.getByRole('button').className).toContain('rounded-full')
  })
})