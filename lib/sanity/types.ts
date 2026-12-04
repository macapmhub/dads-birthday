import type { PortableTextBlock } from '@portabletext/types'

export type { PortableTextBlock }

export interface SanityImage {
  asset: { _ref: string }
  hotspot?: { x: number; y: number; height: number; width: number }
  crop?: { top: number; bottom: number; left: number; right: number }
}

/** Singleton document `configuracionPagina`. */
export interface ConfiguracionPagina {
  _id?: string
  _type?: 'configuracionPagina'
  tituloPrincipal?: string
  subtitulo?: string
  textoPantallaBienvenida?: string
  tituloSeccionInferior?: string
  textoSeccionInferior?: PortableTextBlock[]
  imagenSeccionInferior?: SanityImage
}

/** Document `recuerdo`. */
export interface Recuerdo {
  _id: string
  _type?: 'recuerdo'
  titulo?: string
  imagen: SanityImage & { alt: string }
  mensaje: PortableTextBlock[]
  /** ISO date (YYYY-MM-DD) */
  fecha?: string
  orden?: number
}

/** Document `cancion`, as projected by `cancionesQuery`. */
export interface Cancion {
  _id: string
  _type?: 'cancion'
  titulo: string
  artista?: string
  /** Resolved from `archivoAudio.asset->url`. */
  audioUrl: string
}

// Client-side view models (derived, not persisted)

export interface RecuerdoViewModel {
  id: string
  titulo?: string
  imageUrl: string
  alt: string
  mensaje: PortableTextBlock[]
  fechaFormateada?: string
  rotationDeg: number
}

export interface GaleriaRow {
  items: RecuerdoViewModel[]
  /** 3 or 2 normally; any smaller number for a shorter final row. */
  size: 3 | 2 | number
}
