import {defineArrayMember, defineField, defineType} from 'sanity'

export const recuerdo = defineType({
  name: 'recuerdo',
  title: 'Recuerdo',
  type: 'document',
  fields: [
    defineField({
      name: 'titulo',
      title: 'Título',
      type: 'string',
      description: 'Opcional. Se muestra bajo la foto.',
    }),
    defineField({
      name: 'imagen',
      title: 'Imagen',
      type: 'image',
      description: 'Foto del recuerdo. Puedes ajustar el recorte y el punto de interés.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo',
          type: 'string',
          description: 'Describe lo que se ve en la foto (obligatorio).',
          validation: (Rule) => Rule.required().error('El texto alternativo es obligatorio.'),
        }),
      ],
      validation: (Rule) => Rule.required().error('La imagen es obligatoria.'),
    }),
    defineField({
      name: 'mensaje',
      title: 'Mensaje',
      type: 'array',
      of: [defineArrayMember({type: 'block'})],
      description: 'Mensaje del recuerdo (obligatorio).',
      validation: (Rule) => Rule.required().min(1).error('El mensaje es obligatorio.'),
    }),
    defineField({
      name: 'fecha',
      title: 'Fecha',
      type: 'date',
      description: 'Opcional. Fecha del recuerdo.',
    }),
    defineField({
      name: 'orden',
      title: 'Orden',
      type: 'number',
      description: 'Opcional. Los recuerdos se muestran de menor a mayor número.',
    }),
  ],
  orderings: [
    {
      title: 'Orden de aparición',
      name: 'ordenAsc',
      by: [
        {field: 'orden', direction: 'asc'},
        {field: 'fecha', direction: 'asc'},
      ],
    },
  ],
  preview: {
    select: {title: 'titulo', subtitle: 'fecha', media: 'imagen'},
    prepare: ({title, subtitle, media}) => ({
      title: title || 'Recuerdo sin título',
      subtitle,
      media,
    }),
  },
})
