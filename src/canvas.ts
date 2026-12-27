import { fontName } from './theme/fonts'
export interface Layer {
  kind: string
  x: number
  y: number
  size: number
  angle: number
  opacity: number
  text: string
  ink: string
  font: string
  weight: number
  italic: boolean
  underline: boolean
  strike: boolean
  uppercase: boolean
  shadow: boolean
  backdrop: boolean
  spacing: number
  glow: number
  file: number
  hidden: boolean
  stroke: number
  edge: string
  end: string
  gradientAngle: number
  fill: string
  corner: number
  points: number
  stretch: number
  locked: boolean
  glowColor: string
  blend: string
  flipX: boolean
  flipY: boolean
  align: string
  lineHeight: number
}
export function makeLayer(kind: string, file = -1): Layer {
  return {
    kind,
    file,
    x: 50,
    y: 50,
    size: kind === '文字' ? 84 : kind === '图片' ? 420 : 240,
    angle: 0,
    opacity: 100,
    text: '星海来信',
    ink: '#ffffff',
    font: 'Microsoft YaHei UI',
    weight: 6,
    italic: false,
    underline: false,
    strike: false,
    uppercase: false,
    shadow: false,
    backdrop: false,
    spacing: 8,
    glow: kind === '光晕' ? 64 : 0,
    hidden: false,
    stroke: 0,
    edge: '#29365a',
    end: '#7dd3fc',
    gradientAngle: 135,
    fill: kind === '渐变' ? 'linear' : 'solid',
    corner: kind === '渐变' ? 0 : 11,
    points: 5,
    stretch: 100,
    locked: false,
    glowColor: '#fff2c2',
    blend: kind === '光晕' ? 'screen' : 'source-over',
    flipX: false,
    flipY: false,
    align: 'center',
    lineHeight: 130,
  }
}
export interface Art {
  size: string
  photo: number
  top: string
  bottom: string
  angle: number
  zoom: number
  panX: number
  panY: number
  keepCover: boolean
  hideBase: boolean
  lockBase: boolean
  motion: string
  duration: number
  amplitude: number
  exposure: number
  saturation: number
  blur: number
  alpha: number
  particles: number
  glow: string
  layers: Layer[]
  transparent: boolean
  guides: boolean
  snap: boolean
  fill: string
  contrast: number
  hue: number
  starSize: number
  seed: number
  grain: number
  leak: number
  aberration: number
  halo: number
}
export interface Project {
  art: Art
  files: Blob[]
  fonts?: Map<string, Blob>
}
interface Hit {
  index: number
  matrix: DOMMatrix
  width: number
  height: number
}
function compositeMode(value: string): GlobalCompositeOperation {
  switch (value) {
    case 'multiply':
    case 'screen':
    case 'overlay':
    case 'soft-light':
    case 'difference':
      return value
    default:
      return 'source-over'
  }
}
export function newArt(): Art {
  return {
    size: '2560x1440',
    photo: -1,
    top: '#182453',
    bottom: '#a875b7',
    angle: 90,
    zoom: 100,
    panX: 0,
    panY: 0,
    keepCover: false,
    hideBase: false,
    lockBase: false,
    motion: '漂浮',
    duration: 6,
    amplitude: 30,
    exposure: 100,
    saturation: 100,
    blur: 0,
    alpha: 100,
    particles: 65,
    glow: '#fff7db',
    transparent: false,
    guides: false,
    snap: true,
    fill: 'linear',
    contrast: 100,
    hue: 0,
    starSize: 100,
    seed: 1,
    grain: 30,
    leak: 20,
    aberration: 40,
    halo: 60,
    layers: [],
  }
}
export function dimensions(art: Art): [number, number] {
  const [w, h] = art.size.split('x').map(Number)
  if (!w || !h || w > 3840 || h > 3840 || w < 500 || h < 500) throw new Error('画幅不受支持')
  return [w, h]
}
// Pan is measured in canvas percentages, independent of preview scale and photo aspect.
export function photoSize(art: Art, img: ImageBitmap): [number, number] {
  const [width, height] = dimensions(art)
  const scale = Math.max(width / img.width, height / img.height) * art.zoom
  return [(img.width * scale) / width, (img.height * scale) / height]
}
export function positionPhoto(art: Art, img: ImageBitmap, x: number, y: number): void {
  if (art.keepCover) art.zoom = Math.max(100, art.zoom)
  const [width, height] = photoSize(art, img)
  const bound = (value: number, span: number): number => {
    const limit = art.keepCover ? Math.max(0, (span - 100) / 2) : Math.min(100, (span + 90) / 2)
    return Math.min(limit, Math.max(-limit, value))
  }
  art.panX = bound(x, width)
  art.panY = bound(y, height)
}

function drawBase(
  ctx: CanvasRenderingContext2D,
  art: Art,
  img: ImageBitmap | undefined,
  w: number,
  h: number,
  scale: number,
  phase: number | undefined,
): void {
  if (!art.transparent) {
    const theta = (art.angle * Math.PI) / 180
    const c = Math.cos(theta),
      s = Math.sin(theta)
    const span = (Math.abs(c * w) + Math.abs(s * h)) / 2
    const g =
      art.fill === 'radial'
        ? ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2)
        : ctx.createLinearGradient(w / 2 - c * span, h / 2 - s * span, w / 2 + c * span, h / 2 + s * span)
    g.addColorStop(0, art.top)
    g.addColorStop(1, art.bottom)
    ctx.fillStyle = art.fill === 'solid' ? art.top : g
    ctx.fillRect(0, 0, w, h)
  }
  if (img) {
    const [widthPercent, heightPercent] = photoSize(art, img)
    const pulse =
      phase !== undefined && art.motion === '推进' ? ((1 - Math.cos(phase)) * art.amplitude) / 1000 : 0
    const width = (w * widthPercent * (1 + pulse)) / 100
    const height = (h * heightPercent * (1 + pulse)) / 100
    const imageX = (w - width) / 2 + (w * art.panX) / 100
    const imageY = (h - height) / 2 + (h * art.panY) / 100
    ctx.save()
    if (art.exposure !== 100 || art.contrast !== 100 || art.hue || art.saturation !== 100 || art.blur)
      ctx.filter = `brightness(${String(art.exposure)}%) contrast(${String(art.contrast)}%) hue-rotate(${String(art.hue)}deg) saturate(${String(art.saturation)}%) blur(${String(art.blur * scale)}px)`
    ctx.globalAlpha = art.alpha / 100
    ctx.drawImage(img, imageX, imageY, width, height)
    if (art.aberration > 0) {
      // A soft twin exposure fringes the image edges, giving a chromatic-glass feel.
      const offset = (w * 0.006 * art.aberration) / 100
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      ctx.globalAlpha = (art.alpha / 100) * (art.aberration / 100) * 0.32
      ctx.drawImage(img, imageX - offset, imageY, width, height)
      ctx.drawImage(img, imageX + offset, imageY, width, height)
      ctx.restore()
    }
    ctx.restore()
  }
  if (art.leak > 0) {
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    const leak = ctx.createLinearGradient(0, h, w, 0)
    leak.addColorStop(0, `rgba(255, 174, 102, ${String((art.leak / 100) * 0.34)})`)
    leak.addColorStop(0.48, 'rgba(255, 174, 102, 0)')
    leak.addColorStop(1, `rgba(255, 112, 164, ${String((art.leak / 100) * 0.22)})`)
    ctx.fillStyle = leak
    ctx.fillRect(0, 0, w, h)
    ctx.restore()
  }
  if (art.halo > 0) {
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    const halo = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.hypot(w, h) * 0.5)
    halo.addColorStop(0, `rgba(255, 255, 255, ${String((art.halo / 100) * 0.2)})`)
    halo.addColorStop(0.56, `rgba(140, 200, 255, ${String((art.halo / 100) * 0.07)})`)
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, w, h)
    ctx.restore()
  }
  if (art.grain > 0) {
    ctx.save()
    ctx.fillStyle = '#ffffff'
    const dots = Math.round(art.grain * 2.4)
    const random = (seed: number): number => {
      const value = Math.sin(seed * 12.9898 + art.seed * 7.233) * 43758.5453
      return value - Math.floor(value)
    }
    for (let i = 0; i < dots; i++) {
      ctx.globalAlpha = (0.03 + random(i * 1.71 + 3) * 0.08) * (art.grain / 100)
      const size = Math.max(0.8, w / 1100)
      ctx.fillRect(random(i * 2.39 + 1) * w, random(i * 3.17 + 2) * h, size, size)
    }
    ctx.restore()
  }
  ctx.save()
  ctx.fillStyle = art.glow
  ctx.shadowColor = art.glow
  ctx.shadowBlur = 10 * scale
  const r = art.starSize / 100
  const particles = art.particles || (phase !== undefined && art.motion === '闪烁' ? 80 : 0)
  for (let i = 1; i <= particles; i++) {
    const x = w * (Math.sin(17 * i + art.seed - 1) * 0.47 + 0.5),
      y = h * ((i * (13.8131 + (art.seed - 1) * 0.0473)) % 1)
    ctx.globalAlpha = 0.3 + (i % 7) / 12
    if (phase !== undefined && art.motion === '闪烁')
      ctx.globalAlpha *= 1 - ((1 - Math.cos(phase + i)) * art.amplitude) / 200
    ctx.beginPath()
    ctx.arc(x, y, (0.85 + (i % 5) * 0.46) * r, 0, 2 * Math.PI)
    ctx.fill()
    if (i % 6 === 0) {
      ctx.fillRect(x - 9 * r, y - 0.65 * r, 18 * r, 1.3 * r)
      ctx.fillRect(x - 0.65 * r, y - 9 * r, 1.3 * r, 18 * r)
    }
  }
  ctx.restore()
}
function drawLayer(
  ctx: CanvasRenderingContext2D,
  layer: Layer,
  img: ImageBitmap | undefined,
): [number, number] {
  const n = layer.size
  ctx.globalAlpha = layer.opacity / 100
  ctx.fillStyle = layer.ink
  if (layer.fill !== 'solid') {
    const theta = (layer.gradientAngle * Math.PI) / 180
    const c = Math.cos(theta),
      s = Math.sin(theta)
    const distance = ((Math.abs(c) + Math.abs(s)) * n) / 2
    const gradient =
      layer.fill === 'radial'
        ? ctx.createRadialGradient(0, 0, 0, 0, 0, n / 2)
        : ctx.createLinearGradient(-c * distance, -s * distance, c * distance, s * distance)
    gradient.addColorStop(0, layer.ink)
    if (layer.fill === 'texture') {
      for (let i = 1; i < 12; i++) gradient.addColorStop(i / 12, i % 2 ? layer.end : layer.ink)
    }
    gradient.addColorStop(1, layer.end)
    ctx.fillStyle = gradient
  }
  ctx.shadowColor = layer.glowColor
  ctx.shadowBlur = (layer.glow * ctx.canvas.width) / 1600
  ctx.strokeStyle = layer.edge
  ctx.lineWidth = layer.stroke
  if (layer.kind === '文字') {
    ctx.font = `${layer.italic ? 'italic ' : ''}${String(layer.weight * 100)} ${String(n)}px ${fontName(layer.font)}`
    ctx.letterSpacing = String(layer.spacing) + 'px'
    ctx.textAlign = layer.align === 'left' ? 'left' : layer.align === 'right' ? 'right' : 'center'
    ctx.textBaseline = 'middle'
    const lines = (layer.uppercase ? layer.text.toUpperCase() : layer.text).split('\n')
    let width = n
    for (const line of lines) {
      width = Math.max(width, ctx.measureText(line).width)
    }
    const anchor = ctx.textAlign === 'left' ? -width / 2 : ctx.textAlign === 'right' ? width / 2 : 0
    const height = lines.length * n * (layer.lineHeight / 100)
    if (layer.backdrop) {
      ctx.save()
      ctx.shadowBlur = 0
      ctx.fillStyle = 'rgba(3, 11, 26, .62)'
      ctx.beginPath()
      ctx.roundRect(-width / 2 - n * 0.25, -height / 2, width + n * 0.5, height, n * 0.15)
      ctx.fill()
      ctx.restore()
    }
    for (const [index, line] of lines.entries()) {
      const y = (index - (lines.length - 1) / 2) * n * (layer.lineHeight / 100)
      if (layer.shadow) {
        ctx.save()
        ctx.shadowBlur = 0
        ctx.fillStyle = '#030917ba'
        ctx.fillText(line, anchor + n * 0.06, y + n * 0.09)
        ctx.restore()
      }
      if (layer.stroke) ctx.strokeText(line, anchor, y)
      ctx.fillText(line, anchor, y)
      const length = ctx.measureText(line).width
      const left = anchor - (layer.align === 'right' ? length : layer.align === 'center' ? length / 2 : 0)
      if (layer.underline) ctx.fillRect(left, y + n * 0.55, length, n * 0.055)
      if (layer.strike) ctx.fillRect(left, y, length, n * 0.055)
    }
    return [width, height]
  }
  if (img && layer.kind === '图片') {
    const height = (n * img.height) / img.width
    ctx.drawImage(img, -n / 2, -height / 2, n, height)
    return [n, height]
  }
  if (layer.kind === '光晕') {
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, n / 2)
    grad.addColorStop(0, layer.ink)
    grad.addColorStop(1, layer.ink + '00')
    ctx.fillStyle = grad
  }
  ctx.beginPath()
  if (layer.kind === '爱心') {
    ctx.moveTo(0, n * 0.44)
    ctx.bezierCurveTo(-n * 1.05, -n * 0.22, -n * 0.2, -n * 0.73, 0, -n * 0.24)
    ctx.bezierCurveTo(n * 0.2, -n * 0.73, n * 1.05, -n * 0.22, 0, n * 0.44)
    ctx.closePath()
  } else if (layer.kind === '星芒') {
    ctx.moveTo(0, -n / 2)
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2
      ctx.quadraticCurveTo(0, 0, (Math.cos(angle) * n) / 2, (Math.sin(angle) * n) / 2)
    }
  } else if (layer.kind === '线条' || layer.kind === '波浪') {
    const wave = layer.kind === '波浪' ? n / 12 : 0
    const thickness = Math.max(2, n / 45)
    for (const side of [1, -1]) {
      for (let i = -60; i <= 60; i++) {
        const t = (side * i) / 60
        ctx.lineTo((n * t) / 2, wave * Math.sin(t * 2 * Math.PI) + (side * thickness) / 2)
      }
    }
    ctx.closePath()
    ctx.fill()
    if (layer.stroke) ctx.stroke()
    return [n, wave * 2 + thickness]
  } else if (layer.kind === '方块' || layer.kind === '渐变')
    ctx.roundRect(-n / 2, -n / 2, n, n, (n * layer.corner) / 100)
  else if (layer.kind === '星形' || layer.kind === '三角形' || layer.kind === '菱形') {
    const count = layer.kind === '星形' ? layer.points * 2 : layer.kind === '菱形' ? 4 : 3
    for (let i = 0; i < count; i++) {
      const radius = n * (layer.kind === '星形' && i % 2 ? 0.23 : 0.5)
      const theta = (2 * i * Math.PI) / count - Math.PI / 2
      const x = Math.cos(theta) * radius
      const y = Math.sin(theta) * radius
      if (!i) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
  } else ctx.arc(0, 0, n / 2, 0, Math.PI * 2)
  ctx.fill()
  if (layer.stroke) ctx.stroke()
  return [n, n]
}
export function draw(
  canvas: HTMLCanvasElement,
  art: Art,
  images: ImageBitmap[],
  isFinal = false,
  phase?: number,
): Hit[] {
  const [width, height] = dimensions(art)
  const scale = isFinal ? 1 : Math.min(1, 1440 / Math.max(width, height))
  const pixelWidth = Math.round(width * scale)
  const pixelHeight = Math.round(height * scale)
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('画布不可用')
  const factor = Math.min(canvas.width, canvas.height) / 900
  const w = canvas.width / factor,
    h = canvas.height / factor
  ctx.setTransform(factor, 0, 0, factor, 0, 0)
  ctx.clearRect(0, 0, w, h)
  if (!art.hideBase) drawBase(ctx, art, images[art.photo], w, h, factor, phase)
  const hits: Hit[] = []
  for (const [i, layer] of art.layers.entries()) {
    if (layer.hidden) continue
    ctx.save()
    ctx.globalCompositeOperation = compositeMode(layer.blend)
    ctx.translate((w * layer.x) / 100, (h * layer.y) / 100)
    if (phase !== undefined) {
      const change = Math.sin(phase + i) * art.amplitude
      if (art.motion === '漂浮') ctx.translate(0, change)
      if (art.motion === '呼吸') ctx.scale(1 + change / 500, 1 + change / 500)
      if (art.motion === '摇曳') ctx.rotate(change / 500)
    }
    ctx.rotate((layer.angle * Math.PI) / 180)
    ctx.scale(layer.flipX ? -1 : 1, ((layer.flipY ? -1 : 1) * layer.stretch) / 100)
    const [lw, lh] = drawLayer(ctx, layer, images[layer.file])
    hits.unshift({ index: i, matrix: ctx.getTransform().inverse(), width: lw, height: lh })
    ctx.restore()
  }
  if (art.guides && !isFinal && phase === undefined) {
    ctx.save()
    ctx.strokeStyle = 'rgba(211, 239, 255, 0.34)'
    ctx.lineWidth = Math.max(0.75, 1.1 / factor)
    ctx.setLineDash([5 / factor, 6 / factor])
    ctx.beginPath()
    ctx.moveTo(w / 2, 0)
    ctx.lineTo(w / 2, h)
    ctx.moveTo(0, h / 2)
    ctx.lineTo(w, h / 2)
    ctx.stroke()
    ctx.restore()
  }
  return hits
}
export function hitTest(hits: Hit[], x: number, y: number): number {
  const hit = hits.find((entry) => {
    const local = entry.matrix.transformPoint({ x, y })
    return Math.abs(local.x) < entry.width / 2 + 10 && Math.abs(local.y) < entry.height / 2 + 10
  })
  return hit?.index ?? -1
}
