import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mediaProxy } from './system'

const run = promisify(execFile)
const raw = 'https://raw.githubusercontent.com/ByteArbor/dsh-whale-isle-wallpaper/catalog/v1/'
const cdn = 'https://cdn.jsdelivr.net/gh/ByteArbor/dsh-whale-isle-wallpaper@catalog/v1/'

export function catalogUrls(path: string): string[] {
  const configured = process.env.DSH_WHALE_CATALOG_BASE?.trim()
  const defaults = path === 'catalog.json' ? [raw, cdn] : [cdn, raw]
  const bases = configured ? configured.split(',') : defaults
  return bases.map((base) => new URL(path, base.trim().replace(/\/?$/, '/')).href)
}

export async function fetchBytes(url: string, limit: number): Promise<Buffer> {
  const proxy = await mediaProxy(url)
  const args = [
    '-q',
    '-fsSL',
    '--proto',
    '=http,https',
    '--connect-timeout',
    '5',
    '--max-time',
    '12',
    '--max-filesize',
    String(limit),
    '-A',
    'dsh-whale-isle-wallpaper',
  ]
  if (proxy) args.push('--proxy', proxy)
  if (process.platform === 'win32') args.push('--ssl-revoke-best-effort')
  args.push(url)
  const result = await run(process.platform === 'win32' ? 'curl.exe' : 'curl', args, {
    windowsHide: true,
    timeout: 15000,
    maxBuffer: limit,
    encoding: 'buffer',
  })
  return result.stdout
}
