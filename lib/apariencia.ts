// Apariencia editable desde Sanity: fondo de la pared y marco de las fotos.
// Devuelve variables CSS que el layout pone en <body>; globals.css las usa y, si no existen,
// mantiene el fondo y el marco por defecto.
import { imageUrl } from './sanity/image'
import type { ConfiguracionPagina, SanityImage } from './sanity/types'

export const GROSOR_MARCO_MIN = 5
export const GROSOR_MARCO_MAX = 45
export const GROSOR_MARCO_POR_DEFECTO = 20

export type VariablesApariencia = Partial<
  Record<'--fondo-pared' | '--marco-imagen' | '--marco-corte', string>
>

const tieneArchivo = (img?: SanityImage): img is SanityImage => Boolean(img?.asset?._ref)

/** Valor CSS url("...") seguro: escapa comillas, barras y saltos de linea. */
const cssUrl = (url: string) => `url("${url.replace(/["\\\r\n]/g, (c) => encodeURIComponent(c))}")`

export function resolverApariencia(
  config: Pick<ConfiguracionPagina, 'imagenFondo' | 'imagenMarco' | 'grosorMarco'> | null | undefined,
): VariablesApariencia {
  const vars: VariablesApariencia = {}
  if (!config) return vars

  try {
    if (tieneArchivo(config.imagenFondo)) {
      vars['--fondo-pared'] = cssUrl(imageUrl(config.imagenFondo, { width: 1920, quality: 75 }))
    }
    if (tieneArchivo(config.imagenMarco)) {
      vars['--marco-imagen'] = cssUrl(imageUrl(config.imagenMarco, { width: 800, quality: 90 }))
      const n = Number(config.grosorMarco)
      const pct = Number.isFinite(n) && n > 0
        ? Math.min(GROSOR_MARCO_MAX, Math.max(GROSOR_MARCO_MIN, n))
        : GROSOR_MARCO_POR_DEFECTO
      vars['--marco-corte'] = `${pct}%`
    }
  } catch {
    // Un id de asset mal formado no debe tumbar la pagina: se usa la apariencia por defecto.
    return {}
  }
  return vars
}
