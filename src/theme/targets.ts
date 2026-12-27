import type { PreviewTarget } from '../sample'
import { isAllowedTarget } from './state'
import { targets } from '../skin'

const safeId = /^[A-Za-z_][\w-]{0,79}$/
const safeSlot = /^[\w.-]{1,60}$/

function uniqueAnchor(node: Element): string | undefined {
  const doc = node.ownerDocument
  if (node.id && safeId.test(node.id) && doc.querySelectorAll('#' + node.id).length === 1)
    return '#' + node.id

  const slot = node.getAttribute('data-slot')
  if (!slot || !safeSlot.test(slot)) return
  const selector = '[data-slot="' + slot + '"]'
  return doc.querySelectorAll(selector).length === 1 ? selector : undefined
}

/** Build a unique selector that targets the picked element itself. */
function uniqueSelectorOf(element: Element): string | undefined {
  const doc = element.ownerDocument
  const body = doc.body
  if (!body.contains(element)) return

  const parts: string[] = []
  let node: Element = element
  let anchor = ''
  while (node !== doc.documentElement) {
    const found = uniqueAnchor(node)
    if (found) {
      anchor = found
      break
    }
    if (node === body) {
      anchor = 'body'
      break
    }
    const parent = node.parentElement
    if (!parent) return
    const siblings = Array.from(parent.children).filter((child) => child.localName === node.localName)
    const position = siblings.indexOf(node) + 1
    parts.unshift(
      siblings.length > 1 ? node.localName + ':nth-of-type(' + String(position) + ')' : node.localName,
    )
    node = parent
  }

  if (!anchor) return
  const selector = anchor + (parts.length ? '>' + parts.join('>') : '')
  if (selector.length > 560) return
  try {
    return doc.querySelectorAll(selector).length === 1 ? selector : undefined
  } catch {
    return
  }
}

function distanceTo(node: Element, ancestor: Element): number {
  let distance = 0
  let cursor: Element | null = node
  while (cursor && cursor !== ancestor) {
    cursor = cursor.parentElement
    distance++
  }
  return cursor === ancestor ? distance : Number.POSITIVE_INFINITY
}

function nearestTarget(node: Element): { name: string; distance: number } | undefined {
  let best: { name: string; distance: number } | undefined
  for (const [name, selector] of targets) {
    if (name === '全局字体' || name === '全局按钮') continue
    const matched = node.closest(selector)
    if (!matched) continue
    const distance = distanceTo(node, matched)
    if (!best || distance < best.distance) best = { name, distance }
  }
  return best
}

function tidyText(value: string | null, limit: number): string {
  return (value ?? '').replace(/\s+/g, ' ').trim().slice(0, limit)
}

/** Return a short readable name for a picked element. */
function describeNode(node: Element): string {
  const element = node.closest('svg')?.parentElement ?? node
  if (element.matches('[data-slot="sidebar"]')) return '左侧边栏'
  if (element.matches('[data-slot="main"]')) return '聊天背景'

  const named = nearestTarget(element)
  if (named?.distance === 0) return named.name
  for (const attribute of ['aria-label', 'title', 'placeholder']) {
    const value = tidyText(element.getAttribute(attribute), 44)
    if (value) return value
  }
  if (named && named.distance <= 3 && named.name !== '聊天背景' && named.name !== '全局字体')
    return named.name

  const slot = tidyText(element.getAttribute('data-slot'), 44)
  if (slot) return slot
  const role = tidyText(element.getAttribute('role'), 44)
  if (role) return role
  if (element.id) return '#' + element.id.slice(0, 40)

  const className = Array.from(element.classList).find((value) => /^[_a-zA-Z][\w-]{1,60}$/.test(value))
  const base = (className ? element.localName + '.' + className : element.localName).slice(0, 60)
  const text = tidyText(element.textContent, 24)
  return text ? base + ' · ' + text : base
}

export function resolveInspect(raw: Element): PreviewTarget | null {
  if (
    !raw.isConnected ||
    raw.closest('.whale-gallery-wall, #whale-gallery, #whale-gallery-window-fallback')
  )
    return null
  // The caption strip can be a pseudo-element of the frame or a separate host control.
  if (raw.matches(':has(> .whale-gallery-wall[data-full][data-current]), [data-wg-titlebar-strip]'))
    return { key: '顶部操作栏', label: '顶部操作栏', node: raw }
  // Interface picking is always scoped to the picked element. Built-in component groups in
  // the picker menu still apply globally when the user explicitly chooses one there.
  // A click on a control's label/icon belongs to the control itself (e.g. 新会话 button,
  // not its inner text span). Semantically named components such as one message bubble or
  // one reply are also kept as a unit; their exact element gets a unique selector below.
  let candidate: Element | null = raw.closest('svg')?.parentElement ?? raw
  const control = candidate.closest(
    'button, a[href], input, select, textarea, summary, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="option"], [contenteditable="true"]',
  )
  if (control && control !== raw.ownerDocument.body && control !== raw.ownerDocument.documentElement) {
    candidate = control
  } else {
    const named = nearestTarget(candidate)
    const region =
      named && ['聊天背景', '全局字体', '全局按钮', '左侧边栏', '右侧面板', '底部面板'].includes(named.name)
    if (named && (named.distance === 0 || (named.distance <= 3 && !region))) {
      const selector = targets.get(named.name)
      const matched = selector ? candidate.closest(selector) : null
      if (matched) candidate = matched
    }
  }
  // Inline spans and display:contents anchors have no box to paint: walk up to the nearest
  // element that renders one, keeping the first precise match as a fallback.
  let fallback: PreviewTarget | null = null
  while (
    candidate &&
    candidate !== raw.ownerDocument.body &&
    candidate !== raw.ownerDocument.documentElement
  ) {
    const selector = uniqueSelectorOf(candidate)
    if (selector && isAllowedTarget('@' + selector)) {
      const target: PreviewTarget = {
        key: '@' + selector,
        label: '点选 · ' + describeNode(candidate),
        node: candidate,
      }
      const view = candidate.ownerDocument.defaultView ?? window
      const display = view.getComputedStyle(candidate).display
      if (display !== 'contents' && display !== 'inline') return target
      fallback ??= target
    }
    candidate = candidate.parentElement
  }
  return fallback
}
