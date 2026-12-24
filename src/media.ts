import type { Wallpaper, Preferences } from './library'
import { position, readFrame } from './frame'
import { readFile, linkedURL } from './library'

type Visual = HTMLImageElement | HTMLVideoElement
export const supported = /\.(jpe?g|webp|gif|avif|png|mp4|webm)$/i
export const maxBytes = 200 * 1024 * 1024
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const captionToken = '--dsw-specific-sidebar-fill'
const captionTints = { dark: 'rgba(9, 16, 28, 0.62)', light: 'rgba(248, 249, 252, 0.66)' }
function free(node: Visual): void {
  node.remove()
  if (node.src.startsWith('blob:')) URL.revokeObjectURL(node.src)
  node.removeAttribute('src')
  if (node instanceof HTMLVideoElement) {
    node.pause()
    node.load()
  }
}
function prepare(url: string, isVideo: boolean, signal: AbortSignal): Promise<Visual> {
  const node = isVideo ? document.createElement('video') : new Image()
  return new Promise((resolve, reject) => {
    let hasSettled = false
    const timeout = window.setTimeout(() => {
      finish(false)
    }, 18000)
    const onCancel = (): void => {
      finish(false)
    }
    const finish = (isReady: boolean): void => {
      if (hasSettled) return
      hasSettled = true
      clearTimeout(timeout)
      signal.removeEventListener('abort', onCancel)
      node.onerror = null
      if (node instanceof HTMLVideoElement) node.onloadeddata = null
      if (isReady) {
        resolve(node)
        return
      }
      free(node)
      reject(new Error('无法解码，请检查格式和文件完整性'))
    }
    if (signal.aborted) {
      onCancel()
      return
    }
    signal.addEventListener('abort', onCancel, { once: true })
    node.onerror = onCancel
    if (node instanceof HTMLVideoElement) {
      node.muted = true
      node.loop = true
      node.playsInline = true
      node.preload = 'auto'
      node.onloadeddata = () => {
        finish(node.videoWidth > 0)
      }
    }
    node.src = url
    if (node instanceof HTMLImageElement) {
      node.decode().then(() => {
        finish(node.naturalWidth > 0)
      }, onCancel)
    }
  })
}
export async function inspect(file: File, signal: AbortSignal): Promise<Wallpaper> {
  if (!supported.test(file.name) || !file.size || file.type === 'image/svg+xml')
    throw new Error('不支持该文件')
  if (file.size > maxBytes) throw new Error('单个文件不能超过 200 MB')
  const item = await inspectUrl(
    URL.createObjectURL(file),
    /\.(mp4|webm)$/i.test(file.name),
    file.name.replace(supported, '') || file.name,
    signal,
  )
  item.bytes = file.size
  const extension = file.name.split('.').pop()
  if (extension) item.format = extension.toUpperCase()
  return item
}
export async function inspectUrl(
  url: string,
  isVideo: boolean,
  title: string,
  signal: AbortSignal,
): Promise<Wallpaper> {
  const node = await prepare(url, isVideo, signal)
  try {
    const [width, height] =
      node instanceof HTMLVideoElement
        ? [node.videoWidth, node.videoHeight]
        : [node.naturalWidth, node.naturalHeight]
    const canvas = document.createElement('canvas')
    canvas.width = 480
    canvas.height = 270
    const scale = Math.max(480 / width, 270 / height)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('预览生成失败')
    context.drawImage(
      node,
      (480 - width * scale) / 2,
      (270 - height * scale) / 2,
      width * scale,
      height * scale,
    )
    const id = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
    return {
      id,
      name: title,
      created: Date.now(),
      isVideo,
      width,
      height,
      thumbnail: canvas.toDataURL('image/webp', 0.84),
    }
  } finally {
    free(node)
  }
}
export class Backdrop {
  readonly element = document.createElement('div')
  private phase: Element | null = null
  private isFull = true
  private abort = new AbortController()
  private current: Visual | undefined
  private previous: Visual | undefined
  private transition: Animation | undefined
  private caption: string | undefined
  private captionBefore = ''
  private captionPriority = ''
  private readonly watcher = new MutationObserver((records) => {
    let force = false
    for (const record of records) {
      if (record.type === 'attributes') {
        force = true
        break
      }
      for (const node of record.addedNodes) {
        if (node instanceof Element && (node.matches('[data-phase]') || node.querySelector('[data-phase]'))) {
          force = true
          break
        }
      }
      if (force) break
    }
    this.attach(force)
  })
  private readonly themeWatcher = new MutationObserver(() => {
    this.refreshCaptionTint()
  })
  constructor(signal: AbortSignal) {
    this.element.className = 'whale-gallery-wall'
    this.element.setAttribute('aria-hidden', 'true')
    this.watcher.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-phase'],
    })
    this.themeWatcher.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
    document.addEventListener(
      'visibilitychange',
      () => {
        if (!document.hidden) {
          // A fade that started while the host window was hidden may still be paused. Finish it
          // so the latest wallpaper and the removal of the previous layer do not wait for a
          // repaint that only a new conversation would trigger.
          try {
            this.transition?.finish()
          } catch {
            /* The animation may already have been cancelled by a newer switch. */
          }
        }
        this.syncPlayback()
      },
      { signal },
    )
    signal.addEventListener(
      'abort',
      () => {
        this.watcher.disconnect()
        this.themeWatcher.disconnect()
        this.clear()
      },
      { once: true },
    )
    this.attach()
  }
  private attach(force = false): void {
    const frame = this.isFull ? document.querySelector('[data-shell-overlay]')?.parentElement : null
    const phase = this.phaseElement()
    const anchor = phase && (frame?.contains(phase) ? frame : phase)
    if (!force && phase === this.phase && anchor === this.element.parentElement) return
    this.phase = phase
    this.element.toggleAttribute('data-full', !!frame && anchor === frame)
    if (anchor && anchor !== this.element.parentElement) anchor.prepend(this.element)
    if (!anchor) this.element.remove()
    this.syncPlayback()
  }
  /**
   * The conversation root currently on screen. The host keeps a resident conversation skeleton
   * and can leave an older, hidden phase node connected while a new conversation mounts; always
   * prefer the rendered one so a wallpaper switch never paints into an invisible root.
   */
  private phaseElement(): Element | null {
    const candidates = Array.from(
      document.querySelectorAll('[data-phase="hero"],[data-phase="active"],[data-phase="settling"]'),
    ).filter((element) => !(element instanceof HTMLElement && element.isContentEditable))
    const rendered = candidates.find(
      (element) =>
        element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden',
    )
    return rendered ?? candidates[0] ?? null
  }
  private syncPlayback(): void {
    const video = this.current
    if (!(video instanceof HTMLVideoElement)) return
    if (document.hidden || !this.element.isConnected) video.pause()
    else if (video.paused)
      void video.play().catch(() => {
        /* A paused first frame remains usable. */
      })
  }
  /**
   * The Windows caption overlay reads `--dsw-specific-sidebar-fill` for both its tint and the
   * native title-row strip. While the full-window wallpaper makes that row translucent, tint the
   * token instead of leaving the caption a solid separate block.
   */
  private refreshCaptionTint(): void {
    const active = this.element.hasAttribute('data-full') && this.element.dataset.current !== undefined
    if (!active) {
      if (this.caption === undefined) return
      if (this.captionBefore)
        document.body.style.setProperty(captionToken, this.captionBefore, this.captionPriority)
      else document.body.style.removeProperty(captionToken)
      this.caption = undefined
      return
    }
    const tint = document.body.hasAttribute('data-ds-dark-theme') ? captionTints.dark : captionTints.light
    if (this.caption === tint) return
    if (this.caption === undefined) {
      this.captionBefore = document.body.style.getPropertyValue(captionToken)
      this.captionPriority = document.body.style.getPropertyPriority(captionToken)
    }
    document.body.style.setProperty(captionToken, tint, 'important')
    this.caption = tint
  }
  adjust(settings: Preferences): void {
    if (settings.isFull !== this.isFull) {
      this.isFull = settings.isFull
      this.attach(true)
    }
    this.element.style.setProperty('--wg-visible', String(settings.visibility / 100))
    this.element.style.setProperty('--wg-blur', String(settings.blur) + 'px')
    this.refreshCaptionTint()
  }
  clear(): void {
    this.abort.abort()
    this.transition?.cancel()
    this.transition = undefined
    if (this.previous) free(this.previous)
    if (this.current) free(this.current)
    this.current = undefined
    this.previous = undefined
    this.element.removeAttribute('data-current')
    this.element.style.backgroundColor = ''
    this.refreshCaptionTint()
  }
  async switchTo(entry: Wallpaper, db: IDBDatabase | undefined): Promise<boolean> {
    this.abort.abort()
    this.abort = new AbortController()
    const signal = this.abort.signal
    if (this.element.dataset.current === entry.id) return true
    const src = entry.source ?? linkedURL(entry.linked)
    const blob = !src && db ? await readFile(db, entry.id) : undefined
    signal.throwIfAborted()
    const url = blob ? URL.createObjectURL(blob) : src
    if (!url) throw new Error('无法读取壁纸')
    const next = await prepare(url, entry.isVideo, signal)
    if (signal.aborted) {
      free(next)
      return false
    }
    // A new conversation may have mounted while the image was decoding. Re-anchor to the visible
    // phase before painting. Do not await the previous fade's `finished`: in a hidden/throttled
    // host window that promise can stay pending, which would block every later wallpaper switch.
    this.attach(true)
    this.transition?.cancel()
    this.transition = undefined
    if (this.previous) {
      free(this.previous)
      this.previous = undefined
    }
    const f = readFrame(entry.id)
    this.element.style.backgroundColor = f.base
    position(next, f)
    this.element.append(next)
    this.previous = this.current
    this.current = next
    this.element.dataset.current = entry.id
    this.syncPlayback()
    this.refreshCaptionTint()
    if (document.hidden || reduced.matches) {
      if (this.previous) free(this.previous)
      this.previous = undefined
      return true
    }
    const animation = next.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 380,
      easing: 'ease-in-out',
    })
    this.transition = animation
    void animation.finished.then(
      () => {
        if (this.transition !== animation) return
        if (this.previous) free(this.previous)
        this.previous = undefined
        this.transition = undefined
      },
      () => undefined,
    )
    return true
  }
}
