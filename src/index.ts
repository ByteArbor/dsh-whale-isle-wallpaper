import stars from './stars.css'
import hostStyles from './host.css'
import { Gallery } from './gallery'
import { loadPreferences } from './library'
import type { Language } from './i18n'

interface LaunchProps {
  wide: boolean
  openGallery: () => void
}

interface SlotConfig {
  name: string
  id?: string
  inject?: () => object
  [key: string]: unknown
}

interface Client {
  slots: {
    inject: (slot: string, register: () => () => void) => (() => void) | undefined
    register: (config: SlotConfig, component: (props: never) => unknown) => () => void
  }
  on: (event: 'dispose', cleanup: () => void) => void
}

function brandName(language: Language): string {
  return language === 'en' ? 'Whale Isle Wallpaper' : '鲸屿壁纸'
}

function Launcher({ wide, openGallery }: LaunchProps): unknown {
  const create = hostReact.createElement
  const language = loadPreferences().language
  const label = brandName(language)
  return create(
    'button',
    {
      type: 'button',
      className: 'whale-gallery-launch',
      'data-wide': String(wide),
      title: label + ' · Alt + Shift + W',
      'aria-label': label,
      onClick: openGallery,
    },
    create('img', {
      className: 'whale-gallery-mark',
        src: resolveAsset('whale-mark.webp'),
      alt: '',
      'aria-hidden': true,
    }),
    wide ? create('span', { className: 'whale-gallery-launch-label' }, label) : null,
  )
}

function syncLauncher(language: Language): void {
  const label = brandName(language)
  for (const button of document.querySelectorAll<HTMLElement>('.whale-gallery-launch')) {
    button.title = label + ' · Alt + Shift + W'
    button.setAttribute('aria-label', label)
    const text = button.querySelector<HTMLElement>('.whale-gallery-launch-label')
    if (text) text.textContent = label
  }
}

export const inject = ['slots']
const cleanupKey = '__dshWhaleGalleryCleanup'
const windowName = 'whale-gallery-window'

function cleanupStale(): void {
  for (const wall of Array.from(document.querySelectorAll<HTMLElement>('.whale-gallery-wall'))) {
    // Older builds did not unregister themselves on reload. Neutralise their wall so a stale
    // MutationObserver cannot reattach it above the current instance, then drop it.
    wall.removeAttribute('data-current')
    wall.removeAttribute('data-full')
    wall.className = 'wg-retired'
    wall.hidden = true
    wall.style.display = 'none'
    wall.replaceChildren()
    wall.remove()
  }
  for (const host of Array.from(
    document.querySelectorAll('#whale-gallery, #whale-gallery-picker, #whale-gallery-window-fallback'),
  ))
    host.remove()
  for (const style of Array.from(document.head.querySelectorAll('style')))
    if (isGalleryStyle(style)) style.remove()
  const token = document.body.style.getPropertyValue('--dsw-specific-sidebar-fill').replace(/\s+/g, '')
  if (token === 'rgba(9,16,28,0.62)' || token === 'rgba(248,249,252,0.66)')
    document.body.style.removeProperty('--dsw-specific-sidebar-fill')
}

function isGalleryStyle(style: HTMLStyleElement): boolean {
  if (style.dataset.wg === 'host' || style.dataset.wg === 'appearance') return true
  if (style.textContent.includes('.whale-gallery-launch')) return true
  const sheet = style.sheet
  if (!sheet) return false
  try {
    return Array.from(sheet.cssRules).some((rule) => rule.cssText.includes('body:has(#whale-gallery)'))
  } catch {
    return false
  }
}

export function apply(ctx: Client): void {
  // A client bundle can be re-evaluated (hot reload or a DSH reconnect) without a matching
  // dispose. Tear down the previous Gallery before registering another one.
  const previous: unknown = Reflect.get(window, cleanupKey)
  if (typeof previous === 'function') {
    try {
      Reflect.apply(previous, undefined, [])
    } catch {
      /* The stale instance may already be partially torn down. */
    }
    Reflect.deleteProperty(window, cleanupKey)
  }
  cleanupStale()
  const style = document.createElement('style')
  style.dataset.wg = 'host'
  style.textContent = hostStyles + stars
  document.head.append(style)

  let gallery!: Gallery
  let popup: Window | null = null
  let mount: HTMLElement | null = null
  let stopped = false
  const floatingCleanup = new Map<HTMLElement, () => void>()
  let fallbackGalleryStyle: {
    left: string
    right: string
    top: string
    bottom: string
    width: string
    height: string
  } | null = null
  let popupGalleryRect: { width: number; height: number; left: number; top: number } | null = null

  function fitStudioWindow(studio: boolean): void {
    if (popup && !popup.closed) {
      try {
        if (studio) {
          if (!popupGalleryRect)
            popupGalleryRect = {
              width: popup.outerWidth || window.screen.availWidth || 1160,
              height: popup.outerHeight || window.screen.availHeight || 900,
              left: popup.screenX,
              top: popup.screenY,
            }
          const screenWithWorkArea = window.screen as Screen & { availLeft?: number; availTop?: number }
          const screenLeft = screenWithWorkArea.availLeft ?? 0
          const screenTop = screenWithWorkArea.availTop ?? 0
          const availableWidth = window.screen.availWidth || 1600
          const availableHeight = window.screen.availHeight || 1000
          const width = Math.min(2080, Math.max(480, Math.round(availableWidth - 32)))
          const height = Math.min(1180, Math.max(480, Math.round(availableHeight - 48)))
          const left = Math.max(screenLeft + 8, Math.round(screenLeft + (availableWidth - width) / 2))
          const top = Math.max(screenTop + 8, Math.round(screenTop + (availableHeight - height) / 2))
          popup.resizeTo(width, height)
          popup.moveTo(left, top)
        } else if (popupGalleryRect) {
          const rect = popupGalleryRect
          popupGalleryRect = null
          popup.resizeTo(rect.width, rect.height)
          popup.moveTo(rect.left, rect.top)
        }
      } catch {
        /* Some hosts restrict moving popup windows. */
      }
      return
    }
    if (!mount) return
    if (studio) {
      if (!fallbackGalleryStyle)
        fallbackGalleryStyle = {
          left: mount.style.left,
          right: mount.style.right,
          top: mount.style.top,
          bottom: mount.style.bottom,
          width: mount.style.width,
          height: mount.style.height,
        }
      const width = Math.min(2080, Math.max(320, window.innerWidth - 32))
      const height = Math.min(1180, Math.max(320, window.innerHeight - 48))
      const left = Math.max(8, Math.round((window.innerWidth - width) / 2))
      const top = Math.max(8, Math.round((window.innerHeight - height) / 2))
      mount.style.left = String(left) + 'px'
      mount.style.top = String(top) + 'px'
      mount.style.right = 'auto'
      mount.style.bottom = 'auto'
      mount.style.width = String(width) + 'px'
      mount.style.height = String(height) + 'px'
    } else if (fallbackGalleryStyle) {
      Object.assign(mount.style, fallbackGalleryStyle)
      fallbackGalleryStyle = null
    }
  }

  function closeWindow(): void {
    if (popup) {
      const closing = popup
      handlePopupClose(closing)
      popupGalleryRect = null
      try {
        if (!closing.closed) closing.close()
      } catch {
        /* Already closed. */
      }
      return
    }
    if (mount) {
      const container = mount
      mount = null
      floatingCleanup.get(container)?.()
      floatingCleanup.delete(container)
      fallbackGalleryStyle = null
      try {
        if (gallery.hostElement.parentElement === container) gallery.detach(container)
      } catch {
        /* Fallback may already be detached. */
      }
      try {
        if (container.matches(':popover-open')) container.hidePopover()
      } catch {
        /* Fallback may not be a popover. */
      }
      container.remove()
    }
  }

  function handlePopupClose(closing: Window): void {
    if (popup !== closing) return
    const container = mount
    popup = null
    mount = null
    popupGalleryRect = null
    if (container) gallery.detach(container)
    if (!gallery.hostElement.isConnected) rebuildGallery()
  }

  function rebuildGallery(): void {
    if (stopped) return
    const old = gallery
    gallery = new Gallery(openWindow, closeWindow, fitStudioWindow)
    old.dispose()
  }

  function showFallback(): void {
    // Popup blockers (or a host that refuses window.open) still get a standalone, non-modal
    // floating window instead of the old sidebar or a full-page takeover.
    if (mount) {
      const stale = mount
      floatingCleanup.get(stale)?.()
      floatingCleanup.delete(stale)
      try {
        if (stale.matches(':popover-open')) stale.hidePopover()
      } catch {
        /* Fallback may not be a popover. */
      }
      stale.remove()
    }
    fallbackGalleryStyle = null
    const box = document.createElement('div')
    box.id = 'whale-gallery-window-fallback'
    box.setAttribute('role', 'dialog')
    box.setAttribute('aria-label', brandName(loadPreferences().language))
    box.setAttribute('aria-modal', 'false')
    box.style.cssText =
      'position:fixed;left:auto;bottom:auto;z-index:2147483000;margin:0;top:44px;right:28px;width:min(1080px,calc(100vw - 48px));height:min(820px,calc(100vh - 84px));display:flex;min-height:0;overflow:hidden;border-radius:11px;border:1px solid rgba(192,222,255,.24);background:#06101e;color:inherit;padding:0;box-shadow:0 40px 100px rgba(0,4,14,.62),0 4px 16px rgba(0,4,14,.4),0 0 0 1px rgba(2,8,18,.55);'
    box.setAttribute('popover', 'manual')
    document.body.append(box)
    if (typeof box.showPopover === 'function') {
      try {
        box.showPopover()
      } catch {
        /* Top-layer support is an enhancement; the fixed container still works. */
      }
    }
    mount = box
    gallery.attach(box)
    setupFloatingWindow(box)
  }

  function setupFloatingWindow(box: HTMLElement): void {
    const topbar = gallery.hostElement.shadowRoot?.querySelector<HTMLElement>('.topbar')
    const skip = (target: EventTarget | null): boolean =>
      target instanceof Element &&
      !!target.closest('button, summary, details, a, input, select, textarea, label')
    const clamp = (value: number, min: number, max: number): number =>
      Math.max(min, Math.min(Math.max(min, max), value))
    const px = (value: number): string => `${String(value)}px`
    let restore: { left: string; top: string; width: string; height: string } | null = null
    const startDrag = (event: PointerEvent): void => {
      const rect = box.getBoundingClientRect()
      box.style.left = px(rect.left)
      box.style.top = px(rect.top)
      box.style.right = 'auto'
      box.style.width = px(rect.width)
      box.style.height = px(rect.height)
      restore = null
      const startX = event.clientX
      const startY = event.clientY
      const move = (moveEvent: PointerEvent): void => {
        const left = clamp(rect.left + moveEvent.clientX - startX, 8, window.innerWidth - 120)
        const top = clamp(rect.top + moveEvent.clientY - startY, 8, window.innerHeight - 48)
        box.style.left = px(left)
        box.style.top = px(top)
      }
      const end = (): void => {
        if (topbar) topbar.style.cursor = 'grab'
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', end)
        window.removeEventListener('pointercancel', end)
      }
      if (topbar) topbar.style.cursor = 'grabbing'
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', end)
      window.addEventListener('pointercancel', end)
      event.preventDefault()
    }
    const dragController = new AbortController()
    const onFallbackPointerDown = (event: PointerEvent): void => {
      if (event.button !== 0 || !topbar || !box.isConnected) return
      const path = event.composedPath()
      if (
        path.includes(box) &&
        path.some(
          (node) => node instanceof Element && node.matches('.studio-header, .tw-canvas-bar, .tw-head-top'),
        )
      ) {
        if (!skip(path[0] ?? null)) startDrag(event)
        return
      }
      // A normal click inside our own titlebar is handled by the titlebar listener below.
      // A modal opened earlier lives in the top layer; its pointer events no longer pass
      // through any element of our titlebar, but the window capture listener still sees
      // the coordinates. In that case start dragging from the titlebar rectangle.
      if (path.includes(topbar)) return
      const rect = topbar.getBoundingClientRect()
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        return
      startDrag(event)
      event.stopPropagation()
      event.stopImmediatePropagation()
    }
    window.addEventListener('pointerdown', onFallbackPointerDown, {
      capture: true,
      signal: dragController.signal,
    })
    floatingCleanup.set(box, () => {
      dragController.abort()
    })
    if (topbar) {
      topbar.style.cursor = 'grab'
      topbar.addEventListener(
        'pointerdown',
        (event) => {
          if (event.button !== 0 || skip(event.target)) return
          startDrag(event)
        },
        { signal: dragController.signal },
      )
      topbar.addEventListener(
        'dblclick',
        (event) => {
          if (skip(event.target)) return
          if (restore) {
            Object.assign(box.style, restore)
            restore = null
            return
          }
          restore = {
            left: box.style.left,
            top: box.style.top,
            width: box.style.width,
            height: box.style.height,
          }
          box.style.left = '16px'
          box.style.top = '16px'
          box.style.width = px(Math.max(320, window.innerWidth - 32))
          box.style.height = px(Math.max(320, window.innerHeight - 32))
        },
        { signal: dragController.signal },
      )
    }
    const grip = document.createElement('span')
    grip.className = 'wg-window-resize'
    grip.title =
      loadPreferences().language === 'en' ? 'Drag to resize window' : '拖动调整窗口大小'
    grip.setAttribute('aria-hidden', 'true')
    grip.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      const rect = box.getBoundingClientRect()
      box.style.left = px(rect.left)
      box.style.top = px(rect.top)
      box.style.right = 'auto'
      box.style.width = px(rect.width)
      box.style.height = px(rect.height)
      restore = null
      const startX = event.clientX
      const startY = event.clientY
      const minWidth = Math.min(620, window.innerWidth - 16)
      const minHeight = Math.min(480, window.innerHeight - 16)
      const move = (moveEvent: PointerEvent): void => {
        const width = clamp(
          rect.width + moveEvent.clientX - startX,
          minWidth,
          window.innerWidth - rect.left - 8,
        )
        const height = clamp(
          rect.height + moveEvent.clientY - startY,
          minHeight,
          window.innerHeight - rect.top - 8,
        )
        box.style.width = px(width)
        box.style.height = px(height)
      }
      const end = (): void => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', end)
        window.removeEventListener('pointercancel', end)
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', end)
      window.addEventListener('pointercancel', end)
      event.preventDefault()
      event.stopPropagation()
    })
    box.append(grip)
  }

  function openWindow(): void {
    if (stopped) return
    if (popup && !popup.closed) {
      try {
        popup.focus()
      } catch {
        /* Focusing is best effort. */
      }
      return
    }
    if (popup?.closed) handlePopupClose(popup)
    if (mount && !popup) {
      if (mount.isConnected) {
        gallery.attach(mount)
        return
      }
      if (gallery.hostElement.parentElement === mount) {
        try {
          gallery.detach(mount)
        } catch {
          /* Fallback cleanup. */
        }
      }
      mount = null
    }
    const screenWithWorkArea = window.screen as Screen & { availLeft?: number; availTop?: number }
    const screenLeft = screenWithWorkArea.availLeft ?? 0
    const screenTop = screenWithWorkArea.availTop ?? 0
    const availableWidth = window.screen.availWidth || 1600
    const availableHeight = window.screen.availHeight || 1000
    const width = Math.min(1160, Math.max(860, Math.round(availableWidth * 0.56)))
    const height = Math.min(900, Math.max(640, Math.round(availableHeight * 0.82)))
    const anchorX = window.screenX > 0 ? window.screenX + 120 : screenLeft + (availableWidth - width) / 2
    const anchorY = window.screenY > 0 ? window.screenY + 50 : screenTop + (availableHeight - height) / 2
    const left = Math.max(screenLeft, Math.min(anchorX, screenLeft + availableWidth - width - 16))
    const top = Math.max(screenTop, Math.min(anchorY, screenTop + availableHeight - height - 16))
    let win: Window | null = null
    try {
      win = window.open(
        '',
        windowName,
        `popup=yes,width=${String(width)},height=${String(height)},left=${String(Math.round(left))},top=${String(Math.round(top))},resizable=yes,scrollbars=no`,
      )
    } catch (error) {
      console.warn('[whale-gallery] 无法打开独立窗口，改用内嵌窗口', error)
    }
    if (win) {
      try {
        popup = win
        win.document.title = brandName(loadPreferences().language)
        win.document.documentElement.lang = loadPreferences().language === 'en' ? 'en' : 'zh-CN'
        win.document.documentElement.style.cssText =
          'margin:0;width:100%;height:100%;overflow:hidden;background:#071321'
        win.document.body.style.cssText =
          'margin:0;width:100%;height:100%;overflow:hidden;background:#071321;display:flex;align-items:stretch'
        const popupStyle = win.document.createElement('style')
        popupStyle.textContent = '#whale-gallery{flex:1 1 auto;min-width:0;min-height:0}'
        win.document.head.append(popupStyle)
        win.addEventListener('beforeunload', () => {
          handlePopupClose(win)
        })
        win.addEventListener('pagehide', () => {
          handlePopupClose(win)
        })
        mount = win.document.body
        gallery.attach(mount)
        win.focus()
        return
      } catch (error) {
        console.warn('[whale-gallery] 独立窗口初始化失败，改用内嵌窗口', error)
        popup = null
        popupGalleryRect = null
        mount = null
        try {
          win.close()
        } catch {
          /* Already closed. */
        }
      }
    }
    showFallback()
  }

  gallery = new Gallery(openWindow, closeWindow, fitStudioWindow)

  const watchdog = window.setInterval(() => {
    if (stopped) return
    if (popup?.closed) handlePopupClose(popup)
  }, 700)

  const dispose = (): void => {
    if (stopped) return
    stopped = true
    window.clearInterval(watchdog)
    const closingPopup = popup
    const closingMount = mount
    popup = null
    mount = null
    fallbackGalleryStyle = null
    popupGalleryRect = null
    if (closingPopup) {
      try {
        if (closingPopup.document.body.contains(gallery.hostElement))
          gallery.detach(closingPopup.document.body)
      } catch {
        /* Window already gone. */
      }
      try {
        if (!closingPopup.closed) closingPopup.close()
      } catch {
        /* Already closed. */
      }
    } else if (closingMount) {
      floatingCleanup.get(closingMount)?.()
      floatingCleanup.delete(closingMount)
      try {
        if (gallery.hostElement.parentElement === closingMount) gallery.detach(closingMount)
      } catch {
        /* Already detached. */
      }
      try {
        if (closingMount.matches(':popover-open')) closingMount.hidePopover()
      } catch {
        /* Fallback may not be a popover. */
      }
      closingMount.remove()
    }
    gallery.dispose()
    style.remove()
  }
  Reflect.set(window, cleanupKey, dispose)

  ctx.slots.inject('sidebar.footer.action', () =>
    ctx.slots.register(
      {
        name: 'sidebar.footer.action',
        id: 'whale-gallery',
        inject: () => ({ openGallery: openWindow }),
      },
      Launcher,
    ),
  )
  const onLanguage = (event: Event): void => {
    const language: unknown = (event as CustomEvent<unknown>).detail
    if (language !== 'en' && language !== 'zh') return
    syncLauncher(language)
    if (popup && !popup.closed) {
      popup.document.title = brandName(language)
      popup.document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN'
    }
  }
  window.addEventListener('whale-gallery-language', onLanguage)
  ctx.on('dispose', () => {
    window.removeEventListener('whale-gallery-language', onLanguage)
    const active: unknown = Reflect.get(window, cleanupKey)
    if (active === dispose) Reflect.deleteProperty(window, cleanupKey)
    dispose()
  })
}
