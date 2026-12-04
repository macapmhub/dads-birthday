import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'

import {schemaTypes} from './schemaTypes'
import {filterDocumentActions, filterNewDocumentTemplates, structure} from './structure'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? ''
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production'

export default defineConfig({
  name: 'default',
  title: 'Regalo de cumpleaños',
  basePath: '/studio',
  projectId,
  dataset,
  plugins: [structureTool({structure})],
  schema: {types: schemaTypes},
  document: {
    newDocumentOptions: filterNewDocumentTemplates,
    actions: filterDocumentActions,
  },
})
