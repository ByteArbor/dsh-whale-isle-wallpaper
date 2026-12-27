import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { CatalogEntry } from '../catalog/types'
import { localCatalog } from './catalog'
import { atomicWrite, sha256 } from './catalog-cache'
import { catalogUrls, fetchBytes } from './catalog-network'
import { catalogRoot } from './paths'

const pending = new Map<string, Promise<Buffer>>()

function valid(data: Buffer, row: CatalogEntry): boolean {
  return (
    data.length === row.thumbnailBytes &&
    data.toString('ascii', 0, 4) === 'RIFF' &&
    data.toString('ascii', 8, 12) === 'WEBP' &&
    data.readUInt32LE(4) === data.length - 8 &&
    sha256(data) === row.thumbnailSha256
  )
}

async function readThumbnail(row: CatalogEntry): Promise<Buffer> {
  const path = join(catalogRoot(), 'thumbnails', row.thumbnail)
  const cached = await readFile(path).catch(() => undefined)
  if (cached && valid(cached, row)) return cached
  for (const url of catalogUrls('thumbnails/' + row.thumbnail)) {
    try {
      const bytes = await fetchBytes(url, row.thumbnailBytes)
      if (!valid(bytes, row)) continue
      await atomicWrite(path, bytes)
      return bytes
    } catch {
      continue
    }
  }
  throw new Error('Thumbnail unavailable')
}

export async function getThumbnail(id: string, version: string | null): Promise<Buffer> {
  const snapshot = await localCatalog()
  const row =
    snapshot.catalog.wallpapers.find((item) => item.id === id) ??
    snapshot.archived.find((item) => item.id === id)
  if (!row || (version && version !== row.thumbnailSha256)) throw new Error('Unknown thumbnail')
  const request = pending.get(row.thumbnail)
  if (request) return request
  const started = readThumbnail(row)
  pending.set(row.thumbnail, started)
  try {
    return await started
  } finally {
    pending.delete(row.thumbnail)
  }
}
