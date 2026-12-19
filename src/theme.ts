import { Preview } from './frame'
import { bindFields, field, fontControls, heading, range, setStars } from './controls'
import type { Workspace } from './controls'
import { find } from './view'
import { glass, surface, targets, typography } from './skin'
import type { Skin } from './skin'
import { ComponentPreview } from './sample'
import type { SampleOptions } from './sample'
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
      key.length < 300 &&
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
    const state = draft ?? read(id) ?? read('all') ?? defaults()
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
    const prefix = 'body:has(#whale-gallery):has(.whale-gallery-wall[data-current]) '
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
function selectorOf(element: Element): string {
  let node: Element | null = element.closest('svg')?.parentElement ?? element
  const path: string[] = []
  while (node !== document.body && path.length < 6) {
    const slot = node.getAttribute('data-slot')
    const cls = Array.from(node.classList).find((c) => /^[_a-zA-Z][\w-]{1,90}$/.test(c))
    if (slot && /^[\w.-]+$/.test(slot)) {
      path.unshift('[data-slot="' + slot + '"]')
      break
    }
    if (cls) {
      path.unshift(node.localName + '.' + cls)
      break
    }
    const parent: Element | null = node.parentElement
    if (!parent) break
    path.unshift(node.localName + ':nth-child(' + String([...parent.children].indexOf(node) + 1) + ')')
    node = parent
  }
  return '@' + path.join(' > ')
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
    if (name === '全局字体') continue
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
  const named = nearestTarget(el)
  if (named && named.distance === 0) return named.name
  const aria = tidyText(el.getAttribute('aria-label'), 44)
  if (aria) return aria
  const title = tidyText(el.getAttribute('title'), 44)
  if (title) return title
  const placeholder = tidyText(el.getAttribute('placeholder'), 44)
  if (placeholder) return placeholder
  if (named && named.distance <= 3) return named.name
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
function pick(
  root: HTMLElement,
  signal: AbortSignal,
  finish: (
    picked: { key: string; label: string; index: number; kind: string | undefined } | undefined,
  ) => void,
): void {
  const dialog = root.closest('dialog')
  if (!dialog) return
  const overlay = document.createElement('div')
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;cursor:crosshair;touch-action:none'
  overlay.innerHTML =
    '<div style="position:absolute;border-radius:8px;border:2px solid #6acaff;background:#7acbff25;box-shadow:0 0 0 100vmax #04102350"></div><div style="position:absolute;top:10px;left:50%;translate:-50% 0;max-width:min(80vw,640px);text-align:center;background:#16253d;color:white;padding:10px 18px;font:14px sans-serif;border-radius:24px;pointer-events:none">单击选择界面组件 · Esc 取消</div>'
  const box = find(overlay, 'div')
  const tip = find(overlay, 'div + div')
  dialog.classList.add('picking')
  dialog.close()
  document.body.append(overlay)
  const hit = (e: MouseEvent): Element | null => {
    overlay.style.pointerEvents = 'none'
    const element = document.elementFromPoint(e.clientX, e.clientY)
    overlay.style.pointerEvents = 'auto'
    return element
  }
  overlay.onpointermove = (e) => {
    const node = hit(e)
    const rect = node?.getBoundingClientRect()
    if (node && rect) {
      const named = nearestTarget(node)
      const label = describeNode(node)
      tip.textContent =
        (named && named.distance <= 3 ? '单击选择内置组件「' : '单击选择界面组件「') +
        label +
        '」 · Esc 取消'
      box.style.borderColor = named && named.distance <= 3 ? '#6acaff' : '#ffd479'
      Object.assign(box.style, {
        left: String(rect.left) + 'px',
        top: String(rect.top) + 'px',
        width: String(rect.width) + 'px',
        height: String(rect.height) + 'px',
      })
    }
  }
  const done = (
    picked: { key: string; label: string; index: number; kind: string | undefined } | undefined,
  ): void => {
    overlay.remove()
    window.removeEventListener('keydown', cancel, true)
    signal.removeEventListener('abort', abort)
    dialog.classList.remove('picking')
    if (!signal.aborted) {
      dialog.showModal()
      finish(picked)
    }
  }
  const abort = (): void => {
    done(undefined)
  }
  const cancel = (e: KeyboardEvent): void => {
    e.preventDefault()
    e.stopImmediatePropagation()
    if (e.key === 'Escape') abort()
  }
  window.addEventListener('keydown', cancel, true)
  signal.addEventListener('abort', abort, { once: true })
  overlay.onclick = (e) => {
    e.stopPropagation()
    const node = hit(e)
    if (!node) {
      done(undefined)
      return
    }
    const pickedKey = selectorOf(node)
    let index = 0
    try {
      index = Array.from(document.querySelectorAll(pickedKey.slice(1))).indexOf(node)
    } catch {
      index = 0
    }
    const named = nearestTarget(node)
    done({
      key: pickedKey,
      label: describeNode(node),
      index: Math.max(0, index),
      kind: named && named.distance <= 3 ? named.name : undefined,
    })
  }
}
function defaultSkin(key: string): Skin {
  if (key === '顶部操作栏')
    return {
      ...glass,
      hasSurface: false,
      fill: '#0c1a2c',
      opacity: 55,
      blur: 16,
      radius: 0,
      shadow: 0,
      border: 0,
    }
  return { ...glass, hasSurface: false }
}
function presetSkin(key: string, skin: Skin): Skin {
  // A full-width caption strip should not inherit the card preset's floating rounded edges.
  return key === '顶部操作栏' ? { ...skin, radius: 0, shadow: 0, border: 0 } : skin
}
export function customize(work: Workspace, appearance: Appearance): void {
  const { item, root, signal, notify } = work
  let scope = read(item.id) ? item.id : 'all'
  let state = read(scope) ?? defaults()
  let key = '对话输入框'
  const ui = (selector: string): HTMLElement => find(root, selector)
  root.innerHTML =
    heading(
      '界面样式',
      '<button class="soft" id="try">实景预览</button><button class="primary" id="saveTheme">保存样式</button>',
    ) +
    `
 <div class="columns">
 <div class="desk">
 <div class="tools"><label>应用范围 <select id="binding"><option value="all">通用样式</option><option value="one">仅这张壁纸</option></select></label><span class="spacer"></span><button class="soft" id="unlink">恢复通用</button><button class="soft" id="pick">点选界面组件</button></div>
 <div class="sample"><img alt=""><div class="wg-stars"></div><div class="sample-card"><div class="sample-bar"><span class="sample-dot"></span><b id="sampleName"></b><small id="sampleHint"></small></div><div class="sample-view" role="group" aria-label="组件预览"></div></div></div>
 <div class="tools"><small>此处展示当前组件在页面中的实际内容与样式，点击「实景预览」查看整体效果。</small></div>
 <h3>动态光效</h3><div id="light"><div class="pair"><label class="field">粒子<select data-key="kind"><option>星芒</option><option>光斑</option><option>初雪</option><option>微尘</option></select></label>${field('color', '光色')}</div>${range('count', '数量', 0, 100)}${range('speed', '速度', 5, 125, '%')}</div>
 </div>
 <div class="inspector"><label class="field">组件<select id="target"></select></label><div id="picked" class="picked" hidden></div>
 <div class="tools"><button class="soft" id="glass">玻璃卡片</button><button class="soft" id="night">深色</button><button class="soft" id="plain">清透</button><button class="soft" id="clear">还原</button></div>
 <div class="properties"></div><button id="clearAll" class="soft">重置整套样式</button></div></div>`
  const target = find(root, '#target', HTMLSelectElement)
  const binding = find(root, '#binding', HTMLSelectElement)
  binding.value = scope === 'all' ? 'all' : 'one'
  const sample = ui('.sample')
  const media = new Preview()
  find(sample, 'img').remove()
  void media.show(sample, item, work.db)
  const preview = new ComponentPreview(ui('.sample-view'))
  const pickedMeta = new Map<string, { index: number; kind: string | undefined }>()
  let paintFrame = 0
  let idleTimer = 0
  let changedField: string | undefined
  const cancelScheduled = (): void => {
    if (paintFrame) {
      cancelAnimationFrame(paintFrame)
      paintFrame = 0
    }
    if (idleTimer) {
      clearTimeout(idleTimer)
      idleTimer = 0
    }
  }
  signal.addEventListener(
    'abort',
    () => {
      cancelScheduled()
      media.clear()
      preview.dispose()
    },
    { once: true },
  )
  const sampleOptions = (changed?: string): SampleOptions => {
    const custom = key.startsWith('@')
    const meta = pickedMeta.get(key)
    const selector = targets.get(key) ?? (custom ? key.slice(1) : undefined)
    return {
      key,
      label: custom ? (state.labels[key] ?? '自定义组件') : key,
      selector,
      index: meta?.index,
      isCustom: custom,
      fallbackKey: custom ? meta?.kind : key,
      skin: state.skins[key],
      appearance: () => appearance.text(),
      live: key !== '全局字体' && key !== '聊天背景' && selector !== undefined,
      changed,
    }
  }
  const paintNow = (): void => {
    cancelScheduled()
    changedField = undefined
    appearance.apply(item.id, true, state)
    const l = state.light
    setStars(ui('.wg-stars'), l.count, l.color, l.speed, l.kind)
    const name = key.startsWith('@') ? '点选 · ' + (state.labels[key] ?? '自定义组件') : key
    sample.setAttribute('aria-label', '组件预览：' + name)
    const mode = preview.update(sampleOptions())
    ui('#sampleHint').textContent = mode === 'live' ? '当前页面实景' : '组件示例'
  }
  const scheduleDraft = (field: string): void => {
    changedField = field
    if (paintFrame) return
    paintFrame = requestAnimationFrame(() => {
      paintFrame = 0
      if (signal.aborted) return
      const fieldName = changedField
      changedField = undefined
      preview.update(sampleOptions(fieldName), true)
    })
  }
  const scheduleFull = (): void => {
    if (idleTimer) clearTimeout(idleTimer)
    idleTimer = window.setTimeout(() => {
      idleTimer = 0
      if (!signal.aborted) paintNow()
    }, 220)
  }
  const flushPending = (): void => {
    if (idleTimer || paintFrame || changedField !== undefined) paintNow()
  }
  const display = (): void => {
    cancelScheduled()
    changedField = undefined
    target.replaceChildren()
    for (const name of new Set([
      ...targets.keys(),
      ...Object.keys(state.labels),
      ...Object.keys(state.skins),
      key,
    ])) {
      const custom = name.startsWith('@')
      const label = custom ? (state.labels[name] ?? name.slice(1)) : name
      const shown = label.length > 44 ? label.slice(0, 43) + '…' : label
      target.add(new Option((state.skins[name] ? '●  ' : '') + (custom ? '点选 · ' + shown : shown), name))
    }
    target.value = key
    const customLabel = key.startsWith('@') ? (state.labels[key] ?? '自定义组件') : ''
    const sampleName = ui('#sampleName')
    sampleName.textContent = key.startsWith('@') ? '点选 · ' + customLabel : key
    sampleName.title = customLabel
    const info = ui('#picked')
    if (key.startsWith('@')) {
      const dot = document.createElement('span')
      dot.className = 'picked-dot'
      const text = document.createElement('div')
      const title = document.createElement('b')
      title.textContent = '已从界面选中'
      const name = document.createElement('span')
      name.className = 'picked-name'
      name.textContent = customLabel
      const selector = document.createElement('code')
      selector.textContent = key.slice(1)
      selector.title = key.slice(1)
      text.append(title, name, selector)
      info.replaceChildren(dot, text)
      info.hidden = false
    } else {
      info.hidden = true
      info.replaceChildren()
    }
    const skin = state.skins[key] ?? defaultSkin(key)
    const panel = ui('.properties')
    panel.innerHTML =
      (key === '全局字体'
        ? ''
        : `<h3>卡片材质</h3><div class="pair">${field('hasSurface', '启用', 'checkbox')}${field('fill', '底色')}</div>
 <div class="pair">${field('hasGradient', '渐变底色', 'checkbox')}${field('fill2', '渐变终色')}</div>${range('gradientAngle', '渐变角度', 0, 360, '°')}
 ${range('opacity', '不透明度', 0, 100, '%')}${range('blur', '毛玻璃', 0, 48, 'px')}${range('radius', '圆角', 0, 56, 'px')}${range('shadow', '阴影', 0, 60, '%')}${field('edge', '描边颜色')}${range('border', '线宽', 0, 8, 'px')}${range('line', '描边强度', 0, 100, '%')}`) +
      (key === '顶部操作栏'
        ? ''
        : `<h3>字体排版</h3>${field('hasType', '启用自定义文字', 'checkbox')}${fontControls}${range('size', '字号', 10, 48, 'px')}`)
    bindFields(panel, skin, (name) => {
      const flag = ['font', 'weight', 'ink', 'size', 'spacing', 'italic'].includes(name)
        ? 'hasType'
        : ['fill2', 'gradientAngle'].includes(name)
          ? 'hasGradient'
          : 'hasSurface'
      if (!name.startsWith('has')) {
        if (flag === 'hasGradient') {
          skin.hasSurface = true
          find(panel, '[data-key=hasSurface]', HTMLInputElement).checked = true
        }
        skin[flag] = true
        find(panel, '[data-key=' + flag + ']', HTMLInputElement).checked = true
      }
      if (!state.skins[key] && target.selectedOptions[0])
        target.selectedOptions[0].text = '●  ' + target.selectedOptions[0].text
      state.skins[key] = skin
      if (name === 'hasSurface' || name === 'hasType' || name === 'hasGradient') paintNow()
      else {
        scheduleDraft(name)
        scheduleFull()
      }
    })
    const light = ui('#light')
    bindFields(light, state.light, () => {
      const l = state.light
      setStars(ui('.wg-stars'), l.count, l.color, l.speed, l.kind)
      scheduleFull()
    })
    paintNow()
  }
  target.onchange = () => {
    key = target.value
    display()
  }
  binding.onchange = () => {
    scope = binding.value === 'all' ? 'all' : item.id
    ui('#unlink').hidden = scope === 'all'
  }
  ui('#unlink').hidden = scope === 'all'
  ui('#unlink').onclick = () => {
    appearance.remove(item.id)
    work.back()
    notify('已恢复通用样式')
  }
  ui('#pick').onclick = () => {
    pick(root, signal, (picked) => {
      if (!picked) return
      if (!valid(picked.key)) {
        notify('请改选组件内部的元素', 'error')
        return
      }
      key = picked.key
      if (key.startsWith('@')) {
        state.labels[key] = picked.label
        pickedMeta.set(key, { index: picked.index, kind: picked.kind })
      }
      display()
      notify('已选中界面组件：' + picked.label)
    })
  }
  ui('#try').onclick = () => {
    root.closest('dialog')?.classList.add('peeking')
  }
  ui('#glass').onclick = () => {
    state.skins[key] = presetSkin(key, { ...glass })
    display()
    notify('已应用「玻璃卡片」预设')
  }
  ui('#night').onclick = () => {
    state.skins[key] = presetSkin(key, {
      ...glass,
      fill: '#101928',
      ink: '#ffffff',
      hasType: true,
      opacity: 66,
    })
    display()
    notify('已应用「深色」预设')
  }
  ui('#plain').onclick = () => {
    state.skins[key] = presetSkin(key, { ...glass, opacity: 12, blur: 5, shadow: 0 })
    display()
    notify('已应用「清透」预设')
  }
  ui('#clear').onclick = () => {
    const label = key.startsWith('@') ? (state.labels[key] ?? '自定义组件') : key
    Reflect.deleteProperty(state.skins, key)
    key = targets.has(key) ? key : '对话输入框'
    display()
    notify('已还原「' + label + '」样式')
  }
  ui('#clearAll').onclick = () => {
    state = defaults()
    display()
    notify('已重置整套样式')
  }
  ui('#saveTheme').onclick = () => {
    try {
      flushPending()
      localStorage.setItem(storage + scope, JSON.stringify(state))
      if (scope === 'all') appearance.remove(item.id)
      work.back()
      notify(scope === 'all' ? '已保存通用样式' : '已绑定到「' + item.name + '」')
    } catch {
      notify('存储不足，样式未保存', 'error')
    }
  }
  display()
}
