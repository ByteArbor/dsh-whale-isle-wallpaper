import { fontName } from './controls'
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
  spacing: number
  glow: number
  file: number
  hidden: boolean
  stroke: number
  edge: string
  end: string
  gradientAngle: number
  hasGradient: boolean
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
    text: '漫游星海',
    ink: '#ffffff',
    font: 'Microsoft YaHei UI',
    weight: 6,
    italic: false,
    spacing: 8,
    glow: kind === '光晕' ? 64 : 0,
    hidden: false,
    stroke: 0,
    edge: '#29365a',
    end: '#7dd3fc',
    gradientAngle: 135,
    hasGradient: false,
    glowColor: '#fff2c2',
    blend: 'source-over',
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
  x: number
  y: number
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
}
export interface Project {
  art: Art
  files: Blob[]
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
    x: 50,
    y: 50,
    exposure: 100,
    saturation: 100,
    blur: 0,
    alpha: 100,
    particles: 65,
    glow: '#fff7db',
    transparent: false,
    guides: false,
    snap: true,
    layers: [],
  }
}
export function dimensions(art: Art): [number, number] {
  const [w, h] = art.size.split('x').map(Number)
  if (!w || !h || w > 3840 || h > 3840 || w < 500 || h < 500) throw new Error('画幅不受支持')
  return [w, h]
}
function drawBase(
  ctx: CanvasRenderingContext2D,
  art: Art,
  img: ImageBitmap | undefined,
  w: number,
  h: number,
  scale: number,
): void {
  if (!art.transparent) {
    const theta = (art.angle * Math.PI) / 180
    const c = Math.cos(theta),
      s = Math.sin(theta)
    const span = (Math.abs(c * w) + Math.abs(s * h)) / 2
    const g = ctx.createLinearGradient(w / 2 - c * span, h / 2 - s * span, w / 2 + c * span, h / 2 + s * span)
    g.addColorStop(0, art.top)
    g.addColorStop(1, art.bottom)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }
  if (img) {
    const f = (Math.max(w / img.width, h / img.height) * art.zoom) / 100
    const width = img.width * f,
      height = img.height * f
    ctx.save()
    ctx.filter = `brightness(${String(art.exposure)}%) saturate(${String(art.saturation)}%) blur(${String(art.blur * scale)}px)`
    ctx.globalAlpha = art.alpha / 100
    ctx.drawImage(img, ((w - width) * art.x) / 100, ((h - height) * art.y) / 100, width, height)
    ctx.restore()
  }
  ctx.save()
  ctx.fillStyle = art.glow
  ctx.shadowColor = art.glow
  ctx.shadowBlur = 10 * scale
  for (let i = 1; i <= art.particles; i++) {
    const x = w * (Math.sin(17 * i) * 0.47 + 0.5),
      y = h * ((i * 13.8131) % 1)
    ctx.globalAlpha = 0.3 + (i % 7) / 12
    ctx.beginPath()
    ctx.arc(x, y, 0.85 + (i % 5) * 0.46, 0, 2 * Math.PI)
    ctx.fill()
    if (i % 6 === 0) {
      ctx.fillRect(x - 9, y - 0.65, 18, 1.3)
      ctx.fillRect(x - 0.65, y - 9, 1.3, 18)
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
  const theta = (layer.gradientAngle * Math.PI) / 180
  const distance = (Math.abs(Math.cos(theta)) + Math.abs(Math.sin(theta))) * n / 2
  const gradient = ctx.createLinearGradient(-Math.cos(theta) * distance, -Math.sin(theta) * distance, Math.cos(theta) * distance, Math.sin(theta) * distance)
  gradient.addColorStop(0, layer.ink)
  gradient.addColorStop(1, layer.end)
  ctx.fillStyle = layer.hasGradient ? gradient : layer.ink
  ctx.shadowColor = layer.glowColor
  ctx.shadowBlur = (layer.glow * ctx.canvas.width) / 1600
  ctx.strokeStyle = layer.edge
  ctx.lineWidth = layer.stroke
  if (layer.kind === '文字') {
    ctx.font = `${layer.italic ? 'italic ' : ''}${String(layer.weight * 100)} ${String(n)}px ${fontName(layer.font)}`
    ctx.letterSpacing = String(layer.spacing) + 'px'
    ctx.textAlign =
      layer.align === 'left' ? 'left' : layer.align === 'right' ? 'right' : 'center'
    ctx.textBaseline = 'middle'
    const lines = layer.text.split('\n')
    let width = n
    for (const line of lines) {
      width = Math.max(width, ctx.measureText(line).width)
    }
    const anchor = ctx.textAlign === 'left' ? -width / 2 : ctx.textAlign === 'right' ? width / 2 : 0
    for (const [index, line] of lines.entries()) {
      const y = (index - (lines.length - 1) / 2) * n * (layer.lineHeight / 100)
      if (layer.stroke) ctx.strokeText(line, anchor, y)
      ctx.fillText(line, anchor, y)
    }
    return [width, lines.length * n * (layer.lineHeight / 100)]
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
    ctx.globalCompositeOperation = 'screen'
  }
  ctx.beginPath()
  if (layer.kind === '方块') ctx.roundRect(-n / 2, -n / 2, n, n, n / 9)
  else ctx.arc(0, 0, n / 2, 0, Math.PI * 2)
  ctx.fill()
  if (layer.stroke) ctx.stroke()
  return [n, n]
}
export function draw(
  canvas: HTMLCanvasElement,
  art: Art,
  images: ImageBitmap[],
  selected = -1,
  isFinal = false,
): Hit[] {
  const [width, height] = dimensions(art)
  const scale = isFinal ? 1 : Math.min(1, 1440 / Math.max(width, height))
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('画布不可用')
  const factor = Math.min(canvas.width, canvas.height) / 900
  const w = canvas.width / factor,
    h = canvas.height / factor
  ctx.scale(factor, factor)
  drawBase(ctx, art, images[art.photo], w, h, factor)
  const hits: Hit[] = []
  for (const [i, layer] of art.layers.entries()) {
    if (layer.hidden) continue
    ctx.save()
    ctx.globalCompositeOperation = compositeMode(layer.blend)
    ctx.translate((w * layer.x) / 100, (h * layer.y) / 100)
    ctx.rotate((layer.angle * Math.PI) / 180)
    ctx.scale(layer.flipX ? -1 : 1, layer.flipY ? -1 : 1)
    const [lw, lh] = drawLayer(ctx, layer, images[layer.file])
    hits.unshift({ index: i, matrix: ctx.getTransform().inverse(), width: lw, height: lh })
    ctx.restore()
    if (i === selected && !isFinal) {
      ctx.save()
      ctx.translate((w * layer.x) / 100, (h * layer.y) / 100)
      ctx.rotate((layer.angle * Math.PI) / 180)
      ctx.lineWidth = 2
      ctx.strokeStyle = '#ffffffca'
      ctx.setLineDash([10, 6])
      ctx.strokeRect(-lw / 2 - 10, -lh / 2 - 10, lw + 20, lh + 20)
      ctx.restore()
    }
  }
  if (art.guides && !isFinal) {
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
