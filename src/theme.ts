import { fontLabel } from './theme/fonts'
import { setupFontPicker } from './theme/font-picker'
import { themeView } from './theme/view'
import { activePreset, presetOrder, presets, presetSkin, defaultSkin } from './theme/presets'
import { setStars } from './controls'
import type { Workspace } from './controls'
import { find } from './view'
import { WorkbenchPreview } from './sample'
import type { PreviewTarget } from './sample'
import { isSkinField, setSkinField, targets } from './skin'
import type { Skin } from './skin'
import { builtinTheme } from './wallpaper-themes'
import { defaultTheme, isAllowedTarget, readTheme, removeTheme, saveTheme } from './theme/state'
import type { Theme } from './theme/state'
import type { Appearance } from './theme/appearance'
import { resolveInspect } from './theme/targets'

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

export function customize(work: Workspace, appearance: Appearance): void {
  const { item, root, signal, notify } = work
  const stored = readTheme(item.id)
  const shared = readTheme('all')
  const builtin = builtinTheme(item.id)
  // A bundled theme is this wallpaper's default; it stays editable as a per-wallpaper style.
  let scope: string = stored ? item.id : shared || !builtin ? 'all' : item.id
  let state: Theme = stored ?? shared ?? builtin ?? defaultTheme()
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

  function shortFont(value: string): string {
    return fontLabel(value).replace(/ UI$/, '')
  }

  root.innerHTML = themeView(scope, state.light)

  const editor = byId('twEditor')
  const scroll = byId('twScroll')
  const menu = byId('componentMenu')
  const search = input('#twSearch')
  const list = byId('componentList')
  const trigger = button('#componentTrigger')
  const fontInput = input('#inFont')
  const fontCaret = button('#fontCaret')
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
  const saveSvg =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M8 4v6h7V4M8 20v-6h8v6"/></svg>'
  const canvasPreview = new WorkbenchPreview(root, signal, resolveInspect, selectInspected)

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
    fontPicker.close()
    renderControls()
    const rect = trigger.getBoundingClientRect()
    const visible = scroll.getBoundingClientRect()
    if (rect.top < visible.top || rect.bottom > visible.bottom) scroll.scrollTop = 0
  }

  const fontPicker = setupFontPicker({
    root,
    signal,
    closeMenu,
    currentFont: () => displaySkin(key).font,
    onSelect(font) {
      const current = ensureSkin(key)
      current.font = font
      current.hasType = true
      applyNow()
      renderControls()
    },
  })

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
    if (!builtIns.has(key) && !custom.includes(key) && isAllowedTarget(key)) {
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
      const prop = field.dataset.key
      if (!isSkinField(prop)) continue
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
    if (typeOff) fontPicker.close()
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
      fontPicker.close()
      return
    }
    key = next
    closeMenu()
    fontPicker.close()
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
    fontPicker.close()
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
    const prop = target.dataset.key
    if (!isSkinField(prop)) return
    const current = ensureSkin(key)
    let value: string | number | boolean
    if ('checked' in target && target.type === 'checkbox') value = target.checked
    else if ('checked' in target && target.type === 'range') value = target.valueAsNumber
    else value = target.value
    setSkinField(current, prop, value)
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
  }
  root.addEventListener('pointerdown', closeMenuOutside, { signal })
  scroll.addEventListener(
    'scroll',
    () => {
      closeMenu()
    },
    { passive: true, signal },
  )
  pickButton.addEventListener('click', () => {
    setInspect(!inspectMode)
  })
  for (const preset of Array.from(root.querySelectorAll<HTMLButtonElement>('.tw-preset'))) {
    preset.addEventListener('click', () => {
      const name = presetOrder.find((entry) => entry === preset.dataset.preset)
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
    state = defaultTheme()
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
    removeTheme(item.id)
    state = readTheme('all') ?? builtinTheme(item.id) ?? defaultTheme()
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
      saveTheme(scope, state)
      if (scope === 'all') removeTheme(item.id)
      work.back()
      notify(scope === 'all' ? '已保存通用样式' : '已绑定到「' + item.name + '」')
    } catch {
      notify('存储不足，样式未保存', 'error')
    }
  })
  saveText.textContent = '保存样式'
  saveIcon.innerHTML = saveSvg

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
        if (fontPicker.isOpen()) {
          event.preventDefault()
          event.stopPropagation()
          fontPicker.close(true)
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
  setInspect(false)
}
