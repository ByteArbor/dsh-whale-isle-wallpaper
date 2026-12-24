import { fontName, setStars } from './controls'
import type { Workspace } from './controls'
import { find } from './view'
import { WorkbenchPreview } from './sample'
import type { PreviewTarget } from './sample'
import { glass, surface, targets, typography } from './skin'
import type { Skin } from './skin'
import { builtinTheme } from './wallpaper-themes'

export const lights = { count: 32, speed: 50, kind: '星芒', color: '#fff8da' }
interface Theme {
  skins: Record<string, Skin>
  light: typeof lights
  labels: Record<string, string>
}
export const storage = 'dsh-whale-theme:'
function defaults(): Theme {
  return { skins: {}, light: { ...lights }, labels: {} }
}
function readFields<T extends object>(base: T, raw: unknown): T {
  const clean = { ...base }
  if (raw && typeof raw === 'object') {
    for (const key of Object.keys(base)) {
      const v: unknown = Reflect.get(raw, key)
      if (typeof v === typeof Reflect.get(base, key)) Reflect.set(clean, key, v)
    }
  }
  return clean
}
function valid(key: string): boolean {
  return (
    targets.has(key) ||
    (key.startsWith('@') &&
      key.length < 600 &&
      /^@[\w.#> [\]=":()-]+$/.test(key) &&
      CSS.supports('selector(' + key.slice(1) + ')'))
  )
}
function read(id: string): Theme | undefined {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storage + id) ?? 'null')
    if (
      !data ||
      typeof data !== 'object' ||
      !('light' in data) ||
      !('skins' in data) ||
      !data.skins ||
      typeof data.skins !== 'object'
    )
      return
    const state = defaults()
    state.light = readFields(lights, data.light)
    state.light.count = Math.min(100, Math.max(0, state.light.count))
    state.light.speed = Math.min(125, Math.max(5, state.light.speed))
    for (const [key, values] of Object.entries(data.skins))
      if (valid(key)) state.skins[key] = readFields(glass, values)
    if ('labels' in data && data.labels && typeof data.labels === 'object')
      for (const [key, value] of Object.entries(data.labels))
        if (valid(key) && typeof value === 'string' && value) state.labels[key] = value.slice(0, 160)
    return state
  } catch {
    return
  }
}
export class Appearance {
  private readonly style = document.createElement('style')
  private readonly stars = document.createElement('div')
  private stamp = ''
  constructor(
    private readonly wall: HTMLElement,
    signal: AbortSignal,
  ) {
    this.stars.className = 'wg-stars'
    this.style.dataset.wg = 'appearance'
    document.head.append(this.style)
    signal.addEventListener(
      'abort',
      () => {
        this.style.remove()
        this.stars.remove()
      },
      { once: true },
    )
  }
  /** The generated rules as CSS text, used to mirror them inside the live preview. */
  text(): string {
    const sheet = this.style.sheet
    if (!sheet) return ''
    return Array.from(sheet.cssRules)
      .map((rule) => rule.cssText)
      .join('\n')
  }
  remove(id: string): void {
    try {
      localStorage.removeItem(storage + id)
    } catch {
      /* Storage may be disabled. */
    }
  }
  apply(id: string, isEnabled: boolean, draft?: Theme): void {
    const state = draft ?? read(id) ?? read('all') ?? builtinTheme(id) ?? defaults()
    const stamp = isEnabled ? JSON.stringify(state) : 'off'
    if (this.stamp === stamp) return
    this.stamp = stamp
    const previous = this.style.sheet
    if (previous) while (previous.cssRules.length) previous.deleteRule(0)
    if (!isEnabled) {
      this.stars.remove()
      return
    }
    const { count, color, speed, kind } = state.light
    setStars(this.stars, count, color, speed, kind)
    if (count) this.wall.append(this.stars)
    else this.stars.remove()
    const sheet = this.style.sheet
    if (!sheet) return
    const prefix = 'body:has(.whale-gallery-wall[data-current]) '
    const ruleAt = (selector: string): CSSStyleDeclaration => {
      const index = sheet.insertRule(selector + '{}', sheet.cssRules.length)
      const row = sheet.cssRules[index]
      if (!(row instanceof CSSStyleRule)) throw new Error('无效的组件')
      return row.style
    }
    const rule = (selector: string): CSSStyleDeclaration => ruleAt(prefix + ':is(' + selector + ')')
    // Broad rules first, so more specific components can override them.
    const pairs = Object.entries(state.skins).sort(
      ([a], [b]) => Number(b.startsWith('全局')) - Number(a.startsWith('全局')),
    )
    for (const [key, s] of pairs) {
      if (!valid(key)) continue
      if (key === '顶部操作栏') {
        // The Windows caption strip is the frame's ::before pseudo-element, not an element.
        surface(ruleAt(prefix + ':has(> .whale-gallery-wall[data-full][data-current])::before'), s)
        continue
      }
      const sel = targets.get(key) ?? key.slice(1)
      const style = rule(sel)
      if (key !== '全局字体') surface(style, s)
      typography(style, s)
      if (s.hasType) typography(rule(':is(' + sel + ') :where(*:not(svg,path))'), s)
    }
  }
}
const safeId = /^[A-Za-z_][\w-]{0,79}$/
const safeSlot = /^[\w.-]{1,60}$/
function uniqueAnchor(node: Element): string | undefined {
  const doc = node.ownerDocument
  if (node.id && safeId.test(node.id) && doc.querySelectorAll('#' + node.id).length === 1)
    return '#' + node.id
  const slot = node.getAttribute('data-slot')
  if (slot && safeSlot.test(slot)) {
    const selector = '[data-slot="' + slot + '"]'
    if (doc.querySelectorAll(selector).length === 1) return selector
  }
  return undefined
}
/**
 * Build a selector for exactly this element. `data-slot`/`id` nodes are used as anchors, but
 * the path always continues down to the picked element, so picking a card never restyles the
 * whole slot/region around it.
 */
function uniqueSelectorOf(element: Element): string | undefined {
  const doc = element.ownerDocument
  const body = doc.body
  if (!body.contains(element)) return
  const parts: string[] = []
  let node: Element = element
  let anchor = ''
  while (node !== doc.documentElement) {
    if (node === element || parts.length) {
      const found = uniqueAnchor(node)
      if (found) {
        anchor = found
        break
      }
    }
    if (node === body) {
      anchor = 'body'
      break
    }
    const parent: Element | null = node.parentElement
    if (!parent) return
    const tag = node.localName
    const same = Array.from(parent.children).filter((child) => child.localName === tag)
    parts.unshift(
      same.length > 1 ? tag + ':nth-of-type(' + String(same.indexOf(node) + 1) + ')' : tag,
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
/** A readable name for an element picked from the live interface. */
function describeNode(node: Element): string {
  const el = node.closest('svg')?.parentElement ?? node
  if (el.matches('[data-slot="sidebar"]')) return '左侧边栏'
  if (el.matches('[data-slot="main"]')) return '聊天背景'
  const named = nearestTarget(el)
  if (named && named.distance === 0) return named.name
  const aria = tidyText(el.getAttribute('aria-label'), 44)
  if (aria) return aria
  const title = tidyText(el.getAttribute('title'), 44)
  if (title) return title
  const placeholder = tidyText(el.getAttribute('placeholder'), 44)
  if (placeholder) return placeholder
  if (named && named.distance <= 3 && named.name !== '聊天背景' && named.name !== '全局字体')
    return named.name
  const slot = tidyText(el.getAttribute('data-slot'), 44)
  if (slot) return slot
  const role = tidyText(el.getAttribute('role'), 44)
  if (role) return role
  if (el.id) return '#' + el.id.slice(0, 40)
  const cls = Array.from(el.classList).find((c) => /^[_a-zA-Z][\w-]{1,60}$/.test(c))
  const base = (cls ? el.localName + '.' + cls : el.localName).slice(0, 60)
  const text = tidyText(el.textContent, 24)
  return text ? base + ' · ' + text : base
}
interface PresetDefinition {
  label: string
  skin: Skin
}

const presetOrder = ['glass', 'mist', 'night', 'plain'] as const
type PresetKey = (typeof presetOrder)[number]

const presets: Record<PresetKey, PresetDefinition> = {
  glass: {
    label: '深海玻璃',
    skin: {
      ...glass,
      hasSurface: true,
      hasGradient: true,
      fill: '#f0f8ff',
      fill2: '#8fd4ff',
      gradientAngle: 135,
      opacity: 50,
      blur: 22,
      radius: 24,
      shadow: 18,
      border: 1,
      edge: '#ffffff',
      line: 55,
      hasType: true,
      ink: '#0b2239',
      size: 15,
      weight: 4,
    },
  },
  mist: {
    label: '月雾',
    skin: {
      ...glass,
      hasSurface: true,
      hasGradient: false,
      fill: '#f4fbff',
      fill2: '#c9e6ff',
      opacity: 78,
      blur: 16,
      radius: 18,
      shadow: 12,
      border: 1,
      edge: '#ffffff',
      line: 70,
      hasType: true,
      ink: '#203750',
      size: 15,
      weight: 4,
    },
  },
  night: {
    label: '墨夜',
    skin: {
      ...glass,
      hasSurface: true,
      hasGradient: true,
      fill: '#0a172c',
      fill2: '#1f3756',
      opacity: 82,
      blur: 18,
      radius: 18,
      shadow: 22,
      border: 1,
      edge: '#b7dcff',
      line: 20,
      hasType: true,
      ink: '#f3f9ff',
      size: 15,
      weight: 4,
    },
  },
  plain: {
    label: '清透',
    skin: {
      ...glass,
      // A real, barely-there glass: presets always repaint the picked component, even when its
      // default look has no surface (e.g. 新对话 / 侧栏按钮). Turning the surface off entirely
      // made 「清透」 a silent no-op on those components.
      hasSurface: true,
      hasGradient: false,
      fill: '#ffffff',
      opacity: 10,
      blur: 6,
      radius: 16,
      shadow: 0,
      border: 1,
      edge: '#ffffff',
      line: 24,
      hasType: false,
    },
  },
}

const builtInGroups: readonly { name: string; keys: readonly string[] }[] = [
  { name: '常用组件', keys: ['对话输入框', '输入区按钮', '用户气泡', '助手回复', '编辑区'] },
  {
    name: '界面与导航',
    keys: ['顶部操作栏', '左侧边栏', '首页标题', '聊天背景', '侧栏按钮', '右侧面板', '底部面板'],
  },
  { name: '内容与浮层', keys: ['代码块', '链接', '菜单', '弹窗'] },
  { name: '全局', keys: ['全局按钮', '全局字体'] },
]

const componentIcons: Record<string, string> = {
  对话输入框: '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M7 10h10M7 14h6"/>',
  输入区按钮: '<circle cx="12" cy="12" r="8"/><path d="M12 16V8m-3 3 3-3 3 3"/>',
  用户气泡: '<path d="M4 5h16v11h-9l-4.5 3.5V16H4z"/>',
  助手回复:
    '<path d="M12 3c.6 4.8 2.8 7 7.5 7.7-4.7.8-6.9 3-7.5 7.8-.6-4.8-2.8-7-7.5-7.8C9.2 10 11.4 7.8 12 3Z"/>',
  顶部操作栏: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>',
  左侧边栏: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
  首页标题: '<path d="M5 18 10 6h4l5 12M7.5 14h9"/>',
  聊天背景:
    '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 3 3 3-3 5 5"/>',
  侧栏按钮:
    '<rect x="3" y="5" width="18" height="5" rx="2"/><rect x="3" y="14" width="18" height="5" rx="2"/>',
  编辑区: '<path d="M4 7h16M4 12h10M4 17h7"/>',
  代码块: '<path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-9-2 10"/>',
  链接: '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
  菜单: '<path d="M5 7h14M5 12h14M5 17h9"/>',
  弹窗: '<rect x="4" y="6" width="16" height="13" rx="3"/><path d="M4 10h16M8 15h8"/>',
  右侧面板: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/>',
  底部面板: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 14h18"/>',
  全局按钮: '<rect x="4" y="7" width="16" height="10" rx="5"/><path d="M8 12h8"/>',
  全局字体: '<path d="M5 19 10 5h4l5 14M7 14h10"/>',
}

const fieldUnits: Partial<Record<keyof Skin, string>> = {
  opacity: '%',
  blur: 'px',
  radius: 'px',
  shadow: '%',
  gradientAngle: '°',
  border: 'px',
  line: '%',
  size: 'px',
  spacing: 'px',
}

const fontLabels: Record<string, string> = {
  'Microsoft YaHei UI': '微软雅黑 UI',
  'Microsoft YaHei': '微软雅黑',
  'Microsoft YaHei Light': '微软雅黑 Light',
  'Noto Sans SC': '思源黑体',
  'Noto Serif SC': '思源宋体',
  'PingFang SC': '苹方',
  'Source Han Sans SC': '思源黑体',
  'Source Han Serif SC': '思源宋体',
  'Songti SC': '宋体-简',
  'Heiti SC': '黑体-简',
  'Hiragino Sans GB': '冬青黑体',
  'SimSun': '宋体',
  'NSimSun': '新宋体',
  'SimHei': '黑体',
  'KaiTi': '楷体',
  'FangSong': '仿宋',
  'DengXian': '等线',
  'Microsoft JhengHei': '微软正黑',
  'LXGW WenKai': '霞鹜文楷',
  'STXingkai': '华文行楷',
  'STKaiti': '华文楷体',
  'STSong': '华文宋体',
  'WenQuanYi Micro Hei': '文泉驿微米黑',
  'WenQuanYi Zen Hei': '文泉驿正黑',
  'Segoe Print': 'Segoe Print',
  'Segoe Script': 'Segoe Script',
  'Brush Script MT': 'Brush Script MT',
  'Comic Sans MS': 'Comic Sans MS',
}
const fontGroups: { name: string; fonts: string[] }[] = [
  {
    name: '中文',
    fonts: [
      'Microsoft YaHei UI',
      'Microsoft YaHei',
      'Microsoft YaHei Light',
      'Noto Sans SC',
      'Noto Serif SC',
      'PingFang SC',
      'Source Han Sans SC',
      'Source Han Serif SC',
      'Songti SC',
      'Heiti SC',
      'Hiragino Sans GB',
      'SimSun',
      'NSimSun',
      'SimHei',
      'KaiTi',
      'FangSong',
      'DengXian',
      'Microsoft JhengHei',
      'LXGW WenKai',
      'STXingkai',
      'STKaiti',
      'STSong',
      'WenQuanYi Micro Hei',
      'WenQuanYi Zen Hei',
    ],
  },
  {
    name: '西文',
    fonts: [
      'Segoe UI',
      'Segoe UI Variable',
      'Arial',
      'Arial Unicode MS',
      'Calibri',
      'Cambria',
      'Candara',
      'Corbel',
      'Georgia',
      'Times New Roman',
      'Garamond',
      'Palatino Linotype',
      'Verdana',
      'Tahoma',
      'Trebuchet MS',
      'Century Gothic',
      'Bahnschrift',
      'Impact',
    ],
  },
  {
    name: '等宽与手写',
    fonts: [
      'Consolas',
      'Cascadia Code',
      'Cascadia Mono',
      'Courier New',
      'Lucida Console',
      'JetBrains Mono',
      'Fira Code',
      'Segoe Print',
      'Segoe Script',
      'Brush Script MT',
      'Comic Sans MS',
      'Gabriola',
    ],
  },
]
const recommendedFonts = [
  'Microsoft YaHei UI',
  'Microsoft YaHei',
  'Noto Sans SC',
  'Noto Serif SC',
  'PingFang SC',
  'Source Han Sans SC',
  'Segoe UI',
  'Georgia',
  'KaiTi',
  'Consolas',
]
const ignoredFont = /(?:MDL2|Fluent Icons|Webdings|Wingdings|Marlett|HoloLens|Segoe UI (?:Emoji|Symbol)|Bookshelf Symbol)/i
function fontLabel(value: string): string {
  return fontLabels[value] ?? value
}
let systemFontsRequest: Promise<string[]> | undefined
async function readSystemFonts(force = false): Promise<string[]> {
  if (!force && systemFontsRequest) return systemFontsRequest
  systemFontsRequest = (async () => {
    let fonts: string[] = []
    try {
      const response = await fetch(new URL('whale-gallery/fonts', document.baseURI).href, {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      if (response.ok) {
        const data: unknown = await response.json()
        const list = (data as { fonts?: unknown } | null)?.fonts
        if (Array.isArray(list))
          fonts = list.filter((name): name is string => typeof name === 'string')
      }
    } catch {
      /* Older hosts may not expose the font list; curated fonts still work. */
    }
    if (!fonts.length) {
      const query = (
        window as unknown as { queryLocalFonts?: () => Promise<{ family?: unknown }[]> }
      ).queryLocalFonts
      if (typeof query === 'function') {
        try {
          const list = await query.call(window)
          fonts = list.flatMap((item) => (typeof item.family === 'string' ? [item.family] : []))
        } catch {
          /* Local Font Access needs permission and may be unavailable in Electron. */
        }
      }
    }
    const seen = new Set<string>()
    const unique: string[] = []
    for (const raw of fonts) {
      const name = raw.trim().slice(0, 80)
      const key = name.toLowerCase()
      if (!name || seen.has(key)) continue
      seen.add(key)
      unique.push(name)
    }
    return unique.sort((a, b) => a.localeCompare(b, 'zh-CN'))
  })()
  return systemFontsRequest
}
const typeKeys = new Set<keyof Skin>(['font', 'ink', 'size', 'weight', 'italic', 'spacing'])
const gradientKeys = new Set<keyof Skin>(['fill2', 'gradientAngle'])
const surfaceKeys = new Set<keyof Skin>([
  'fill',
  'fill2',
  'opacity',
  'blur',
  'radius',
  'shadow',
  'edge',
  'border',
  'line',
  'gradientAngle',
])

function iconFor(name: string): string {
  return componentIcons[name] ?? componentIcons['对话输入框'] ?? ''
}

function presetSkin(name: string, value: Skin): Skin {
  return name === '顶部操作栏' ? { ...value, radius: 0, shadow: 0, border: 0 } : { ...value }
}

function sameSkin(a: Skin, b: Skin): boolean {
  return (Object.keys(glass) as (keyof Skin)[]).every((field) => a[field] === b[field])
}

function defaultSkin(name: string): Skin {
  if (name === '对话输入框') return { ...presets.glass.skin }
  return { ...glass, hasSurface: name === '弹窗' || name === '菜单', opacity: 44 }
}

export function customize(work: Workspace, appearance: Appearance): void {
  const { item, root, signal, notify } = work
  const stored = read(item.id)
  const shared = read('all')
  const builtin = builtinTheme(item.id)
  // A bundled theme is this wallpaper's default; it stays editable as a per-wallpaper style.
  let scope: string = stored ? item.id : shared || !builtin ? 'all' : item.id
  let state: Theme = stored ?? shared ?? builtin ?? defaults()
  let key = '对话输入框'
  let inspectMode = false
  let idleTimer = 0
  const closeTimers = new WeakMap<HTMLElement, number>()
  const win = root.ownerDocument.defaultView ?? window
  let initial = JSON.stringify([scope, state.skins, state.light])

  root.classList.add('theme-workspace')
  const byId = (id: string): HTMLElement => find(root, '#' + id)
  const input = (selector: string): HTMLInputElement => find(root, selector, HTMLInputElement)
  const button = (selector: string): HTMLButtonElement => find(root, selector, HTMLButtonElement)

  function nameOf(value: string): string {
    return value.startsWith('@') ? '点选 · ' + (state.labels[value] ?? '自定义组件') : value
  }

  function displaySkin(value: string): Skin {
    return state.skins[value] ?? defaultSkin(value)
  }

  function ensureSkin(value: string): Skin {
    const existing = state.skins[value]
    if (existing) return existing
    const created = { ...displaySkin(value) }
    state.skins[value] = created
    return created
  }

  function activePreset(value: string, skin: Skin): PresetKey | undefined {
    for (const name of presetOrder) if (sameSkin(skin, presetSkin(value, presets[name].skin))) return name
    return
  }

  function shortFont(value: string): string {
    return fontLabel(value).replace(/ UI$/, '')
  }

  root.innerHTML = `
  <div class="tw-layout">
  <div class="tw-editor" id="twEditor" data-scope="${scope === 'all' ? 'all' : 'one'}">
    <div class="tw-scroll" id="twScroll">
      <div class="tw-head">
        <div class="tw-head-top">
          <button class="tw-back" id="back" type="button" title="返回壁纸库">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg><span>壁纸库</span>
          </button>
          <span class="tw-live"><i aria-hidden="true"></i>实时生效</span>
        </div>
        <h1>界面样式</h1>
        <div class="tw-inspect-card" id="twInspectCard">
          <div class="tw-inspect-copy">
            <span class="tw-inspect-dot" aria-hidden="true"></span>
            <div><b id="twInspectStatus">界面点选已关闭</b><small id="twInspectHint">开启后可在右侧工作台点选组件</small></div>
          </div>
          <button class="tw-toggle-btn" id="pick" type="button" aria-pressed="false" aria-controls="twStage" title="开启或关闭界面点选（Esc 也可关闭）">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/></svg>
            <span>界面点选</span>
          </button>
        </div>
      </div>

      <div class="tw-scope-row">
        <span class="tw-label" id="scopeLabel">应用范围</span>
        <div class="tw-segmented" role="group" aria-labelledby="scopeLabel">
          <button type="button" data-scope="one" aria-pressed="${scope === 'all' ? 'false' : 'true'}">仅这张壁纸</button>
          <button type="button" data-scope="all" aria-pressed="${scope === 'all' ? 'true' : 'false'}">通用样式</button>
        </div>
        <button class="tw-text-btn tw-scope-reset" id="unlink" type="button" title="丢弃这张壁纸的单独设置，跟随通用样式">恢复通用</button>
      </div>

      <div class="tw-tabs" role="tablist" aria-label="样式编辑分类">
        <button type="button" class="tw-tab" id="tabAppearance" role="tab" aria-selected="true" aria-controls="panel-appearance" tabindex="0">外观</button>
        <button type="button" class="tw-tab" id="tabLight" role="tab" aria-selected="false" aria-controls="panel-light" tabindex="-1">动态光效<span class="tw-count" id="tabLightCount">${String(state.light.count)}</span></button>
      </div>

      <section class="tw-panel" id="panel-appearance" role="tabpanel" aria-labelledby="tabAppearance">
        <div class="tw-picker-block" id="pickerBlock">
          <button class="tw-current" id="componentTrigger" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="componentMenu">
            <span class="tw-current-icon" id="componentIcon" aria-hidden="true"></span>
            <span class="tw-current-copy"><small id="componentState">默认外观</small><b id="componentName">对话输入框</b></span>
            <svg aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <p class="tw-picker-help">点击上方组件名称可搜索和切换组件。</p>
          <div id="picked" class="tw-picked" hidden></div>
        </div>

        <section id="presetSection" aria-labelledby="presetTitle">
          <div class="tw-section-head"><h2 id="presetTitle">材质预设</h2><button class="tw-text-btn" id="clear" type="button">还原当前组件</button></div>
          <div class="tw-presets" role="radiogroup" aria-labelledby="presetTitle">
            ${presetOrder
              .map(
                (
                  name,
                ) => `<button class="tw-preset" id="${name}" type="button" role="radio" aria-checked="false" data-preset="${name}">
                  <span class="tw-swatch ${name === 'glass' ? 'deep' : name === 'plain' ? 'clear' : name}"><span class="tw-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7"/></svg></span></span>
                  <span class="tw-preset-name">${presets[name].label}</span>
                </button>`,
              )
              .join('')}
          </div>
        </section>

        <section class="tw-group is-open" id="groupMaterial">
          <button class="tw-group-head" type="button" aria-expanded="true" aria-controls="groupMaterialBody">
            <span class="tw-index">01</span><span class="tw-group-title">卡片材质</span><span class="tw-group-meta" id="materialMeta">渐变 · 50%</span>
            <svg aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="tw-group-body" id="groupMaterialBody"><div class="tw-group-inner"><div class="tw-group-content">
            <div class="tw-surface-row">
              <label class="tw-toggle-inline"><input class="tw-switch-input" type="checkbox" id="inHasSurface" data-key="hasSurface"><span class="tw-switch" aria-hidden="true"></span><span>表面</span></label>
              <label class="tw-toggle-inline"><input class="tw-switch-input" type="checkbox" id="inHasGradient" data-key="hasGradient"><span class="tw-switch" aria-hidden="true"></span><span>渐变</span></label>
              <div class="tw-color-pair">
                <label class="tw-color-field" id="fillField" title="底色"><input type="color" id="inFill" data-key="fill" aria-label="底色"><span class="tw-color-swatch" aria-hidden="true"></span><span>底色</span></label>
                <label class="tw-color-field" id="fill2Field" title="渐变终色"><input type="color" id="inFill2" data-key="fill2" aria-label="渐变终色"><span class="tw-color-swatch" aria-hidden="true"></span><span>终色</span></label>
              </div>
            </div>
            <div class="tw-range-row"><span>不透明度</span><input type="range" id="inOpacity" data-key="opacity" min="0" max="100" value="50"><output for="inOpacity">50%</output></div>
            <div class="tw-range-row"><span>毛玻璃</span><input type="range" id="inBlur" data-key="blur" min="0" max="48" value="22"><output for="inBlur">22px</output></div>
            <div class="tw-range-row"><span>圆角</span><input type="range" id="inRadius" data-key="radius" min="0" max="56" value="24"><output for="inRadius">24px</output></div>
            <div class="tw-range-row"><span>阴影</span><input type="range" id="inShadow" data-key="shadow" min="0" max="60" value="18"><output for="inShadow">18%</output></div>
          </div></div></div>
        </section>

        <section class="tw-group" id="groupStroke">
          <button class="tw-group-head" type="button" aria-expanded="false" aria-controls="groupStrokeBody">
            <span class="tw-index">02</span><span class="tw-group-title">渐变与描边</span><span class="tw-group-meta" id="strokeMeta">1px · 55%</span>
            <svg aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="tw-group-body" id="groupStrokeBody" hidden><div class="tw-group-inner"><div class="tw-group-content">
            <div class="tw-range-row"><span>渐变角度</span><input type="range" id="inGradientAngle" data-key="gradientAngle" min="0" max="360" value="135"><output for="inGradientAngle">135°</output></div>
            <div class="tw-color-row">
              <label class="tw-label" for="inEdge">描边颜色</label>
              <label class="tw-color-field tw-color-field-wide" title="描边颜色"><input type="color" id="inEdge" data-key="edge" aria-label="描边颜色"><span class="tw-color-swatch" aria-hidden="true"></span><span class="tw-color-code" id="edgeCode">#FFFFFF</span></label>
            </div>
            <div class="tw-range-row"><span>线宽</span><input type="range" id="inBorder" data-key="border" min="0" max="8" value="1"><output for="inBorder">1px</output></div>
            <div class="tw-range-row"><span>描边强度</span><input type="range" id="inLine" data-key="line" min="0" max="100" value="55"><output for="inLine">55%</output></div>
          </div></div></div>
        </section>

        <section class="tw-group" id="groupType">
          <button class="tw-group-head" type="button" aria-expanded="false" aria-controls="groupTypeBody">
            <span class="tw-index">03</span><span class="tw-group-title">字体排版</span><span class="tw-group-meta" id="typeMeta">跟随默认</span>
            <svg aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="tw-group-body" id="groupTypeBody" hidden><div class="tw-group-inner"><div class="tw-group-content">
            <div class="tw-switch-row">
              <label class="tw-toggle-inline" for="inHasType"><input class="tw-switch-input" type="checkbox" id="inHasType" data-key="hasType"><span class="tw-switch" aria-hidden="true"></span><span>启用自定义文字</span></label>
              <span class="tw-switch-note">颜色、字体与字号</span>
            </div>
            <div class="tw-select-row" id="fontRow">
              <label class="tw-label" for="inFont">字体</label>
              <div class="tw-select-wrap" id="fontSelectWrap">
                <input id="inFont" data-key="font" maxlength="60" placeholder="搜索或输入字体名" autocomplete="off" aria-label="字体" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="fontMenu">
                <button class="tw-select-caret" id="fontCaret" type="button" aria-label="展开字体列表" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
              </div>
            </div>
            <div class="tw-range-row"><span>字号</span><input type="range" id="inSize" data-key="size" min="10" max="48" value="15"><output for="inSize">15px</output></div>
            <div class="tw-range-row"><span>字重</span><input type="range" id="inWeight" data-key="weight" min="1" max="9" value="4"><output for="inWeight">400</output></div>
            <div class="tw-range-row"><span>字距</span><input type="range" id="inSpacing" data-key="spacing" min="-3" max="24" value="0"><output for="inSpacing">0px</output></div>
            <div class="tw-color-row">
              <label class="tw-label" for="inInk">文字颜色</label>
              <label class="tw-color-field tw-color-field-wide" title="文字颜色"><input type="color" id="inInk" data-key="ink" aria-label="文字颜色"><span class="tw-color-swatch" aria-hidden="true"></span><span class="tw-color-code" id="inkCode">#0B2239</span></label>
              <label class="tw-toggle-inline tw-italic-toggle" title="使用斜体"><input class="tw-switch-input" type="checkbox" id="inItalic" data-key="italic"><span class="tw-switch" aria-hidden="true"></span><span>斜体</span></label>
            </div>
          </div></div></div>
        </section>
        <div class="tw-inline-foot"><button class="tw-text-btn" id="clearAll" type="button">重置整套样式</button></div>
      </section>

      <section class="tw-panel" id="panel-light" role="tabpanel" aria-labelledby="tabLight" hidden>
        <section class="tw-light-showcase" aria-labelledby="lightPreviewTitle">
          <div class="tw-light-head"><span id="lightPreviewTitle">光效速览</span><span class="tw-light-summary" id="lightSummary">星芒 · 32 个 · 50%</span></div>
          <div class="tw-light-box"><div class="wg-stars" id="lightPreview" aria-hidden="true"></div></div>
        </section>
        <section class="tw-group is-open">
          <div class="tw-group-head tw-group-head-static"><span class="tw-index">01</span><span class="tw-group-title">粒子与动态</span><span class="tw-group-meta">叠加在界面之上</span></div>
          <div class="tw-group-body is-always-open"><div class="tw-group-inner"><div class="tw-group-content">
            <div class="tw-kind-head"><span class="tw-label">粒子形态</span><span class="tw-field-note">点击切换</span></div>
            <div class="tw-kind-grid" role="group" aria-label="粒子形态">
              ${['星芒', '光斑', '初雪', '微尘']
                .map((name) => {
                  const glyph =
                    name === '星芒' ? 'star' : name === '光斑' ? 'bokeh' : name === '初雪' ? 'snow' : 'dust'
                  return `<button class="tw-kind" type="button" data-kind="${name}" aria-pressed="${String(state.light.kind === name)}"><span class="tw-glyph ${glyph}" aria-hidden="true"></span><span>${name}</span></button>`
                })
                .join('')}
            </div>
            <div class="tw-range-row"><span>数量</span><input type="range" id="inCount" data-light="count" min="0" max="100" value="${String(state.light.count)}"><output for="inCount">${String(state.light.count)}</output></div>
            <div class="tw-range-row"><span>速度</span><input type="range" id="inSpeed" data-light="speed" min="5" max="125" value="${String(state.light.speed)}"><output for="inSpeed">${String(state.light.speed)}%</output></div>
            <div class="tw-color-row">
              <label class="tw-label" for="inLightColor">光色</label>
              <label class="tw-color-field tw-color-field-wide" title="粒子光色"><input type="color" id="inLightColor" data-light="color" aria-label="粒子光色"><span class="tw-color-swatch" aria-hidden="true"></span><span class="tw-color-code" id="lightColorCode">#FFF1C9</span></label>
            </div>
            <div class="tw-palette" role="group" aria-label="快捷光色">
              <span class="tw-field-note">快捷光色</span>
              ${(['#fff1c9', '#bfe6ff', '#ffd1df', '#c9ffdf'] as const)
                .map(
                  (color, index) =>
                    `<button class="tw-dot" type="button" data-light-color="${color}" aria-label="${['暖金', '冰蓝', '樱粉', '雾绿'][index] ?? '光色'}" aria-pressed="false" style="--c:${color}"></button>`,
                )
                .join('')}
            </div>
          </div></div></div>
        </section>
        <p class="tw-hint">光效叠加在整个工作台之上，不改变壁纸构图；数量与速度会立即生效。</p>
      </section>
    </div>

    <div class="tw-footer">
      <div class="tw-save-state" id="twSaveState"><i aria-hidden="true"></i><span id="twSaveLabel">有未保存的更改</span></div>
      <button class="tw-primary-btn" id="saveTheme" type="button"><span class="tw-save-ico" id="twSaveIcon" aria-hidden="true"></span><span id="twSaveText">保存样式</span></button>
    </div>

    <div class="tw-menu" id="componentMenu" hidden>
      <label class="tw-menu-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/></svg>
        <input type="search" id="twSearch" placeholder="搜索组件" aria-label="搜索组件" autocomplete="off">
      </label>
      <div class="tw-menu-list" id="componentList" role="listbox" aria-label="选择要编辑的组件"></div>
    </div>
    <div class="tw-menu tw-font-menu" id="fontMenu" hidden>
      <div class="tw-font-list" id="fontList" role="listbox" aria-label="可选字体"></div>
      <div class="tw-font-menu-foot">
        <span id="fontStatus">正在读取本机字体…</span>
        <button class="tw-text-btn" id="fontRefresh" type="button" title="重新读取本机字体">刷新</button>
      </div>
    </div>
  </div>
  <aside class="tw-canvas" aria-label="DSH 工作台预览">
    <div class="tw-canvas-bar">
      <span class="tw-canvas-title"><i aria-hidden="true"></i>DSH 工作台</span>
      <span class="tw-selection-name" id="twSelected"></span>
      <button id="twRefresh" title="刷新工作台预览" aria-label="刷新工作台预览"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5v6h-6m-10 8v-6h6M4 9a8.5 8.5 0 0 1 15.5-1L20 11M4 13l.5 3A8.5 8.5 0 0 0 20 15"/></svg></button>
    </div>
    <div class="tw-canvas-stage" id="twStage" tabindex="0" aria-label="工作台预览，在此点选组件">
      <div class="tw-viewport">
        <iframe title="DSH 工作台镜像" sandbox="allow-same-origin" tabindex="-1" inert aria-hidden="true"></iframe>
        <div class="tw-ring" hidden><span></span></div>
      </div>
    </div>
    <div class="tw-canvas-foot">
      <span id="twCanvasHint">开启界面点选后，在预览中选择组件</span>
      <button id="twZoomOut" aria-label="缩小预览">−</button>
      <output id="twZoom">100%</output>
      <button id="twZoomIn" aria-label="放大预览">＋</button>
      <button id="twZoomFit">适应窗口</button>
    </div>
  </aside>
  </div>`

  const editor = byId('twEditor')
  const scroll = byId('twScroll')
  const menu = byId('componentMenu')
  const search = input('#twSearch')
  const list = byId('componentList')
  const trigger = button('#componentTrigger')
  const fontWrap = byId('fontSelectWrap')
  const fontInput = input('#inFont')
  const fontCaret = button('#fontCaret')
  const fontMenu = byId('fontMenu')
  const fontList = byId('fontList')
  const fontStatus = byId('fontStatus')
  const fontRefresh = button('#fontRefresh')
  const pickButton = button('#pick')
  const inspectCard = byId('twInspectCard')
  const tabAppearance = button('#tabAppearance')
  const tabLight = button('#tabLight')
  const panelAppearance = byId('panel-appearance')
  const panelLight = byId('panel-light')
  const groupMaterial = byId('groupMaterial')
  const groupStroke = byId('groupStroke')
  const groupType = byId('groupType')
  const saveState = byId('twSaveState')
  const saveLabel = byId('twSaveLabel')
  const saveText = byId('twSaveText')
  const saveIcon = byId('twSaveIcon')
  const saveIcons = {
    save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M8 4v6h7V4M8 20v-6h8v6"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.4 4.4L19 7.4"/></svg>',
  }
  const canvasPreview = new WorkbenchPreview(root, signal, resolveInspect, selectInspected)

  function resolveInspect(raw: Element): PreviewTarget | null {
    if (
      !raw.isConnected ||
      raw.closest('.whale-gallery-wall, #whale-gallery, #whale-gallery-window-fallback')
    )
      return null
    // The Windows caption strip is the frame's ::before pseudo-element, so elementFromPoint
    // reports the frame itself. Picking that strip means 「顶部操作栏」, not the whole window.
    if (raw.matches(':has(> .whale-gallery-wall[data-full][data-current])'))
      return { key: '顶部操作栏', label: '顶部操作栏', node: raw }
    // The strip itself maps to the built-in topbar skin (it themes the frame pseudo-element).
    if (raw.matches('[data-wg-titlebar-strip]'))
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
    if (control && control !== document.body && control !== document.documentElement) {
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
    while (candidate && candidate !== document.body && candidate !== document.documentElement) {
      const selector = uniqueSelectorOf(candidate)
      if (selector && valid('@' + selector)) {
        const target: PreviewTarget = {
          key: '@' + selector,
          label: '点选 · ' + describeNode(candidate),
          node: candidate,
        }
        const view = candidate.ownerDocument.defaultView ?? win
        const display = view.getComputedStyle(candidate).display
        if (display !== 'contents' && display !== 'inline') return target
        fallback ??= target
      }
      candidate = candidate.parentElement
    }
    return fallback
  }

  function setInspect(next: boolean): void {
    inspectMode = next
    inspectCard.classList.toggle('is-on', next)
    pickButton.setAttribute('aria-pressed', String(next))
    byId('twInspectStatus').textContent = next ? '界面点选已开启' : '界面点选已关闭'
    byId('twInspectHint').textContent = next ? '点击预览中的组件调整样式' : '开启后可在预览中点选'
    byId('twCanvasHint').textContent = next ? '点击组件以编辑 · Esc 退出点选' : '开启界面点选以选择组件'
    canvasPreview.enable(next)
  }

  function selectInspected(target: PreviewTarget): void {
    if (target.key.startsWith('@')) {
      state.labels[target.key] = target.label.replace(/^点选 · /, '')
      refreshMenuOptions()
    }
    if (panelAppearance.hidden) setTab('appearance')
    key = target.key
    closeMenu()
    closeFontMenu()
    renderControls()
    const rect = trigger.getBoundingClientRect()
    const visible = scroll.getBoundingClientRect()
    if (rect.top < visible.top || rect.bottom > visible.bottom) scroll.scrollTop = 0
  }

  let fontQuery = ''
  let fontActive = 0
  let fontMenuOpen = false
  let quietFontFocus = false
  let systemFonts: string[] = []
  let fontsLoading = true
  let fontsLoaded = false

  function visibleInstalledFonts(): string[] {
    return systemFonts.filter((name) => !ignoredFont.test(name))
  }

  function buildFontGroups(): { title: string; fonts: string[] }[] {
    const query = fontQuery.trim().toLowerCase()
    const matches = (font: string): boolean =>
      !query ||
      font.toLowerCase().includes(query) ||
      fontLabel(font).toLowerCase().includes(query)
    const installed = visibleInstalledFonts()
    const groups: { title: string; fonts: string[] }[] = []
    if (installed.length) {
      const byName = new Map(installed.map((name) => [name.toLowerCase(), name]))
      const picks = recommendedFonts
        .map((name) => byName.get(name.toLowerCase()))
        .filter((name): name is string => Boolean(name))
      const used = new Set(picks.map((name) => name.toLowerCase()))
      if (picks.length) groups.push({ title: '推荐字体', fonts: picks })
      groups.push({
        title: picks.length ? '本机字体' : `本机字体 · ${String(installed.length)} 个`,
        fonts: installed.filter((name) => !used.has(name.toLowerCase())),
      })
    } else {
      for (const group of fontGroups) groups.push({ title: group.name, fonts: [...group.fonts] })
    }
    const current = displaySkin(key).font
    const shown = new Set(groups.flatMap((group) => group.fonts.map((name) => name.toLowerCase())))
    if (!query && current && !shown.has(current.toLowerCase()))
      groups.unshift({ title: '当前字体', fonts: [current] })
    return groups
      .map((group) => ({ title: group.title, fonts: group.fonts.filter(matches) }))
      .filter((group) => group.fonts.length)
  }

  function fontStatusText(): string {
    if (fontsLoading) return '正在读取本机字体…'
    const count = visibleInstalledFonts().length
    if (count) return `已读取 ${String(count)} 个本机字体`
    return fontsLoaded ? '未读取到本机字体，可使用常用字体或直接输入' : '正在读取本机字体…'
  }

  function renderFontOptions(): void {
    const groups = buildFontGroups()
    const current = displaySkin(key).font.toLowerCase()
    const total = groups.reduce((sum, group) => sum + group.fonts.length, 0)
    if (fontActive >= total) fontActive = Math.max(0, total - 1)
    const fragment = document.createDocumentFragment()
    let index = 0
    for (const group of groups) {
      const label = document.createElement('div')
      label.className = 'tw-font-group-label'
      label.textContent = group.title
      fragment.append(label)
      for (const font of group.fonts) {
        const option = document.createElement('button')
        option.type = 'button'
        option.className = 'tw-font-option'
        option.dataset.font = font
        option.setAttribute('role', 'option')
        option.setAttribute('aria-selected', String(font.toLowerCase() === current))
        option.title = font
        const name = document.createElement('span')
        name.className = 'tw-font-option-name'
        name.textContent = fontLabel(font)
        const sample = document.createElement('span')
        sample.className = 'tw-font-option-sample'
        sample.textContent = '鲸屿 Aa'
        sample.style.fontFamily = fontName(font)
        option.append(name, sample)
        if (index === fontActive) option.classList.add('is-active')
        index++
        fragment.append(option)
      }
    }
    if (!groups.length) {
      const empty = document.createElement('div')
      empty.className = 'tw-font-empty'
      empty.textContent = '没有找到字体，可直接输入字体名后按 Enter'
      fragment.append(empty)
    }
    fontList.replaceChildren(fragment)
    fontStatus.textContent = fontStatusText()
  }

  function fontOptions(): HTMLButtonElement[] {
    return Array.from(fontList.querySelectorAll<HTMLButtonElement>('.tw-font-option'))
  }

  function setFontActive(index: number): void {
    const options = fontOptions()
    if (!options.length) {
      fontActive = 0
      return
    }
    fontActive = Math.max(0, Math.min(options.length - 1, index))
    options.forEach((option, at) => option.classList.toggle('is-active', at === fontActive))
    const active = options[fontActive]
    if (!active) return
    const top = active.offsetTop
    const bottom = top + active.offsetHeight
    if (top < fontList.scrollTop) fontList.scrollTop = top
    else if (bottom > fontList.scrollTop + fontList.clientHeight)
      fontList.scrollTop = bottom - fontList.clientHeight
  }

  function positionFontMenu(): void {
    if (fontMenu.hidden) return
    const anchor = fontInput.getBoundingClientRect()
    const area = editor.getBoundingClientRect()
    const gap = 6
    const below = area.bottom - anchor.bottom - gap - 8
    const above = anchor.top - area.top - gap - 8
    const flip = below < 210 && above > below
    const maxWidth = Math.max(200, Math.min(340, area.right - anchor.left - 10))
    const width = Math.min(maxWidth, Math.max(250, anchor.width))
    fontMenu.style.width = String(width) + 'px'
    fontMenu.style.left =
      String(Math.max(8, Math.min(area.width - width - 8, anchor.left - area.left))) + 'px'
    fontMenu.style.maxHeight = String(Math.max(140, Math.min(380, flip ? above : below))) + 'px'
    const height = fontMenu.offsetHeight
    fontMenu.style.top = String(
      Math.max(6, (flip ? anchor.top - gap - height : anchor.bottom + gap) - area.top),
    ) + 'px'
  }

  function showFontMenu(reset = false): void {
    if (fontInput.disabled) return
    if (reset) {
      fontQuery = ''
      fontActive = 0
    }
    if (!fontMenuOpen) {
      closeMenu()
      fontMenuOpen = true
      fontMenu.hidden = false
      fontInput.setAttribute('aria-expanded', 'true')
    }
    renderFontOptions()
    positionFontMenu()
  }

  function closeFontMenu(refocus = false): void {
    if (!fontMenuOpen) return
    fontMenuOpen = false
    fontMenu.hidden = true
    fontInput.setAttribute('aria-expanded', 'false')
    // The input doubles as the search field; discarding an unchosen query restores the actual font.
    fontInput.value = displaySkin(key).font
    if (refocus) focusFontInput()
  }

  function focusFontInput(): void {
    quietFontFocus = true
    fontInput.focus({ preventScroll: true })
    quietFontFocus = false
  }

  function chooseFont(value: string): void {
    const font = value.trim().slice(0, 60)
    if (!font) {
      closeFontMenu(true)
      return
    }
    const current = ensureSkin(key)
    current.font = font
    current.hasType = true
    applyNow()
    renderControls()
    closeFontMenu()
    focusFontInput()
    window.requestAnimationFrame(() => {
      if (fontMenuOpen || fontInput.disabled) return
      fontInput.select()
    })
  }

  function loadFonts(force = false): void {
    fontsLoading = true
    if (fontMenuOpen) fontStatus.textContent = fontStatusText()
    void readSystemFonts(force)
      .then((fonts) => {
        if (signal.aborted) return
        systemFonts = fonts
        fontsLoading = false
        fontsLoaded = true
        if (fontMenuOpen) {
          renderFontOptions()
          positionFontMenu()
        }
      })
      .catch(() => {
        if (signal.aborted) return
        fontsLoading = false
        fontsLoaded = true
        if (fontMenuOpen) renderFontOptions()
      })
  }

  function syncSaveState(): void {
    const dirty = initial !== JSON.stringify([scope, state.skins, state.light])
    saveState.classList.toggle('is-saved', !dirty)
    saveLabel.textContent = dirty ? '有未保存的更改' : '已与当前样式同步'
  }

  function syncMenuState(): void {
    for (const option of Array.from(list.querySelectorAll<HTMLElement>('.tw-menu-option'))) {
      const value = option.dataset.option
      if (!value) continue
      option.setAttribute('aria-selected', String(value === key))
      option.classList.toggle('has-custom', Boolean(state.skins[value]) || value.startsWith('@'))
    }
  }

  function filterMenu(): void {
    const query = search.value.trim().toLowerCase()
    let visible = 0
    for (const group of Array.from(list.querySelectorAll<HTMLElement>('.tw-menu-group'))) {
      let groupVisible = 0
      for (const option of Array.from(group.querySelectorAll<HTMLElement>('.tw-menu-option'))) {
        const match = !query || (option.dataset.search ?? '').includes(query)
        option.hidden = !match
        if (match) groupVisible += 1
      }
      group.hidden = groupVisible === 0
      visible += groupVisible
    }
    const empty = list.querySelector<HTMLElement>('.tw-menu-empty')
    if (empty) empty.hidden = visible > 0
  }

  function addOption(group: HTMLElement, value: string): void {
    const option = document.createElement('button')
    option.type = 'button'
    option.className = 'tw-menu-option'
    option.dataset.option = value
    option.dataset.search = `${value} ${nameOf(value)}`.toLowerCase()
    option.setAttribute('role', 'option')
    option.setAttribute('aria-selected', String(value === key))
    option.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${iconFor(value)}</svg>`
    const name = document.createElement('span')
    name.textContent = nameOf(value)
    const mark = document.createElement('span')
    mark.className = 'tw-menu-custom'
    mark.setAttribute('aria-hidden', 'true')
    option.append(name, mark)
    option.classList.toggle('has-custom', Boolean(state.skins[value]) || value.startsWith('@'))
    group.append(option)
  }

  function refreshMenuOptions(): void {
    const builtIns = new Set(targets.keys())
    list.replaceChildren()
    for (const definition of builtInGroups) {
      const keys = definition.keys.filter((name) => builtIns.has(name))
      if (!keys.length) continue
      const group = document.createElement('div')
      group.className = 'tw-menu-group'
      const label = document.createElement('div')
      label.className = 'tw-menu-group-label'
      label.textContent = definition.name
      group.append(label)
      for (const name of keys) addOption(group, name)
      list.append(group)
    }
    const custom = Array.from(new Set([...Object.keys(state.labels), ...Object.keys(state.skins)])).filter(
      (name) => name.startsWith('@') || !builtIns.has(name),
    )
    if (custom.length) {
      const group = document.createElement('div')
      group.className = 'tw-menu-group'
      const label = document.createElement('div')
      label.className = 'tw-menu-group-label'
      label.textContent = '从界面点选'
      group.append(label)
      for (const name of custom) addOption(group, name)
      list.append(group)
    }
    const empty = document.createElement('div')
    empty.className = 'tw-menu-empty'
    empty.hidden = true
    empty.textContent = '没有找到组件，换个词试试'
    list.append(empty)
    if (!builtIns.has(key) && !custom.includes(key) && valid(key)) {
      const group = document.createElement('div')
      group.className = 'tw-menu-group'
      const label = document.createElement('div')
      label.className = 'tw-menu-group-label'
      label.textContent = '当前组件'
      group.append(label)
      addOption(group, key)
      list.append(group)
    }
    filterMenu()
    syncMenuState()
  }

  function positionMenu(): void {
    if (menu.hidden) return
    const anchor = trigger.getBoundingClientRect()
    const area = editor.getBoundingClientRect()
    const below = area.bottom - anchor.bottom - 14
    const above = anchor.top - area.top - 14
    const flip = below < 260 && above > below
    menu.style.maxHeight = String(Math.min(370, flip ? above : below)) + 'px'
    menu.style.left = String(Math.round(anchor.left - area.left)) + 'px'
    menu.style.top =
      String(Math.round((flip ? anchor.top - menu.offsetHeight - 6 : anchor.bottom + 6) - area.top)) + 'px'
    menu.style.width = `${String(Math.round(anchor.width))}px`
  }

  function openMenu(): void {
    menu.hidden = false
    trigger.setAttribute('aria-expanded', 'true')
    search.value = ''
    filterMenu()
    syncMenuState()
    positionMenu()
    window.requestAnimationFrame(() => {
      search.focus({ preventScroll: true })
    })
  }

  function closeMenu(refocus = false): void {
    if (menu.hidden) return
    menu.hidden = true
    trigger.setAttribute('aria-expanded', 'false')
    if (refocus) trigger.focus({ preventScroll: true })
  }

  function setGroupOpen(card: HTMLElement, open: boolean): void {
    const head = card.querySelector<HTMLElement>('.tw-group-head[aria-expanded]')
    const body = card.querySelector<HTMLElement>('.tw-group-body')
    const pending = closeTimers.get(card)
    if (pending) window.clearTimeout(pending)
    closeTimers.delete(card)
    if (open) {
      if (body) {
        body.hidden = false
        body.inert = false
      }
      card.getBoundingClientRect()
      card.classList.add('is-open')
      head?.setAttribute('aria-expanded', 'true')
    } else {
      card.classList.remove('is-open')
      head?.setAttribute('aria-expanded', 'false')
      if (body) body.inert = true
      const timer = window.setTimeout(() => {
        if (body) body.hidden = true
        closeTimers.delete(card)
      }, 280)
      closeTimers.set(card, timer)
    }
  }

  function applyNow(): void {
    if (idleTimer) window.clearTimeout(idleTimer)
    idleTimer = 0
    appearance.apply(item.id, true, state)
    syncLightVisuals()
    canvasPreview.update(appearance.text(), state.light)
    syncSaveState()
  }

  function scheduleApply(): void {
    if (idleTimer) window.clearTimeout(idleTimer)
    idleTimer = window.setTimeout(() => {
      idleTimer = 0
      if (!signal.aborted) applyNow()
    }, 70)
  }

  function syncLightVisuals(): void {
    const light = state.light
    setStars(byId('lightPreview'), light.count, light.color, light.speed, light.kind)
  }

  function syncRange(target: HTMLInputElement, prop: keyof Skin | 'count' | 'speed'): void {
    const min = Number(target.min || 0)
    const max = Number(target.max || 100)
    const value = target.valueAsNumber
    const percent = max === min ? 0 : ((value - min) / (max - min)) * 100
    target.style.setProperty('--p', `${Math.max(0, Math.min(100, percent)).toFixed(1)}%`)
    const output = target.closest('.tw-range-row')?.querySelector('output')
    if (!output) return
    if (prop === 'weight') output.textContent = String(Math.round(value * 100))
    else if (prop === 'count') output.textContent = String(Math.round(value))
    else if (prop === 'speed') output.textContent = `${String(Math.round(value))}%`
    else output.textContent = `${String(value)}${fieldUnits[prop] ?? ''}`
  }

  function syncColor(target: HTMLInputElement): void {
    const field = target.closest<HTMLElement>('.tw-color-field')
    if (!field) return
    field.style.setProperty('--swatch', target.value)
    const code = field.querySelector<HTMLElement>('.tw-color-code')
    if (code) code.textContent = target.value.toUpperCase()
  }

  function setLineDisabled(target: HTMLInputElement, disabled: boolean, row: string): void {
    target.disabled = disabled
    target.closest(row)?.classList.toggle('is-disabled', disabled)
  }

  function setColorDisabled(target: HTMLInputElement, disabled: boolean): void {
    target.disabled = disabled
    target.closest('.tw-color-field')?.classList.toggle('is-disabled', disabled)
  }

  function syncLightControls(): void {
    const light = state.light
    const countInput = input('#inCount')
    const speedInput = input('#inSpeed')
    const colorInput = input('#inLightColor')
    countInput.value = String(light.count)
    speedInput.value = String(light.speed)
    colorInput.value = light.color
    syncRange(countInput, 'count')
    syncRange(speedInput, 'speed')
    syncColor(colorInput)
    for (const node of Array.from(root.querySelectorAll<HTMLButtonElement>('.tw-kind')))
      node.setAttribute('aria-pressed', String(node.dataset.kind === light.kind))
    for (const dot of Array.from(root.querySelectorAll<HTMLButtonElement>('.tw-dot')))
      dot.setAttribute(
        'aria-pressed',
        String((dot.dataset.lightColor ?? '').toLowerCase() === light.color.toLowerCase()),
      )
    byId('lightSummary').textContent =
      light.count > 0
        ? `${light.kind} · ${String(light.count)} 个 · ${String(light.speed)}%`
        : `${light.kind} · 已关闭`
    byId('tabLightCount').textContent = String(light.count)
  }

  function renderPicked(): void {
    const info = byId('picked')
    info.replaceChildren()
    if (!key.startsWith('@')) {
      info.hidden = true
      return
    }
    info.hidden = false
    const dot = document.createElement('span')
    dot.className = 'tw-picked-dot'
    const text = document.createElement('div')
    const title = document.createElement('b')
    title.textContent = '已从界面选中'
    const label = document.createElement('span')
    label.className = 'tw-picked-name'
    label.textContent = state.labels[key] ?? '自定义组件'
    const code = document.createElement('code')
    code.textContent = key.slice(1)
    code.title = key.slice(1)
    text.append(title, label, code)
    info.append(dot, text)
  }

  function renderControls(): void {
    const current = displaySkin(key)
    byId('componentName').textContent = nameOf(key)
    byId('twSelected').textContent = nameOf(key)
    canvasPreview.highlight(key, nameOf(key))
    byId('componentState').textContent = state.skins[key]
      ? '已自定义'
      : activePreset(key, current)
        ? '预设外观'
        : '默认外观'
    byId('componentIcon').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${iconFor(key)}</svg>`
    renderPicked()
    for (const field of Array.from(
      root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('#panel-appearance [data-key]'),
    )) {
      const prop = field.dataset.key as keyof Skin | undefined
      if (!prop) continue
      const value = current[prop]
      if ('checked' in field && field.type === 'checkbox') field.checked = Boolean(value)
      else field.value = String(value)
      if ('checked' in field && field.type === 'range') syncRange(field, prop)
      else if ('checked' in field && field.type === 'color') syncColor(field)
    }
    const fill2 = input('#inFill2')
    setColorDisabled(fill2, !current.hasGradient)
    const typeOff = !current.hasType
    setLineDisabled(input('#inFont'), typeOff, '.tw-select-row')
    fontCaret.disabled = typeOff
    if (typeOff) closeFontMenu()
    setLineDisabled(input('#inSize'), typeOff, '.tw-range-row')
    setLineDisabled(input('#inWeight'), typeOff, '.tw-range-row')
    setLineDisabled(input('#inSpacing'), typeOff, '.tw-range-row')
    setColorDisabled(input('#inInk'), typeOff)
    const italic = input('#inItalic')
    italic.disabled = typeOff
    italic.closest('.tw-italic-toggle')?.classList.toggle('is-disabled', typeOff)
    byId('materialMeta').textContent = !current.hasSurface
      ? '未启用'
      : `${current.hasGradient ? '渐变' : '纯色'} · ${String(current.opacity)}%`
    byId('strokeMeta').textContent = `${String(current.border)}px · ${String(current.line)}%`
    byId('typeMeta').textContent = current.hasType
      ? `${shortFont(current.font)} · ${String(current.size)}px`
      : '跟随默认'
    const globalFont = key === '全局字体'
    groupMaterial.hidden = globalFont
    groupStroke.hidden = globalFont
    if (globalFont) setGroupOpen(groupType, true)
    const matched = activePreset(key, current)
    for (const preset of Array.from(root.querySelectorAll<HTMLButtonElement>('.tw-preset')))
      preset.setAttribute('aria-checked', String(preset.dataset.preset === matched))
    syncMenuState()
  }

  function selectComponent(next: string): void {
    if (!next || next === key) {
      closeMenu()
      closeFontMenu()
      return
    }
    key = next
    closeMenu()
    closeFontMenu()
    if (key === '全局字体') setGroupOpen(groupType, true)
    renderControls()
    scheduleApply()
  }

  function setTab(next: 'appearance' | 'light', focus = false): void {
    const light = next === 'light'
    tabAppearance.setAttribute('aria-selected', String(!light))
    tabAppearance.tabIndex = light ? -1 : 0
    tabLight.setAttribute('aria-selected', String(light))
    tabLight.tabIndex = light ? 0 : -1
    panelAppearance.hidden = light
    panelLight.hidden = !light
    closeMenu()
    closeFontMenu()
    scroll.scrollTop = 0
    if (light) {
      syncLightControls()
      syncLightVisuals()
    }
    if (focus) (light ? tabLight : tabAppearance).focus({ preventScroll: true })
  }

  function setScope(next: 'one' | 'all', announce = true): void {
    scope = next === 'all' ? 'all' : item.id
    editor.dataset.scope = next === 'all' ? 'all' : 'one'
    for (const scopeButton of Array.from(root.querySelectorAll<HTMLButtonElement>('button[data-scope]')))
      scopeButton.setAttribute(
        'aria-pressed',
        String(scopeButton.dataset.scope === (next === 'all' ? 'all' : 'one')),
      )
    syncSaveState()
    if (announce) notify(next === 'all' ? '将保存为通用样式' : '将保存为仅这张壁纸的样式', 'info')
  }

  function onField(event: Event): void {
    const target = event.currentTarget
    if (!(
      target instanceof HTMLInputElement ||
      target instanceof HTMLSelectElement ||
      target instanceof win.HTMLInputElement ||
      target instanceof win.HTMLSelectElement
    ))
      return
    const prop = target.dataset.key as keyof Skin | undefined
    if (!prop) return
    const current = ensureSkin(key)
    let value: string | number | boolean
    if ('checked' in target && target.type === 'checkbox') value = target.checked
    else if ('checked' in target && target.type === 'range') value = target.valueAsNumber
    else value = target.value
    Reflect.set(current, prop, value)
    if (gradientKeys.has(prop)) current.hasGradient = true
    if (typeKeys.has(prop)) current.hasType = true
    if (surfaceKeys.has(prop)) current.hasSurface = true
    renderControls()
    if (prop === 'hasSurface' || prop === 'hasGradient' || prop === 'hasType') applyNow()
    else scheduleApply()
  }

  function onLight(): void {
    state.light.kind =
      Array.from(root.querySelectorAll<HTMLButtonElement>('.tw-kind')).find(
        (node) => node.getAttribute('aria-pressed') === 'true',
      )?.dataset.kind ?? state.light.kind
    state.light.count = Math.max(0, Math.min(100, Math.round(input('#inCount').valueAsNumber)))
    state.light.speed = Math.max(5, Math.min(125, Math.round(input('#inSpeed').valueAsNumber)))
    state.light.color = input('#inLightColor').value
    syncLightControls()
    syncLightVisuals()
    scheduleApply()
  }

  refreshMenuOptions()
  trigger.addEventListener('click', () => {
    if (menu.hidden) openMenu()
    else closeMenu(true)
  })
  search.addEventListener('input', filterMenu)
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      const first = Array.from(list.querySelectorAll<HTMLElement>('.tw-menu-option')).find(
        (node) => !node.hidden,
      )
      if (first?.dataset.option) {
        selectComponent(first.dataset.option)
        trigger.focus({ preventScroll: true })
      }
    } else if (event.key === 'ArrowDown') {
      const first = Array.from(list.querySelectorAll<HTMLElement>('.tw-menu-option')).find(
        (node) => !node.hidden,
      )
      if (first) {
        event.preventDefault()
        first.focus({ preventScroll: true })
      }
    }
  })
  list.addEventListener('click', (event) => {
    if (!(event.target instanceof Element || event.target instanceof win.Element)) return
    const option = event.target.closest<HTMLElement>('.tw-menu-option')
    if (!option?.dataset.option) return
    selectComponent(option.dataset.option)
    trigger.focus({ preventScroll: true })
  })
  list.addEventListener('keydown', (event) => {
    if (
      !(event.target instanceof Element || event.target instanceof win.Element) ||
      (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')
    )
      return
    const option = event.target.closest<HTMLElement>('.tw-menu-option')
    if (!option) return
    const visible = Array.from(list.querySelectorAll<HTMLElement>('.tw-menu-option')).filter(
      (node) => !node.hidden,
    )
    const at = visible.indexOf(option)
    event.preventDefault()
    visible[Math.max(0, Math.min(visible.length - 1, at + (event.key === 'ArrowDown' ? 1 : -1)))]?.focus({
      preventScroll: true,
    })
  })
  const closeMenuOutside = (event: Event): void => {
    const path = event.composedPath()
    if (!menu.hidden && !path.includes(menu) && !path.includes(trigger)) closeMenu()
    if (fontMenuOpen && !path.includes(fontMenu) && !path.includes(fontWrap)) closeFontMenu()
  }
  root.addEventListener('pointerdown', closeMenuOutside, { signal })
  scroll.addEventListener(
    'scroll',
    () => {
      closeMenu()
      if (!fontMenuOpen) return
      const anchor = fontInput.getBoundingClientRect()
      const view = scroll.getBoundingClientRect()
      if (anchor.bottom < view.top || anchor.top > view.bottom) closeFontMenu()
      else positionFontMenu()
    },
    { passive: true, signal },
  )
  window.addEventListener(
    'resize',
    () => {
      closeFontMenu()
    },
    { passive: true, signal },
  )
  pickButton.addEventListener('click', () => {
    setInspect(!inspectMode)
  })
  for (const preset of Array.from(root.querySelectorAll<HTMLButtonElement>('.tw-preset'))) {
    preset.addEventListener('click', () => {
      const name = preset.dataset.preset as PresetKey | undefined
      if (!name) return
      state.skins[key] = presetSkin(key, presets[name].skin)
      applyNow()
      renderControls()
      notify('已应用「' + presets[name].label + '」预设')
    })
  }
  button('#clear').addEventListener('click', () => {
    const label = nameOf(key)
    Reflect.deleteProperty(state.skins, key)
    if (!targets.has(key)) key = '对话输入框'
    refreshMenuOptions()
    applyNow()
    renderControls()
    notify('已还原「' + label + '」样式')
  })
  button('#clearAll').addEventListener('click', () => {
    state = defaults()
    applyNow()
    renderControls()
    syncLightControls()
    notify('已重置整套样式')
  })
  for (const head of Array.from(
    root.querySelectorAll<HTMLButtonElement>('button.tw-group-head[aria-expanded]'),
  )) {
    head.addEventListener('click', () => {
      const card = head.closest<HTMLElement>('.tw-group')
      if (card) setGroupOpen(card, !card.classList.contains('is-open'))
    })
  }
  for (const field of Array.from(
    root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('#panel-appearance [data-key]'),
  ))
    if (field !== fontInput) field.addEventListener('input', onField)
  fontInput.addEventListener('focus', () => {
    if (fontInput.disabled || quietFontFocus) return
    if (!fontMenuOpen) showFontMenu(true)
    fontInput.select()
  })
  fontInput.addEventListener('click', () => {
    if (fontInput.disabled) return
    if (!fontMenuOpen) showFontMenu(true)
    fontInput.select()
  })
  fontInput.addEventListener('input', () => {
    if (fontInput.disabled) return
    fontQuery = fontInput.value.trim()
    fontActive = 0
    if (!fontMenuOpen) showFontMenu()
    else {
      renderFontOptions()
      positionFontMenu()
    }
  })
  fontInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && fontMenuOpen) {
      event.preventDefault()
      event.stopPropagation()
      closeFontMenu(true)
      return
    }
    if (event.key === 'Tab') {
      closeFontMenu()
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!fontMenuOpen) showFontMenu(true)
      else setFontActive(fontActive + (event.key === 'ArrowDown' ? 1 : -1))
      if (event.key === 'ArrowUp' && fontMenuOpen && fontActive === 0)
        setFontActive(fontOptions().length - 1)
      return
    }
    if (event.key === 'Enter' && fontMenuOpen) {
      event.preventDefault()
      const options = fontOptions()
      if (options.length)
        chooseFont(options[Math.min(fontActive, options.length - 1)]?.dataset.font ?? '')
      else {
        const custom = fontInput.value.trim()
        if (custom) chooseFont(custom)
        else closeFontMenu(true)
      }
    }
  })
  fontCaret.addEventListener('click', () => {
    if (fontCaret.disabled) return
    if (fontMenuOpen) closeFontMenu(true)
    else {
      focusFontInput()
      showFontMenu(true)
      fontInput.select()
    }
  })
  fontList.addEventListener('click', (event) => {
    if (!(event.target instanceof Element || event.target instanceof win.Element)) return
    const option = event.target.closest<HTMLElement>('.tw-font-option')
    if (!option?.dataset.font) return
    chooseFont(option.dataset.font)
  })
  fontRefresh.addEventListener('click', () => {
    loadFonts(true)
    focusFontInput()
  })
  for (const kind of Array.from(root.querySelectorAll<HTMLButtonElement>('.tw-kind'))) {
    kind.addEventListener('click', () => {
      state.light.kind = kind.dataset.kind ?? state.light.kind
      syncLightControls()
      syncLightVisuals()
      scheduleApply()
    })
  }
  for (const field of Array.from(root.querySelectorAll<HTMLInputElement>('[data-light]'))) {
    if (field.type === 'range' || field.type === 'color') field.addEventListener('input', onLight)
  }
  for (const dot of Array.from(root.querySelectorAll<HTMLButtonElement>('.tw-dot'))) {
    dot.addEventListener('click', () => {
      if (dot.dataset.lightColor) input('#inLightColor').value = dot.dataset.lightColor
      onLight()
    })
  }
  tabAppearance.addEventListener('click', () => {
    setTab('appearance')
  })
  tabLight.addEventListener('click', () => {
    setTab('light')
  })
  find(root, '.tw-tabs').addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    setTab(tabAppearance.getAttribute('aria-selected') === 'true' ? 'light' : 'appearance', true)
  })
  for (const scopeButton of Array.from(root.querySelectorAll<HTMLButtonElement>('button[data-scope]'))) {
    scopeButton.addEventListener('click', () => {
      if (scopeButton.dataset.scope === 'all') setScope('all')
      else setScope('one')
    })
  }
  button('#unlink').addEventListener('click', () => {
    appearance.remove(item.id)
    state = read('all') ?? builtinTheme(item.id) ?? defaults()
    setScope('all', false)
    initial = JSON.stringify([scope, state.skins, state.light])
    refreshMenuOptions()
    applyNow()
    renderControls()
    syncLightControls()
    notify('已恢复通用样式')
  })
  button('#saveTheme').addEventListener('click', () => {
    try {
      applyNow()
      if (scope === 'all') {
        localStorage.setItem(storage + 'all', JSON.stringify(state))
        appearance.remove(item.id)
      } else {
        localStorage.setItem(storage + scope, JSON.stringify(state))
      }
      work.back()
      notify(scope === 'all' ? '已保存通用样式' : '已绑定到「' + item.name + '」')
    } catch {
      notify('存储不足，样式未保存', 'error')
    }
  })
  saveText.textContent = '保存样式'
  saveIcon.innerHTML = saveIcons.save

  root.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') {
        if (!menu.hidden) {
          event.preventDefault()
          event.stopPropagation()
          closeMenu(true)
          return
        }
        if (fontMenuOpen) {
          event.preventDefault()
          event.stopPropagation()
          closeFontMenu(true)
          return
        }
        if (inspectMode) {
          event.preventDefault()
          event.stopPropagation()
          setInspect(false)
        }
        return
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
        const target = event.target
        const typing =
          (target instanceof HTMLInputElement || target instanceof win.HTMLInputElement) &&
          ['text', 'search', 'email', 'url', 'password'].includes(target.type)
        if (typing) return
        event.preventDefault()
        setInspect(!inspectMode)
      }
    },
    { signal },
  )

  signal.addEventListener(
    'abort',
    () => {
      if (idleTimer) window.clearTimeout(idleTimer)
      idleTimer = 0
      root.classList.remove('theme-workspace')
    },
    { once: true },
  )

  syncLightControls()
  syncLightVisuals()
  renderControls()
  applyNow()
  loadFonts()
  setInspect(false)
}
