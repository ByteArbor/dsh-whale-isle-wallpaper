import type { IncomingMessage, ServerResponse } from 'node:http'
import { realpath } from 'node:fs/promises'
import { basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { asset, stream } from './media'
import { installedFonts } from './system'
import { libraries, scan } from './steam'
import type { Inventory } from './steam'
import { localCatalog, refreshCatalog } from './catalog'
import { getThumbnail } from './thumbnails'
import { presetMeta } from './manifest'
import { installedPreset, presetAction, presetStatuses, stopInstalls } from './presets'

export { bypassesProxy, proxyAddress } from './system'
export { mirrorPrefixes } from './sources'
export { scan } from './steam'
export const name = 'whale-gallery'
export const inject = ['webServer']

// Replaced at build time with the content-hashed path under lib/assets.
declare const backgroundAsset: string

interface Route {
  kind: 'prefix'
  path: string
  auth: 'required'
  handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>
}

interface PluginContext {
  effect: (setup: () => () => void) => void
  webServer: { register: (route: Route) => (() => void) | undefined }
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

function createHandler(): Route['handler'] {
  let cache: Inventory | undefined
  let pending: Promise<Inventory> | undefined
  async function refresh(): Promise<Inventory> {
    if (pending) return pending
    pending = libraries().then(scan)
    try {
      cache = await pending
      return cache
    } finally {
      pending = undefined
    }
  }

  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const method = req.method ?? ''
    const address = req.socket.remoteAddress ?? ''
    if (
      !['GET', 'HEAD', 'POST', 'DELETE'].includes(method) ||
      !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(address) ||
      req.headers['sec-fetch-site'] === 'cross-site'
    ) {
      res.writeHead(403).end()
      return
    }

    try {
      const url = new URL(req.url ?? '', 'http://localhost')
      const path = url.pathname
      if (method === 'POST' && path === '/whale-gallery/catalog/refresh') {
        try {
          sendJson(res, 200, await refreshCatalog(url.searchParams.get('auto') === '1'))
        } catch {
          sendJson(res, 503, { error: 'catalog-unavailable' })
        }
        return
      }
      const action = /^\/whale-gallery\/presets\/([a-z0-9-]+)(?:\/(install|cancel|pause|resume))?$/.exec(
        path,
      )
      if (action?.[1]) {
        const reply = await presetAction(action[1], action[2], method)
        sendJson(res, reply.status, reply.body)
        return
      }
      if (method !== 'GET' && method !== 'HEAD') {
        res.writeHead(405).end()
        return
      }
      const thumbnail = /^\/whale-gallery\/thumbnail\/([a-z0-9-]+)$/.exec(path)?.[1]
      if (thumbnail) {
        const version = url.searchParams.get('v')
        const bytes = await getThumbnail(thumbnail, version)
        if (version) res.setHeader('Cache-Control', 'private, max-age=31536000, immutable')
        res.setHeader('Content-Type', 'image/webp')
        res.setHeader('Content-Length', bytes.length)
        res.end(method === 'HEAD' ? undefined : bytes)
        return
      }
      switch (path) {
        case '/whale-gallery/catalog':
          sendJson(res, 200, await localCatalog())
          return
        case '/whale-gallery/presets':
          if (method !== 'GET') {
            res.writeHead(405).end()
            return
          }
          sendJson(res, 200, { presets: await presetStatuses() })
          return
        case '/whale-gallery/fonts':
          sendJson(res, 200, { fonts: await installedFonts() })
          return
        case '/whale-gallery/background.mp4': {
          const file = await realpath(fileURLToPath(new URL(backgroundAsset, import.meta.url)))
          await stream(req, res, await asset(dirname(file), basename(file)))
          return
        }
        case '/whale-gallery/inventory': {
          const data = await refresh()
          sendJson(res, 200, { wallpapers: [...data.values()].map((entry) => entry.row) })
          return
        }
      }
      const preset = /^\/whale-gallery\/preset\/([a-z0-9-]+)$/.exec(path)?.[1]
      if (preset) {
        const meta = (await presetMeta()).get(preset)
        await stream(req, res, meta && (await installedPreset(meta)))
        return
      }
      const match = /^\/whale-gallery\/(media|preview)\/([a-f0-9]{32})$/.exec(path)
      if (!match?.[2]) {
        res.writeHead(404).end()
        return
      }
      const data = cache ?? (await refresh())
      const entry = data.get(match[2])
      await stream(req, res, match[1] === 'media' ? entry?.media : entry?.preview)
    } catch {
      if (!res.headersSent) res.writeHead(404).end()
      else res.destroy()
    }
  }
}

export function apply(ctx: PluginContext): void {
  ctx.effect(() => {
    const dispose = ctx.webServer.register({
      kind: 'prefix',
      path: '/whale-gallery',
      auth: 'required',
      handler: createHandler(),
    })
    return () => {
      if (typeof dispose === 'function') dispose()
      stopInstalls()
    }
  })
}
