import { describe, expect, it } from 'vitest'
import { aBloques, parsearInline, clasificarArchivos, parsearRecuerdos, parsearSeccionInferior } from './carga-inicial-lib.mjs'

describe('carga inicial: parsearRecuerdos', () => {
  it('lee líneas numeradas con distintos separadores y sangría', () => {
    const m = parsearRecuerdos('1. Hola papá\r\n   7. Séptimo: con dos puntos\n12) Doce\n')
    expect([...m.keys()]).toEqual([1, 7, 12])
    expect(m.get(7)).toEqual(['Séptimo: con dos puntos'])
  })
  it('agrega líneas sin número como párrafo del recuerdo anterior y descarta líneas vacías iniciales', () => {
    const m = parsearRecuerdos('\uFEFF\nintro suelta\n2. Uno\ncontinuación\n\n3. Tres')
    expect(m.get(2)).toEqual(['Uno', 'continuación'])
    expect(m.has(3)).toBe(true)
    expect(m.size).toBe(2)
  })
})

describe('carga inicial: sección inferior y bloques', () => {
  it('primera línea es el título y los párrafos se separan por línea en blanco', () => {
    const r = parsearSeccionInferior('\nGracias, papá\n\nPrimera línea\nsigue aquí\n\nSegundo párrafo')
    expect(r.titulo).toBe('Gracias, papá')
    expect(r.parrafos).toEqual(['Primera línea sigue aquí', 'Segundo párrafo'])
  })
  it('genera bloques Portable Text válidos con _key únicas', () => {
    const b = aBloques(['a', ' ', 'b'])
    expect(b).toHaveLength(2)
    expect(b[0]._type).toBe('block')
    expect(b[0].children[0].text).toBe('a')
    expect(new Set([b[0]._key, b[1]._key, b[0].children[0]._key]).size).toBe(3)
  })
})

describe('carga inicial: clasificarArchivos', () => {
  it('separa imágenes numeradas, imagen inferior, textos e ignorados', () => {
    const r = clasificarArchivos([
      '1.jpg', '10.PNG', '2.jpeg', 'imagen-inferior.webp', 'textos.txt',
      'seccion-inferior.txt', 'texto-pantalla-principal-1.jpg', '3.heic',
    ])
    expect([...r.imagenes.keys()].sort((a: number, b: number) => a - b)).toEqual([1, 2, 10])
    expect(r.inferior).toBe('imagen-inferior.webp')
    expect(r.textoRecuerdos).toBe('textos.txt')
    expect(r.textoInferior).toBe('seccion-inferior.txt')
    expect(r.imagenesTexto).toEqual(['texto-pantalla-principal-1.jpg'])
    expect(r.ignorados).toEqual(['3.heic'])
  })
})

describe('carga inicial: formato de texto', () => {
  it('convierte negrita, cursiva, ambas y subrayado en marcas', () => {
    const s = parsearInline('Hola **papá**, *te* quiero ***mucho*** y __siempre__.')
    expect(s.map((x: { text: string }) => x.text).join('')).toBe('Hola papá, te quiero mucho y siempre.')
    const marcas = (t: string) => s.find((x: { text: string }) => x.text === t)?.marks
    expect(marcas('papá')).toEqual(['strong'])
    expect(marcas('te')).toEqual(['em'])
    expect(marcas('mucho')).toEqual(['strong', 'em'])
    expect(marcas('siempre')).toEqual(['underline'])
    expect(marcas('Hola ')).toEqual([])
  })
  it('deja intactos asteriscos sueltos y texto sin formato', () => {
    expect(parsearInline('2 * 3 = 6').map((x: { text: string }) => x.text).join('')).toBe('2 * 3 = 6')
  })
  it('aplica estilos de bloque por prefijo', () => {
    const b = aBloques(['# Título', '## Sub', '> Cita **fuerte**', 'Normal'])
    expect(b.map((x: { style: string }) => x.style)).toEqual(['h2', 'h3', 'blockquote', 'normal'])
    expect(b[0].children[0].text).toBe('Título')
    expect(b[2].children[1].marks).toEqual(['strong'])
  })
})