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
  /** Fondo de la pared; si falta se usa el fondo por defecto. */
  imagenFondo?: SanityImage
  /** Marco de las fotos (PNG transparente); si falta se usa /images/marco-museo.png. */
  imagenMarco?: SanityImage
  /** Grosor del marco dentro de su imagen, en % (5 a 45). Solo aplica con imagenMarco. */
  grosorMarco?: number
  /** Papel de la carta de dedicatoria (PNG transparente); si falta se usa /images/carta-dedicatoria.png. */
  imagenCarta?: SanityImage
  /** Tamano de las esquinas de la carta dentro de su imagen, en % (10 a 45). Solo aplica con imagenCarta. */
  grosorCarta?: number
  /** Textos de la pantalla de bienvenida; si faltan se usan los de por defecto. */
  etiquetaBienvenida?: string
  tituloBienvenida?: string
  mensajeBienvenida?: string
  firmaBienvenida?: string
}

/** Document `recuerdo`. */
export interface Recuerdo {
  _id: string
  _type?: 'recuerdo'
  titulo?: string
  /** Puede faltar o no tener archivo; en ese caso se muestra un cuadro "Foto pendiente". */
  imagen?: SanityImage & { alt?: string }
  mensaje: PortableTextBlock[]
  /** ISO date (YYYY-MM-DD) */
  fecha?: string
  /** Fecha libre ("Verano 2018"). Solo la usan los datos de ejemplo. */
  fechaTexto?: string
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
  /** Sin valor cuando la foto aun no esta cargada (se muestra un placeholder). */
  imageUrl?: string
  /** Tamano real de la foto (segun su asset) para mostrarla sin recortes ni franjas. */
  imageWidth?: number
  imageHeight?: number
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
