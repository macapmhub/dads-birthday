import { formatFecha } from '@/lib/format-fecha'
import { rotationForId } from '@/lib/rotation'
import { imageUrl } from '@/lib/sanity/image'
import type { Recuerdo, RecuerdoViewModel } from '@/lib/sanity/types'
import { sortRecuerdos } from '@/lib/sort-recuerdos'
import { chunkIntoRows } from './chunk-rows'

/** Sorts Recuerdos and maps them to view models (Req 6.2, 6.10, 7.8, 14.1). */
export function buildViewModels(recuerdos: readonly Recuerdo[]): RecuerdoViewModel[] {
  return sortRecuerdos(recuerdos).map((r) => {
    const fechaFormateada = formatFecha(r.fecha)
    return {
      id: r._id,
      titulo: r.titulo,
      imageUrl: imageUrl(r.imagen),
      alt: r.imagen.alt,
      mensaje: r.mensaje,
      fechaFormateada: fechaFormateada || undefined,
      rotationDeg: rotationForId(r._id),
    }
  })
}

export function buildRows(recuerdos: readonly Recuerdo[]): RecuerdoViewModel[][] {
  return chunkIntoRows(buildViewModels(recuerdos))
}
