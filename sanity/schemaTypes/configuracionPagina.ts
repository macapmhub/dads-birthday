import {defineArrayMember, defineField, defineType} from 'sanity'

export const configuracionPagina = defineType({
  name: 'configuracionPagina',
  title: 'Configuración de la página',
  type: 'document',
  fields: [
    defineField({
      name: 'tituloPrincipal',
      title: 'Título principal',
      type: 'string',
      description: 'Título grande de la página. Si se deja vacío se muestra "¡Feliz Cumpleaños Papá!".',
    }),
    defineField({
      name: 'subtitulo',
      title: 'Subtítulo',
      type: 'string',
      description: 'Opcional. Aparece debajo del título principal.',
    }),
    defineField({
      name: 'textoPantallaBienvenida',
      title: 'Texto de la pantalla de bienvenida',
      type: 'string',
      description: 'Texto del botón de entrada. Si se deja vacío se muestra "Entrar a la galería".',
    }),
    defineField({
      name: 'etiquetaBienvenida',
      title: 'Bienvenida: frase pequeña de arriba',
      type: 'string',
      description:
        'Letras pequeñas sobre el título de la pantalla de bienvenida. ' +
        'Si se deja vacío se muestra "Exposición Privada · En honor a Papá".',
    }),
    defineField({
      name: 'tituloBienvenida',
      title: 'Bienvenida: título',
      type: 'string',
      description: 'Título de la pantalla de bienvenida. Si se deja vacío se muestra "Para el mejor Papá".',
    }),
    defineField({
      name: 'mensajeBienvenida',
      title: 'Bienvenida: mensaje',
      type: 'text',
      rows: 3,
      description:
        'Mensaje bajo el título de la bienvenida. Si se deja vacío se muestra el mensaje por defecto.',
    }),
    defineField({
      name: 'firmaBienvenida',
      title: 'Bienvenida: firma',
      type: 'string',
      description: 'Firma manuscrita de la bienvenida. Si se deja vacío se muestra "Con todo mi amor".',
    }),
    defineField({
      name: 'tituloSeccionInferior',
      title: 'Título de la sección inferior',
      type: 'string',
      description: 'Opcional. Aparece sobre la dedicatoria final.',
    }),
    defineField({
      name: 'textoSeccionInferior',
      title: 'Texto de la sección inferior',
      type: 'array',
      of: [defineArrayMember({type: 'block'})],
      description: 'Dedicatoria final. Si se deja vacío, la sección no se muestra.',
    }),
    defineField({
      name: 'imagenSeccionInferior',
      title: 'Imagen de la sección inferior',
      type: 'image',
      options: {hotspot: true},
      description: 'Imagen destacada que se muestra junto a la dedicatoria.',
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo',
          type: 'string',
          description: 'Describe la imagen para personas que no pueden verla.',
        }),
      ],
    }),
    defineField({
      name: 'imagenFondo',
      title: 'Fondo de la página (pared)',
      type: 'image',
      description:
        'Opcional. Imagen de la pared de la sala. Si se deja vacía se usa el fondo oscuro por defecto. ' +
        'Conviene una imagen oscura, porque los textos de la página son claros.',
    }),
    defineField({
      name: 'imagenMarco',
      title: 'Marco de las fotos',
      type: 'image',
      description:
        'Opcional. Marco que rodea las fotos y el recuadro de detalle. Debe ser un PNG con fondo transparente ' +
        '(también el hueco central). Si se deja vacío se usa el marco dorado por defecto.',
      validation: (Rule) =>
        Rule.custom((value) => {
          const ref = (value as {asset?: {_ref?: string}} | undefined)?.asset?._ref
          if (!ref || /-(png|webp)$/i.test(ref)) return true
          return 'El marco debería ser PNG (o WebP) con fondo transparente; un JPG se vería con fondo sólido.'
        }).warning(),
    }),
    defineField({
      name: 'grosorMarco',
      title: 'Grosor del marco dentro de su imagen (%)',
      type: 'number',
      initialValue: 20,
      description:
        'Solo si subes un marco propio. Es qué parte de la imagen ocupa el marco desde el borde hacia el centro ' +
        '(entre 5 y 45; normalmente 15 a 25). Si las esquinas se ven cortadas, baja el número; ' +
        'si se ve un borde de más, súbelo.',
      validation: (Rule) => Rule.min(5).max(45),
    }),
    defineField({
      name: 'imagenCarta',
      title: 'Papel de la carta de dedicatoria',
      type: 'image',
      description:
        'Opcional. Fondo de la carta final (papel con sus adornos y sello). Debe ser un PNG con fondo transparente ' +
        'y con los adornos en las cuatro esquinas. Si se deja vacío se usa la carta por defecto.',
      validation: (Rule) =>
        Rule.custom((value) => {
          const ref = (value as {asset?: {_ref?: string}} | undefined)?.asset?._ref
          if (!ref || /-(png|webp)$/i.test(ref)) return true
          return 'La carta debería ser PNG (o WebP) con fondo transparente; un JPG se vería con fondo sólido.'
        }).warning(),
    }),
    defineField({
      name: 'grosorCarta',
      title: 'Tamaño de las esquinas de la carta (%)',
      type: 'number',
      initialValue: 25,
      description:
        'Solo si subes una carta propia. Es qué parte de la imagen ocupan los adornos de cada esquina ' +
        '(entre 10 y 45; normalmente 20 a 30). Si el sello o los adornos se ven cortados, súbelo; ' +
        'si se ven estirados, bájalo.',
      validation: (Rule) => Rule.min(10).max(45),
    }),
  ],
  preview: {
    prepare: () => ({title: 'Configuración de la página'}),
  },
})
