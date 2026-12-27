import { readFile } from 'node:fs/promises'
import { localCatalog } from './catalog'
import type { Snapshot } from '../catalog/types'
import { isRecord } from '../record'

export interface Preset {
  file: string
  isVideo: boolean
  bytes: number
  sha256: string
  release: boolean
  archived?: boolean
  npm?: { package: string; version: string }
}

let loaded: Snapshot | undefined
let manifest = new Map<string, Preset>()

async function loadManifest(): Promise<Map<string, Preset>> {
  const data: unknown = JSON.parse(await readFile(new URL('./preset-meta.json', import.meta.url), 'utf8'))
  if (!isRecord(data)) throw new Error('Invalid preset manifest')

  const presets = new Map<string, Preset>()
  for (const [id, entry] of Object.entries(data)) {
    if (
      !isRecord(entry) ||
      typeof entry.file !== 'string' ||
      !/^[a-z0-9_-]+\.(mp4|webm|gif|jpe?g|png|webp|avif)$/i.test(entry.file)
    )
      continue
    const preset: Preset = {
      file: entry.file,
      isVideo: entry.isVideo === true,
      bytes:
        typeof entry.bytes === 'number' && Number.isSafeInteger(entry.bytes) && entry.bytes > 0
          ? entry.bytes
          : 0,
      sha256: typeof entry.sha256 === 'string' ? entry.sha256 : '',
      release: entry.release === true,
    }
    const npm = entry.npm
    if (isRecord(npm) && typeof npm.package === 'string' && typeof npm.version === 'string') {
      preset.npm = { package: npm.package, version: npm.version }
    }
    presets.set(id, preset)
  }
  return presets
}

export async function presetMeta(): Promise<Map<string, Preset>> {
  let snapshot
  try {
    snapshot = await localCatalog()
  } catch (error) {
    // Older plugin layouts contain only the generated preset metadata.
    if (isRecord(error) && error.code === 'ENOENT') return loadManifest()
    throw error
  }
  if (loaded === snapshot) return manifest
  const next = new Map<string, Preset>()
  const archived = new Set(snapshot.archived.map((row) => row.id))
  for (const row of [...snapshot.catalog.wallpapers, ...snapshot.archived]) {
    const entry: Preset = {
      file: row.file,
      isVideo: row.type === 'video',
      bytes: row.bytes,
      sha256: row.sha256,
      release: row.release === true,
      archived: archived.has(row.id),
    }
    if (row.npm) entry.npm = row.npm
    next.set(row.id, entry)
  }
  loaded = snapshot
  manifest = next
  return next
}
