import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const validator = await build({
  entryPoints: ['src/catalog/validate.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
})
const code = Buffer.from(validator.outputFiles[0].contents).toString('base64')
export const { parseCatalog, checkSources, maxCatalogBytes } = await import(
  'data:text/javascript;base64,' + code
)

export function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex')
}

export async function readCatalog(path = 'catalog.json') {
  const bytes = await readFile(path)
  if (bytes.length > maxCatalogBytes) throw new Error('Catalog too large')
  return parseCatalog(JSON.parse(bytes.toString('utf8')))
}

export async function verifyThumbnail(entry, path) {
  const bytes = await readFile(path)
  if (
    bytes.length !== entry.thumbnailBytes ||
    sha256(bytes) !== entry.thumbnailSha256 ||
    bytes.toString('ascii', 0, 4) !== 'RIFF' ||
    bytes.toString('ascii', 8, 12) !== 'WEBP'
  )
    throw new Error('Invalid thumbnail for ' + entry.id)
  return bytes
}

export function presetMetadata(catalog) {
  const metadata = {}
  for (const row of catalog.wallpapers) {
    const entry = { file: row.file, isVideo: row.type === 'video', bytes: row.bytes, sha256: row.sha256 }
    if (row.release) entry.release = true
    if (row.npm) entry.npm = row.npm
    metadata[row.id] = entry
  }
  return metadata
}
