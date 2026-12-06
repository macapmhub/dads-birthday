import { formatFecha } from '@/lib/format-fecha'
import { rotationForId } from '@/lib/rotation'
import { imageUrl } from '@/lib/sanity/image'
import type { Recuerdo, RecuerdoViewModel } from '@/lib/sanity/types'
import { sortRecuerdos } from '@/lib/sort-recuerdos'
import { chunkIntoRows } from './chunk-rows'

/** Lee el tamano de la foto del id del asset (image-<hash>-<ancho>x<alto>-<ext>) y aplica el recorte. */
export function dimensiones(imagen: Recuerdo['imagen']): { imageWidth?: number; imageHeight?: number } {
  const m = /-(\d+)x(\d+)-[a-z0-9]+$/i.exec(imagen?.asset?._ref ?? '')
  if (!m) return {}
  let w = Number(m[1])
  let h = Number(m[2])
  const c = imagen?.crop
  if (c) {
    w *= 1 - c.left - c.right
    h *= 1 - c.top - c.bottom
  }
  return w > 0 && h > 0 ? { imageWidth: Math.round(w), imageHeight: Math.round(h) } : {}
}

/**
 * Sorts Recuerdos and maps them to view models (Req 6.2, 6.10, 7.8, 14.1).
 * A Recuerdo without an image file gets no `imageUrl`, so the UI shows a placeholder.
 */
export function buildViewModels(recuerdos: readonly Recuerdo[]): RecuerdoViewModel[] {
  return sortRecuerdos(recuerdos).map((r) => {
    const fechaFormateada = formatFecha(r.fecha) || r.fechaTexto
    return {
      id: r._id,
      titulo: r.titulo,
      imageUrl: r.imagen?.asset ? imageUrl(r.imagen) : undefined,
      ...dimensiones(r.imagen),
      alt: r.imagen?.alt || r.titulo || 'Recuerdo',
      mensaje: r.mensaje,
      fechaFormateada: fechaFormateada || undefined,
      rotationDeg: rotationForId(r._id),
    }
  })
}

export function buildRows(recuerdos: readonly Recuerdo[]): RecuerdoViewModel[][] {
  return chunkIntoRows(buildViewModels(recuerdos))
}