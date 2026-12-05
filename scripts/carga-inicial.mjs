// Carga inicial de contenido en Sanity.
//   npm run carga -- --dry-run          (solo muestra que haria, no escribe nada)
//   npm run carga                       (carga real)
//   npm run carga -- ruta\carpeta       (otra carpeta; por defecto ./carga-inicial)
// Requiere SANITY_API_WRITE_TOKEN en .env.local (token con permiso Editor).
import { createClient } from '@sanity/client'
import { readdirSync, readFileSync, createReadStream } from 'node:fs'
import { join, resolve } from 'node:path'
import {
  aBloques, clasificarArchivos, parsearRecuerdos, parsearSeccionInferior,
} from './carga-inicial-lib.mjs'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const carpeta = resolve(args.find((a) => !a.startsWith('--')) ?? 'carga-inicial')

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
const token = process.env.SANITY_API_WRITE_TOKEN

const salir = (msg) => { console.error(`\nERROR: ${msg}`); process.exit(1) }

let nombres
try { nombres = readdirSync(carpeta) } catch { salir(`No existe la carpeta ${carpeta}`) }

const f = clasificarArchivos(nombres)
const textos = f.textoRecuerdos
  ? parsearRecuerdos(readFileSync(join(carpeta, f.textoRecuerdos), 'utf8'))
  : new Map()
const inferior = f.textoInferior
  ? parsearSeccionInferior(readFileSync(join(carpeta, f.textoInferior), 'utf8'))
  : null

// --- Cruce imagenes <-> textos ---
const numeros = [...new Set([...f.imagenes.keys(), ...textos.keys()])].sort((a, b) => a - b)
const completos = numeros.filter((n) => f.imagenes.has(n) && textos.get(n)?.length)
const sinTexto = numeros.filter((n) => f.imagenes.has(n) && !textos.get(n)?.length)
const sinImagen = numeros.filter((n) => !f.imagenes.has(n) && textos.get(n)?.length)

console.log(`Carpeta: ${carpeta}`)
console.log(`Texto de recuerdos : ${f.textoRecuerdos ?? '(no encontrado)'}`)
console.log(`Imagen inferior    : ${f.inferior ?? '(no encontrada)'}`)
console.log(`Seccion inferior   : ${inferior ? `"${inferior.titulo}" (${inferior.parrafos.length} parrafos)` : '(sin seccion-inferior.txt, no se modifica)'}`)
console.log(`Recuerdos a cargar : ${completos.length}`)
if (sinTexto.length) console.warn(`  AVISO imagenes sin texto (se omiten): ${sinTexto.join(', ')}`)
if (sinImagen.length) console.warn(`  AVISO textos sin imagen (se omiten): ${sinImagen.join(', ')}`)
if (f.ignorados.length) console.warn(`  AVISO archivos ignorados: ${f.ignorados.join(', ')}`)

if (dryRun) {
  for (const n of completos) console.log(`  #${n}  ${f.imagenes.get(n)}  ->  ${textos.get(n).join(' / ').slice(0, 70)}`)
  console.log('\nDry-run: no se escribio nada en Sanity.')
  process.exit(0)
}

if (!projectId) salir('Falta NEXT_PUBLIC_SANITY_PROJECT_ID en .env.local')
if (!token) salir('Falta SANITY_API_WRITE_TOKEN en .env.local (crea un token con rol Editor en sanity.io/manage > API > Tokens)')
if (!completos.length && !f.inferior && !inferior) salir('No hay nada que cargar.')

const client = createClient({ projectId, dataset, token, apiVersion: '2025-01-01', useCdn: false })
const subir = async (archivo) =>
  (await client.assets.upload('image', createReadStream(join(carpeta, archivo)), { filename: archivo })) 
const ref = (asset, alt) => ({
  _type: 'image', asset: { _type: 'reference', _ref: asset._id }, alt,
})

// --- Recuerdos (idempotente: _id fijo "recuerdo-<n>", se puede repetir sin duplicar) ---
let ok = 0
for (const n of completos) {
  try {
    const asset = await subir(f.imagenes.get(n))
    await client.createOrReplace({
      _id: `recuerdo-${n}`,
      _type: 'recuerdo',
      imagen: ref(asset, `Recuerdo ${n}`),
      mensaje: aBloques(textos.get(n)),
      orden: n,
    })
    ok++
    console.log(`  OK recuerdo ${n}`)
  } catch (e) {
    console.error(`  FALLO recuerdo ${n}: ${e.message}`)
  }
}

// --- Configuracion de pagina (solo toca los campos que tengamos) ---
const set = {}
if (f.inferior) set.imagenSeccionInferior = ref(await subir(f.inferior), 'Imagen de la sección final')
if (inferior) {
  if (inferior.titulo) set.tituloSeccionInferior = inferior.titulo
  if (inferior.parrafos.length) set.textoSeccionInferior = aBloques(inferior.parrafos)
}
if (Object.keys(set).length) {
  await client.createIfNotExists({ _id: 'configuracionPagina', _type: 'configuracionPagina' })
  await client.patch('configuracionPagina').set(set).commit()
  console.log(`  OK configuracionPagina (${Object.keys(set).join(', ')})`)
}

console.log(`\nListo: ${ok}/${completos.length} recuerdos cargados y publicados.`)
if (ok < completos.length) process.exit(1)
