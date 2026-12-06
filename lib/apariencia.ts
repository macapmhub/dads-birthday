// Apariencia editable desde Sanity: fondo de la pared, marco de las fotos y papel de la carta.
// Devuelve variables CSS que el layout pone en <body>; globals.css las usa y, si no existen,
// mantiene el fondo, el marco y la carta por defecto.
import { imageUrl } from './sanity/image'
import type { ConfiguracionPagina, SanityImage } from './sanity/types'

export const GROSOR_MARCO_MIN = 5
export const GROSOR_MARCO_MAX = 45
export const GROSOR_MARCO_POR_DEFECTO = 20

export const GROSOR_CARTA_MIN = 10
export const GROSOR_CARTA_MAX = 45
export const GROSOR_CARTA_POR_DEFECTO = 25

export type VariablesApariencia = Partial<
  Record<
    '--fondo-pared' | '--marco-imagen' | '--marco-corte' | '--carta-imagen' | '--carta-corte',
    string
  >
>

const tieneArchivo = (img?: SanityImage): img is SanityImage => Boolean(img?.asset?._ref)

/** Valor CSS url("...") seguro: escapa comillas, barras y saltos de linea. */
const cssUrl = (url: string) => `url("${url.replace(/["\\\r\n]/g, (c) => encodeURIComponent(c))}")`

/** Porcentaje entre min y max; si no es un numero valido, el valor por defecto. */
function porcentaje(valor: unknown, min: number, max: number, porDefecto: number): string {
  const n = Number(valor)
  const pct = Number.isFinite(n) && n > 0 ? Math.min(max, Math.max(min, n)) : porDefecto
  return `${pct}%`
}

export function resolverApariencia(
  config:
    | Pick<
        ConfiguracionPagina,
        'imagenFondo' | 'imagenMarco' | 'grosorMarco' | 'imagenCarta' | 'grosorCarta'
      >
    | null
    | undefined,
): VariablesApariencia {
  const vars: VariablesApariencia = {}
  if (!config) return vars

  try {
    if (tieneArchivo(config.imagenFondo)) {
      vars['--fondo-pared'] = cssUrl(imageUrl(config.imagenFondo, { width: 1920, quality: 75 }))
    }
    if (tieneArchivo(config.imagenMarco)) {
      vars['--marco-imagen'] = cssUrl(imageUrl(config.imagenMarco, { width: 800, quality: 90 }))
      vars['--marco-corte'] = porcentaje(
        config.grosorMarco,
        GROSOR_MARCO_MIN,
        GROSOR_MARCO_MAX,
        GROSOR_MARCO_POR_DEFECTO,
      )
    }
    if (tieneArchivo(config.imagenCarta)) {
      vars['--carta-imagen'] = cssUrl(imageUrl(config.imagenCarta, { width: 900, quality: 90 }))
      vars['--carta-corte'] = porcentaje(
        config.grosorCarta,
        GROSOR_CARTA_MIN,
        GROSOR_CARTA_MAX,
        GROSOR_CARTA_POR_DEFECTO,
      )
    }
  } catch {
    // Un id de asset mal formado no debe tumbar la pagina: se usa la apariencia por defecto.
    return {}
  }
  return vars
}
