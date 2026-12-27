import { execFile } from 'node:child_process'
import { isDeepStrictEqual, promisify } from 'node:util'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { parseCatalog, checkSources, readCatalog, verifyThumbnail, maxCatalogBytes } from './catalog.mjs'
import { listMedia, planMedia, uploadMedia } from './upload.mjs'

const repository = 'https://github.com/ByteArbor/dsh-whale-isle-wallpaper.git'
const run = promisify(execFile)
const ref = 'refs/heads/catalog'

async function git(cwd, ...args) {
  const { stdout } = await run(
    'git',
    ['-c', 'core.autocrlf=false', '-c', 'http.version=HTTP/1.1', ...args],
    { cwd, windowsHide: true, timeout: 120000, maxBuffer: 4 * 1024 * 1024 },
  )
  return stdout.trim()
}

async function checkout() {
  await mkdir('.tmp', { recursive: true })
  const dir = await mkdtemp(resolve('.tmp/catalog-'))
  const format = await git(process.cwd(), 'rev-parse', '--show-object-format')
  await git(dir, 'init', '--object-format=' + format, '-b', 'catalog')
  await git(dir, 'remote', 'add', 'origin', repository)
  const head = await git(dir, 'ls-remote', '--heads', 'origin', ref)
  if (!head) return { dir }
  await git(dir, 'fetch', '--depth=1', 'origin', ref)
  const tree = await git(dir, 'ls-tree', '-r', 'FETCH_HEAD')
  for (const line of tree.split('\n')) {
    if (!/^100644 blob [a-f0-9]+\tv1\/(?:catalog\.json|thumbnails\/[a-z0-9-]+\.webp)$/.test(line))
      throw new Error('Unexpected files in catalog branch')
  }
  await git(dir, 'checkout', '-B', 'catalog', 'FETCH_HEAD')
  return { dir, online: await readCatalog(join(dir, 'v1/catalog.json')) }
}

// Start with the actual branch. A stale local checkout must never remove or restore remote entries.
export function mergeCatalog(base, draft, online, publishedAt = new Date().toISOString()) {
  checkSources(draft.wallpapers, base.wallpapers)
  const current = online ?? base
  checkSources(current.wallpapers, base.wallpapers)
  const known = new Map(base.wallpapers.map((row) => [row.id, row]))
  for (const row of current.wallpapers) known.set(row.id, row)
  checkSources(draft.wallpapers, [...known.values()])
  if (online && online.revision < base.revision) throw new Error('Bundled revision is ahead of GitHub')
  const originals = new Map(base.wallpapers.map((row) => [row.id, row]))
  const entries = new Map(current.wallpapers.map((row) => [row.id, row]))
  for (const row of draft.wallpapers) {
    const original = originals.get(row.id)
    if (isDeepStrictEqual(row, original)) continue
    const existing = entries.get(row.id)
    if (!original && existing && existing.sha256 === row.sha256) continue
    if (!isDeepStrictEqual(existing, original) && !isDeepStrictEqual(existing, row))
      throw new Error('Conflicting change for ' + row.id)
    entries.set(row.id, { ...row, publishedAt: existing?.publishedAt ?? publishedAt })
  }
  const wallpapers = [...entries.values()]
  const revision = current.revision + (isDeepStrictEqual(wallpapers, current.wallpapers) ? 0 : 1)
  return parseCatalog({ schemaVersion: 1, revision, wallpapers })
}

async function stageCatalog(dir, catalog) {
  const json = JSON.stringify(catalog, null, 2) + '\n'
  if (Buffer.byteLength(json) > maxCatalogBytes) throw new Error('Catalog too large')
  await writeFile(join(dir, 'v1/catalog.json'), json)
  await git(dir, 'add', '--', 'v1/catalog.json')
}

async function stage(dir, catalog, output) {
  const folder = join(dir, 'v1/thumbnails')
  await mkdir(folder, { recursive: true })
  for (const row of catalog.wallpapers) {
    const target = join(folder, row.thumbnail)
    try {
      await verifyThumbnail(row, target)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      const bytes = await verifyThumbnail(row, join(output, 'thumbnails', row.thumbnail))
      await writeFile(target, bytes, { flag: 'wx' })
    }
  }
  await stageCatalog(dir, catalog)
  await git(dir, 'add', '--', 'v1/thumbnails')
  const allowed = new Set(catalog.wallpapers.map((row) => 'v1/thumbnails/' + row.thumbnail))
  allowed.add('v1/catalog.json')
  const changes = await git(dir, 'diff', '--cached', '--name-only')
  if (!changes) return false
  for (const path of changes.split('\n')) {
    if (!allowed.has(path)) throw new Error('Unexpected staged file ' + path)
  }
  return true
}

export async function publish(output, dryRun) {
  const base = await readCatalog()
  const draft = await readCatalog(join(output, 'catalog.json'))
  const { dir, online } = await checkout()
  const catalog = mergeCatalog(base, draft, online)
  const changed = await stage(dir, catalog, output)
  const release = await listMedia()
  const missing = await planMedia(catalog, release, output)
  console.log({
    revision: catalog.revision,
    wallpapers: catalog.wallpapers.length,
    uploads: missing.length,
    changed,
    dryRun,
  })
  if (dryRun) return
  await uploadMedia(release.id, missing)
  if (missing.length) {
    const remaining = await planMedia(catalog, await listMedia(), output)
    if (remaining.length) throw new Error('Missing uploads after verification')
  }
  if (!changed) return
  // Start the 24-hour window after the media uploads, just before committing the catalog.
  await stageCatalog(dir, mergeCatalog(base, draft, online))
  await git(
    dir,
    '-c',
    'user.name=Whale Gallery',
    '-c',
    'user.email=noreply@github.com',
    'commit',
    '-m',
    'Publish wallpaper catalog revision ' + catalog.revision,
  )
  await git(dir, 'push', 'origin', 'HEAD:' + ref)
  console.log('Published', await git(dir, 'rev-parse', 'HEAD'))
}
