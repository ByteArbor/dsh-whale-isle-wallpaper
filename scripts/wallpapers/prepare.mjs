import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { readCatalog, parseCatalog, verifyThumbnail } from './catalog.mjs'
import { scan, hashFile } from './scan.mjs'
import { createThumbnail } from './thumbnail.mjs'

async function newEntry(file, output, previous) {
  const filename = file.id + file.extension
  const media = join(output, 'media', filename)
  await copyFile(file.path, media)
  if ((await hashFile(media)) !== file.sha256) throw new Error('Source changed during preparation')
  const { data, fields } = await createThumbnail(media, file.id)
  await writeFile(join(output, 'thumbnails', fields.thumbnail), data)
  const title = file.title.replace(/[<>]/g, '').slice(0, 100).trim() || file.id
  const en = /[\u3400-\u9fff]/.test(title) ? 'Wallpaper ' + file.id.slice(5, 13) : title
  return {
    id: file.id,
    name: previous?.name ?? { zh: title, en },
    category: previous?.category ?? file.category,
    type: /^\.(mp4|webm)$/.test(file.extension) ? 'video' : 'image',
    downloads: 0,
    publishedAt: previous?.publishedAt ?? new Date().toISOString(),
    ...fields,
    file: filename,
    bytes: (await stat(media)).size,
    sha256: file.sha256,
    release: true,
  }
}

export async function prepare(source, output) {
  const catalog = await readCatalog()
  const draft = join(output, 'catalog.json')
  let previous
  try {
    previous = await readCatalog(draft)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  const { files, skipped } = await scan(source, catalog)
  await mkdir(join(output, 'media'), { recursive: true })
  await mkdir(join(output, 'thumbnails'), { recursive: true })
  for (const row of catalog.wallpapers) {
    const bytes = await verifyThumbnail(row, 'art/' + row.id + '-sm.webp')
    await writeFile(join(output, 'thumbnails', row.thumbnail), bytes)
  }
  const added = []
  for (const file of files) {
    const old = previous?.wallpapers.find((row) => row.sha256 === file.sha256)
    added.push(await newEntry(file, output, old))
  }
  const candidate = parseCatalog({
    schemaVersion: 1,
    revision: catalog.revision + (added.length ? 1 : 0),
    wallpapers: [...catalog.wallpapers, ...added],
  })
  const report = {
    total: candidate.wallpapers.length,
    existing: skipped.length,
    added: added.map((row) => row.id),
  }
  await writeFile(draft, JSON.stringify(candidate, null, 2) + '\n')
  await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n')
  return report
}
