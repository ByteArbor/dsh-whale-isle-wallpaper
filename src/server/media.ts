import type { IncomingMessage, ServerResponse } from 'node:http'
import { open, stat, realpath } from 'node:fs/promises'
import { resolve, extname, relative, isAbsolute, sep } from 'node:path'
import { pipeline } from 'node:stream/promises'

export interface MediaFile {
  path: string
  folder: string
  ext: string
  size: number
  start: number
}

export const mime: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
}
export function inside(parent: string, path: string): boolean {
  const part = relative(parent, path)
  return !!part && !isAbsolute(part) && part !== '..' && !part.startsWith('..' + sep)
}
export async function asset(
  folder: string,
  entry: unknown,
  isPackage = false,
): Promise<MediaFile | undefined> {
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
  return undefined
}

export async function stream(
  req: IncomingMessage,
  res: ServerResponse,
  entry?: MediaFile | null,
): Promise<void> {
  const type = entry && mime[entry.ext]
  if (!entry || !type || (await realpath(entry.path)) !== entry.path || !inside(entry.folder, entry.path)) {
    res.writeHead(404).end()
    return
  }
  const { size, start } = entry
  let from = 0,
    to = size - 1
  if (req.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
    if (!range || (!range[1] && !range[2])) {
      res.writeHead(416).end()
      return
    }
    from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
    if (range[1] && range[2]) to = Math.min(to, Number(range[2]))
    if (from > to || !Number.isSafeInteger(from) || !Number.isSafeInteger(to)) {
      res.writeHead(416).end()
      return
    }
    res.statusCode = 206
    res.setHeader('Content-Range', `bytes ${String(from)}-${String(to)}/${String(size)}`)
  }
  res.setHeader('Content-Type', type)
  res.setHeader('Content-Length', to - from + 1)
  res.setHeader('Accept-Ranges', 'bytes')
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  const handle = await open(entry.path, 'r')
  try {
    await pipeline(handle.createReadStream({ start: start + from, end: start + to, autoClose: false }), res)
  } finally {
    await handle.close()
  }
}
