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
      description: 'Texto del botón de entrada. Si se deja vacío se muestra "Ver tu sorpresa".',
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
  ],
  preview: {
    prepare: () => ({title: 'Configuración de la página'}),
  },
})
