import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { execFile, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, open, readFile, rename, rm, stat, realpath, readdir } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve, extname, relative, isAbsolute, sep } from 'node:path'
import { pipeline } from 'node:stream/promises'

export const name = 'whale-gallery'
export const inject = ['webServer']
const base = '/whale-gallery/'
const releaseBase =
  'https://github.com/ByteArbor/dsh-whale-isle-wallpaper/releases/download/media-v1/'
const mediaBase = (
  process.env.DSH_WHALE_MEDIA_BASE ||
  releaseBase
).replace(/\/?$/, '/')
// Public GitHub download accelerators. They are only tried after the original GitHub URL fails,
// and every downloaded file still has to match the SHA-256 in preset-meta.json before it is
// installed. `DSH_WHALE_MEDIA_MIRRORS` overrides this list (comma separated prefixes, or
// "off"/empty to disable fallbacks).
const bundledMirrors = ['https://gh-proxy.com/', 'https://ghfast.top/']
export function mirrorPrefixes(raw) {
  if (raw === undefined) return undefined
  const value = raw.trim()
  if (!value || /^(?:off|none|0|false)$/i.test(value)) return []
  return value
    .split(/[,\s]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => part.replace(/\/?$/, '/'))
}
function npmMediaBase() {
  const raw = process.env.DSH_WHALE_MEDIA_NPM_BASE
  if (raw === undefined) return 'https://registry.npmmirror.com/'
  const value = raw.trim()
  if (!value || /^(?:off|none|0|false)$/i.test(value)) return ''
  return value.replace(/\/?$/, '/')
}
function npmPresetURL(meta) {
  const npm = meta?.npm
  const base = npmMediaBase()
  if (
    !base ||
    !npm ||
    typeof npm !== 'object' ||
    typeof npm.package !== 'string' ||
    !/^[a-z0-9][a-z0-9._-]*$/.test(npm.package) ||
    typeof npm.version !== 'string' ||
    !/^[0-9][0-9a-z.+-]*$/i.test(npm.version)
  )
    return ''
  return base + npm.package + '/-/' + npm.package + '-' + npm.version + '.tgz'
}
const regionCache = { at: 0, value: '' }
async function countryFrom(url, pick) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'dsh-whale-isle-wallpaper' },
    signal: AbortSignal.timeout(5000),
  })
  if (!response.ok) throw new Error('geo ' + response.status)
  return pick(await response.text())
}
async function mediaRegion() {
  const raw = process.env.DSH_WHALE_MEDIA_REGION?.trim()
  if (raw) {
    if (/^(?:cn|china|mainland)$/i.test(raw)) return 'cn'
    if (/^(?:global|intl|international|world)$/i.test(raw)) return 'global'
  }
  if (regionCache.value && Date.now() - regionCache.at < 6 * 60 * 60 * 1000)
    return regionCache.value
  const probes = [
    () => countryFrom('https://api.country.is/', (text) => JSON.parse(text).country),
    () => countryFrom('https://api.ip.sb/geoip', (text) => JSON.parse(text).country_code),
    () => countryFrom('https://ipinfo.io/json', (text) => JSON.parse(text).country),
    () =>
      countryFrom(
        'https://www.cloudflare.com/cdn-cgi/trace',
        (text) => /^loc=([A-Z]{2})$/m.exec(text)?.[1],
      ),
  ]
  const results = await Promise.allSettled(probes.map((probe) => probe()))
  for (const result of results) {
    if (result.status !== 'fulfilled') continue
    const code = String(result.value ?? '').toUpperCase()
    if (!/^[A-Z]{2}$/.test(code)) continue
    const region = code === 'CN' ? 'cn' : 'global'
    regionCache.at = Date.now()
    regionCache.value = region
    return region
  }
  // Keep mainland users on the domestic source when IP lookup is unavailable.
  return 'cn'
}
async function presetSources(id, meta) {
  const primary = new URL(id + '.mp4', mediaBase).href
  const sources = []
  const npm = npmPresetURL(meta)
  const npmSource = npm ? { kind: 'npm', url: npm } : undefined
  // Route by the public IP's country: mainland China prefers npmmirror, everywhere else
  // prefers GitHub. Both remain fallbacks for each other; the SHA-256 is shared.
  if (npmSource && (await mediaRegion()) === 'cn') sources.push(npmSource)
  sources.push({ kind: 'mp4', url: primary })
  if (npmSource && !sources.includes(npmSource)) sources.push(npmSource)
  const configured = mirrorPrefixes(process.env.DSH_WHALE_MEDIA_MIRRORS)
  const prefixes = configured ?? (mediaBase === releaseBase ? bundledMirrors : [])
  for (const prefix of prefixes) {
    if (!/^https?:\/\//i.test(prefix)) continue
    try {
      const candidate = new URL(prefix + primary).href
      if (!sources.some((source) => source.url === candidate))
        sources.push({ kind: 'mp4', url: candidate })
    } catch {
      /* Ignore a malformed mirror prefix; the primary source still works. */
    }
  }
  return sources
}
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
  'bubbly-doll': './assets/bubbly-doll.4ddff933bd7f.jpg',
  'sakura-girl': './assets/sakura-girl.e7d9ace82975.jpg',
  'city-skyline': './assets/city-skyline.def6b584444b.jpg',
  'jk-lilia': './assets/jk-lilia.b81ff18c7654.jpg',
  'cozy-portrait': './assets/cozy-portrait.690ae7c5d6b1.jpg',
  'deepseek-chibi': './assets/deepseek-chibi.792ce25bcc07.mp4',
  'anime-street': './assets/anime-street.cef19ab69ef8.mp4',
  'light-anime': './assets/light-anime.03084844709b.mp4',
  'anime-basket': './assets/anime-basket.9cb36f8e6fd7.mp4',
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
function presetRoot() {
  const home = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh')
  return process.env.DSH_WHALE_PRESET_DIR?.trim() || join(home, 'data', 'dsh-whale-isle-wallpaper', 'presets')
}
let presetMetaPromise
function presetMeta() {
  if (!presetMetaPromise)
    presetMetaPromise = readFile(new URL('./preset-meta.json', import.meta.url), 'utf8').then((text) =>
      JSON.parse(text),
    )
  return presetMetaPromise
}
const presetJobs = new Map()
function isPresetVideo(id) {
  return Object.hasOwn(presets, id) && presets[id].endsWith('.mp4')
}
async function installedPreset(id) {
  if (!isPresetVideo(id)) return undefined
  // Locate the installed copy by preset id under the plugin data directory; `asset` also
  // protects against traversal, symlinks and unexpected extensions.
  const entry = await asset(presetRoot(), id + '.mp4').catch(() => undefined)
  if (!entry) return undefined
  const meta = (await presetMeta())[id]
  if (meta && entry.size !== meta.bytes) return undefined
  return entry
}
function hashFile(path) {
  return new Promise((resolveHash, reject) => {
    const hash = createHash('sha256')
    const input = createReadStream(path)
    input.on('error', reject)
    input.on('data', (chunk) => hash.update(chunk))
    input.on('end', () => resolveHash(hash.digest('hex')))
  })
}
async function presetStatuses() {
  const meta = await presetMeta()
  const result = []
  for (const id of Object.keys(presets)) {
    const video = isPresetVideo(id)
    const bundled = (await localPreset(presets[id])) !== undefined
    let installed = true
    if (video) installed = bundled || (await installedPreset(id)) !== undefined
    const job = presetJobs.get(id)
    result.push({
      id,
      isVideo: video,
      bytes: video ? (meta[id]?.bytes ?? 0) : 0,
      installed,
      bundled: video ? bundled : true,
      ...(job ? { state: job.state, received: job.received, ...(job.error ? { error: job.error } : {}) } : {}),
    })
  }
  return result
}
function cancelPresetInstall(id) {
  const job = presetJobs.get(id)
  if (!job || job.cancelled || job.state === 'verifying' || job.state === 'error') return false
  job.cancelled = true
  job.state = 'cancelling'
  if (job.timer) clearInterval(job.timer)
  job.timer = undefined
  job.child?.kill()
  return true
}
function attemptPresetDownload(job, url, part, offset, proxy) {
  return new Promise((resolve) => {
    const args = [
      '-sS',
      '-L',
      '--suppress-connect-headers',
      '-A',
      'dsh-whale-isle-wallpaper',
      '--connect-timeout',
      '8',
      '--speed-limit',
      '2048',
      '--speed-time',
      '20',
      '--fail',
      '-o',
      part,
    ]
    if (proxy) args.push('--proxy', proxy)
    // Windows' curl uses Schannel. Its default revocation lookup fails when the
    // revocation service is unreachable (common on domestic networks), even though
    // the certificate chain itself verifies. Keep verification, skip only that lookup.
    if (process.platform === 'win32') args.push('--ssl-no-revoke')
    if (offset > 0) args.push('-C', '-')
    args.push(url)
    let child
    try {
      child = spawn(process.platform === 'win32' ? 'curl.exe' : 'curl', args, {
        stdio: ['ignore', 'ignore', 'pipe'],
        windowsHide: true,
      })
    } catch {
      resolve({ code: -1, diagnostics: '' })
      return
    }
    job.child = child
    let diagnostics = ''
    child.stderr.on('data', (chunk) => {
      diagnostics = (diagnostics + chunk.toString()).slice(-400)
    })
    job.timer = setInterval(() => {
      stat(part).then(
        (info) => {
          job.received = Math.min(info.size, job.bytes)
        },
        () => {},
      )
    }, 400)
    job.timer.unref?.()
    let settled = false
    const settle = (code) => {
      if (settled) return
      settled = true
      if (job.timer) clearInterval(job.timer)
      job.timer = undefined
      if (job.child === child) job.child = undefined
      resolve({ code, diagnostics })
    }
    child.on('error', () => {
      settle(-1)
    })
    child.on('close', (code) => {
      settle(code ?? -1)
    })
  })
}
async function extractPresetArchive(archive, output, id) {
  // `npm pack` stores the singleton video as package/<id>.mp4. Windows 10+, macOS and
  // mainstream Linux all ship a tar that understands -xOzf; output goes to stdout so a
  // malformed archive can never write outside our own .part path.
  let child
  try {
    child = spawn(process.platform === 'win32' ? 'tar.exe' : 'tar', ['-xOzf', archive, 'package/' + id + '.mp4'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    })
  } catch {
    return false
  }
  let failed = false
  child.stderr.on('data', () => {})
  const closed = new Promise((resolve) => {
    child.once('error', () => resolve(-1))
    child.once('close', (code) => resolve(code ?? -1))
  })
  try {
    await pipeline(child.stdout, createWriteStream(output))
  } catch {
    failed = true
    child.kill()
  }
  const code = await closed
  if (
    failed ||
    code !== 0 ||
    !(await stat(output).then(
      (info) => info.isFile() && info.size > 0,
      () => false,
    ))
  ) {
    await rm(output, { force: true }).catch(() => {})
    return false
  }
  return true
}
async function runPresetInstall(job, id, meta, part, target) {
  const archive = target + '.tgz.part'
  try {
    const sources = await presetSources(id, meta)
    let failure = 'download-failed'
    for (const source of sources) {
      if (job.cancelled) break
      if (source.kind === 'npm') {
        // npmmirror serves the same videos as versioned npm tarballs. Download the
        // archive, unpack only package/<id>.mp4, then run the usual size + SHA-256 check.
        let offset = await stat(archive).then(
          (info) => info.size,
          () => 0,
        )
        job.state = 'downloading'
        job.received = Math.min(offset, meta.bytes)
        const proxy = await mediaProxy(source.url)
        if (job.cancelled) break
        const result = await attemptPresetDownload(job, source.url, archive, offset, proxy)
        if (job.cancelled) break
        if (result.code !== 0) {
          failure = 'npm-download-failed'
          await rm(archive, { force: true }).catch(() => {})
          continue
        }
        job.state = 'verifying'
        job.received = meta.bytes
        try {
          await rm(part, { force: true }).catch(() => {})
          if (!(await extractPresetArchive(archive, part, id))) {
            failure = 'archive-unpack-failed'
          } else {
            const info = await stat(part)
            const digest = await hashFile(part)
            if (info.size === meta.bytes && digest === meta.sha256) {
              await rm(archive, { force: true }).catch(() => {})
              await rename(part, target)
              if (presetJobs.get(id) === job) presetJobs.delete(id)
              return
            }
            failure = 'checksum-failed'
          }
        } catch {
          failure = 'verify-failed'
        }
        await rm(part, { force: true }).catch(() => {})
        await rm(archive, { force: true }).catch(() => {})
        job.received = 0
        continue
      }
      const url = source.url
      let offset = await stat(part).then(
        (info) => info.size,
        () => 0,
      )
      if (offset >= meta.bytes) {
        await rm(part, { force: true }).catch(() => {})
        offset = 0
      }
      job.state = 'downloading'
      job.received = offset
      const proxy = await mediaProxy(url)
      if (job.cancelled) break
      const result = await attemptPresetDownload(job, url, part, offset, proxy)
      if (job.cancelled) break
      if (result.code !== 0) {
        failure = result.diagnostics.includes('curl: (33)') ? 'server-range' : 'download-failed'
        continue
      }
      job.state = 'verifying'
      job.received = meta.bytes
      try {
        const info = await stat(part)
        const digest = await hashFile(part)
        if (info.size === meta.bytes && digest === meta.sha256) {
          await rename(part, target)
          if (presetJobs.get(id) === job) presetJobs.delete(id)
          return
        }
        failure = 'checksum-failed'
      } catch {
        failure = 'verify-failed'
      }
      // The copy was damaged or incomplete despite a zero exit code. Drop it so the next
      // source starts from byte zero instead of resuming on top of corrupt data.
      await rm(part, { force: true }).catch(() => {})
      job.received = 0
    }
    if (job.cancelled) {
      await rm(part, { force: true }).catch(() => {})
      await rm(archive, { force: true }).catch(() => {})
      if (presetJobs.get(id) === job) presetJobs.delete(id)
      return
    }
    if (presetJobs.get(id) === job) {
      job.state = 'error'
      job.error = failure
      job.received = 0
    }
  } catch {
    await rm(part, { force: true }).catch(() => {})
    await rm(archive, { force: true }).catch(() => {})
    if (presetJobs.get(id) === job) {
      job.state = 'error'
      job.error = 'install-failed'
      job.received = 0
    }
  }
}
async function startPresetInstall(id) {
  if (!isPresetVideo(id)) return { status: 400, body: { error: 'not-installable' } }
  const running = presetJobs.get(id)
  if (running && running.state !== 'error')
    return { status: 200, body: { state: running.state, received: running.received } }
  if (await localPreset(presets[id]))
    return { status: 200, body: { installed: true, bundled: true } }
  if (await installedPreset(id)) return { status: 200, body: { installed: true } }
  // Reserve the id synchronously so two tabs cannot start two downloads for the same file.
  const job = {
    state: 'downloading',
    received: 0,
    bytes: 0,
    child: undefined,
    timer: undefined,
    cancelled: false,
  }
  presetJobs.set(id, job)
  try {
    const meta = (await presetMeta())[id]
    if (!meta?.bytes || !meta.sha256) {
      presetJobs.delete(id)
      return { status: 500, body: { error: 'missing-manifest' } }
    }
    const folder = presetRoot()
    await mkdir(folder, { recursive: true })
    const target = join(folder, id + '.mp4')
    const part = target + '.part'
    let offset = 0
    try {
      offset = (await stat(part)).size
    } catch {
      offset = 0
    }
    if (offset >= meta.bytes) {
      await rm(part, { force: true }).catch(() => {})
      offset = 0
    }
    job.bytes = meta.bytes
    job.received = offset
    void runPresetInstall(job, id, meta, part, target)
    return { status: 202, body: { state: 'downloading', received: offset, bytes: meta.bytes } }
  } catch {
    if (presetJobs.get(id) === job) presetJobs.delete(id)
    return { status: 500, body: { error: 'install-failed' } }
  }
}
async function removePreset(id) {
  if (!isPresetVideo(id)) return { status: 400, body: { error: 'not-installable' } }
  if (await localPreset(presets[id])) return { status: 409, body: { error: 'bundled' } }
  const job = presetJobs.get(id)
  if (job && job.state !== 'error') return { status: 409, body: { error: 'busy' } }
  if (job) presetJobs.delete(id)
  const folder = presetRoot()
  // Windows can keep a just-detached video request open briefly; retry before giving up.
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      await rm(join(folder, id + '.mp4'), { force: true })
      break
    } catch (error) {
      if (attempt === 19) return { status: 500, body: { error: 'remove-failed' } }
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 100))
      if (error?.code === 'ENOENT') break
    }
  }
  await rm(join(folder, id + '.mp4.part'), { force: true }).catch(() => {})
  await rm(join(folder, id + '.mp4.tgz.part'), { force: true }).catch(() => {})
  return { status: 200, body: { removed: true } }
}
function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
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
  const hostname = new URL(url).hostname.toLowerCase()
  // Loopback mirrors (tests, local relays) never need the desktop proxy.
  if (
    hostname === 'localhost' ||
    hostname === '::1' ||
    hostname === '[::1]' ||
    hostname.startsWith('127.')
  )
    return undefined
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
  if (bypassesProxy(hostname, settings.override)) return undefined
  return proxyAddress(settings.server, url)
}
const fontCache = { at: 0, value: undefined, pending: undefined }
async function installedFonts() {
  if (fontCache.value && Date.now() - fontCache.at < 60 * 60 * 1000) return fontCache.value
  if (fontCache.pending) return fontCache.pending
  fontCache.pending = (async () => {
    let raw = []
    try {
      if (process.platform === 'win32') {
        const script = [
          'Add-Type -AssemblyName System.Drawing',
          '$collection = New-Object System.Drawing.Text.InstalledFontCollection',
          '$collection.Families | ForEach-Object { $_.Name; $_.GetName(1033) } | Sort-Object -Unique',
        ].join('; ')
        const { stdout } = await run(
          join(
            process.env.SystemRoot || 'C:\\Windows',
            'System32',
            'WindowsPowerShell',
            'v1.0',
            'powershell.exe',
          ),
          ['-NoProfile', '-NonInteractive', '-Command', script],
          { windowsHide: true, timeout: 15000, maxBuffer: 4 * 1024 * 1024 },
        )
        raw = stdout.split(/\r?\n/)
      } else if (process.platform === 'linux') {
        const { stdout } = await run('fc-list', [':', 'family'], {
          timeout: 8000,
          maxBuffer: 4 * 1024 * 1024,
        })
        raw = stdout.split(/\r?\n/).flatMap((line) => line.split(','))
      }
    } catch {
      /* Unsupported platforms fall back to the curated list and Local Font Access. */
    }
    const seen = new Set()
    const fonts = []
    for (const entry of raw) {
      const name = String(entry).trim().slice(0, 80)
      const key = name.toLowerCase()
      if (!name || seen.has(key)) continue
      seen.add(key)
      fonts.push(name)
    }
    const sorted = fonts.sort((a, b) => a.localeCompare(b, 'zh-CN')).slice(0, 600)
    fontCache.value = sorted
    fontCache.at = Date.now()
    return sorted
  })().finally(() => {
    fontCache.pending = undefined
  })
  return fontCache.pending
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
  ctx.effect(() => {
    const dispose = ctx.webServer.register({
      kind: 'prefix',
      path: base.slice(0, -1),
      auth: 'required',
      async handler(req, res) {
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader('X-Content-Type-Options', 'nosniff')
        if (
          !['GET', 'HEAD', 'POST', 'DELETE'].includes(req.method) ||
          !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket?.remoteAddress) ||
          req.headers['sec-fetch-site'] === 'cross-site'
        )
          return res.writeHead(403).end()
        try {
          const path = new URL(req.url, 'http://localhost').pathname
          if (path === base + 'presets') {
            if (req.method !== 'GET') return res.writeHead(405).end()
            return sendJson(res, 200, { presets: await presetStatuses() })
          }
          const action = /^\/whale-gallery\/presets\/([a-z0-9-]+)(?:\/(install|cancel))?$/.exec(path)
          if (action) {
            const [, id, verb] = action
            if (!Object.hasOwn(presets, id)) return sendJson(res, 404, { error: 'not-found' })
            if (verb === 'install' && req.method === 'POST') {
              const answer = await startPresetInstall(id)
              return sendJson(res, answer.status, answer.body)
            }
            if (verb === 'cancel' && req.method === 'POST')
              return sendJson(res, 200, { cancelled: cancelPresetInstall(id) })
            if (!verb && req.method === 'DELETE') {
              const answer = await removePreset(id)
              return sendJson(res, answer.status, answer.body)
            }
            return sendJson(res, 405, { error: 'method-not-allowed' })
          }
          if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
          if (path === base + 'fonts') return sendJson(res, 200, { fonts: await installedFonts() })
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
            // npm packages do not ship the preset videos. They must be installed into the
            // plugin data directory first; playback never waits on a remote server.
            if (entry.endsWith('.mp4')) {
              const installed = await installedPreset(preset)
              if (installed) return await stream(req, res, installed)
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
    })
    return () => {
      if (typeof dispose === 'function') dispose()
      for (const job of presetJobs.values()) {
        job.cancelled = true
        if (job.timer) clearInterval(job.timer)
        job.child?.kill()
      }
      presetJobs.clear()
    }
  })
}
