import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import { join, extname } from 'node:path'

const categories = { 人物: 'people', 二次元: 'anime', 风景: 'scenery', 动物: 'animals', 极简: 'minimal' }

export async function hashFile(path) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk)
  return hash.digest('hex')
}

export async function scan(source, catalog) {
  const known = new Map(catalog.wallpapers.map((row) => [row.sha256, row.id]))
  // These five videos were transcoded for the first media release.
  const originals = JSON.parse(await readFile(new URL('originals.json', import.meta.url), 'utf8'))
  const ids = new Set(known.values())
  for (const [hash, id] of Object.entries(originals)) {
    if (ids.has(id)) known.set(hash, id)
  }
  const files = []
  const skipped = []
  const folders = await readdir(source, { withFileTypes: true })
  for (const folder of folders) {
    if (!folder.isDirectory() || !Object.hasOwn(categories, folder.name)) continue
    const dir = join(source, folder.name)
    for (const item of await readdir(dir, { withFileTypes: true })) {
      if (!item.isFile()) continue
      const extension = extname(item.name).toLowerCase()
      if (!/^\.(mp4|webm|jpe?g|png|webp|avif|gif)$/.test(extension)) continue
      const path = join(dir, item.name)
      const sha256 = await hashFile(path)
      if (known.has(sha256)) {
        skipped.push(known.get(sha256))
        continue
      }
      const id = 'wall-' + sha256.slice(0, 16)
      known.set(sha256, id)
      files.push({
        id,
        path,
        sha256,
        extension,
        category: categories[folder.name],
        title: item.name
          .slice(0, -extension.length)
          .replace(/^【哲风壁纸】/, '')
          .trim(),
      })
    }
  }
  return { files, skipped }
}
