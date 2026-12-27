import type { Language } from './i18n'

export function setupFloatingWindow(box: HTMLElement, host: HTMLElement, language: Language): () => void {
  const topbar = host.shadowRoot?.querySelector<HTMLElement>('.topbar')
  const skip = (target: EventTarget | null): boolean =>
    target instanceof Element &&
    !!target.closest('button, summary, details, a, input, select, textarea, label')
  const clamp = (value: number, min: number, max: number): number =>
    Math.max(min, Math.min(Math.max(min, max), value))
  const px = (value: number): string => `${String(value)}px`
  let restore: { left: string; top: string; width: string; height: string } | null = null
  const dragController = new AbortController()
  const { signal } = dragController

  function prepareBox(): DOMRect {
    const rect = box.getBoundingClientRect()
    box.style.left = px(rect.left)
    box.style.top = px(rect.top)
    box.style.right = 'auto'
    box.style.width = px(rect.width)
    box.style.height = px(rect.height)
    restore = null
    return rect
  }

  function trackPointer(event: PointerEvent, move: (dx: number, dy: number) => void): void {
    event.preventDefault()
    const update = (next: PointerEvent): void => {
      if (next.pointerId === event.pointerId)
        move(next.clientX - event.clientX, next.clientY - event.clientY)
    }
    const end = (next: PointerEvent): void => {
      if (next.pointerId !== event.pointerId) return
      if (topbar) topbar.style.cursor = 'grab'
      window.removeEventListener('pointermove', update)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
    }
    window.addEventListener('pointermove', update, { signal })
    window.addEventListener('pointerup', end, { signal })
    window.addEventListener('pointercancel', end, { signal })
  }

  function startDrag(event: PointerEvent): void {
    const rect = prepareBox()
    if (topbar) topbar.style.cursor = 'grabbing'
    trackPointer(event, (dx, dy) => {
      const left = clamp(rect.left + dx, 8, window.innerWidth - 120)
      const top = clamp(rect.top + dy, 8, window.innerHeight - 48)
      box.style.left = px(left)
      box.style.top = px(top)
    })
  }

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
    signal,
  })
  if (topbar) {
    topbar.style.cursor = 'grab'
    topbar.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0 || skip(event.target)) return
        startDrag(event)
      },
      { signal },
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
      { signal },
    )
  }
  const grip = document.createElement('span')
  grip.className = 'wg-window-resize'
  grip.title = language === 'en' ? 'Drag to resize window' : '拖动调整窗口大小'
  grip.setAttribute('aria-hidden', 'true')
  grip.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return
      const rect = prepareBox()
      const minWidth = Math.min(620, window.innerWidth - 16)
      const minHeight = Math.min(480, window.innerHeight - 16)
      trackPointer(event, (dx, dy) => {
        const width = clamp(rect.width + dx, minWidth, window.innerWidth - rect.left - 8)
        const height = clamp(rect.height + dy, minHeight, window.innerHeight - rect.top - 8)
        box.style.width = px(width)
        box.style.height = px(height)
      })
      event.stopPropagation()
    },
    { signal },
  )
  box.append(grip)
  return () => {
    dragController.abort()
    grip.remove()
  }
}
