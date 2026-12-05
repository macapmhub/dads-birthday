// Funciones puras de la carga inicial (sin red). Probadas en carga-inicial-lib.test.ts
import { randomBytes } from 'node:crypto'

const key = () => randomBytes(6).toString('hex')

const DECORADORES = { '***': ['strong', 'em'], '**': ['strong'], '__': ['underline'], '*': ['em'] }
const ESTILOS = [['### ', 'h4'], ['## ', 'h3'], ['# ', 'h2'], ['> ', 'blockquote']]

/** Convierte marcas **negrita**, *cursiva*, ***ambas*** y __subrayado__ en spans de Portable Text. */
export function parsearInline(texto) {
  const spans = []
  const re = /(\*\*\*|\*\*|__|\*)(?=\S)([\s\S]*?\S)\1/g
  let ultimo = 0
  const agregar = (text, marks) => { if (text) spans.push({ _type: 'span', _key: key(), text, marks }) }
  for (const m of texto.matchAll(re)) {
    agregar(texto.slice(ultimo, m.index), [])
    agregar(m[2], DECORADORES[m[1]])
    ultimo = m.index + m[0].length
  }
  agregar(texto.slice(ultimo), [])
  return spans.length ? spans : [{ _type: 'span', _key: key(), text: '', marks: [] }]
}

/**
 * Convierte parrafos en bloques Portable Text, uno por parrafo.
 * Prefijos de estilo: "# " (titulo), "## " (subtitulo), "### " (subtitulo menor), "> " (cita).
 */
export function aBloques(parrafos) {
  return parrafos
    .map((p) => p.trim())
    .filter(Boolean)
    .map((texto) => {
      const estilo = ESTILOS.find(([prefijo]) => texto.startsWith(prefijo))
      const limpio = estilo ? texto.slice(estilo[0].length).trim() : texto
      return {
        _type: 'block',
        _key: key(),
        style: estilo ? estilo[1] : 'normal',
        markDefs: [],
        children: parsearInline(limpio),
      }
    })
}
/**
 * Lee el .txt de recuerdos. Cada linea empieza con "<numero>." (o ")" / ":" / "-").
 * Las lineas sin numero se agregan como parrafo extra al recuerdo anterior.
 * @returns {Map<number, string[]>} numero -> parrafos
 */
export function parsearRecuerdos(contenido) {
  const mapa = new Map()
  let actual = null
  for (const linea of contenido.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const m = linea.match(/^\s*(\d+)\s*[.):\-]\s*(.*)$/)
    if (m) {
      actual = Number(m[1])
      const parrafos = mapa.get(actual) ?? []
      if (m[2].trim()) parrafos.push(m[2].trim())
      mapa.set(actual, parrafos)
    } else if (linea.trim() && actual !== null) {
      mapa.get(actual).push(linea.trim())
    }
  }
  return mapa
}

/** Primera linea no vacia = titulo; el resto, parrafos separados por lineas en blanco. */
export function parsearSeccionInferior(contenido) {
  const lineas = contenido.replace(/^\uFEFF/, '').split(/\r?\n/)
  const i = lineas.findIndex((l) => l.trim())
  if (i === -1) return { titulo: undefined, parrafos: [] }
  const titulo = lineas[i].trim()
  const parrafos = lineas
    .slice(i + 1)
    .join('\n')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)
  return { titulo, parrafos }
}

export const EXT_IMAGEN = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.tif', '.tiff']

/** Clasifica los archivos de la carpeta. */
export function clasificarArchivos(nombres) {
  const res = { imagenes: new Map(), inferior: null, textoRecuerdos: null, textoInferior: null, imagenesTexto: [], ignorados: [] }
  for (const nombre of nombres) {
    const punto = nombre.lastIndexOf('.')
    const base = punto === -1 ? nombre : nombre.slice(0, punto)
    const ext = punto === -1 ? '' : nombre.slice(punto).toLowerCase()
    if (/^\d+$/.test(base) && EXT_IMAGEN.includes(ext)) res.imagenes.set(Number(base), nombre)
    else if (base.toLowerCase() === 'imagen-inferior' && EXT_IMAGEN.includes(ext)) res.inferior = nombre
    else if (/^texto-pantalla-principal-\d+$/i.test(base) && EXT_IMAGEN.includes(ext)) res.imagenesTexto.push(nombre)
    else if (base.toLowerCase() === 'seccion-inferior' && ext === '.txt') res.textoInferior = nombre
    else if (ext === '.txt' && !res.textoRecuerdos) res.textoRecuerdos = nombre
    else res.ignorados.push(nombre)
  }
  return res
}
