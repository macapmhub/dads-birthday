import { describe, expect, it } from 'vitest'
import { resolverApariencia } from './apariencia'

const img = (ref: string) => ({ asset: { _ref: ref } })

describe('resolverApariencia', () => {
  it('sin configuración o sin imágenes no define variables (se usa lo de por defecto)', () => {
    expect(resolverApariencia(null)).toEqual({})
    expect(resolverApariencia(undefined)).toEqual({})
    expect(resolverApariencia({})).toEqual({})
    expect(resolverApariencia({ imagenFondo: {} as never, imagenMarco: {} as never })).toEqual({})
  })

  it('el fondo define --fondo-pared con una url de Sanity', () => {
    const v = resolverApariencia({ imagenFondo: img('image-abc123-1920x1080-jpg') })
    expect(v['--fondo-pared']).toMatch(/^url\("https:\/\/cdn\.sanity\.io\/images\/.+abc123-1920x1080\.jpg.*"\)$/)
    expect(v['--marco-imagen']).toBeUndefined()
    expect(v['--marco-corte']).toBeUndefined()
  })

  it('el marco define --marco-imagen y el corte (20% por defecto)', () => {
    const v = resolverApariencia({ imagenMarco: img('image-def456-600x814-png') })
    expect(v['--marco-imagen']).toContain('def456-600x814.png')
    expect(v['--marco-corte']).toBe('20%')
  })

  it('el grosor se respeta y se limita entre 5 y 45', () => {
    const base = { imagenMarco: img('image-def456-600x814-png') }
    expect(resolverApariencia({ ...base, grosorMarco: 17.5 })['--marco-corte']).toBe('17.5%')
    expect(resolverApariencia({ ...base, grosorMarco: 1 })['--marco-corte']).toBe('5%')
    expect(resolverApariencia({ ...base, grosorMarco: 90 })['--marco-corte']).toBe('45%')
    expect(resolverApariencia({ ...base, grosorMarco: 0 })['--marco-corte']).toBe('20%')
  })

  it('el grosor se ignora si no hay marco propio', () => {
    expect(resolverApariencia({ grosorMarco: 30 })).toEqual({})
  })

  it('la carta define --carta-imagen y el corte (25% por defecto)', () => {
    const v = resolverApariencia({ imagenCarta: img('image-aaa111-555x620-png') })
    expect(v['--carta-imagen']).toContain('aaa111-555x620.png')
    expect(v['--carta-corte']).toBe('25%')
    expect(v['--marco-imagen']).toBeUndefined()
    expect(v['--fondo-pared']).toBeUndefined()
  })

  it('el tamaño de las esquinas de la carta se respeta y se limita entre 10 y 45', () => {
    const base = { imagenCarta: img('image-aaa111-555x620-png') }
    expect(resolverApariencia({ ...base, grosorCarta: 30 })['--carta-corte']).toBe('30%')
    expect(resolverApariencia({ ...base, grosorCarta: 2 })['--carta-corte']).toBe('10%')
    expect(resolverApariencia({ ...base, grosorCarta: 80 })['--carta-corte']).toBe('45%')
    expect(resolverApariencia({ ...base, grosorCarta: 0 })['--carta-corte']).toBe('25%')
  })

  it('el tamaño de la carta se ignora sin carta propia, y fondo, marco y carta son independientes', () => {
    expect(resolverApariencia({ grosorCarta: 30 })).toEqual({})
    const v = resolverApariencia({
      imagenFondo: img('image-abc123-1920x1080-jpg'),
      imagenMarco: img('image-def456-600x814-png'),
      imagenCarta: img('image-aaa111-555x620-png'),
    })
    expect(Object.keys(v).sort()).toEqual(
      ['--carta-corte', '--carta-imagen', '--fondo-pared', '--marco-corte', '--marco-imagen'],
    )
  })

  it('un id de asset mal formado no lanza: vuelve a lo de por defecto', () => {
    expect(resolverApariencia({ imagenFondo: img('no-es-un-asset') })).toEqual({})
  })
})
