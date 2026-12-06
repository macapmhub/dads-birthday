import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { FondoSala } from './fondo-sala'

afterEach(cleanup)

const capa = (c: HTMLElement) => c.firstElementChild as HTMLElement

describe('FondoSala: respaldo del fondo', () => {
  it('sin imagen de Sanity (undefined, null o vacío) usa el fondo por defecto con velo sutil', () => {
    for (const valor of [undefined, null, '']) {
      const { container, unmount } = render(<FondoSala fondo={valor} />)
      const div = capa(container)
      expect(div.className).toContain('pared-museo-burdeos')
      expect(div.getAttribute('data-fondo-sala')).toBe('default')
      expect(div.style.backgroundImage).toBe('')
      expect(div.firstElementChild!.className).toContain('bg-black/15')
      unmount()
    }
  })

  it('con imagen de Sanity la aplica en la capa fija y no usa el fondo por defecto', () => {
    const { container } = render(<FondoSala fondo={'url("https://cdn.sanity.io/images/p/d/abc-1920x1080.jpg")'} />)
    const div = capa(container)
    expect(div.className).not.toContain('pared-museo-burdeos')
    expect(div.getAttribute('data-fondo-sala')).toBe('imagen')
    expect(div.style.backgroundImage).toContain('cdn.sanity.io/images/p/d/abc-1920x1080.jpg')
  })

  it('es una capa fija, a pantalla completa, decorativa y sin interacción detrás del contenido', () => {
    const { container } = render(<FondoSala />)
    const div = capa(container)
    for (const c of ['fixed', 'inset-0', '-z-10', 'pointer-events-none', 'bg-cover', 'bg-center', 'bg-no-repeat']) {
      expect(div.className).toContain(c)
    }
    expect(div.getAttribute('aria-hidden')).toBe('true')
  })
})
