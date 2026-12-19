import { bindFields, field, heading, range } from './controls'
import type { Workspace } from './controls'
import type { Wallpaper } from './library'
import { readFile, linkedURL } from './library'
import { find } from './view'

const defaults = { zoom: 100, x: 50, y: 50, fit: 'cover', base: '#10192e' }
type Frame = typeof defaults
const key = 'whale-frame:'
function clamp(v: number, low = 0, high = 100): number {
  return Math.max(low, Math.min(high, Math.round(v)))
}
export function readFrame(id: string): Frame {
  const f = { ...defaults }
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key + id) ?? 'null')
    if (!raw || typeof raw !== 'object') return f
    if ('zoom' in raw && typeof raw.zoom === 'number') f.zoom = clamp(raw.zoom, 10, 400)
    if ('x' in raw && typeof raw.x === 'number') f.x = clamp(raw.x)
    if ('y' in raw && typeof raw.y === 'number') f.y = clamp(raw.y)
    if ('fit' in raw && (raw.fit === 'contain' || raw.fit === 'fill')) f.fit = raw.fit
    if ('base' in raw && typeof raw.base === 'string' && /^#[\da-f]{6}$/i.test(raw.base)) f.base = raw.base
  } catch {
    /* Use the centered crop when storage is unavailable. */
  }
  return f
}
export function deleteFrame(id: string): void {
  try {
    localStorage.removeItem(key + id)
  } catch {
    /* No stored crop. */
  }
}
export function position(node: HTMLElement, f: Frame): void {
  const pos = String(f.x) + '% ' + String(f.y) + '%'
  node.style.objectFit = f.fit
  node.style.objectPosition = pos
  node.style.transformOrigin = pos
  node.style.transform = 'scale(' + String(f.zoom / 100) + ')'
}
export class Preview {
  private container: HTMLElement | undefined
  private id = ''
  private url = ''
  private player: HTMLVideoElement | HTMLImageElement | undefined
  private token = 0
  clear(): void {
    this.token++
    this.id = ''
    this.container = undefined
    const p = this.player
    if (p) {
      p.remove()
      if (p instanceof HTMLVideoElement) {
        p.pause()
        p.removeAttribute('src')
        p.load()
      }
      this.player = undefined
    }
    if (this.url) URL.revokeObjectURL(this.url)
    this.url = ''
  }
  async show(
    container: HTMLElement,
    item: Wallpaper,
    db: IDBDatabase | undefined,
    framed = true,
  ): Promise<void> {
    if (this.id === item.id && this.container === container) return
    this.clear()
    this.id = item.id
    this.container = container
    const token = this.token
    try {
      const source = item.source ?? linkedURL(item.linked)
      const file = !source && db ? await readFile(db, item.id) : null
      if (this.token !== token || !container.isConnected) return
      this.url = file ? URL.createObjectURL(file) : ''
      const node = item.isVideo ? document.createElement('video') : new Image()
      this.player = node
      node.className = 'wg-live'
      if (node instanceof HTMLVideoElement) {
        node.muted = true
        node.playsInline = true
        node.loop = true
        node.autoplay = true
        node.poster = item.thumbnail
      } else node.alt = ''
      if (framed) {
        const f = readFrame(item.id)
        position(node, f)
        container.style.backgroundColor = f.base
      }
      node.src = source || this.url || item.thumbnail
      container.append(node)
      if (node instanceof HTMLVideoElement) await node.play()
    } catch {
      /* The existing thumbnail remains available if playback is denied. */
    }
  }
}
export function framing(work: Workspace, wall: HTMLElement): void {
  const { root, item, signal, db, notify } = work
  const frame = readFrame(item.id)
  root.innerHTML =
    heading(
      '调整画面',
      '<button class="soft" id="frameDefault">恢复默认</button><button class="primary" id="saveFrame">保存构图</button>',
    ) +
    `
 <div class="columns"><div class="desk"><div class="frame-board"><div class="frame-view"></div></div>
 <div class="tools"><small>滚轮缩放，拖动调整位置。此构图只对当前壁纸生效。</small></div></div>
 <div class="inspector"><h3>画面适配</h3><label class="field">模式<select data-key="fit"><option value="cover">等比铺满</option><option value="contain">完整显示</option><option value="fill">拉伸</option></select></label>
 ${range('zoom', '缩放', 10, 400, '%')}${range('x', '横向位置', 0, 100, '%')}${range('y', '纵向位置', 0, 100, '%')}
 <div class="tools"><button class="soft" id="center">居中</button><button class="soft" id="actual">100%</button></div>
 ${field('base', '留白底色')}<small>缩小画面或选择完整显示时，空余区域会使用此颜色。背景可见度和模糊在壁纸库底部调整。</small>
 </div></div>`
  const view = find(root, '.frame-view')
  const board = find(root, '.frame-board')
  const player = new Preview()
  const render = (): void => {
    for (const node of [view, wall]) {
      node.style.backgroundColor = frame.base
      const media = Array.from(node.querySelectorAll<HTMLElement>('img,video')).at(-1)
      if (media) position(media, frame)
    }
  }
  const refresh = (): void => {
    bindFields(root, frame, render)
    render()
  }
  const size = (): void => {
    const aspect =
      wall.clientWidth && wall.clientHeight
        ? wall.clientWidth / wall.clientHeight
        : innerWidth / innerHeight
    const width = Math.min(board.clientWidth, board.clientHeight * aspect)
    view.style.width = String(width) + 'px'
    view.style.height = String(width / aspect) + 'px'
  }
  const watcher = new ResizeObserver(size)
  watcher.observe(board)
  signal.addEventListener(
    'abort',
    () => {
      watcher.disconnect()
      player.clear()
      const prefs = readFrame(item.id)
      wall.style.backgroundColor = prefs.base
      const node = Array.from(wall.querySelectorAll<HTMLElement>('img,video')).at(-1)
      if (node) position(node, prefs)
    },
    { once: true },
  )
  void player.show(view, item, db).then(() => {
    if (!signal.aborted) render()
  })
  view.onwheel = (e) => {
    e.preventDefault()
    frame.zoom = clamp(frame.zoom + (e.deltaY < 0 ? 5 : -5), 10, 400)
    refresh()
  }
  view.onpointerdown = (e) => {
    e.preventDefault()
    view.setPointerCapture(e.pointerId)
    const { x, y } = frame
    const w = view.clientWidth,
      h = view.clientHeight
    const ratio = (frame.fit === 'contain' ? Math.min : Math.max)(w / item.width, h / item.height)
    const dx = w - ((frame.fit === 'fill' ? w : item.width * ratio) * frame.zoom) / 100
    const dy = h - ((frame.fit === 'fill' ? h : item.height * ratio) * frame.zoom) / 100
    view.onpointermove = (ev) => {
      if (Math.abs(dx) > 1) frame.x = clamp(x + ((ev.clientX - e.clientX) * 100) / dx)
      if (Math.abs(dy) > 1) frame.y = clamp(y + ((ev.clientY - e.clientY) * 100) / dy)
      refresh()
    }
    view.onlostpointercapture = () => {
      view.onpointermove = null
    }
  }
  find(root, '#center').onclick = () => {
    frame.x = 50
    frame.y = 50
    refresh()
  }
  find(root, '#actual').onclick = () => {
    frame.zoom = 100
    refresh()
  }
  find(root, '#frameDefault').onclick = () => {
    Object.assign(frame, defaults)
    refresh()
  }
  find(root, '#saveFrame').onclick = () => {
    try {
      localStorage.setItem(key + item.id, JSON.stringify(frame))
      work.back()
      notify('已保存「' + item.name + '」的构图')
    } catch {
      notify('保存构图失败', 'error')
    }
  }
  size()
  refresh()
}
