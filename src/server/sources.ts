import type { Preset } from './manifest'

export interface Source {
  kind: 'file' | 'npm'
  url: string
}

const releaseBase = 'https://github.com/ByteArbor/dsh-whale-isle-wallpaper/releases/download/media-v1/'
const mediaBase = (process.env.DSH_WHALE_MEDIA_BASE || releaseBase).replace(/\/?$/, '/')
// Only legacy static wallpapers use the pinned commit. New presets use media-v1.
const staticCommit = '0b7e5877f0ad3a6d21973c57d832afcdd881be1ad0a81f16231a3ce82c09c023'
const rawStaticBase = `https://raw.githubusercontent.com/ByteArbor/dsh-whale-isle-wallpaper/${staticCommit}/art/`
const jsdelivrBase = `https://cdn.jsdelivr.net/gh/ByteArbor/dsh-whale-isle-wallpaper@${staticCommit}/art/`
const staticBase = (process.env.DSH_WHALE_STATIC_BASE || rawStaticBase).replace(/\/?$/, '/')
// Public GitHub download accelerators. They are only tried after the original GitHub URL fails,
// and every downloaded file still has to match the SHA-256 in preset-meta.json before it is
// installed. `DSH_WHALE_MEDIA_MIRRORS` overrides this list (comma separated prefixes, or
// "off"/empty to disable fallbacks).
const bundledMirrors = ['https://gh-proxy.com/', 'https://ghfast.top/']
export function mirrorPrefixes(raw?: string): string[] | undefined {
  if (raw === undefined) return undefined
  const value = raw.trim()
  if (!value || /^(?:off|none|0|false)$/i.test(value)) return []
  return value
    .split(/[,\s]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => part.replace(/\/?$/, '/'))
}
function npmMediaBase(): string {
  const raw = process.env.DSH_WHALE_MEDIA_NPM_BASE
  if (raw === undefined) return 'https://registry.npmmirror.com/'
  const value = raw.trim()
  if (!value || /^(?:off|none|0|false)$/i.test(value)) return ''
  return value.replace(/\/?$/, '/')
}
function npmPresetURL(meta: Preset): string {
  const npm = meta.npm
  const base = npmMediaBase()
  if (
    !base ||
    !npm ||
    !/^[a-z0-9][a-z0-9._-]*$/.test(npm.package) ||
    !/^[0-9][0-9a-z.+-]*$/i.test(npm.version)
  )
    return ''
  return base + npm.package + '/-/' + npm.package + '-' + npm.version + '.tgz'
}
interface SourceHistory {
  lastSuccess: number
  retryAfter: number
}

const history = new Map<string, SourceHistory>()
const sixHours = 6 * 60 * 60 * 1000

function sourceKey(source: Source, meta: Preset): string {
  const region = process.env.DSH_WHALE_MEDIA_REGION ?? ''
  const group = meta.npm && npmPresetURL(meta) ? 'legacy-video' : 'direct'
  const url = new URL(source.url)
  const mirror = url.pathname.split('/http')[0]
  const host = url.pathname.includes('/http') ? url.origin + (mirror ?? '') : url.origin
  return [region, group, source.kind, host].join(':')
}

export function recordSource(source: Source, meta: Preset, success: boolean): void {
  const now = Date.now()
  history.set(sourceKey(source, meta), {
    lastSuccess: success ? now : 0,
    retryAfter: success ? 0 : now + 60_000,
  })
}

function priority(source: Source, meta: Preset): number {
  const stats = history.get(sourceKey(source, meta))
  if (!stats) return 0
  if (stats.retryAfter > Date.now()) return -1
  return Date.now() - stats.lastSuccess < sixHours ? 1 : 0
}

export function presetSources(meta: Preset): Source[] {
  // Newer static wallpapers ship as Release assets alongside the videos; legacy statics stay
  // pinned to the repository commit, and an explicit DSH_WHALE_STATIC_BASE still wins.
  const base =
    meta.isVideo || (meta.release && !process.env.DSH_WHALE_STATIC_BASE?.trim()) ? mediaBase : staticBase
  const primary = new URL(meta.file, base).href
  const sources: Source[] = []
  const npm = meta.isVideo ? npmPresetURL(meta) : ''
  const npmSource: Source | undefined = npm ? { kind: 'npm', url: npm } : undefined
  const global = /^(global|intl|international|world)$/i.test(
    process.env.DSH_WHALE_MEDIA_REGION?.trim() ?? '',
  )
  if (npmSource && !global) sources.push(npmSource)
  sources.push({ kind: 'file', url: primary })
  if (npmSource && !sources.includes(npmSource)) sources.push(npmSource)
  if (!meta.isVideo && base === rawStaticBase) {
    try {
      const candidate = new URL(meta.file, jsdelivrBase).href
      if (!sources.some((source) => source.url === candidate))
        sources.push({ kind: 'file', url: candidate })
    } catch {
      /* Ignore an invalid fallback; the primary source still works. */
    }
  }
  const configured = mirrorPrefixes(process.env.DSH_WHALE_MEDIA_MIRRORS)
  const prefixes = configured ?? (mediaBase === releaseBase ? bundledMirrors : [])
  for (const prefix of prefixes) {
    if (!/^https?:\/\//i.test(prefix)) continue
    try {
      const candidate = new URL(prefix + primary).href
      if (!sources.some((source) => source.url === candidate))
        sources.push({ kind: 'file', url: candidate })
    } catch {
      /* Ignore a malformed mirror prefix; the primary source still works. */
    }
  }
  return sources.sort((left, right) => priority(right, meta) - priority(left, meta))
}
