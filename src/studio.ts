import type { Workspace } from './controls'
import { bindFields, field, fontControls, heading, range } from './controls'
import { find, button, icon } from './view'
import type { Art, Layer, Project } from './canvas'
import { newArt, makeLayer, draw, dimensions, hitTest } from './canvas'
import { linkedURL, readFile, readProject, updateLibrary } from './library'
import { inspect, maxBytes } from './media'

const tools = [
  ['文字', 'text'],
  ['图片', 'picture'],
  ['光晕', 'sun'],
  ['圆形', 'circle'],
  ['方块', 'square'],
  ['星形', 'star'],
  ['三角形', 'triangle'],
  ['菱形', 'diamond'],
] as const
const palettes = [
  ['深海', '#122950', '#3a8db7'],
  ['薄荷', '#006465', '#9ce5c1'],
  ['落日', '#933655', '#ffc588'],
  ['暮色', '#182453', '#a875b7'],
] as const
const basePanel = `<details class="studio-section" open><summary>背景与颜色</summary><div class="section-body">
 <div class="tools"><button class="soft" id="photo">更换底图</button><button class="soft" id="gradient">纯渐变</button></div>
 <div class="tools studio-presets" aria-label="渐变预设">${palettes.map(([name, from, to]) => `<button style="--palette:${from},${to}" data-palette="${name}">${name}</button>`).join('')}</div>
 <label class="field">渐变方式<select data-key="fill"><option value="linear">线性</option><option value="radial">径向</option><option value="solid">纯色</option></select></label>
 <div class="pair">${field('top', '起色')}${field('bottom', '终色')}</div>${range('angle', '角度', 0, 360, '°')}
 <label class="field studio-check"><input data-key="transparent" type="checkbox">透明底色（保留图片和星光）</label>
 <div class="photoOpts"><h4>底图调整</h4>${range('alpha', '不透明度', 0, 100, '%')}${range('zoom', '缩放', 50, 400, '%')}${range('x', '横向焦点', 0, 100, '%')}${range('y', '纵向焦点', 0, 100, '%')}${range('exposure', '亮度', 10, 200, '%')}${range('saturation', '饱和度', 0, 200, '%')}${range('contrast', '对比度', 0, 200, '%')}${range('hue', '色相', -180, 180, '°')}${range('blur', '柔焦', 0, 60, 'px')}</div></div></details>
<details class="studio-section"><summary>星光效果</summary><div class="section-body">${field('glow', '星光颜色')}${range('particles', '数量', 0, 500)}${range('starSize', '大小', 20, 300, '%')}${range('seed', '分布', 1, 100)}</div></details>`
function layerPanel(layer: Layer): string {
  const isText = layer.kind === '文字'
  const image = layer.kind === '图片'
  const shape = !image && !isText && layer.kind !== '光晕'
  const type = `<textarea maxlength="500" data-key="text" rows="3" aria-label="文字内容" placeholder="输入文字，按回车换行"></textarea>
    ${fontControls}${range('lineHeight', '行高', 90, 220, '%')}
    <label class="field">文字对齐<select data-key="align"><option value="left">左对齐</option><option value="center">居中</option><option value="right">右对齐</option></select></label>`
  const fill = `<label class="field">填充<select data-key="fill"><option value="solid">纯色</option><option value="linear">线性渐变</option><option value="radial">径向渐变</option></select></label>
    <div class="pair">${field('ink', '起色')}${field('end', '终色')}</div>${range('gradientAngle', '渐变角度', 0, 360, '°')}`
  return `${isText ? type : shape ? fill : image ? '' : field('ink', '光晕颜色')}
    ${layer.kind === '星形' ? range('points', '角数', 3, 12) : ''}
    ${layer.kind === '方块' ? range('corner', '圆角', 0, 50, '%') : ''}
    ${range('size', isText ? '字号' : '尺寸', 8, isText ? 400 : 2200, 'px')}
    ${isText ? '' : range('stretch', '纵向拉伸', 10, 300, '%')}
    ${image ? `<div class="pair">${field('flipX', '水平翻转', 'checkbox')}${field('flipY', '垂直翻转', 'checkbox')}</div>` : ''}
    <h3>位置与旋转</h3>
    ${range('x', '横坐标', 0, 100, '%')}${range('y', '纵坐标', 0, 100, '%')}${range('angle', '旋转', -180, 180, '°')}
    <h3>外观</h3>
    <label class="field">混合模式<select data-key="blend"><option value="source-over">正常</option><option value="multiply">正片叠底</option><option value="screen">滤色</option><option value="overlay">叠加</option><option value="soft-light">柔光</option><option value="difference">差值</option></select></label>
    ${range('opacity', '不透明度', 0, 100, '%')}${field('glowColor', '发光颜色')}${range('glow', '发光强度', 0, 100, 'px')}
    ${image ? '' : field('edge', '描边颜色') + range('stroke', '描边宽度', 0, 24, 'px')}`
}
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
  draw(canvas, art, images, -1, true)
  return await new Promise((resolve, reject) => {
    canvas.toBlob((data) => {
      if (data) resolve(new File([data], title + '.png', { type: 'image/png' }))
      else reject(new Error('图片生成失败'))
    })
  })
}
export async function studio(work: Workspace): Promise<void> {
  const { root, item, signal, db, notify } = work
  root.innerHTML =
    heading(
      '壁纸工作台',
      `<button class="soft" id="export">${icon('download')}导出 PNG</button><button class="primary" id="saveArt">另存并应用</button>`,
    ) +
    `
 <div class="studio-layout">
 <aside class="studio-tools">
  <div class="studio-add"><div class="studio-section-heading">添加图层</div>
   <div class="studio-add-grid">${tools.map(([name, symbol]) => `<button class="studio-add-button" data-add="${name}">${icon(symbol)}${name}</button>`).join('')}</div>
  </div>
  <div class="stack">
   <div class="studio-section-heading"><span>图层 <span class="studio-count" id="layerCount">0</span></span>
    <div class="layer-actions">${button('up', 'up', '上移')}${button('down', 'down', '下移')}${button('copy', 'copy', '复制')}${button('cut', 'remove', '删除')}</div>
   </div>
   <div id="layers"></div>
  </div>
  <div class="studio-alignment">
   <div class="studio-section-heading">对齐到画布</div>
   <div class="align-grid">${['左对齐', '水平居中', '右对齐', '顶对齐', '垂直居中', '底对齐'].map((label, i) => `<button data-align="${String(i)}" title="${label}" aria-label="${label}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${i % 3 === 1 ? 'M11 2h2v20h-2zM4 6h16v4H4zM7 14h10v4H7z' : 'M3 2h2v20H3zM7 6h14v4H7zM7 14h9v4H7z'}"/></svg></button>`).join('')}</div>
   <label class="studio-check"><input data-key="guides" type="checkbox">中心辅助线</label>
   <label class="studio-check" title="按住 Alt 可临时关闭吸附"><input data-key="snap" type="checkbox">吸附到 5% 网格</label>
  </div>
 </aside>
 <main class="desk studio-desk">
 <div class="studio-toolbar"><input id="title" type="text" aria-label="作品名称" placeholder="作品名称" maxlength="48"><label class="studio-size-label">画布<select id="format" aria-label="常用画布尺寸"><option value="1920x1080">1920 × 1080 · 16:9</option><option value="2560x1440">2560 × 1440 · 2K</option><option value="3840x2160">3840 × 2160 · 4K</option><option value="3440x1440">3440 × 1440 · 超宽</option><option value="1440x1440">1440 × 1440 · 方形</option><option value="1080x1920">1080 × 1920 · 手机</option><option value="custom">自定义</option></select></label><label class="studio-dimension">宽 <input id="width" type="number" min="500" max="3840" step="1" aria-label="画布宽度"> px</label><span class="studio-size-mark">×</span><label class="studio-dimension">高 <input id="height" type="number" min="500" max="3840" step="1" aria-label="画布高度"> px</label><label class="studio-check studio-lock"><input id="lockRatio" type="checkbox" checked><span>锁定比例</span></label></div>
 <div class="studio-canvas-area"><div class="board"><canvas tabindex="0" aria-label="壁纸画布。点击选择图层，拖动调整位置"></canvas></div><div class="studio-canvas-foot"><span id="canvasSummary"></span><span class="spacer"></span><button class="zoom-control" id="zoomOut" aria-label="缩小画布">−</button><output id="zoomValue">100%</output><button class="zoom-control" id="zoomIn" aria-label="放大画布">＋</button><button class="zoom-control" id="zoomFit">适应画布</button></div></div>
 <div class="studio-status"><span id="hint">拖动图层 · 空格平移 · Alt 自由移动</span><button id="undo" class="soft" title="Ctrl + Z">${icon('undo')}撤销</button><button id="redo" class="soft" title="Ctrl + Shift + Z">${icon('redo')}重做</button></div>
 </main>
 <aside class="studio-controls">
  <div class="studio-inspector-head">${icon('style')}<strong id="inspectorTitle">画布属性</strong><span class="spacer"></span><button class="studio-add-background" id="base">背景设置</button></div>
  <div id="props" class="studio-properties"></div>
 </aside>
 </div><input hidden id="bitmap" type="file" accept=".png,.webp,.jpg,.jpeg,.avif,.gif">`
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
    images.push(img)
    return files.push(file) - 1
  }
  root.inert = true
  try {
    title.value = item.name + ' · 新作'
    if (item.project) {
      const project = await readProject(db, item.id)
      if (!projectData(project)) throw new Error('工程缺失')
      for (const file of project.files) await addImage(file)
      art = {
        ...newArt(),
        ...project.art,
        layers: project.art.layers.map((layer) => ({ ...makeLayer(layer.kind, layer.file), ...layer })),
      }
      title.value = item.name + ' · 副本'
      selected = art.layers.length - 1
    } else if (!item.isVideo) {
      const source = item.source ?? linkedURL(item.linked)
      const photo = source ? await (await fetch(source, { signal })).blob() : await readFile(db, item.id)
      art.photo = await addImage(photo)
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
  function paint(): void {
    hits = draw(canvas, art, images, selected)
    canvas.style.transform = `translate(${String(canvasPanX)}px, ${String(canvasPanY)}px) scale(${String(canvasZoom / 100)})`
    zoomValue.value = String(canvasZoom) + '%'
    canvasSummary.textContent =
      art.size.split('x').join(' × ') + ' px' + (art.transparent ? ' · 透明 PNG' : '')
    btn('undo').disabled = !past.length
    btn('redo').disabled = !future.length
  }
  function commit(): void {
    if (JSON.stringify(art) === JSON.stringify(before)) return
    past.push(before)
    if (past.length > 60) past.shift()
    future.length = 0
    before = structuredClone(art)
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
    display()
  }
  function refreshNames(): void {
    const list = find(root, '#layers')
    list.replaceChildren()
    find(root, '#layerCount').textContent = String(art.layers.length)
    for (let i = art.layers.length - 1; i >= -1; i--) {
      const layer = art.layers[i]
      const row = document.createElement('div')
      const choose = document.createElement('button')
      choose.className = 'studio-layer-name'
      const symbol = tools.find(([name]) => name === layer?.kind)?.[1] ?? 'layers'
      choose.innerHTML = `<span class="studio-layer-icon">${icon(symbol)}</span>`
      choose.setAttribute('aria-pressed', String(selected === i))
      const label = document.createElement('span')
      label.className = 'studio-layer-label'
      label.textContent = layer
        ? layer.kind === '文字'
          ? layer.text.split('\n')[0] || '文字'
          : layer.kind
        : '背景'
      choose.append(label)
      if (layer?.hidden) choose.classList.add('is-hidden')
      choose.onclick = () => {
        selected = i
        display()
      }
      row.classList.toggle('is-selected', selected === i)
      row.append(choose)
      if (layer) {
        for (const key of ['locked', 'hidden'] as const) {
          const action = document.createElement('button')
          action.className = 'studio-layer-toggle'
          action.innerHTML =
            key === 'locked' ? icon(layer.locked ? 'lock' : 'unlock') : icon(layer.hidden ? 'hide' : 'eye')
          action.title =
            key === 'locked'
              ? layer.locked
                ? '解锁图层'
                : '锁定图层'
              : layer.hidden
                ? '显示图层'
                : '隐藏图层'
          action.setAttribute('aria-label', action.title)
          action.setAttribute('aria-pressed', String(layer[key]))
          action.onclick = () => {
            layer[key] = !layer[key]
            commit()
            display()
          }
          row.append(action)
        }
      }
      list.append(row)
    }
  }
  function display(): void {
    refreshNames()
    const layer = art.layers[selected]
    const editable = !!layer && !layer.locked
    btn('copy').disabled = !layer
    btn('cut').disabled = !editable
    btn('up').disabled = !editable || selected === art.layers.length - 1
    btn('down').disabled = !editable || selected < 1
    for (const node of root.querySelectorAll<HTMLButtonElement>('[data-align]'))
      node.disabled = !editable || layer.hidden
    find(root, '#inspectorTitle').textContent = layer
      ? layer.kind + (layer.locked ? ' · 已锁定' : '属性')
      : '画布属性'
    btn('base').hidden = !layer
    props.inert = !!layer?.locked
    format.value = art.size
    if (!format.value) format.value = 'custom'
    const [width, height] = art.size.split('x')
    widthInput.value = width ?? ''
    heightInput.value = height ?? ''
    props.innerHTML = layer ? layerPanel(layer) : basePanel
    if (!layer) {
      btn('photo').onclick = () => {
        isPhoto = true
        bitmap.click()
      }
      btn('gradient').onclick = () => {
        art.photo = -1
        art.transparent = false
        commit()
        display()
      }
      find(props, '.photoOpts').hidden = art.photo < 0
      for (const palette of root.querySelectorAll<HTMLButtonElement>('[data-palette]'))
        palette.onclick = () => {
          const colors = palettes.find(([name]) => name === palette.dataset.palette)
          if (!colors) return
          art.top = colors[1]
          art.bottom = colors[2]
          art.transparent = false
          if (art.fill === 'solid') art.fill = 'linear'
          art.photo = -1
          commit()
          display()
        }
    }
    bindFields(props, layer ?? art, (key) => {
      if (key === 'text') refreshNames()
      paint()
    })
    props.onchange = commit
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
  canvas.ondblclick = () => {
    selected = -1
    display()
  }
  function add(layer: Layer): void {
    selected = art.layers.push(layer) - 1
    commit()
    display()
    find(root, '.studio-controls').scrollTop = 0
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
  async function upload(file: File): Promise<void> {
    const shouldReplace = isPhoto
    try {
      const id = await addImage(file)
      if (shouldReplace) {
        art.photo = id
        selected = -1
        commit()
        display()
      } else add(makeLayer('图片', id))
    } catch {
      if (!signal.aborted) notify('无法载入图片，请检查格式或大小', 'error')
    }
  }
  bitmap.onchange = () => {
    const file = bitmap.files?.[0]
    if (file) void upload(file)
    bitmap.value = ''
  }
  for (const node of root.querySelectorAll<HTMLElement>('[data-add]'))
    node.onclick = () => {
      const kind = node.dataset.add ?? '文字'
      if (kind === '图片') {
        isPhoto = false
        bitmap.click()
      } else add(makeLayer(kind))
    }
  btn('undo').onclick = () => {
    history(past, future)
  }
  btn('redo').onclick = () => {
    history(future, past)
  }
  btn('base').onclick = () => {
    selected = -1
    display()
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
    selected--
    commit()
    display()
  }
  function setCanvasSize(width: number, height: number): void {
    art.size = String(width) + 'x' + String(height)
    display()
    commit()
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
    canvasZoom = Math.max(25, Math.min(200, value))
    paint()
  }
  btn('zoomOut').onclick = () => {
    setZoom(canvasZoom - 10)
  }
  btn('zoomIn').onclick = () => {
    setZoom(canvasZoom + 10)
  }
  btn('zoomFit').onclick = () => {
    canvasZoom = 100
    canvasPanX = 0
    canvasPanY = 0
    paint()
  }
  find(root, '.board').addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      setZoom(canvasZoom + (event.deltaY < 0 ? 10 : -10))
    },
    { passive: false },
  )
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 && e.button !== 1) return
    if (isSpaceHeld || e.button === 1) {
      const startX = e.clientX
      const startY = e.clientY
      const originX = canvasPanX
      const originY = canvasPanY
      canvas.setPointerCapture(e.pointerId)
      canvas.onpointermove = (ev) => {
        canvasPanX = originX + ev.clientX - startX
        canvasPanY = originY + ev.clientY - startY
        paint()
      }
      canvas.onlostpointercapture = () => {
        canvas.onpointermove = null
      }
      return
    }
    const rect = canvas.getBoundingClientRect()
    selected = hitTest(
      hits,
      ((e.clientX - rect.left) * canvas.width) / rect.width,
      ((e.clientY - rect.top) * canvas.height) / rect.height,
    )
    display()
    const layer = art.layers[selected]
    if (!layer) return
    const { x, y } = layer
    canvas.setPointerCapture(e.pointerId)
    canvas.onpointermove = (ev) => {
      const clamp = (v: number): number => Math.max(0, Math.min(100, Math.round(v * 10) / 10))
      const nextX = clamp(x + ((ev.clientX - e.clientX) * 100) / rect.width)
      const nextY = clamp(y + ((ev.clientY - e.clientY) * 100) / rect.height)
      layer.x = art.snap && !ev.altKey ? clamp(Math.round(nextX / 5) * 5) : nextX
      layer.y = art.snap && !ev.altKey ? clamp(Math.round(nextY / 5) * 5) : nextY
      paint()
    }
    canvas.onlostpointercapture = () => {
      canvas.onpointermove = null
      commit()
      display()
    }
  }
  root.addEventListener(
    'keydown',
    (e) => {
      if (
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return
      if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault()
        btn(e.shiftKey || e.key === 'y' ? 'redo' : 'undo').click()
        return
      }
      if (e.key === ' ' && !e.repeat) {
        isSpaceHeld = true
        e.preventDefault()
      }
      const layer = art.layers[selected]
      if (layer?.locked) return
      if (layer && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault()
        const step = e.shiftKey ? 5 : 0.5
        if (e.key === 'ArrowLeft') layer.x = Math.max(0, layer.x - step)
        if (e.key === 'ArrowRight') layer.x = Math.min(100, layer.x + step)
        if (e.key === 'ArrowUp') layer.y = Math.max(0, layer.y - step)
        if (e.key === 'ArrowDown') layer.y = Math.min(100, layer.y + step)
        commit()
        display()
      }
      if (layer && ['Delete', 'Backspace'].includes(e.key)) {
        e.preventDefault()
        art.layers.splice(selected, 1)
        selected = -1
        commit()
        display()
      }
    },
    { signal },
  )
  root.addEventListener(
    'keyup',
    (e) => {
      if (e.key === ' ') isSpaceHeld = false
    },
    { signal },
  )
  async function finish(isExport: boolean): Promise<void> {
    root.inert = true
    try {
      const file = await png(art, images, title.value.trim() || '我的壁纸')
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
      await updateLibrary(db, entry, file, pack(art, files))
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
  display()
}
