import { bindShortcuts } from './studio/shortcuts'
import type { Workspace } from './controls'
import { bindFields } from './controls'
import { find, icon } from './view'
import type { Layer } from './canvas'
import { newArt, makeLayer, draw, dimensions, hitTest, positionPhoto } from './canvas'
import { downloadPng, exportPng, openArt, saveProject } from './studio/projects'
import { StudioImages } from './studio/images'
import { StudioHistory } from './studio/history'
import { setupStudioDialogs } from './studio/dialogs'
import { setupMaterials } from './studio/materials'
import { setupWorks } from './studio/works'
import { StudioFavorites } from './studio/favorites'
import { StudioFonts } from './studioFonts'
import { translateText } from './i18n'
import {
  studioLayout,
  layerIcon,
  palettes,
  filters,
  assets,
  templates,
  applyTextStyle,
  textStyles,
  basePanel,
  layerPanel,
  effectsPanel,
  motionPanel,
  sidePanel,
} from './studioView'

type StudioPage = 'home' | 'library' | 'works'

export async function studio(work: Workspace): Promise<void> {
  const { root, item, signal, notify } = work
  const language = (): 'zh' | 'en' =>
    root.closest('.wg-shell')?.getAttribute('lang') === 'en' ? 'en' : 'zh'
  root.classList.add('studio-workspace')
  root.innerHTML = studioLayout
  const fonts = new StudioFonts(root, signal)
  const sheet = find(root, '.studio-sheet')
  const selection = find(root, '.studio-selection')
  const board = find(root, '.board')
  const fontFile = find(root, '#fontFile', HTMLInputElement)
  let inspector = '样式'
  let frameId = 0
  let isPlaying = false
  let freshWork = false
  const win = root.ownerDocument.defaultView ?? window
  const title = find(root, '#title', HTMLInputElement)
  const format = find(root, '#format', HTMLSelectElement)
  const widthInput = find(root, '#width', HTMLInputElement)
  const heightInput = find(root, '#height', HTMLInputElement)
  const canvasSummary = find(root, '#canvasSummary')
  const zoomValue = find(root, '#zoomValue', HTMLOutputElement)
  const lockRatio = find(root, '#lockRatio', HTMLInputElement)
  const canvas = find(root, 'canvas', HTMLCanvasElement)
  const btn = (id: string): HTMLButtonElement => find(root, '#' + id, HTMLButtonElement)
  const props = find(root, '#props')
  const bitmap = find(root, '#bitmap', HTMLInputElement)
  const media = new StudioImages(signal)
  const { images, files, thumbnails } = media
  let art = newArt()
  let selected = -1
  let isPhoto = false
  let hits: ReturnType<typeof draw> = []
  let canvasZoom = 100
  let canvasPanX = 0
  let canvasPanY = 0
  let isSpaceHeld = false
  const deviceSizes: Record<string, [number, number]> = {
    desktop: [2560, 1440],
    phone: [1080, 1920],
    dual: [3840, 1080],
  }
  signal.addEventListener(
    'abort',
    () => {
      root.classList.remove('studio-workspace')
      win.cancelAnimationFrame(frameId)
    },
    { once: true },
  )
  root.inert = true
  const baseName = translateText(item.name, language())
  title.value = baseName + (language() === 'en' ? ' · New' : ' · 新作')
  try {
    art = await openArt(work, media, fonts)
    if (item.project) title.value = baseName + (language() === 'en' ? ' · Copy' : ' · 副本')
    selected = art.layers.length - 1
  } catch {
    media.clear()
    if (!signal.aborted) notify('无法读取原始素材，已打开空白画布', 'info')
  } finally {
    root.inert = false
  }
  if (signal.aborted) return

  let history = new StudioHistory(art, title.value)
  function isDirty(): boolean {
    return history.isDirty(art, title.value)
  }
  const dialogs = setupStudioDialogs(root, language, isDirty)
  const { guardUnsaved } = dialogs
  function updateState(): void {
    const hasChanges = isDirty()
    const state = find(root, '#studioState')
    const savedState = item.project && !freshWork ? '已载入' : '新作品'
    state.textContent = hasChanges ? '未保存' : savedState
    state.classList.toggle('is-dirty', hasChanges)
  }
  title.oninput = updateState
  function updateView(): void {
    sheet.style.transform = `translate(${String(canvasPanX)}px, ${String(canvasPanY)}px) scale(${String(canvasZoom / 100)})`
    zoomValue.value = String(canvasZoom) + '%'
    btn('zoomIn').disabled = canvasZoom >= 300
    btn('zoomOut').disabled = canvasZoom <= 25
  }
  function showSelection(): void {
    const hit = hits.find((h) => h.index === selected)
    const layer = art.layers[selected]
    selection.hidden = !hit || !layer || layer.locked || isPlaying
    if (!hit || !layer || selection.hidden) return
    const matrix = hit.matrix.inverse()
    selection.style.left = String(layer.x) + '%'
    selection.style.top = String(layer.y) + '%'
    selection.style.width = `calc(${String((100 * hit.width * Math.hypot(matrix.a, matrix.b)) / canvas.width)}% + 12px)`
    selection.style.height = `calc(${String((100 * hit.height * Math.hypot(matrix.c, matrix.d)) / canvas.height)}% + 8px)`
    selection.style.transform = `translate(-50%, -50%) rotate(${String(layer.angle)}deg)`
  }
  function availableMotion(): string {
    if (art.motion === '闪烁' || (art.motion === '推进' && art.photo >= 0)) return art.motion
    if (art.layers.some((layer) => !layer.hidden)) return art.motion === '推进' ? '漂浮' : art.motion
    return art.photo >= 0 ? '推进' : '闪烁'
  }
  function paint(): void {
    const phase = isPlaying ? (win.performance.now() * Math.PI * 2) / (art.duration * 1000) : undefined
    hits = draw(canvas, isPlaying ? { ...art, motion: availableMotion() } : art, images, false, phase)
    showSelection()
    canvasSummary.textContent =
      art.size.split('x').join(' × ') + ' px' + (art.transparent ? ' · 透明 PNG' : '')
    btn('undo').disabled = !history.canUndo
    btn('redo').disabled = !history.canRedo
  }
  function preview(play: boolean): void {
    win.cancelAnimationFrame(frameId)
    isPlaying = play
    if (play) canvas.focus({ preventScroll: true })
    btn('previewMotion').innerHTML = play ? icon('pause') + '停止预览' : icon('play') + '预览动效'
    btn('previewMotion').setAttribute('aria-pressed', String(play))
    const tick = (): void => {
      if (signal.aborted) return
      if (!root.hidden && root.isConnected && root.clientWidth) paint()
      if (isPlaying) frameId = win.requestAnimationFrame(tick)
    }
    tick()
  }
  function syncPreviewControls(): void {
    const disabled = art.motion === '静态'
    const hint =
      disabled && language() === 'en' ? 'Choose an animation first' : disabled ? '请先选择一种动效' : ''
    btn('previewMotion').disabled = disabled
    btn('previewMotion').title = hint
    const sidePreview = root.querySelector<HTMLButtonElement>('#sidePreviewMotion')
    if (sidePreview) {
      sidePreview.disabled = disabled
      sidePreview.title = hint
    }
  }
  btn('previewMotion').onclick = () => {
    preview(!isPlaying)
  }
  function commit(): void {
    if (!history.commit(art)) return
    updateState()
    paint()
  }
  function restore(direction: 'undo' | 'redo'): void {
    commit()
    const previous = direction === 'undo' ? history.undo() : history.redo()
    if (!previous) return
    art = previous
    selected = Math.min(selected, art.layers.length - 1)
    if (selected < 0 && inspector === '元素') inspector = '样式'
    updateState()
    display()
  }

  function select(index: number): void {
    selected = index
    inspector = selected < 0 ? '样式' : '元素'
    props.scrollTop = 0
    display()
  }
  function refreshNames(): void {
    const list = find(root, '#layers')
    const scroll = list.scrollTop
    list.replaceChildren()
    find(root, '#layerCount').textContent = String(art.layers.length + 1)
    for (let i = art.layers.length - 1; i >= -1; i--) {
      const layer = art.layers[i]
      const row = document.createElement('div')
      const choose = document.createElement('button')
      const isHidden = layer ? layer.hidden : art.hideBase
      const isLocked = layer ? layer.locked : art.lockBase
      choose.className = 'studio-layer-name'
      choose.classList.toggle('is-hidden', isHidden)
      choose.setAttribute('aria-pressed', String(selected === i))
      choose.innerHTML =
        '<span class="studio-layer-icon"></span><span class="studio-layer-label"><b></b><small></small></span>'
      const mark = find(choose, '.studio-layer-icon')
      const thumbnail = thumbnails[layer ? layer.file : art.photo]
      if (thumbnail) mark.style.backgroundImage = 'url("' + thumbnail + '")'
      else mark.innerHTML = layerIcon(layer?.kind ?? '')
      find(choose, 'b').textContent =
        layer?.kind === '文字' ? layer.text.split('\n')[0] || '文字' : (layer?.kind ?? '背景')
      const source = files[art.photo]
      find(choose, 'small').textContent = layer
        ? layer.kind === '文字'
          ? '文字 · ' +
            (layer.align === 'left' ? '左对齐' : layer.align === 'right' ? '右对齐' : '居中排版')
          : layer.kind + ' · ' + String(layer.opacity) + '%'
        : art.photo < 0
          ? '背景填充'
          : '底图 · ' + (source instanceof File ? source.name : item.name)
      choose.onclick = () => {
        select(i)
      }
      row.classList.toggle('is-selected', selected === i)
      row.append(choose)
      for (const key of ['locked', 'hidden'] as const) {
        const action = document.createElement('button')
        action.className = 'studio-layer-toggle'
        action.innerHTML =
          key === 'locked' ? icon(isLocked ? 'lock' : 'unlock') : icon(isHidden ? 'hide' : 'eye')
        action.title =
          key === 'locked' ? (isLocked ? '解锁图层' : '锁定图层') : isHidden ? '显示图层' : '隐藏图层'
        action.setAttribute('aria-label', action.title)
        action.setAttribute('aria-pressed', String(key === 'locked' ? isLocked : isHidden))
        action.onclick = () => {
          if (layer) layer[key] = !layer[key]
          else if (key === 'locked') art.lockBase = !art.lockBase
          else art.hideBase = !art.hideBase
          commit()
          display()
        }
        row.append(action)
      }
      list.append(row)
    }
    list.scrollTop = scroll
  }
  function actions(
    container: HTMLElement,
    key: string,
    click: (value: string) => void,
    current?: string,
  ): void {
    for (const node of container.querySelectorAll<HTMLButtonElement>('[data-' + key + ']')) {
      const value = node.getAttribute('data-' + key) ?? ''
      if (current !== undefined) node.setAttribute('aria-pressed', String(value === current))
      node.onclick = () => {
        click(value)
      }
    }
  }
  function changed(): void {
    commit()
    display()
  }
  function syncText(layer: Layer): void {
    fonts.update(layer)
    const text = find(props, 'textarea', HTMLTextAreaElement)
    text.rows = Math.min(5, Math.max(1, layer.text.split('\n').length))
    find(props, '#inkHex').textContent = layer.ink.toUpperCase()
    for (const node of props.querySelectorAll<HTMLElement>('[data-weight]'))
      node.setAttribute('aria-pressed', String(Number(node.dataset.weight) === layer.weight))
    for (const node of props.querySelectorAll<HTMLElement>('[data-style]')) {
      const style = textStyles[Number(node.dataset.style)]
      node.setAttribute(
        'aria-pressed',
        String(style?.font === layer.font && style.size === layer.size && style.weight === layer.weight),
      )
      find(node, 'b').textContent = layer.text.split('\n')[0] || '星海来信'
    }
    for (const key of ['glow', 'stroke'] as const)
      find(props, '[data-switch=' + key + ']', HTMLInputElement).checked = layer[key] > 0
  }
  function bindText(layer: Layer): void {
    fonts.bind(layer, (name) => {
      layer.font = name
      changed()
    })
    btn('importFont').onclick = () => {
      fontFile.click()
    }
    actions(props, 'style', (value) => {
      applyTextStyle(layer, Number(value))
      changed()
    })
    actions(props, 'weight', (value) => {
      layer.weight = Number(value)
      changed()
    })
    actions(
      props,
      'fill',
      (value) => {
        layer.fill = value
        changed()
      },
      layer.fill,
    )
    for (const key of ['glow', 'stroke'] as const) {
      const toggle = find(props, '[data-switch=' + key + ']', HTMLInputElement)
      toggle.onchange = () => {
        layer[key] = toggle.checked ? (key === 'glow' ? 18 : 2) : 0
        changed()
      }
    }
    syncText(layer)
  }
  fontFile.onchange = async () => {
    const file = fontFile.files?.[0]
    fontFile.value = ''
    const layer = art.layers[selected]
    if (!file || !layer || layer.locked || layer.kind !== '文字') return
    try {
      const family = await fonts.load(file.name.replace(/\.[^.]+$/, ''), file)
      if (art.layers[selected] !== layer || !canMove(layer)) return
      layer.font = family
      changed()
      notify('已导入 ' + family)
    } catch {
      if (!signal.aborted) notify('字体导入失败，请选择 20 MB 以内的 TTF、OTF 或 WOFF 字体', 'error')
    }
  }
  function constrainPhoto(): void {
    const image = images[art.photo]
    if (image) positionPhoto(art, image, art.panX, art.panY)
  }
  function bindBase(): void {
    btn('photo').onclick = () => {
      isPhoto = true
      bitmap.multiple = false
      bitmap.click()
    }
    btn('gradient').onclick = () => {
      art.photo = -1
      art.transparent = false
      art.hideBase = false
      art.fill = 'linear'
      changed()
    }
    btn('centerPhoto').onclick = () => {
      Object.assign(art, { zoom: 100, panX: 0, panY: 0 })
      changed()
    }
    actions(
      props,
      'palette',
      (value) => {
        const colors = palettes.find(([name]) => name === value)
        if (!colors) return
        art.top = colors[1]
        art.bottom = colors[2]
        art.transparent = false
        art.hideBase = false
        if (art.fill === 'solid') art.fill = 'linear'
        art.photo = -1
        changed()
      },
      art.photo < 0 ? (palettes.find(([, a, b]) => a === art.top && b === art.bottom)?.[0] ?? '') : '',
    )
  }
  function applyFilter(value: string): void {
    const filter = filters[Number(value)]
    if (!filter) return
    const [, exposure, saturation, contrast, hue, blur] = filter
    Object.assign(art, { exposure, saturation, contrast, hue, blur })
    changed()
  }
  function paintSide(): void {
    const layer = art.layers[selected]
    const host = find(root, '#sideProps')
    host.innerHTML = sidePanel(layer, art)
    for (const input of host.querySelectorAll<HTMLInputElement>('[data-side]')) {
      const key = input.dataset.side ?? ''
      input.oninput = () => {
        const current = art.layers[selected]
        if (!current || current.kind !== '文字') return
        if (key === 'size') current.size = Math.max(8, Math.min(400, Number(input.value) || current.size))
        else if (key === 'weight')
          current.weight = Math.max(1, Math.min(9, Math.round(Number(input.value) || current.weight)))
        else if (key === 'lineHeight')
          current.lineHeight = Math.round(
            Math.max(0.7, Math.min(3, Number(input.value) || current.lineHeight / 100)) * 100,
          )
        else if (key === 'ink' || key === 'edge') current[key] = input.value
        else if (key === 'shadow') current.shadow = Number(input.value) > 0
        const output = input.parentElement?.querySelector('output')
        if (output && key === 'shadow') output.textContent = input.value
        updateState()
        paint()
      }
      input.onchange = () => {
        commit()
        display()
      }
    }
    for (const input of host.querySelectorAll<HTMLInputElement>('[data-side-art]')) {
      const key = input.dataset.sideArt ?? ''
      input.oninput = () => {
        const value = Number(input.value)
        if (key === 'particles') art.particles = Math.max(0, Math.round(value * 5))
        else if (key === 'duration') art.duration = Math.max(1, Math.round(value))
        else if (key === 'amplitude') art.amplitude = Math.max(1, Math.round(value * 100))
        else if (key === 'grain' || key === 'leak' || key === 'aberration' || key === 'halo')
          art[key] = Math.max(0, Math.min(100, Math.round(value)))
        const output = input.parentElement?.querySelector('output')
        if (output) {
          if (key === 'amplitude') output.textContent = value.toFixed(2)
          else if (key === 'grain' || key === 'leak' || key === 'aberration' || key === 'halo')
            output.textContent = String(Math.round(value)) + '%'
          else output.textContent = String(Math.round(value))
        }
        updateState()
        paint()
      }
      input.onchange = () => {
        commit()
        display()
      }
    }
    for (const node of host.querySelectorAll<HTMLButtonElement>('[data-filter]')) {
      node.onclick = () => {
        applyFilter(node.dataset.filter ?? '')
      }
    }
    for (const node of host.querySelectorAll<HTMLButtonElement>('[data-side-motion]')) {
      node.onclick = () => {
        art.motion = node.dataset.sideMotion ?? '静态'
        changed()
        preview(art.motion !== '静态')
      }
    }
    const sidePreview = host.querySelector<HTMLButtonElement>('#sidePreviewMotion')
    if (sidePreview)
      sidePreview.onclick = () => {
        btn('previewMotion').click()
      }
  }
  function bindInspector(): void {
    const layer = art.layers[selected]
    find(root, '[data-inspector=元素]', HTMLButtonElement).disabled = !art.layers.length
    actions(
      root,
      'inspector',
      (value) => {
        if (value === '元素' && !layer) {
          select(art.layers.length - 1)
          return
        }
        inspector = value
        props.scrollTop = 0
        display()
      },
      inspector,
    )
    const isLayer = inspector === '元素' && !!layer
    const scroll = props.scrollTop
    props.inert = isLayer ? layer.locked : inspector !== '动效' && art.lockBase
    props.innerHTML = isLayer
      ? layerPanel(layer)
      : inspector === '特效'
        ? effectsPanel
        : inspector === '动效'
          ? motionPanel
          : basePanel
    const photoControls = props.querySelector<HTMLElement>('.photoOpts')
    if (photoControls) photoControls.hidden = art.photo < 0
    if (inspector === '样式') bindBase()
    if (inspector === '特效')
      actions(
        props,
        'filter',
        applyFilter,
        String(
          filters.findIndex(
            ([, e, s, c, h, b]) =>
              e === art.exposure &&
              s === art.saturation &&
              c === art.contrast &&
              h === art.hue &&
              b === art.blur,
          ),
        ),
      )
    if (inspector === '动效') {
      const hasLayers = art.layers.some((entry) => !entry.hidden)
      for (const option of props.querySelectorAll<HTMLButtonElement>('[data-motion]')) {
        const motion = option.dataset.motion
        option.disabled =
          motion === '推进' ? art.photo < 0 || art.hideBase : motion === '闪烁' ? art.hideBase : !hasLayers
      }
      actions(
        props,
        'motion',
        (value) => {
          art.motion = value
          changed()
          preview(true)
        },
        availableMotion(),
      )
    }
    const target = isLayer ? layer : art
    bindFields(props, target, (key) => {
      if (!isLayer && ['zoom', 'panX', 'panY', 'keepCover'].includes(key)) {
        constrainPhoto()
        for (const prop of ['zoom', 'panX', 'panY'] as const) {
          const input = find(props, '[data-key=' + prop + ']', HTMLInputElement)
          input.value = String(art[prop])
          if (input.parentElement) find(input.parentElement, 'output').textContent = input.value + '%'
        }
      }
      if (isLayer && layer.kind === '文字') syncText(layer)
      if (['text', 'align', 'opacity'].includes(key)) refreshNames()
      updateState()
      paint()
    })
    if (isLayer && layer.kind === '文字') bindText(layer)
    props.onchange = (event) => {
      const input = event.target
      if (
        (input instanceof HTMLInputElement || input instanceof win.HTMLInputElement) &&
        input.type === 'number' &&
        !input.validity.valid
      ) {
        display()
        return
      }
      commit()
    }
    props.scrollTop = scroll
  }
  function display(): void {
    refreshNames()
    const layer = art.layers[selected]
    const isEditable = !!layer && !layer.locked
    btn('copy').disabled = !layer
    btn('cut').disabled = !isEditable
    btn('up').disabled = !isEditable || selected === art.layers.length - 1
    btn('down').disabled = !isEditable || selected < 1
    for (const node of root.querySelectorAll<HTMLButtonElement>('[data-align]'))
      node.disabled = !isEditable || layer.hidden
    format.value = art.size
    if (!format.value) format.value = 'custom'
    const [width, height] = art.size.split('x')
    widthInput.value = width ?? ''
    heightInput.value = height ?? ''
    sheet.style.setProperty('--ratio', String(Number(width) / Number(height)))
    bindInspector()
    for (const control of root.querySelectorAll<HTMLInputElement>('.studio-alignment [data-key]')) {
      const key = control.dataset.key
      if (key !== 'guides' && key !== 'snap') continue
      control.checked = art[key]
      control.onchange = () => {
        art[key] = control.checked
        commit()
      }
    }
    for (const node of root.querySelectorAll<HTMLButtonElement>('[data-device]')) {
      node.setAttribute(
        'aria-pressed',
        String(deviceSizes[node.dataset.device ?? '']?.join('x') === art.size),
      )
    }
    paint()
    paintSide()
    syncPreviewControls()
  }
  for (const node of root.querySelectorAll<HTMLButtonElement>('[data-align]')) {
    node.onclick = () => {
      const layer = art.layers[selected]
      const hit = hits.find((h) => h.index === selected)
      if (!layer || !hit) return
      const matrix = hit.matrix.inverse()
      const marginX = Math.min(
        50,
        ((Math.abs(matrix.a) * hit.width + Math.abs(matrix.c) * hit.height) * 50) / canvas.width,
      )
      const marginY = Math.min(
        50,
        ((Math.abs(matrix.b) * hit.width + Math.abs(matrix.d) * hit.height) * 50) / canvas.height,
      )
      const alignment = Number(node.dataset.align)
      if (alignment < 3) layer.x = alignment === 0 ? marginX : alignment === 1 ? 50 : 100 - marginX
      else layer.y = alignment === 3 ? marginY : alignment === 4 ? 50 : 100 - marginY
      commit()
      display()
    }
  }
  board.ondblclick = () => {
    const layer = art.layers[selected]
    if (layer?.kind === '文字' && !layer.locked) {
      select(selected)
      find(props, 'textarea', HTMLTextAreaElement).select()
    }
  }
  function add(...layers: Layer[]): void {
    const index = art.layers.push(...layers) - 1
    commit()
    select(index)
    find(root, '#layers').scrollTop = 0
  }
  function move(step: number): void {
    const pos = selected + step
    if (pos < 0 || pos >= art.layers.length || selected < 0) return
    const layer = art.layers.splice(selected, 1)[0]
    if (layer) {
      art.layers.splice(pos, 0, layer)
      selected = pos
      commit()
      display()
    }
  }
  async function upload(file: File, replace: boolean, x = 50, y = 50): Promise<boolean> {
    try {
      const id = await media.add(file)
      if (replace) {
        Object.assign(art, { photo: id, zoom: 100, panX: 0, panY: 0, hideBase: false })
        commit()
        select(-1)
      } else {
        const image = images[id]
        const layer = makeLayer('图片', id)
        if (image)
          layer.size = Math.min(layer.size, Math.max(8, Math.round((550 * image.width) / image.height)))
        add({ ...layer, x, y })
      }
      return true
    } catch {
      if (!signal.aborted) notify('无法载入图片，请检查格式或大小', 'error')
      return false
    }
  }
  const favorites = new StudioFavorites()
  const paintLibrary = setupMaterials(work, favorites, {
    add,
    upload,
    language,
    showCanvas() {
      setStudioPage('home')
    },
  })
  const paintWorks = setupWorks(work, favorites, dialogs, language)

  function startNewWork(): void {
    if (isPlaying) preview(false)
    media.clear()
    art = newArt()
    selected = -1
    title.value = language() === 'en' ? 'New work' : '新作品'
    history = new StudioHistory(art, title.value)
    freshWork = true
    inspector = '样式'
    updateView()
    updateState()
    display()
    setStudioPage('home')
    canvas.focus({ preventScroll: true })
    notify(language() === 'en' ? 'Started a blank work' : '已新建空白作品')
  }
  function setStudioPage(next: StudioPage): void {
    const app = root.querySelector<HTMLElement>('.studio-app')
    if (app) app.dataset.page = next
    for (const node of root.querySelectorAll<HTMLElement>('[data-studio-page]')) {
      node.setAttribute('aria-current', node.dataset.studioPage === next ? 'page' : 'false')
    }
    for (const node of root.querySelectorAll<HTMLElement>('[data-studio-page-body]')) {
      node.hidden = node.dataset.studioPageBody !== next
    }
    for (const node of root.querySelectorAll<HTMLElement>('[data-page-only]')) {
      node.hidden = !(node.dataset.pageOnly ?? '').split(/\s+/).includes(next)
    }
    const headings: Record<StudioPage, string> = {
      home: '壁纸工作台',
      library: '素材库',
      works: '我的作品',
    }
    find(root, '#studioHeading').textContent = headings[next]
    find(root, '#studioPageCount').textContent = ''
    find(root, '#studioSubline').textContent = ''
    if (next !== 'home' && isPlaying) preview(false)
    if (next === 'library') paintLibrary()
    else if (next === 'works') paintWorks()
    const active = root.querySelector<HTMLElement>('[data-studio-page-body="' + next + '"]')
    if (active) active.scrollTop = 0
  }
  function bindStudioRail(): void {
    const app = find(root, '.studio-app')
    const rail = find(root, '#studioRail')
    const toggle = find(root, '#studioRailToggle', HTMLButtonElement)
    let collapsed = false
    try {
      collapsed = localStorage.getItem('dsh-whale-studio:rail') === 'collapsed'
    } catch {
      /* Rail preference is optional. */
    }
    const apply = (next: boolean, persist = true): void => {
      collapsed = next
      app.dataset.rail = next ? 'collapsed' : 'expanded'
      rail.inert = next
      toggle.setAttribute('aria-expanded', String(!next))
      const label =
        language() === 'en'
          ? next
            ? 'Expand sidebar'
            : 'Collapse sidebar'
          : next
            ? '展开侧边栏'
            : '收起侧边栏'
      toggle.title = label
      toggle.setAttribute('aria-label', label)
      if (persist)
        try {
          localStorage.setItem('dsh-whale-studio:rail', next ? 'collapsed' : 'expanded')
        } catch {
          /* Storage failures should not block collapsing the rail. */
        }
    }
    toggle.onclick = () => {
      apply(!collapsed)
    }
    apply(collapsed, false)
  }
  function bindStudioPages(): void {
    for (const node of root.querySelectorAll<HTMLButtonElement>('[data-studio-page]')) {
      node.onclick = () => {
        const page = node.dataset.studioPage
        if (page === 'home' || page === 'works' || page === 'library') setStudioPage(page)
      }
    }
    btn('newWork').onclick = () => {
      guardUnsaved(
        language() === 'en'
          ? 'Starting a new work will clear the unsaved changes on this canvas.'
          : '新建作品会清空当前画布上尚未保存的修改。',
        startNewWork,
      )
    }
    const building = (): void => {
      notify('正在全力开发中.....', 'info')
    }
    btn('aiGenerate').onclick = building
    btn('aiAssistant').onclick = building
    btn('shelfAiTab').onclick = building
  }
  bitmap.onchange = async () => {
    const chosen = [...(bitmap.files ?? [])]
    const replace = isPhoto
    bitmap.value = ''
    for (const file of chosen) await upload(file, replace)
  }
  board.ondragover = (event) => {
    event.preventDefault()
    board.classList.add('is-over')
  }
  board.ondragleave = (event) => {
    if (!(event.relatedTarget instanceof Node) || !board.contains(event.relatedTarget))
      board.classList.remove('is-over')
  }
  const clamp = (n: number): number => Math.min(100, Math.max(0, n))
  board.ondrop = async (event) => {
    event.preventDefault()
    event.stopPropagation()
    board.classList.remove('is-over')
    const rect = canvas.getBoundingClientRect()
    const x = clamp((100 * (event.clientX - rect.left)) / rect.width)
    const y = clamp((100 * (event.clientY - rect.top)) / rect.height)
    for (const file of [...(event.dataTransfer?.files ?? [])]) await upload(file, false, x, y)
  }
  function showShelf(name: string): void {
    for (const node of root.querySelectorAll<HTMLElement>('[data-shelf-body]'))
      node.hidden = node.dataset.shelfBody !== name
    for (const node of root.querySelectorAll<HTMLElement>('[data-shelf]'))
      node.setAttribute('aria-pressed', String(node.dataset.shelf === name))
  }
  const search = find(root, '#assetSearch', HTMLInputElement)
  let category = '全部'
  function filterAssets(value: string): void {
    category = value
    for (const node of root.querySelectorAll<HTMLElement>('[data-category]'))
      node.setAttribute('aria-pressed', String(node.dataset.category === value))
    for (const node of root.querySelectorAll<HTMLElement>('[data-asset]')) {
      const asset = assets[Number(node.dataset.asset)]
      node.hidden =
        !asset || (category !== '全部' && asset[1] !== category) || !asset[0].includes(search.value.trim())
    }
  }
  search.oninput = () => {
    filterAssets(category)
  }
  actions(root, 'category', filterAssets)
  actions(root, 'shelf', showShelf)
  actions(root, 'asset', (value) => {
    const asset = assets[Number(value)]
    if (asset) add({ ...asset[2] })
  })
  actions(root, 'template', (value) => {
    const template = templates[Number(value)]
    if (template) add(...template.create())
  })
  actions(root, 'add', (kind) => {
    if (kind === '图片') {
      isPhoto = false
      bitmap.multiple = true
      bitmap.click()
    } else if (kind === '贴纸') {
      showShelf('素材')
      search.value = ''
      filterAssets('贴纸')
    } else add(makeLayer(kind))
  })
  btn('undo').onclick = () => {
    restore('undo')
  }
  btn('redo').onclick = () => {
    restore('redo')
  }
  btn('base').onclick = () => {
    select(-1)
  }
  btn('up').onclick = () => {
    move(1)
  }
  btn('down').onclick = () => {
    move(-1)
  }
  btn('copy').onclick = () => {
    const layer = art.layers[selected]
    if (layer)
      add({ ...layer, locked: false, x: Math.min(100, layer.x + 4), y: Math.min(100, layer.y + 5) })
  }
  btn('cut').onclick = () => {
    art.layers.splice(selected, 1)
    commit()
    select(selected - 1)
  }
  function setCanvasSize(width: number, height: number): void {
    art.size = String(width) + 'x' + String(height)
    constrainPhoto()
    changed()
  }
  function editCanvasDimension(axis: 'width' | 'height'): void {
    const input = axis === 'width' ? widthInput : heightInput
    const original = dimensions(art)
    const ratio = original[0] / original[1]
    const entered = Math.max(
      500,
      Math.min(3840, Math.round(input.valueAsNumber || original[axis === 'width' ? 0 : 1])),
    )
    let [width, height] = original
    if (axis === 'width') {
      width = entered
      if (lockRatio.checked) height = Math.round(width / ratio)
    } else {
      height = entered
      if (lockRatio.checked) width = Math.round(height * ratio)
    }
    if (width < 500 || height < 500 || width > 3840 || height > 3840) {
      notify('画布边长需为 500–3840 px，请调整比例', 'error')
      display()
      return
    }
    setCanvasSize(width, height)
  }
  format.onchange = () => {
    if (format.value === 'custom') {
      lockRatio.checked = false
      widthInput.select()
      return
    }
    const [width, height] = format.value.split('x').map(Number)
    if (width && height) setCanvasSize(width, height)
  }
  widthInput.onchange = () => {
    editCanvasDimension('width')
  }
  heightInput.onchange = () => {
    editCanvasDimension('height')
  }
  for (const node of root.querySelectorAll<HTMLButtonElement>('[data-device]')) {
    node.onclick = () => {
      const size = deviceSizes[node.dataset.device ?? '']
      if (size) setCanvasSize(size[0], size[1])
    }
  }
  function setZoom(value: number): void {
    canvasZoom = Math.max(25, Math.min(300, value))
    updateView()
  }
  btn('zoomOut').onclick = () => {
    setZoom(canvasZoom - 10)
  }
  btn('zoomIn').onclick = () => {
    setZoom(canvasZoom + 10)
  }
  btn('zoomFit').onclick = () => {
    canvasPanX = 0
    canvasPanY = 0
    setZoom(100)
  }
  board.addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      setZoom(canvasZoom + (event.deltaY < 0 ? 10 : -10))
    },
    { passive: false },
  )
  function shift(layer: Layer | undefined, x: number, y: number): void {
    if (layer) {
      layer.x = clamp(x)
      layer.y = clamp(y)
    } else {
      const image = images[art.photo]
      if (image) positionPhoto(art, image, x, y)
    }
  }
  function canMove(layer: Layer | undefined): boolean {
    return layer ? !layer.locked && !layer.hidden : !art.lockBase && !art.hideBase && art.photo >= 0
  }
  board.onpointerdown = (event) => {
    if (!event.isPrimary || (event.button !== 0 && event.button !== 1)) return
    const isPanning = isSpaceHeld || event.button === 1
    const isResizing =
      (event.target instanceof Element || event.target instanceof win.Element) &&
      event.target.hasAttribute('data-corner')
    if (!isPanning && event.target !== canvas && !isResizing) return
    if (isPlaying) preview(false)
    canvas.focus({ preventScroll: true })
    const rect = canvas.getBoundingClientRect()
    if (!isPanning && !isResizing) {
      const index = hitTest(
        hits,
        ((event.clientX - rect.left) * canvas.width) / rect.width,
        ((event.clientY - rect.top) * canvas.height) / rect.height,
      )
      if (index !== selected || inspector !== (index < 0 ? '样式' : '元素')) select(index)
    }
    const layer = art.layers[selected]
    if (!isPanning && !canMove(layer)) return
    const x = layer?.x ?? art.panX
    const y = layer?.y ?? art.panY
    const panX = canvasPanX
    const panY = canvasPanY
    const size = layer?.size ?? 0
    const cx = rect.left + (rect.width * x) / 100
    const cy = rect.top + (rect.height * y) / 100
    const radius = Math.max(1, Math.hypot(event.clientX - cx, event.clientY - cy))
    const pointer = event.pointerId
    board.setPointerCapture(pointer)
    board.classList.add('is-dragging')
    board.onpointermove = (moveEvent) => {
      if (moveEvent.pointerId !== pointer) return
      const dx = moveEvent.clientX - event.clientX
      const dy = moveEvent.clientY - event.clientY
      if (isPanning) {
        canvasPanX = panX + dx
        canvasPanY = panY + dy
        updateView()
        return
      }
      if (layer && isResizing) {
        const ratio = Math.hypot(moveEvent.clientX - cx, moveEvent.clientY - cy) / radius
        layer.size = Math.min(layer.kind === '文字' ? 400 : 4000, Math.max(8, Math.round(size * ratio)))
      } else {
        const snap = (value: number, extent: number): number => {
          if (!layer || !art.snap || moveEvent.altKey) return value
          const grid = Math.round(value / 5) * 5
          return (Math.abs(grid - value) * extent) / 100 <= 4 ? grid : value
        }
        shift(
          layer,
          snap(x + (dx * 100) / rect.width, rect.width),
          snap(y + (dy * 100) / rect.height, rect.height),
        )
      }
      paint()
    }
    board.onlostpointercapture = (end) => {
      if (end.pointerId !== pointer) return
      board.onpointermove = null
      board.onlostpointercapture = null
      board.classList.remove('is-dragging')
      if (
        !isPanning &&
        (x !== (layer?.x ?? art.panX) || y !== (layer?.y ?? art.panY) || (layer && size !== layer.size))
      )
        changed()
    }
  }

  bindShortcuts(root, signal, {
    escape() {
      const closed = fonts.close()
      if (!isPlaying) return closed
      preview(false)
      return true
    },
    setSpace(held) {
      isSpaceHeld = held
      board.classList.toggle('is-panning', held)
    },
    move(dx, dy) {
      const layer = art.layers[selected]
      if (!canMove(layer)) return false
      if (isPlaying) preview(false)
      const [width, height] = dimensions(art)
      shift(
        layer,
        (layer?.x ?? art.panX) + (dx * 100) / width,
        (layer?.y ?? art.panY) + (dy * 100) / height,
      )
      changed()
      return true
    },
    remove() {
      const layer = art.layers[selected]
      if (!layer || !canMove(layer)) return false
      btn('cut').click()
      return true
    },
  })

  async function finish(isExport: boolean): Promise<void> {
    root.inert = true
    try {
      const file = await exportPng(
        art,
        images,
        title.value.trim() || (language() === 'en' ? 'My Wallpaper' : '我的壁纸'),
      )
      signal.throwIfAborted()
      if (isExport) {
        downloadPng(root.ownerDocument, file, file.name)
        notify('已导出 PNG：' + file.name)
        return
      }
      const entry = await saveProject(work, art, file, media, fonts)
      await work.accept([entry])
      notify('作品和图层已保存，可从「作品」中继续编辑')
    } catch {
      if (!signal.aborted)
        notify(isExport ? '导出失败，请重试' : '保存失败，请检查本地空间或尝试较小画幅', 'error')
    } finally {
      root.inert = false
    }
  }
  btn('export').onclick = () => {
    void finish(true)
  }
  btn('saveArt').onclick = () => {
    void finish(false)
  }
  const backButton = find(root, '#back', HTMLButtonElement)
  backButton.onclick = () => {
    guardUnsaved(
      language() === 'en'
        ? 'Your current changes have not been saved. Returning to the wallpaper library will discard them.'
        : '当前作品还有未保存的修改，返回壁纸库后将无法恢复。',
      () => {
        work.back()
      },
    )
  }
  bindStudioRail()
  bindStudioPages()
  setStudioPage('home')
  inspector = selected < 0 ? '样式' : '元素'
  updateView()
  updateState()
  display()
  canvas.focus({ preventScroll: true })
}
