// Decide, campo por campo, que se muestra: los datos reales de Sanity siempre
// tienen prioridad; los datos de ejemplo (lib/placeholders.ts) solo completan lo que falte.
import {
  PLACEHOLDER_BOTON_BIENVENIDA,
  PLACEHOLDER_CARTA,
  PLACEHOLDER_RECUERDOS,
  PLACEHOLDER_SUBTITULO_HERO,
} from './placeholders'
import type { ConfiguracionPagina, Recuerdo } from './sanity/types'

/** Cantidad de recuerdos destacados en la pagina principal. El resto va en /galeria. */
export const RECUERDOS_DESTACADOS = 5

/** Con el relleno activo, la galeria completa se muestra con al menos esta cantidad. */
export const RECUERDOS_MINIMOS_PREVIEW = 8

/**
 * Relleno de previsualizacion: completa con recuerdos de ejemplo (foto gris + lorem ipsum)
 * hasta RECUERDOS_MINIMOS_PREVIEW. Esta activo salvo que MOSTRAR_EJEMPLOS=false.
 * Ponlo en "false" (Vercel y .env.local) cuando el contenido real este completo.
 */
export const relleno = () => process.env.MOSTRAR_EJEMPLOS !== 'false'

const conTexto = (s: string | null | undefined): s is string => !!s && s.trim() !== ''

export function resolverContenido(
  config: ConfiguracionPagina | null | undefined,
  recuerdos: readonly Recuerdo[] | null | undefined,
  { rellenarConEjemplos = relleno() }: { rellenarConEjemplos?: boolean } = {},
) {
  const reales = recuerdos ? [...recuerdos] : []
  const textoFinalReal = config?.textoSeccionInferior
  const hayTextoFinal = !!textoFinalReal && textoFinalReal.length > 0
  const hayImagenFinal = !!config?.imagenSeccionInferior?.asset

  let listaRecuerdos: Recuerdo[]
  if (reales.length === 0) listaRecuerdos = PLACEHOLDER_RECUERDOS
  else if (rellenarConEjemplos) {
    const faltan = Math.max(0, RECUERDOS_MINIMOS_PREVIEW - reales.length)
    listaRecuerdos = [...reales, ...PLACEHOLDER_RECUERDOS.slice(0, faltan)]
  } else listaRecuerdos = reales

  return {
    textoBienvenida: conTexto(config?.textoPantallaBienvenida)
      ? config.textoPantallaBienvenida
      : PLACEHOLDER_BOTON_BIENVENIDA,
    // Textos de la tarjeta de bienvenida. Sin valor (undefined) el componente usa los suyos por defecto.
    bienvenida: {
      etiqueta: conTexto(config?.etiquetaBienvenida) ? config.etiquetaBienvenida : undefined,
      titulo: conTexto(config?.tituloBienvenida) ? config.tituloBienvenida : undefined,
      subtitulo: conTexto(config?.mensajeBienvenida) ? config.mensajeBienvenida : undefined,
      firma: conTexto(config?.firmaBienvenida) ? config.firmaBienvenida : undefined,
    },
    // El Hero ya trae su propio titulo por defecto.
    tituloPrincipal: config?.tituloPrincipal,
    subtitulo: conTexto(config?.subtitulo) ? config.subtitulo : PLACEHOLDER_SUBTITULO_HERO,
    recuerdos: listaRecuerdos,
    seccionFinal: {
      tituloSeccionInferior: config?.tituloSeccionInferior,
      textoSeccionInferior: hayTextoFinal ? textoFinalReal : PLACEHOLDER_CARTA,
      imagenSeccionInferior: config?.imagenSeccionInferior,
    },
    /** Solo se dibuja el cuadro gris de la foto final si toda la seccion es de ejemplo. */
    placeholderImagenFinal: !hayTextoFinal && !hayImagenFinal,
  }
}