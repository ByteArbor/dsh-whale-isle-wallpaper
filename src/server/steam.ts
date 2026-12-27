import { promisify } from 'node:util'
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { open, readFile, stat, realpath, readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { isRecord } from '../record'
import { asset, inside, mime } from './media'
import type { MediaFile } from './media'

interface SteamProject {
  media: MediaFile
  preview: MediaFile | null | undefined
  row: {
    id: string
    title: string
    kind: string
    category: string
    scheme: string
    hasPreview: boolean
    ext: string
    bytes: number
  }
}

export type Inventory = Map<string, SteamProject>

const run = promisify(execFile)
export async function libraries(): Promise<Set<string>> {
  const steam = new Set<string>()
  if (process.platform !== 'win32') return steam
  try {
    const { stdout } = await run(
      join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'reg.exe'),
      ['query', 'HKCU\\Software\\Valve\\Steam', '/v', 'SteamPath'],
      { windowsHide: true, timeout: 4000 },
    )
    const value = stdout.match(/REG_SZ\s+([a-z]:[^\r\n]+)/i)?.[1]
    if (value) steam.add(resolve(value.trim()))
  } catch {
    /* Steam may be a portable installation. */
  }
  for (const folder of [process.env['ProgramFiles(x86)'], process.env.ProgramFiles])
    if (folder) steam.add(join(folder, 'Steam'))
  for (const root of [...steam]) {
    const vdf = await readFile(join(root, 'steamapps/libraryfolders.vdf'), 'utf8').catch(() => '')
    for (const match of vdf.matchAll(/"path"\s+"([A-Za-z]:[\\/][^"]+)"/gi))
      if (match[1]) steam.add(resolve(match[1].replaceAll('\\\\', '\\')))
  }
  return steam
}
async function smallJson(path: string, limit = 2e6): Promise<Record<string, unknown>> {
  const info = await stat(path)
  if (!info.isFile() || info.size > limit) return {}
  const data: unknown = JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''))
  return isRecord(data) ? data : {}
}

// Only standalone MP4 streams in the uncompressed PKGV index are eligible.
async function embedded(folder: string): Promise<MediaFile | undefined> {
  const pkg = await asset(folder, 'scene.pkg', true)
  if (!pkg) return
  const handle = await open(pkg.path, 'r')
  try {
    const buffer = Buffer.alloc(Math.min(pkg.size, 512 * 1024))
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0)
    if (buffer.readUInt32LE() !== 8 || !/^PKGV\d{4}$/.test(buffer.toString('ascii', 4, 12))) return
    const count = buffer.readUInt32LE(12)
    let pos = 16
    let best: { offset: number; size: number } | undefined
    for (let i = 0; i < count; i++) {
      const length = buffer.readUInt32LE(pos)
      pos += 4
      if (length > 2048 || pos + length + 8 > bytesRead) return
      const file = buffer.toString('utf8', pos, pos + length)
      pos += length
      const offset = buffer.readUInt32LE(pos),
        size = buffer.readUInt32LE(pos + 4)
      pos += 8
      if (/\.mp4$/i.test(file) && size > (best?.size ?? 16)) best = { offset, size }
    }
    if (!best || best.offset + pos + best.size > pkg.size) return
    const head = Buffer.alloc(12)
    const start = pos + best.offset
    await handle.read(head, 0, 12, start)
    if (head.toString('ascii', 4, 8) === 'ftyp') return { ...pkg, ext: '.mp4', start, size: best.size }
    return undefined
  } finally {
    await handle.close()
  }
}
function color(value: unknown): string {
  if (typeof value !== 'string') return ''
  if (/^#[\da-f]{6}$/i.test(value)) return value
  const channels = value.trim().split(/\s+/).map(Number)
  if (channels.length !== 3 || channels.some((n) => !Number.isFinite(n) || n < 0 || n > 1)) return ''
  return (
    '#' +
    channels
      .map((n) =>
        Math.round(n * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
const hash = (path: string): string =>
  createHash('sha256').update(path.toLowerCase()).digest('hex').slice(0, 32)

function projectKind(media: MediaFile, hasSource: boolean, type: string): string {
  if (!hasSource) return media.ext === '.gif' ? '动态封面' : '工程封面'
  if (!mime[media.ext]?.startsWith('video')) return '图片'
  return type === 'scene' ? '内嵌视频' : '视频'
}

function projectColor(general: unknown): string {
  if (!isRecord(general)) return ''
  const properties = general.properties
  const scheme = isRecord(properties) ? properties.schemecolor : undefined
  return (isRecord(scheme) && color(scheme.value)) || color(general.schemecolor)
}

async function project(
  root: string,
  dir: string,
  category: string,
  overrides: Map<string, string>,
  index: Inventory,
): Promise<void> {
  const folder = await realpath(join(root, dir))
  if (
    !inside(root, folder) ||
    (await realpath(join(folder, 'project.json'))) !== join(folder, 'project.json')
  )
    return
  const data = await smallJson(join(folder, 'project.json'))
  const type = typeof data.type === 'string' ? data.type.toLowerCase() : ''
  if (type === 'application') return
  const preview = await asset(folder, data.preview || 'preview.jpg').catch(() => null)
  let source = await asset(folder, data.file).catch(() => null)
  if (!source && type === 'scene') source = await embedded(folder).catch(() => null)
  const media = source || preview
  if (!media) return
  const scheme = overrides.get(folder.toLowerCase()) || projectColor(data.general)
  const id = hash(folder)
  const kind = projectKind(media, !!source, type)
  index.set(id, {
    media,
    preview,
    row: {
      id,
      title: typeof data.title === 'string' ? data.title.slice(0, 150) : dir,
      kind,
      category,
      scheme,
      hasPreview: !!preview,
      ext: media.ext,
      bytes: media.size,
    },
  })
}

async function readOverrides(engine: string, overrides: Map<string, string>): Promise<void> {
  const config = await smallJson(join(engine, 'config.json'), 32e6).catch(() => ({}))
  for (const user of Object.values(config)) {
    if (!isRecord(user) || !isRecord(user.wproperties)) continue
    for (const [key, value] of Object.entries(user.wproperties)) {
      if (!isRecord(value)) continue
      const monitor = value.Monitor0 ?? Object.values(value)[0]
      const path = resolve(key, '..').toLowerCase()
      overrides.set(path, isRecord(monitor) ? color(monitor.schemecolor) : '')
    }
  }
}

export async function scan(roots: Iterable<string>): Promise<Inventory> {
  const index: Inventory = new Map()
  const overrides = new Map<string, string>()
  const dirs = new Map<string, string>()
  for (const root of roots) {
    const apps = join(root, 'steamapps')
    const engine = join(apps, 'common/wallpaper_engine')
    await readOverrides(engine, overrides)
    dirs.set(join(apps, 'workshop/content/431960'), '创意工坊')
    dirs.set(join(engine, 'projects/myprojects'), '我的项目')
    dirs.set(join(engine, 'projects/defaultprojects'), '内置项目')
  }
  for (const [directory, category] of dirs) {
    const root = await realpath(directory).catch(() => null)
    if (!root) continue
    const children = await readdir(root, { withFileTypes: true }).catch(() => [])
    const names = children.filter((e) => e.isDirectory() && !e.isSymbolicLink()).map((e) => e.name)
    for (let i = 0; i < names.length; i += 8)
      await Promise.all(
        names
          .slice(i, i + 8)
          .map((dir) => project(root, dir, category, overrides, index).catch(() => null)),
      )
  }
  return index
}
