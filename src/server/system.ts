import { promisify } from 'node:util'
import { execFile } from 'node:child_process'
import { join } from 'node:path'

const run = promisify(execFile)
interface ProxySettings {
  server: string
  override: string | undefined
}

let proxyCache: ProxySettings | undefined
let lastProxyCheck = 0
let fontCache: string[] | undefined
let lastFontRead = 0
let pendingFonts: Promise<string[]> | undefined

export function bypassesProxy(hostname: string, override?: string): boolean {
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

export function proxyAddress(server: string, url: string): string | undefined {
  let value = server.trim()
  if (!value) return undefined
  if (value.includes('=')) {
    const entries = new Map<string, string>()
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

// curl does not read the current user’s WinINET proxy settings.
async function windowsProxy(): Promise<ProxySettings | undefined> {
  const now = Date.now()
  if (now - lastProxyCheck < 5000) return proxyCache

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
    /* Let curl try a direct connection when the system proxy cannot be read. */
  }

  lastProxyCheck = now
  proxyCache = value
  return value
}

export async function mediaProxy(url: string): Promise<string | undefined> {
  const hostname = new URL(url).hostname.toLowerCase()
  if (hostname === 'localhost' || hostname === '::1' || hostname === '[::1]' || hostname.startsWith('127.'))
    return undefined

  const explicit = process.env.DSH_WHALE_MEDIA_PROXY
  if (explicit) return explicit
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
  if (!settings || bypassesProxy(hostname, settings.override)) return undefined
  return proxyAddress(settings.server, url)
}

async function listFonts(): Promise<string[]> {
  let raw: string[] = []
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
    /* Unsupported platforms use the curated list and Local Font Access. */
  }

  const seen = new Set<string>()
  const fonts: string[] = []
  for (const entry of raw) {
    const name = entry.trim().slice(0, 80)
    const key = name.toLowerCase()
    if (!name || seen.has(key)) continue
    seen.add(key)
    fonts.push(name)
  }

  return fonts.sort((left, right) => left.localeCompare(right, 'zh-CN')).slice(0, 600)
}

export async function installedFonts(): Promise<string[]> {
  if (fontCache && Date.now() - lastFontRead < 60 * 60 * 1000) return fontCache
  if (pendingFonts) return pendingFonts
  pendingFonts = listFonts()
  try {
    fontCache = await pendingFonts
    lastFontRead = Date.now()
    return fontCache
  } finally {
    pendingFonts = undefined
  }
}
