// Datos de ejemplo para previsualizar el diseno (fotos en gris, textos en lorem ipsum).
// Nunca reemplazan datos reales: ver lib/contenido.ts.
import type { PortableTextBlock, Recuerdo } from './sanity/types'

export const PLACEHOLDER_BOTON_BIENVENIDA = 'Entrar a la galería'

/** Frase introductoria bajo el titulo cuando no hay subtitulo en Sanity. */
export const PLACEHOLDER_SUBTITULO_HERO =
  'Cada foto guarda un pedacito de todo lo que significas para nosotros.'

function parrafo(id: string, texto: string): PortableTextBlock {
  return {
    _type: 'block',
    _key: `${id}-b`,
    style: 'normal',
    markDefs: [],
    children: [{ _type: 'span', _key: `${id}-s`, text: texto, marks: [] }],
  }
}

// Sin `orden` ni `fecha`: siempre quedan despues de los recuerdos reales al ordenar.
function recuerdoEjemplo(n: number, titulo: string, fechaTexto: string, historia: string): Recuerdo {
  const id = `placeholder-${n}`
  return { _id: id, titulo, fechaTexto, mensaje: [parrafo(id, historia)] }
}

const LOREM_1 =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'
const LOREM_2 =
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
const LOREM_3 =
  'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.'

/** 8 recuerdos de ejemplo: los primeros completan los destacados de la pagina principal. */
export const PLACEHOLDER_RECUERDOS: Recuerdo[] = [
  recuerdoEjemplo(1, 'Lorem ipsum dolor', 'Lorem 2018', LOREM_1),
  recuerdoEjemplo(2, 'Consectetur adipiscing', 'Ipsum 2020', LOREM_2),
  recuerdoEjemplo(3, 'Sed do eiusmod', 'Dolor 2021', LOREM_3),
  recuerdoEjemplo(4, 'Tempor incididunt', 'Amet 2022', LOREM_1),
  recuerdoEjemplo(5, 'Ut labore et dolore', 'Elit 2023', LOREM_2),
  recuerdoEjemplo(6, 'Magna aliqua', 'Sed 2019', LOREM_3),
  recuerdoEjemplo(7, 'Ut enim ad minim', 'Magna 2019', LOREM_1),
  recuerdoEjemplo(8, 'Quis nostrud', 'Aliqua 2023', LOREM_2),
]

export const PLACEHOLDER_CARTA: PortableTextBlock[] = [
  parrafo('carta-1', `${LOREM_1} ${LOREM_2}`),
  parrafo('carta-2', 'Lorem ipsum dolor sit amet.'),
]