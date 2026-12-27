import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, copyFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { readCatalog } from '../scripts/wallpapers/catalog.mjs'
import { scan } from '../scripts/wallpapers/scan.mjs'
import { mergeCatalog } from '../scripts/wallpapers/publish.mjs'
import { listMedia, planMedia } from '../scripts/wallpapers/upload.mjs'

const base = await readCatalog()

test('scan uses content identity even for duplicate filenames in different folders', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'whale-prepare-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  for (const folder of ['人物', '风景']) await mkdir(join(root, folder))
  await copyFile('test/photo.webp', join(root, '人物', '封面.webp'))
  await copyFile('test/photo.webp', join(root, '风景', '重复.webp'))
  await copyFile('test/clip.mp4', join(root, '风景', '封面.webp'))
  const { files, skipped } = await scan(root, base)
  assert.equal(files.length, 2)
  assert.notEqual(files[0].id, files[1].id)
  assert.equal(skipped.length, 1)
  assert.deepEqual((await scan(root, base)).files, files)
})

test('catalog release preserves newer online metadata and delistings and never replaces an existing file', () => {
  const online = structuredClone(base)
  online.revision++
  online.wallpapers.shift()
  online.wallpapers[0].downloads = 300
  assert.deepEqual(mergeCatalog(base, base, online), online)
  const draft = structuredClone(base)
  const row = {
    ...base.wallpapers[0],
    id: 'sample',
    file: 'sample.jpg',
    release: true,
    sha256: 'b'.repeat(64),
    thumbnail: 'sample-' + base.wallpapers[0].thumbnailSha256.slice(0, 12) + '.webp',
  }
  draft.wallpapers.push(row)
  const publishedAt = '2026-12-28T04:05:06.789Z'
  const merged = mergeCatalog(base, draft, online, publishedAt)
  assert.deepEqual(merged.wallpapers, [...online.wallpapers, { ...row, publishedAt }])
  assert.equal(merged.revision, online.revision + 1)
  assert.deepEqual(mergeCatalog(base, draft, merged, '2026-12-29T06:00:00.000Z'), merged)
  const edited = structuredClone(merged)
  edited.wallpapers.at(-1).name.en = 'Updated title'
  edited.wallpapers.at(-1).publishedAt = '2026-12-29'
  const renamed = mergeCatalog(merged, edited, merged).wallpapers.at(-1)
  assert.equal(renamed.name.en, 'Updated title')
  assert.equal(renamed.publishedAt, publishedAt)
  draft.wallpapers[1].downloads = 100
  assert.throws(() => mergeCatalog(base, draft, online), /Conflicting change/)
  draft.wallpapers[1].bytes++
  assert.throws(() => mergeCatalog(base, draft, online), /Changed media/)
})

test('release checks every page of assets and rejects mismatched hashes before upload', async () => {
  const rows = base.wallpapers.filter((row) => row.type === 'video' || row.release)
  const assets = rows.map((row) => ({
    name: row.file,
    state: 'uploaded',
    size: row.bytes,
    digest: 'sha256:' + row.sha256,
  }))
  const release = await listMedia((url) => {
    if (url.endsWith('/tags/media-v1')) return { id: 1 }
    const offset = (Number(new URL(url).searchParams.get('page')) - 1) * 100
    return assets.slice(offset, offset + 100)
  })
  assert.equal(release.assets.size, assets.length)
  assert.deepEqual(await planMedia(base, release, '.'), [])
  assets.at(-1).digest = 'bad'
  await assert.rejects(planMedia(base, release, '.'), /does not match/)
})
