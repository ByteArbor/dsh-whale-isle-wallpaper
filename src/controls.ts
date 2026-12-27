import { isRecord } from './record'
import { find, icon, logo } from './view'
import type { Wallpaper } from './library'
export type NoticeTone = 'success' | 'info' | 'error'
export interface Workspace {
  root: HTMLElement
  db: IDBDatabase
  item: Wallpaper
  items: Wallpaper[]
  applied?: string
  edit?: (item: Wallpaper) => void | Promise<void>
  signal: AbortSignal
  back: () => void
  notify: (text: string, tone?: NoticeTone) => void
  accept: (items: Wallpaper[]) => Promise<void>
}
export function heading(title: string, buttons: string): string {
  return `<header>${logo}<button class="soft" id="back">${icon('left')}壁纸库</button><h1>${title}</h1><span class="spacer"></span>${buttons}</header>`
}
export function range(name: string, label: string, min: number, max: number, unit = ''): string {
  return `<label class="slider">${label}<input type="range" min="${String(min)}" max="${String(max)}" data-key="${name}" data-unit="${unit}"><output></output></label>`
}
export function field(name: string, label: string, kind = 'color'): string {
  return `<label class="field">${label}<input data-key="${name}" type="${kind}" maxlength="80"></label>`
}
export function bindFields(root: HTMLElement, value: object, change: (key: string) => void): void {
  if (!isRecord(value)) return
  for (const node of root.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
    '[data-key]',
  )) {
    const key = node.dataset.key
    if (!key || !Object.hasOwn(value, key)) continue
    const data = value[key]
    if (typeof data === 'boolean' && 'checked' in node) node.checked = data
    else if (typeof data === 'string' || typeof data === 'number') node.value = String(data)
    else continue
    const output = (): void => {
      if (node.type === 'range' && node.parentElement)
        find(node.parentElement, 'output').textContent = node.value + (node.dataset.unit ?? '')
    }
    output()
    node.oninput = () => {
      if (node.type === 'number' && !node.validity.valid) return
      if (typeof data === 'boolean' && 'checked' in node) value[key] = node.checked
      else if (typeof data === 'number') value[key] = Number(node.value)
      else value[key] = node.value
      output()
      change(key)
    }
  }
}
export function setStars(
  container: HTMLElement,
  count: number,
  color: string,
  speed: number,
  kind: string,
): void {
  const stamp = [count, color, speed, kind].join('|')
  if (container.dataset.stamp === stamp) return
  container.dataset.stamp = stamp
  container.dataset.motion = kind
  container.style.color = color
  const fragment = document.createDocumentFragment()
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('i')
    const size = (kind === '光斑' ? 5 : 1.4) * (1 + ((i * 7) % 13) / 8)
    dot.style.cssText = `top:${String((i * 17.741 + 3) % 100)}%;left:${String((i * 43.344 + 5) % 100)}%;width:${String(size)}px;height:${String(size)}px;animation-delay:-${String(i * 1.7)}s;animation-duration:${String(((8 + (i % 9)) * 50) / speed)}s`
    fragment.append(dot)
  }
  container.replaceChildren(fragment)
}
