import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { execFile, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { open, readFile, stat, realpath, readdir } from 'node:fs/promises'
import { dirname, join, resolve, extname, relative, isAbsolute, sep } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { Readable } from 'node:stream'

export const name = 'whale-gallery'
export const inject = ['webServer']
const base = '/whale-gallery/'
const mediaBase = (
  process.env.DSH_WHALE_MEDIA_BASE ||
  'https://github.com/ByteArbor/dsh-whale-isle-wallpaper/releases/download/media-v1/'
).replace(/\/?$/, '/')
// curl does not read Windows' WinINET proxy settings, and the DSH host may not export
// HTTP(S)_PROXY. Read the per-user settings so Release downloads follow the same proxy
// as the Desktop browser; keep the last answer briefly so Range requests stay cheap.
const proxyCache = { at: 0, value: undefined }
// Hashed asset names are filled in by build.mjs. DSH serves plugin assets as images only,
// so bundled preset media streams through this plugin's own Range-capable route instead.
const presets = {
  deepseek: './assets/deepseek.b16f79f8b575.jpg',
  'anime-girl': './assets/anime-girl.573c03e6dba8.mp4',
  'fat-fish': './assets/fat-fish.410c62934e43.mp4',
  'deepseek-q': './assets/deepseek-q.91ed3de8caf9.mp4',
  'cartoon-3d': './assets/cartoon-3d.4a7f3f0bd3e4.mp4',
  anime: './assets/anime.c529ba8e4b47.mp4',
  kitten: './assets/kitten.33035f12474c.mp4',
  'anime-girl-2': './assets/anime-girl-2.23e62ba6434e.mp4',
  'genshin-blade': './assets/genshin-blade.c714e24a7e79.mp4',
  'genshin-purple': './assets/genshin-purple.d4ba617ece29.mp4',
  vocaloid: './assets/vocaloid.74dd9ee46065.mp4',
}
const mime = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
}
const run = promisify(execFile)
async function libraries() {
  const steam = new Set()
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
      steam.add(resolve(match[1].replaceAll('\\\\', '\\')))
  }
  return steam
}
async function smallJson(path, limit = 2e6) {
  const info = await stat(path)
  if (!info.isFile() || info.size > limit) return {}
  return JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''))
}
function inside(parent, path) {
  const part = relative(parent, path)
  return part && !isAbsolute(part) && part !== '..' && !part.startsWith('..' + sep)
}
async function asset(folder, entry, isPackage = false) {
  if (
    typeof entry !== 'string' ||
    !entry ||
    isAbsolute(entry) ||
    entry.includes(':') ||
    entry.includes('\0')
  )
    return
  const ext = extname(entry).toLowerCase()
  if (isPackage ? ext !== '.pkg' : !mime[ext]) return
  const path = resolve(folder, entry)
  if (!inside(folder, path)) return
  const actual = await realpath(path)
  if (!inside(folder, actual) || extname(actual).toLowerCase() !== ext) return
  const info = await stat(actual)
  if (info.isFile() && info.size) return { path: actual, folder, ext, size: info.size, start: 0 }
}
// Only standalone MP4 streams in the uncompressed PKGV index are eligible.
async function embedded(folder) {
  const pkg = await asset(folder, 'scene.pkg', true)
  if (!pkg) return
  const handle = await open(pkg.path, 'r')
  try {
    const buffer = Buffer.alloc(Math.min(pkg.size, 512 * 1024))
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0)
    if (buffer.readUInt32LE() !== 8 || !/^PKGV\d{4}$/.test(buffer.toString('ascii', 4, 12))) return
    const count = buffer.readUInt32LE(12)
    let pos = 16,
      best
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
  } finally {
    await handle.close()
  }
}
function color(value) {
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
const hash = (path) => createHash('sha256').update(path.toLowerCase()).digest('hex').slice(0, 32)
async function project(root, dir, category, overrides, index) {
  const folder = await realpath(join(root, dir))
  if (
    !inside(root, folder) ||
    (await realpath(join(folder, 'project.json'))) !== join(folder, 'project.json')
  )
    return
  const data = await smallJson(join(folder, 'project.json'))
  const type = String(data.type ?? '').toLowerCase()
  if (type === 'application') return
  const preview = await asset(folder, data.preview || 'preview.jpg').catch(() => null)
  let source = await asset(folder, data.file).catch(() => null)
  if (!source && type === 'scene') source = await embedded(folder).catch(() => null)
  const media = source || preview
  if (!media) return
  const preset = overrides.get(folder.toLowerCase()) ?? {}
  const scheme =
    color(preset.schemecolor) ||
    color(data.general?.properties?.schemecolor?.value) ||
    color(data.general?.schemecolor)
  const id = hash(folder)
  const kind = source
    ? mime[media.ext].startsWith('video')
      ? type === 'scene'
        ? '内嵌视频'
        : '视频'
      : '图片'
    : media.ext === '.gif'
      ? '动态封面'
      : '工程封面'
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
export async function scan(roots) {
  const index = new Map(),
    overrides = new Map(),
    dirs = new Map()
  for (const root of roots) {
    const apps = join(root, 'steamapps'),
      engine = join(apps, 'common/wallpaper_engine')
    const config = await smallJson(join(engine, 'config.json'), 32e6).catch(() => ({}))
    for (const user of Object.values(config ?? {})) {
      for (const [key, value] of Object.entries(user?.wproperties ?? {})) {
        if (!value || typeof value !== 'object') continue
        const path = resolve(key, '..').toLowerCase()
        overrides.set(path, value.Monitor0 ?? Object.values(value)[0])
      }
    }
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
async function stream(req, res, entry) {
  if (!entry || (await realpath(entry.path)) !== entry.path || !inside(entry.folder, entry.path))
    return res.writeHead(404).end()
  const { size, start, ext } = entry
  let from = 0,
    to = size - 1
  if (req.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
    if (!range || (!range[1] && !range[2])) return res.writeHead(416).end()
    from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
    if (range[1] && range[2]) to = Math.min(to, Number(range[2]))
    if (from > to || !Number.isSafeInteger(from) || !Number.isSafeInteger(to))
      return res.writeHead(416).end()
    res.statusCode = 206
    res.setHeader('Content-Range', `bytes ${from}-${to}/${size}`)
  }
  res.setHeader('Content-Type', mime[ext])
  res.setHeader('Content-Length', to - from + 1)
  res.setHeader('Accept-Ranges', 'bytes')
  if (req.method === 'HEAD') return res.end()
  const handle = await open(entry.path, 'r')
  try {
    await pipeline(handle.createReadStream({ start: start + from, end: start + to, autoClose: false }), res)
  } finally {
    await handle.close()
  }
}
async function localPreset(entry) {
  try {
    const file = await realpath(fileURLToPath(new URL(entry, import.meta.url)))
    return await asset(dirname(file), file.split(sep).pop())
  } catch {
    return undefined
  }
}
async function remoteFetch(req, res, url) {
  const headers = { 'user-agent': 'dsh-whale-isle-wallpaper' }
  if (typeof req.headers.range === 'string' && req.headers.range) headers.range = req.headers.range
  const abort = new AbortController()
  const timer = setTimeout(() => {
    abort.abort()
  }, 20000)
  let upstream
  try {
    upstream = await fetch(url, {
      method: req.method === 'HEAD' ? 'HEAD' : 'GET',
      headers,
      redirect: 'follow',
      signal: abort.signal,
    })
  } catch {
    clearTimeout(timer)
    return res.writeHead(502).end()
  }
  clearTimeout(timer)
  if (upstream.status >= 400) return res.writeHead(upstream.status).end()
  res.statusCode = upstream.status
  res.setHeader('Content-Type', 'video/mp4')
  for (const name of [
    'content-length',
    'content-range',
    'accept-ranges',
    'cache-control',
    'etag',
    'last-modified',
  ]) {
    const value = upstream.headers.get(name)
    if (value) res.setHeader(name, value)
  }
  if (req.method === 'HEAD' || !upstream.body) return res.end()
  try {
    await pipeline(Readable.fromWeb(upstream.body), res)
  } catch {
    if (!res.destroyed) res.destroy()
  }
}
function remoteMedia(req, res, url, proxy) {
  const args = [
    '-sS',
    '-L',
    // An HTTP proxy answers CONNECT with its own "200 Connection established" header
    // block; without this curl prints that block too and the parser mistakes it for
    // the real response.
    '--suppress-connect-headers',
    '-A',
    'dsh-whale-isle-wallpaper',
    '--connect-timeout',
    '15',
  ]
  if (req.method === 'HEAD') args.push('-I', '--max-time', '30')
  else args.push('-D', '-', '--speed-time', '30', '--speed-limit', '1024')
  if (proxy) args.push('--proxy', proxy)
  const range = req.headers.range
  if (typeof range === 'string' && range) args.push('-H', 'Range: ' + range)
  args.push(url)
  const child = spawn(process.platform === 'win32' ? 'curl.exe' : 'curl', args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })
  let buffer = Buffer.alloc(0)
  let headersDone = false
  let failed = false
  const wanted = new Map([
    ['content-length', 'Content-Length'],
    ['content-range', 'Content-Range'],
    ['accept-ranges', 'Accept-Ranges'],
    ['cache-control', 'Cache-Control'],
    ['etag', 'ETag'],
    ['last-modified', 'Last-Modified'],
  ])
  const fail = (status) => {
    if (headersDone || failed) return
    failed = true
    if (!child.killed) child.kill()
    if (!res.headersSent) res.writeHead(status).end()
    else res.destroy()
  }
  const write = (data) => {
    if (!data.length || res.writableEnded) return
    if (!res.write(data)) {
      child.stdout.pause()
      res.once('drain', () => {
        child.stdout.resume()
      })
    }
  }
  const consume = (chunk) => {
    if (headersDone) {
      write(chunk)
      return
    }
    buffer = buffer.length ? Buffer.concat([buffer, chunk]) : chunk
    while (!headersDone) {
      const end = buffer.indexOf('\r\n\r\n')
      if (end < 0) {
        if (buffer.length > 1024 * 1024) fail(502)
        return
      }
      const block = buffer.subarray(0, end).toString('latin1').split('\r\n')
      buffer = buffer.subarray(end + 4)
      const match = /^HTTP\/\S+\s+(\d{3})/.exec(block[0] ?? '')
      const code = match ? Number(match[1]) : 0
      if (!code) {
        fail(502)
        return
      }
      // curl -L prints the header block of every redirect; skip interim and redirect blocks.
      if (code < 200 || (code >= 300 && code < 400)) continue
      headersDone = true
      if (code >= 400) {
        res.writeHead(code).end()
        child.kill()
        return
      }
      res.statusCode = code
      res.setHeader('Content-Type', 'video/mp4')
      for (const line of block.slice(1)) {
        const colon = line.indexOf(':')
        if (colon < 1) continue
        const header = wanted.get(line.slice(0, colon).trim().toLowerCase())
        if (header) res.setHeader(header, line.slice(colon + 1).trim())
      }
      if (req.method === 'HEAD') {
        res.end()
        child.kill()
        return
      }
      write(buffer)
      buffer = Buffer.alloc(0)
      return
    }
  }
  child.stdout.on('data', consume)
  child.stderr.resume()
  child.on('error', () => {
    if (headersDone || failed) {
      if (!res.writableEnded) res.destroy()
      return
    }
    failed = true
    void remoteFetch(req, res, url).catch(() => {
      if (!res.headersSent) res.writeHead(502).end()
      else res.destroy()
    })
  })
  child.on('close', () => {
    if (failed) return
    if (!headersDone) {
      if (!res.headersSent) res.writeHead(502).end()
      return
    }
    if (!res.writableEnded) res.end()
  })
  res.on('close', () => {
    if (!child.killed) child.kill()
  })
}
export function bypassesProxy(hostname, override) {
  for (const raw of (override ?? '').split(';')) {
    const pattern = raw.trim().toLowerCase()
    if (!pattern) continue
    if (pattern === '<local>') {
      if (!hostname.includes('.')) return true
      continue
    }
    const source = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*')
    if (new RegExp('^' + source + '$').test(hostname)) return true
  }
  return false
}
export function proxyAddress(server, url) {
  let value = server.trim()
  if (!value) return undefined
  if (value.includes('=')) {
    // WinINET's per-protocol form: "http=host:port;https=host:port;socks=host:port".
    const entries = new Map()
    for (const part of value.split(';')) {
      const at = part.indexOf('=')
      if (at > 0) entries.set(part.slice(0, at).trim().toLowerCase(), part.slice(at + 1).trim())
    }
    value = entries.get(new URL(url).protocol.slice(0, -1)) ?? ''
    if (!value) return undefined
  }
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = 'http://' + value
  return value
}
async function windowsProxy() {
  const now = Date.now()
  if (now - proxyCache.at < 5000) return proxyCache.value
  let value
  try {
    const { stdout } = await run(
      join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'reg.exe'),
      ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings'],
      { windowsHide: true, timeout: 4000 },
    )
    if (/ProxyEnable\s+REG_DWORD\s+0x1\b/i.test(stdout)) {
      const server = /ProxyServer\s+REG_SZ\s+([^\r\n]+)/i.exec(stdout)?.[1]?.trim()
      const override = /ProxyOverride\s+REG_SZ\s+([^\r\n]+)/i.exec(stdout)?.[1]?.trim()
      if (server) value = { server, override }
    }
  } catch {
    /* No readable system proxy: let curl try a direct connection. */
  }
  proxyCache.at = now
  proxyCache.value = value
  return value
}
async function mediaProxy(url) {
  const explicit = process.env.DSH_WHALE_MEDIA_PROXY
  if (explicit) return explicit
  // curl reads these itself; leaving it alone keeps the environment authoritative.
  if (
    process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.HTTP_PROXY ||
    process.env.http_proxy ||
    process.env.ALL_PROXY ||
    process.env.all_proxy
  )
    return undefined
  if (process.platform !== 'win32') return undefined
  const settings = await windowsProxy()
  if (!settings) return undefined
  const hostname = new URL(url).hostname.toLowerCase()
  if (bypassesProxy(hostname, settings.override)) return undefined
  return proxyAddress(settings.server, url)
}
export function apply(ctx) {
  let cache, pending
  async function refresh() {
    if (!pending)
      pending = libraries()
        .then(scan)
        .finally(() => {
          pending = undefined
        })
    cache = await pending
    return cache
  }
  ctx.effect(() =>
    ctx.webServer.register({
      kind: 'prefix',
      path: base.slice(0, -1),
      auth: 'required',
      async handler(req, res) {
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader('X-Content-Type-Options', 'nosniff')
        if (
          !['GET', 'HEAD'].includes(req.method) ||
          !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket?.remoteAddress) ||
          req.headers['sec-fetch-site'] === 'cross-site'
        )
          return res.writeHead(403).end()
        try {
          const path = new URL(req.url, 'http://localhost').pathname
          if (path === base + 'background.mp4') {
            const file = await realpath(fileURLToPath(new URL('./assets/background.354974316418.mp4', import.meta.url)))
            return await stream(req, res, await asset(dirname(file), file.split(sep).pop()))
          }
          const preset = /^\/whale-gallery\/preset\/([a-z0-9-]+)$/.exec(path)?.[1]
          if (preset) {
            const entry = Object.hasOwn(presets, preset) ? presets[preset] : undefined
            if (!entry) return res.writeHead(404).end()
            const local = await localPreset(entry)
            if (local) return await stream(req, res, local)
            // npm packages do not ship the large preset videos; stream them from the GitHub
            // Release asset with the original Range request instead (or a mirror via env).
            if (entry.endsWith('.mp4')) {
              const url = new URL(preset + '.mp4', mediaBase).href
              return await remoteMedia(req, res, url, await mediaProxy(url))
            }
            return res.writeHead(404).end()
          }
          if (path === base + 'inventory') {
            const data = await refresh()
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            return res.end(JSON.stringify({ wallpapers: [...data.values()].map((e) => e.row) }))
          }
          const match = /^\/whale-gallery\/(media|preview)\/([a-f0-9]{32})$/.exec(path)
          if (!match) return res.writeHead(404).end()
          const data = cache ?? (await refresh())
          await stream(req, res, data.get(match[2])?.[match[1]])
        } catch {
          if (!res.headersSent) res.writeHead(404).end()
          else res.destroy()
        }
      },
    }),
  )
}
