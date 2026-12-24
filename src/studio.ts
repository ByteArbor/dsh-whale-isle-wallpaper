import type { Workspace } from './controls'
import { bindFields } from './controls'
import { find, icon } from './view'
import type { Art, Layer, Project } from './canvas'
import { newArt, makeLayer, draw, dimensions, hitTest, photoSize, positionPhoto } from './canvas'
import { linkedURL, readFile, readProject, updateLibrary } from './library'
import { inspect, maxBytes } from './media'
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
  letterTitle,
  basePanel,
  layerPanel,
  effectsPanel,
  motionPanel,
} from './studioView'

function projectData(raw: unknown): raw is Project {
  return (
    !!raw &&
    typeof raw === 'object' &&
    'files' in raw &&
    Array.isArray(raw.files) &&
    raw.files.every((f) => f instanceof Blob) &&
    'art' in raw &&
    !!raw.art &&
    typeof raw.art === 'object' &&
    'layers' in raw.art &&
    Array.isArray(raw.art.layers)
  )
}
async function captureVideo(file: Blob | string, signal: AbortSignal): Promise<Blob> {
  signal.throwIfAborted()
  const url = typeof file === 'string' ? file : URL.createObjectURL(file)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.src = url
  try {
    await new Promise<void>((resolve, reject) => {
      let timeout = 0
      const cleanup = (): void => {
        clearTimeout(timeout)
        video.removeEventListener('loadeddata', loaded)
        video.removeEventListener('error', failed)
        signal.removeEventListener('abort', cancelled)
      }
      const loaded = (): void => {
        cleanup()
        resolve()
      }
      const failed = (): void => {
        cleanup()
        reject(new Error('视频首帧读取失败'))
      }
      const cancelled = (): void => {
        cleanup()
        reject(new Error('工作台已关闭'))
      }
      timeout = window.setTimeout(failed, 20000)
      video.addEventListener('loadeddata', loaded, { once: true })
      video.addEventListener('error', failed, { once: true })
      signal.addEventListener('abort', cancelled, { once: true })
      video.load()
    })
    signal.throwIfAborted()
    if (!video.videoWidth || !video.videoHeight) throw new Error('视频首帧读取失败')
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('无法读取视频')
    ctx.drawImage(video, 0, 0)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((data) => {
        if (data) resolve(data)
        else reject(new Error('视频截帧失败'))
      })
    })
  } finally {
    video.pause()
    video.removeAttribute('src')
    video.load()
    if (typeof file !== 'string') URL.revokeObjectURL(url)
  }
}
function pack(art: Art, files: Blob[]): Project {
  const project: Project = { art: structuredClone(art), files: [] }
  const used = new Map<number, number>()
  function remap(index: number): number {
    const file = files[index]
    if (!file) return -1
    if (!used.has(index)) used.set(index, project.files.push(file) - 1)
    return used.get(index) ?? -1
  }
  project.art.photo = remap(art.photo)
  for (const layer of project.art.layers) layer.file = remap(layer.file)
  return project
}
async function png(art: Art, images: ImageBitmap[], title: string): Promise<File> {
  const canvas = document.createElement('canvas')
  draw(canvas, art, images, true)
  return await new Promise((resolve, reject) => {
    canvas.toBlob((data) => {
      if (data) resolve(new File([data], title + '.png', { type: 'image/png' }))
      else reject(new Error('图片生成失败'))
    })
  })
}
export async function studio(work: Workspace): Promise<void> {
  const { root, item, signal, db, notify } = work
  const language = (): 'zh' | 'en' =>
    root.closest('.wg-shell')?.getAttribute('lang') === 'en' ? 'en' : 'zh'
  root.classList.add('studio-workspace')
  root.innerHTML = studioLayout
  const fonts = new StudioFonts(root, signal)
  const sheet = find(root, '.studio-sheet')
  const selection = find(root, '.studio-selection')
  const board = find(root, '.board')
  const help = find(root, '#studioHelp', HTMLDialogElement)
  const fontFile = find(root, '#fontFile', HTMLInputElement)
  const thumbnails: string[] = []
  let inspector = '样式'
  let frameId = 0
  let isPlaying = false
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
  const files: Blob[] = []
  const images: ImageBitmap[] = []
  let art = newArt()
  let selected = -1
  let isPhoto = false
  let hits: ReturnType<typeof draw> = []
  let canvasZoom = 100
  let canvasPanX = 0
  let canvasPanY = 0
  let isSpaceHeld = false
  const past: Art[] = [],
    future: Art[] = []
  let before = structuredClone(art)
  signal.addEventListener(
    'abort',
    () => {
      root.classList.remove('studio-workspace')
      win.cancelAnimationFrame(frameId)
      images.forEach((img) => {
        img.close()
      })
    },
    { once: true },
  )
  async function addImage(file: Blob): Promise<number> {
    if (file.size > maxBytes || file.type === 'image/svg+xml') throw new Error('不支持该图片')
    const img = await createImageBitmap(file)
    if (signal.aborted) {
      img.close()
      signal.throwIfAborted()
    }
    const thumb = document.createElement('canvas')
    thumb.width = 88
    thumb.height = 60
    const scale = Math.max(88 / img.width, 60 / img.height)
    thumb
      .getContext('2d')
      ?.drawImage(
        img,
        (88 - img.width * scale) / 2,
        (60 - img.height * scale) / 2,
        img.width * scale,
        img.height * scale,
      )
    thumbnails.push(thumb.toDataURL('image/webp'))
    images.push(img)
    return files.push(file) - 1
  }
  root.inert = true
  try {
    title.value = translateText(item.name, language()) + (language() === 'en' ? ' · New' : ' · 新作')
    if (item.project) {
      const project = await readProject(db, item.id)
      if (!projectData(project)) throw new Error('工程缺失')
      for (const file of project.files) await addImage(file)
      if (project.fonts instanceof Map)
        for (const [name, file] of project.fonts) {
          try {
            await fonts.load(name, file)
          } catch {
            if (!signal.aborted) notify('部分字体载入失败，已使用系统回退字体', 'info')
          }
        }
      art = {
        ...newArt(),
        ...project.art,
        layers: project.art.layers.map((layer) => ({ ...makeLayer(layer.kind, layer.file), ...layer })),
      }
      // Older projects stored a focal point in the photo's unused margins.
      const photo = images[art.photo]
      if (photo && !Object.hasOwn(project.art, 'panX') && 'x' in art && 'y' in art) {
        const [width, height] = photoSize(art, photo)
        art.panX = ((100 - width) * (Number(art.x) - 50)) / 100
        art.panY = ((100 - height) * (Number(art.y) - 50)) / 100
      }
      title.value = translateText(item.name, language()) + (language() === 'en' ? ' · Copy' : ' · 副本')
      selected = art.layers.length - 1
    } else if (!item.isVideo) {
      const source = item.source ?? linkedURL(item.linked)
      const photo = source ? await (await fetch(source, { signal })).blob() : await readFile(db, item.id)
      art.photo = await addImage(photo)
      if (item.id === 'deepseek') {
        art.zoom = 112
        art.panX = 5
        art.particles = 0
        selected = art.layers.push(letterTitle()) - 1
      }
    } else {
      notify('正在读取视频首帧…', 'info')
      const source = item.source ?? linkedURL(item.linked)
      const frame = await captureVideo(source || (await readFile(db, item.id)), signal)
      art.photo = await addImage(frame)
      notify('已将视频首帧设为静态底图')
    }
  } catch {
    if (!signal.aborted) notify('无法读取原始素材，已打开空白画布', 'info')
  } finally {
    root.inert = false
  }
  if (signal.aborted) return

  before = structuredClone(art)
  const initial = JSON.stringify(art)
  const initialName = title.value
  function updateState(): void {
    const hasChanges = title.value !== initialName || JSON.stringify(art) !== initial
    const state = find(root, '#studioState')
    state.textContent = hasChanges ? '未保存' : item.project ? '已载入' : '新作品'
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
    btn('undo').disabled = !past.length
    btn('redo').disabled = !future.length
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
  btn('previewMotion').onclick = () => {
    preview(!isPlaying)
  }
  function commit(): void {
    if (JSON.stringify(art) === JSON.stringify(before)) return
    past.push(before)
    if (past.length > 60) past.shift()
    future.length = 0
    before = structuredClone(art)
    updateState()
    paint()
  }
  function history(from: Art[], to: Art[]): void {
    commit()
    const previous = from.pop()
    if (!previous) return
    to.push(art)
    art = previous
    before = structuredClone(art)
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
        (value) => {
          const filter = filters[Number(value)]
          if (!filter) return
          const [, exposure, saturation, contrast, hue, blur] = filter
          Object.assign(art, { exposure, saturation, contrast, hue, blur })
          changed()
        },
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
      control.checked = Boolean(Reflect.get(art, control.dataset.key ?? ''))
      control.onchange = () => {
        Reflect.set(art, control.dataset.key ?? '', control.checked)
        commit()
      }
    }
    paint()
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
  async function upload(file: File, replace: boolean, x = 50, y = 50): Promise<void> {
    try {
      const id = await addImage(file)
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
    } catch {
      if (!signal.aborted) notify('无法载入图片，请检查格式或大小', 'error')
    }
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
    history(past, future)
  }
  btn('redo').onclick = () => {
    history(future, past)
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

  btn('hintHelp').onclick = () => {
    btn('shortcuts').click()
  }
  btn('shortcuts').onclick = () => {
    help.showModal()
  }
  btn('closeHelp').onclick = () => {
    help.close()
  }
  const shortcuts: Record<string, string> = {
    s: 'saveArt',
    e: 'export',
    z: 'undo',
    y: 'redo',
    d: 'copy',
    '+': 'zoomIn',
    '=': 'zoomIn',
    '-': 'zoomOut',
    '0': 'zoomFit',
  }
  function setSpace(held: boolean): void {
    isSpaceHeld = held
    board.classList.toggle('is-panning', held)
  }
  root.addEventListener(
    'keydown',
    (event) => {
      if (event.isComposing || help.open) return
      if (event.key === 'Escape' && (fonts.close() || isPlaying)) {
        event.preventDefault()
        event.stopPropagation()
        if (isPlaying) preview(false)
        return
      }
      const key = event.key.toLowerCase()
      const command = event.ctrlKey || event.metaKey
      if (command && (key === 's' || key === 'e')) {
        event.preventDefault()
        if (!event.repeat) btn(key === 's' ? 'saveArt' : 'export').click()
        return
      }
      const target =
        event.target instanceof Element || event.target instanceof win.Element ? event.target : null
      if (target?.matches('textarea,input,select')) return
      if (command) {
        const action = key === 'z' && event.shiftKey ? 'redo' : shortcuts[key]
        if (key === ';') {
          event.preventDefault()
          find(root, '[data-key=guides]').click()
        } else if (action) {
          event.preventDefault()
          btn(action).click()
        }
        return
      }
      if (key === '?') {
        event.preventDefault()
        help.showModal()
        return
      }
      if (key === ' ' && !target?.matches('button')) {
        event.preventDefault()
        setSpace(true)
      }
      const layer = art.layers[selected]
      if (!canMove(layer)) return
      if (key.startsWith('arrow')) {
        event.preventDefault()
        if (isPlaying) preview(false)
        const [width, height] = dimensions(art)
        const step = event.shiftKey ? 10 : 1
        const dx = key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0
        const dy = key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0
        shift(
          layer,
          (layer?.x ?? art.panX) + (dx * 100) / width,
          (layer?.y ?? art.panY) + (dy * 100) / height,
        )
        changed()
      }
      if (layer && (key === 'delete' || key === 'backspace')) {
        event.preventDefault()
        btn('cut').click()
      }
    },
    { signal },
  )
  root.addEventListener(
    'keyup',
    (event) => {
      if (event.key === ' ') setSpace(false)
    },
    { signal },
  )
  win.addEventListener(
    'blur',
    () => {
      setSpace(false)
    },
    { signal },
  )
  async function finish(isExport: boolean): Promise<void> {
    root.inert = true
    try {
      const file = await png(art, images, title.value.trim() || (language() === 'en' ? 'My Wallpaper' : '我的壁纸'))
      signal.throwIfAborted()
      if (isExport) {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(file)
        link.download = file.name
        link.click()
        window.setTimeout(() => {
          URL.revokeObjectURL(link.href)
        }, 30000)
        notify('已导出 PNG：' + file.name)
        return
      }
      const entry = await inspect(file, signal)
      entry.project = true
      const project = pack(art, files)
      project.fonts = fonts.used(art.layers)
      await updateLibrary(db, entry, file, project)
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
  inspector = selected < 0 ? '样式' : '元素'
  updateView()
  updateState()
  display()
  canvas.focus({ preventScroll: true })
}
