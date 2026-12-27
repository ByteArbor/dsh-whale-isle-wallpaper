import { isRecord } from '../record'
import { categories } from './types'
import type { Catalog, CatalogEntry, Snapshot } from './types'

export const maxCatalogBytes = 4 * 1024 * 1024
const maxItems = 5000
const fields = new Set([
  'id',
  'name',
  'category',
  'type',
  'width',
  'height',
  'downloads',
  'publishedAt',
  'thumbnail',
  'thumbnailBytes',
  'thumbnailSha256',
  'file',
  'bytes',
  'sha256',
  'release',
  'npm',
])

function positive(value: unknown, max = Number.MAX_SAFE_INTEGER): boolean {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 && value <= max
}

function digest(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)
}

function title(value: unknown): boolean {
  return (
    typeof value === 'string' &&
    value.length <= 100 &&
    !!value.trim() &&
    value === value.trim() &&
    !/[<>\p{Cc}\p{Cf}]/u.test(value)
  )
}

function publicationDate(value: unknown): boolean {
  if (typeof value !== 'string') return false
  const time = Date.parse(value)
  if (!Number.isFinite(time)) return false
  const iso = new Date(time).toISOString()
  return value === iso || value === iso.slice(0, 10) || value === iso.replace('.000Z', 'Z')
}

function validEntry(row: unknown): row is CatalogEntry {
  if (!isRecord(row) || Object.keys(row).some((key) => !fields.has(key))) return false
  const { id, name, type, file, npm } = row
  if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)) return false
  if (/^(?:vista-|con$|prn$|aux$|nul$|com\d$|lpt\d$|constructor$|prototype$)/.test(id)) return false
  if (!isRecord(name) || Object.keys(name).length !== 2 || !title(name.zh) || !title(name.en)) return false
  if (!categories.some((category) => category.key === row.category)) return false
  if (type !== 'image' && type !== 'video') return false
  if (!positive(row.width, 32768) || !positive(row.height, 32768)) return false
  if (row.downloads !== 0 && !positive(row.downloads)) return false
  if (!publicationDate(row.publishedAt) || !positive(row.bytes, 2 ** 31) || !digest(row.sha256))
    return false
  if (!positive(row.thumbnailBytes, 512 * 1024) || !digest(row.thumbnailSha256)) return false
  if (row.thumbnail !== id + '-' + row.thumbnailSha256.slice(0, 12) + '.webp') return false
  if (typeof file !== 'string' || !file.startsWith(id + '.')) return false
  const extension = file.slice(id.length + 1)
  if (type === 'video' ? !/^(mp4|webm)$/.test(extension) : !/^(jpe?g|png|webp|avif|gif)$/.test(extension))
    return false
  if (row.release !== undefined && row.release !== true) return false
  if (npm === undefined) return true
  return (
    type === 'video' &&
    isRecord(npm) &&
    Object.keys(npm).length === 2 &&
    npm.package === 'dsh-whale-isle-wallpaper-media' &&
    typeof npm.version === 'string' &&
    /^\d+\.\d+\.\d+$/.test(npm.version)
  )
}

function validateEntries(rows: unknown[]): CatalogEntry[] {
  if (rows.length > maxItems) throw new Error('Catalog too large')
  const ids = new Set<string>()
  const hashes = new Set<string>()
  const entries: CatalogEntry[] = []
  for (const row of rows) {
    if (!validEntry(row)) throw new Error('Invalid wallpaper at index ' + String(entries.length))
    if (ids.has(row.id) || hashes.has(row.sha256)) throw new Error('Duplicate wallpaper ' + row.id)
    ids.add(row.id)
    hashes.add(row.sha256)
    entries.push(row)
  }
  return entries
}

export function parseCatalog(value: unknown): Catalog {
  if (
    !isRecord(value) ||
    Object.keys(value).length !== 3 ||
    value.schemaVersion !== 1 ||
    typeof value.revision !== 'number' ||
    !positive(value.revision) ||
    !Array.isArray(value.wallpapers) ||
    !value.wallpapers.length
  )
    throw new Error('Invalid or unsupported catalog')
  return { schemaVersion: 1, revision: value.revision, wallpapers: validateEntries(value.wallpapers) }
}

// A published ID always points to the same bytes. Only the package can introduce a legacy source.
export function checkSources(rows: CatalogEntry[], known: CatalogEntry[]): void {
  const existing = new Map(known.map((entry) => [entry.id, entry]))
  for (const row of rows) {
    const old = existing.get(row.id)
    if (!old) {
      if (row.npm || (row.type === 'image' && !row.release)) throw new Error('Invalid media source')
      continue
    }
    if (
      row.file !== old.file ||
      row.sha256 !== old.sha256 ||
      row.bytes !== old.bytes ||
      row.release !== old.release ||
      row.npm?.package !== old.npm?.package ||
      row.npm?.version !== old.npm?.version
    )
      throw new Error('Changed media for ' + row.id)
  }
}

export function parseSnapshot(value: unknown, bundled: Catalog): Snapshot {
  if (!isRecord(value) || !Array.isArray(value.archived)) throw new Error('Invalid snapshot')
  const catalog = parseCatalog(value.catalog)
  const archived: unknown[] = value.archived
  const all = validateEntries([...catalog.wallpapers, ...archived])
  checkSources(all, bundled.wallpapers)
  if (catalog.revision < bundled.revision) throw new Error('Stale catalog')
  return { catalog, archived: all.slice(catalog.wallpapers.length) }
}

export function updateSnapshot(current: Snapshot, catalog: Catalog): Snapshot {
  const known = [...current.catalog.wallpapers, ...current.archived]
  checkSources(catalog.wallpapers, known)
  if (catalog.revision < current.catalog.revision) throw new Error('Stale catalog')
  if (catalog.revision === current.catalog.revision) {
    if (JSON.stringify(catalog) !== JSON.stringify(current.catalog)) throw new Error('Conflicting revision')
    return current
  }
  const ids = new Set(catalog.wallpapers.map((entry) => entry.id))
  const archived = known.filter((entry) => !ids.has(entry.id))
  validateEntries([...catalog.wallpapers, ...archived])
  return { catalog, archived }
}
