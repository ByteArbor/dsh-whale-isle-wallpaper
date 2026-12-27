import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { isRecord } from '../record'
import { parseSnapshot, maxCatalogBytes } from '../catalog/validate'
import type { Catalog, Snapshot } from '../catalog/types'
import { catalogRoot } from './paths'

export function sha256(bytes: Buffer | string): string {
  return createHash('sha256').update(bytes).digest('hex')
}

export async function atomicWrite(path: string, data: Buffer | string): Promise<void> {
  await mkdir(dirname(path), { recursive: true })
  const temp = path + '.' + randomUUID() + '.tmp'
  try {
    await writeFile(temp, data, { flag: 'wx' })
    await rename(temp, path)
  } finally {
    await rm(temp, { force: true }).catch(() => undefined)
  }
}

export async function loadSnapshot(bundled: Catalog): Promise<Snapshot> {
  for (const name of ['current.json', 'previous.json']) {
    try {
      const path = join(catalogRoot(), name)
      if ((await stat(path)).size > maxCatalogBytes * 2) continue
      const value: unknown = JSON.parse(await readFile(path, 'utf8'))
      if (!isRecord(value) || value.digest !== sha256(JSON.stringify(value.snapshot))) continue
      return parseSnapshot(value.snapshot, bundled)
    } catch {
      // Missing or damaged cache. The previous good snapshot and bundled catalog are independent.
    }
  }
  return { catalog: bundled, archived: [] }
}

function serialize(snapshot: Snapshot): string {
  return JSON.stringify({ snapshot, digest: sha256(JSON.stringify(snapshot)) })
}

export async function saveSnapshot(current: Snapshot, next: Snapshot): Promise<void> {
  const root = catalogRoot()
  await atomicWrite(join(root, 'previous.json'), serialize(current))
  await atomicWrite(join(root, 'current.json'), serialize(next))
}

export async function recentlyChecked(): Promise<boolean> {
  try {
    const checked = await stat(join(catalogRoot(), 'checked'))
    const age = Date.now() - checked.mtimeMs
    return age >= 0 && age < 24 * 60 * 60 * 1000
  } catch {
    return false
  }
}

export async function markChecked(): Promise<void> {
  await atomicWrite(join(catalogRoot(), 'checked'), String(Date.now())).catch(() => undefined)
}
