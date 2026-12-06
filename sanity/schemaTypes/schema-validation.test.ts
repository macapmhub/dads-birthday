import {describe, expect, it} from 'vitest'

import {cancion} from './cancion'
import {configuracionPagina} from './configuracionPagina'
import {recuerdo} from './recuerdo'
import {filterDocumentActions, filterNewDocumentTemplates, singletonTypes} from '../structure'

/**
 * Evaluador mínimo de reglas de validación de Sanity: ejecuta la función
 * `validation` real de cada campo y devuelve los mensajes de error.
 */
type Check = {kind: 'required' | 'min' | 'custom'; arg?: unknown}

function runValidation(field: unknown, value: unknown): string[] {
  const f = field as {validation?: (rule: unknown) => unknown}
  if (!f.validation) return []
  const checks: Check[] = []
  const messages: string[] = []
  const rule: Record<string, (...args: unknown[]) => unknown> = {
    required: () => (checks.push({kind: 'required'}), rule),
    min: (n) => (checks.push({kind: 'min', arg: n}), rule),
    custom: (fn) => (checks.push({kind: 'custom', arg: fn}), rule),
    error: (msg) => (messages.push(msg as string), rule),
    warning: () => rule,
  }
  f.validation(rule)
  const errors: string[] = []
  const isEmpty = value === undefined || value === null || (Array.isArray(value) && value.length === 0)
  const customMessage = messages[0] ?? 'inválido'
  for (const c of checks) {
    if (c.kind === 'required' && (value === undefined || value === null || value === '')) {
      errors.push(customMessage)
    } else if (c.kind === 'min' && Array.isArray(value) && value.length < (c.arg as number)) {
      errors.push(customMessage)
    } else if (c.kind === 'min' && isEmpty) {
      errors.push(customMessage)
    } else if (c.kind === 'custom') {
      const res = (c.arg as (v: unknown) => true | string)(value)
      if (res !== true) errors.push(res)
    }
  }
  return errors
}

const getField = (doc: {fields?: unknown[]}, name: string) =>
  (doc.fields as {name: string}[]).find((f) => f.name === name)!

describe('recuerdo: validación', () => {
  it('rechaza un recuerdo sin imagen', () => {
    expect(runValidation(getField(recuerdo, 'imagen'), undefined)).not.toHaveLength(0)
  })

  it('rechaza un recuerdo sin mensaje (ausente o vacío)', () => {
    const mensaje = getField(recuerdo, 'mensaje')
    expect(runValidation(mensaje, undefined)).not.toHaveLength(0)
    expect(runValidation(mensaje, [])).not.toHaveLength(0)
  })

  it('acepta imagen y mensaje presentes', () => {
    expect(runValidation(getField(recuerdo, 'imagen'), {asset: {_ref: 'image-abc-100x100-jpg'}})).toHaveLength(0)
    expect(runValidation(getField(recuerdo, 'mensaje'), [{_type: 'block'}])).toHaveLength(0)
  })

  it('exige texto alternativo en la imagen', () => {
    const imagen = getField(recuerdo, 'imagen') as unknown as {fields: {name: string}[]}
    const alt = imagen.fields.find((f) => f.name === 'alt')!
    expect(runValidation(alt, undefined)).not.toHaveLength(0)
    expect(runValidation(alt, 'Papá sonriendo')).toHaveLength(0)
  })

  it('titulo, fecha y orden son opcionales', () => {
    for (const name of ['titulo', 'fecha', 'orden']) {
      expect(runValidation(getField(recuerdo, name), undefined)).toHaveLength(0)
    }
  })
})

describe('cancion: validación', () => {
  it('rechaza una canción sin título', () => {
    expect(runValidation(getField(cancion, 'titulo'), undefined)).not.toHaveLength(0)
  })

  it('rechaza una canción sin archivo de audio', () => {
    expect(runValidation(getField(cancion, 'archivoAudio'), undefined)).not.toHaveLength(0)
  })

  it('restringe el selector de archivos a audio/mpeg', () => {
    const archivo = getField(cancion, 'archivoAudio') as unknown as {options: {accept: string}}
    expect(archivo.options.accept).toBe('audio/mpeg')
  })

  it('acepta un archivo MP3 y rechaza otros formatos', () => {
    const archivo = getField(cancion, 'archivoAudio')
    expect(runValidation(archivo, {asset: {_ref: 'file-abc123-mp3'}})).toHaveLength(0)
    expect(runValidation(archivo, {asset: {_ref: 'file-abc123-wav'}})).not.toHaveLength(0)
    expect(runValidation(archivo, {asset: {_ref: 'file-abc123-pdf'}})).not.toHaveLength(0)
  })

  it('artista es opcional', () => {
    expect(runValidation(getField(cancion, 'artista'), undefined)).toHaveLength(0)
  })
})

describe('configuracionPagina: campos editables de apariencia y bienvenida', () => {
  const nombres = (configuracionPagina.fields as {name: string}[]).map((f) => f.name)

  it('permite editar los textos de la bienvenida y las imágenes de fondo, marco y carta', () => {
    for (const n of [
      'textoPantallaBienvenida',
      'etiquetaBienvenida',
      'tituloBienvenida',
      'mensajeBienvenida',
      'firmaBienvenida',
      'imagenFondo',
      'imagenMarco',
      'imagenCarta',
      'grosorCarta',
    ]) {
      expect(nombres).toContain(n)
    }
  })

  it('todos son opcionales (sin ellos se usa el diseño por defecto)', () => {
    for (const n of ['etiquetaBienvenida', 'tituloBienvenida', 'mensajeBienvenida', 'firmaBienvenida', 'imagenCarta']) {
      expect(runValidation(getField(configuracionPagina, n), undefined)).toHaveLength(0)
    }
  })
})

describe('configuracionPagina: singleton', () => {
  it('está registrada como tipo singleton', () => {
    expect(singletonTypes).toContain(configuracionPagina.name)
  })

  it('no aparece en las plantillas de nuevo documento', () => {
    const templates = [
      {templateId: 'configuracionPagina'},
      {templateId: 'recuerdo'},
      {templateId: 'cancion'},
    ] as Parameters<typeof filterNewDocumentTemplates>[0]
    expect(filterNewDocumentTemplates(templates).map((t) => t.templateId)).toEqual(['recuerdo', 'cancion'])
  })

  it('quita eliminar, duplicar y desprogramar solo en el singleton', () => {
    const actions = ['publish', 'delete', 'duplicate', 'unpublish'].map((action) => {
      const fn = (() => null) as unknown as Parameters<typeof filterDocumentActions>[0][number]
      fn.action = action as typeof fn.action
      return fn
    })
    const single = filterDocumentActions(actions, {schemaType: 'configuracionPagina'} as Parameters<typeof filterDocumentActions>[1])
    expect(single.map((a) => a.action)).toEqual(['publish'])
    const other = filterDocumentActions(actions, {schemaType: 'recuerdo'} as Parameters<typeof filterDocumentActions>[1])
    expect(other).toHaveLength(4)
  })
})
