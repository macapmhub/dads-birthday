// GROQ queries, fetched with `next: { tags: [...] }` for on-demand revalidation.

export const configuracionPaginaQuery = `*[_type == "configuracionPagina"][0]{
  tituloPrincipal, subtitulo, textoPantallaBienvenida,
  tituloSeccionInferior, textoSeccionInferior, imagenSeccionInferior,
  etiquetaBienvenida, tituloBienvenida, mensajeBienvenida, firmaBienvenida,
  imagenFondo, imagenMarco, grosorMarco, imagenCarta, grosorCarta
}`

export const recuerdosQuery = `*[_type == "recuerdo" && defined(imagen) && defined(mensaje)]
  | order(orden asc, fecha asc) {
    _id, titulo, imagen, mensaje, fecha, orden
}`

export const cancionesQuery = `*[_type == "cancion" && defined(archivoAudio)]{
    _id, titulo, artista, "audioUrl": archivoAudio.asset->url
}`

/** Cache tags used by pages and by the revalidation webhook. */
export const TAGS = {
  pagina: 'pagina',
  recuerdos: 'recuerdos',
  canciones: 'canciones',
} as const
