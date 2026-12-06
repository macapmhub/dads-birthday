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
describe('Pantalla de bienvenida: invitación a exposición privada', () => {
  it('dibuja la invitación en papel algodón con doble marco dorado, emblema y botón "Entrar a la galería"', () => {
    const { container } = render(<PantallaBienvenida />)
    const dialog = screen.getByRole('dialog')
    expect(dialog.className).toContain('bg-[#1B0A0D]/95')
    const tarjeta = container.querySelector('.bg-\\[\\#F6F1E7\\].ring-1')
    expect(tarjeta).not.toBeNull()
    expect(tarjeta!.className).toContain('ring-[#B08D57]/50')
    expect(tarjeta!.querySelector('div.border-\\[\\#B08D57\\]\\/50')).not.toBeNull()
    expect(tarjeta!.querySelector('svg')).not.toBeNull()
    expect(screen.getByText('Exposición Privada · En honor a Papá')).toBeTruthy()
    const boton = screen.getByRole('button')
    expect(boton.textContent).toBe('Entrar a la galería')
    expect(boton.className).toContain('bg-[#8C6B32]')
    expect(boton.className).toContain('rounded-sm')
    expect(boton.className).toContain('min-h-[48px]')
  })
})