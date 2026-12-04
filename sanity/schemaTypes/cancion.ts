import {defineField, defineType} from 'sanity'

export const cancion = defineType({
  name: 'cancion',
  title: 'Canción',
  type: 'document',
  fields: [
    defineField({
      name: 'titulo',
      title: 'Título',
      type: 'string',
      description: 'Nombre de la canción (obligatorio).',
      validation: (Rule) => Rule.required().error('El título es obligatorio.'),
    }),
    defineField({
      name: 'artista',
      title: 'Artista',
      type: 'string',
      description: 'Opcional. Nombre del artista.',
    }),
    defineField({
      name: 'archivoAudio',
      title: 'Archivo de audio',
      type: 'file',
      description: 'Archivo MP3 de la canción (obligatorio).',
      options: {accept: 'audio/mpeg'},
      validation: (Rule) =>
        Rule.required()
          .error('El archivo de audio es obligatorio.')
          .custom((value) => {
            // Los assets de archivo de Sanity tienen la forma `file-<hash>-<extensión>`.
            const ref = (value as {asset?: {_ref?: string}} | undefined)?.asset?._ref
            if (!ref) return true
            return ref.endsWith('-mp3') || 'El archivo debe ser un MP3 (audio/mpeg).'
          }),
    }),
  ],
  preview: {
    select: {title: 'titulo', subtitle: 'artista'},
  },
})
