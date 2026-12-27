import { readFile } from 'node:fs/promises'
import { parseCatalog, updateSnapshot, maxCatalogBytes } from '../catalog/validate'
import type { Snapshot } from '../catalog/types'
import { catalogUrls, fetchBytes } from './catalog-network'
import { loadSnapshot, markChecked, recentlyChecked, saveSnapshot } from './catalog-cache'

let current: Promise<Snapshot> | undefined
let refreshing: Promise<Snapshot> | undefined

async function initialSnapshot(): Promise<Snapshot> {
  const bytes = await readFile(new URL('./catalog.json', import.meta.url), 'utf8')
  return loadSnapshot(parseCatalog(JSON.parse(bytes)))
}

export function localCatalog(): Promise<Snapshot> {
  current ??= initialSnapshot()
  return current
}

async function refresh(): Promise<Snapshot> {
  const before = await localCatalog()
  for (const url of catalogUrls('catalog.json')) {
    let next
    try {
      const bytes = await fetchBytes(url, maxCatalogBytes)
      next = updateSnapshot(before, parseCatalog(JSON.parse(bytes.toString('utf8'))))
    } catch {
      continue
    }
    if (next !== before) {
      await saveSnapshot(before, next)
      current = Promise.resolve(next)
    }
    await markChecked()
    return next
  }
  await markChecked()
  throw new Error('Catalog unavailable')
}

export async function refreshCatalog(automatic: boolean): Promise<Snapshot> {
  if (automatic && (await recentlyChecked())) return localCatalog()
  if (refreshing) return refreshing
  refreshing = refresh()
  try {
    return await refreshing
  } finally {
    refreshing = undefined
  }
}
