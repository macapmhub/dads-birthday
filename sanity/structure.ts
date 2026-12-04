import type {StructureResolver} from 'sanity/structure'
import type {DocumentActionComponent, DocumentActionsContext, TemplateItem} from 'sanity'

/** Tipos de documento que existen una sola vez. */
export const singletonTypes = ['configuracionPagina'] as const

const singletonSet = new Set<string>(singletonTypes)

/** Estructura del escritorio: configuración fija (un solo documento) + listas. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Contenido')
    .items([
      S.listItem()
        .title('Configuración de la página')
        .id('configuracionPagina')
        .child(
          S.document()
            .schemaType('configuracionPagina')
            .documentId('configuracionPagina')
            .title('Configuración de la página'),
        ),
      S.divider(),
      S.documentTypeListItem('recuerdo').title('Recuerdos'),
      S.documentTypeListItem('cancion').title('Canciones'),
    ])

/** Quita "crear nuevo" de los singletons en el menú de nuevos documentos. */
export const filterNewDocumentTemplates = (templates: TemplateItem[]): TemplateItem[] =>
  templates.filter(({templateId}) => !singletonSet.has(templateId))

/** Quita duplicar, eliminar y desprogramar de los singletons. */
export const filterDocumentActions = (
  actions: DocumentActionComponent[],
  context: DocumentActionsContext,
): DocumentActionComponent[] =>
  singletonSet.has(context.schemaType)
    ? actions.filter(
        ({action}) => action !== 'delete' && action !== 'duplicate' && action !== 'unpublish',
      )
    : actions
