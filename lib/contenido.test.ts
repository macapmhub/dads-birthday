import { describe, expect, it, vi } from 'vitest'
import { RECUERDOS_DESTACADOS, RECUERDOS_MINIMOS_PREVIEW, resolverContenido } from './contenido'
import {
  PLACEHOLDER_BOTON_BIENVENIDA,
  PLACEHOLDER_CARTA,
  PLACEHOLDER_RECUERDOS,
  PLACEHOLDER_SUBTITULO_HERO,
} from './placeholders'
import type { ConfiguracionPagina, PortableTextBlock, Recuerdo } from './sanity/types'

const bloque = (text: string): PortableTextBlock => ({
  _type: 'block',
  _key: 'k',
  style: 'normal',
  markDefs: [],
  children: [{ _type: 'span', _key: 's', text, marks: [] }],
})

const real: Recuerdo = {
  _id: 'real-1',
  titulo: 'Real',
  imagen: { asset: { _ref: 'image-abc-100x100-jpg' }, alt: 'Foto real' },
  mensaje: [bloque('hola')],
}

describe('resolverContenido: datos de ejemplo', () => {
  it('hay 8 recuerdos de ejemplo (lorem ipsum) sin orden propio', () => {
    expect(PLACEHOLDER_RECUERDOS).toHaveLength(8)
    expect(RECUERDOS_DESTACADOS).toBe(5)
    expect(PLACEHOLDER_RECUERDOS[0].titulo).toBe('Lorem ipsum dolor')
    expect(PLACEHOLDER_RECUERDOS[4].fechaTexto).toBe('Elit 2023')
    expect(PLACEHOLDER_RECUERDOS.every((r) => r.orden === undefined)).toBe(true)
    expect(PLACEHOLDER_RECUERDOS.every((r) => r.imagen === undefined)).toBe(true)
  })

  it.each([
    ['sin configuración ni recuerdos (null)', null, null],
    ['sin configuración ni recuerdos (undefined)', undefined, undefined],
    ['recuerdos vacíos y configuración vacía', {}, []],
  ])('usa la maqueta completa: %s', (_n, config, recuerdos) => {
    const c = resolverContenido(config as ConfiguracionPagina | null, recuerdos as Recuerdo[] | null)
    expect(c.textoBienvenida).toBe(PLACEHOLDER_BOTON_BIENVENIDA)
    expect(c.recuerdos).toBe(PLACEHOLDER_RECUERDOS)
    expect(c.seccionFinal.textoSeccionInferior).toBe(PLACEHOLDER_CARTA)
    expect(c.placeholderImagenFinal).toBe(true)
  })

  it('sin subtítulo usa la frase introductoria; con subtítulo real lo respeta', () => {
    expect(resolverContenido({}, []).subtitulo).toBe(PLACEHOLDER_SUBTITULO_HERO)
    expect(resolverContenido({ subtitulo: '  ' }, []).subtitulo).toBe(PLACEHOLDER_SUBTITULO_HERO)
    expect(resolverContenido({ subtitulo: 'Mío' }, []).subtitulo).toBe('Mío')
  })

  it('los textos de la tarjeta de bienvenida vienen de Sanity; los vacíos quedan sin valor (usa el defecto)', () => {
    const c = resolverContenido(
      {
        etiquetaBienvenida: 'Una sala para ti',
        tituloBienvenida: 'Para Papá',
        mensajeBienvenida: 'Pasa, mira.',
        firmaBienvenida: 'Tu hija',
      },
      [],
    )
    expect(c.bienvenida).toEqual({
      etiqueta: 'Una sala para ti',
      titulo: 'Para Papá',
      subtitulo: 'Pasa, mira.',
      firma: 'Tu hija',
    })
    const vacio = resolverContenido({ etiquetaBienvenida: '  ', tituloBienvenida: '' }, [])
    expect(vacio.bienvenida).toEqual({
      etiqueta: undefined,
      titulo: undefined,
      subtitulo: undefined,
      firma: undefined,
    })
    expect(resolverContenido(null, null).bienvenida.titulo).toBeUndefined()
  })

  it('texto de bienvenida en blanco cuenta como vacío', () => {
    const c = resolverContenido({ textoPantallaBienvenida: '   ' }, [])
    expect(c.textoBienvenida).toBe(PLACEHOLDER_BOTON_BIENVENIDA)
  })
})

describe('resolverContenido: relleno de recuerdos', () => {
  it('con el relleno apagado solo se muestran los recuerdos reales', () => {
    const c = resolverContenido({}, [real], { rellenarConEjemplos: false })
    expect(c.recuerdos).toEqual([real])
  })

  it('con el relleno activo los reales van primero y se completa hasta el mínimo', () => {
    const c = resolverContenido({}, [real], { rellenarConEjemplos: true })
    expect(c.recuerdos).toHaveLength(RECUERDOS_MINIMOS_PREVIEW)
    expect(c.recuerdos[0]).toBe(real)
    expect(c.recuerdos.slice(1)).toEqual(PLACEHOLDER_RECUERDOS.slice(0, RECUERDOS_MINIMOS_PREVIEW - 1))
  })

  it('el relleno no agrega nada si ya hay suficientes recuerdos reales', () => {
    const muchos = Array.from({ length: 9 }, (_, i) => ({ ...real, _id: `real-${i}` }))
    const c = resolverContenido({}, muchos, { rellenarConEjemplos: true })
    expect(c.recuerdos).toEqual(muchos)
  })

  it('MOSTRAR_EJEMPLOS=false apaga el relleno por defecto', () => {
    vi.stubEnv('MOSTRAR_EJEMPLOS', 'false')
    expect(resolverContenido({}, [real]).recuerdos).toEqual([real])
    vi.unstubAllEnvs()
    expect(resolverContenido({}, [real]).recuerdos).toHaveLength(RECUERDOS_MINIMOS_PREVIEW)
  })
})

describe('resolverContenido: los datos reales tienen prioridad', () => {
  it('conserva el texto de bienvenida, título y subtítulo reales', () => {
    const c = resolverContenido(
      { textoPantallaBienvenida: 'Entra', tituloPrincipal: 'T', subtitulo: 'S' },
      [],
    )
    expect(c.textoBienvenida).toBe('Entra')
    expect(c.tituloPrincipal).toBe('T')
    expect(c.subtitulo).toBe('S')
  })

  it('con texto final real no usa la carta de ejemplo ni el cuadro gris', () => {
    const texto = [bloque('mi carta')]
    const c = resolverContenido({ textoSeccionInferior: texto }, [])
    expect(c.seccionFinal.textoSeccionInferior).toBe(texto)
    expect(c.placeholderImagenFinal).toBe(false)
  })

  it('con imagen final real no dibuja el cuadro gris', () => {
    const imagen = { asset: { _ref: 'image-abc-100x100-jpg' } }
    const c = resolverContenido({ imagenSeccionInferior: imagen }, [])
    expect(c.seccionFinal.imagenSeccionInferior).toBe(imagen)
    expect(c.placeholderImagenFinal).toBe(false)
  })
})