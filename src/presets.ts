import { glass } from './skin'
import { lights, storage } from './theme'
import type { Wallpaper } from './library'
export interface Preset {
  name: string
  id: string
}
function property(o: unknown, k: string): unknown {
  if (!o || typeof o !== 'object') return
  return Reflect.get(o, k)
}
function text(o: unknown, k: string): string {
  const value = property(o, k)
  return typeof value === 'string' ? value : ''
}
async function get(path: string, signal: AbortSignal): Promise<unknown> {
  const res = await fetch(new URL('wallpaper-engine/glass-presets' + path, document.baseURI), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(4500)]),
    redirect: 'error',
  })
  if (res.ok) return await res.json()
  return null
}
export async function remotePresets(signal: AbortSignal): Promise<Preset[]> {
  const value = property(await get('', signal), 'presets')
  if (!Array.isArray(value)) return []
  return value
    .filter((row) => !property(row, 'broken'))
    .map((row) => ({ id: text(row, 'id'), name: text(row, 'name') }))
    .filter((p) => p.name && /^[\w-]{1,130}$/.test(p.id))
}
const hex = /^#[a-f\d]{6}$/i
export async function loadPreset(id: string, signal: AbortSignal): Promise<unknown> {
  if (!id || !/^[\w-]{1,130}$/.test(id)) return null
  const body = await get('/' + id, signal)
  return property(body, 'values')
}
async function average(item: Wallpaper): Promise<string> {
  const img = new Image()
  img.src = item.thumbnail
  await img.decode()
  const ctx = document.createElement('canvas').getContext('2d')
  if (!ctx) return '#94cdf4'
  ctx.drawImage(img, 0, 0, 1, 1)
  return (
    '#' +
    [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('')
  )
}
export async function styleFor(
  item: Wallpaper,
  scheme: string,
  values: unknown,
  choice: string,
): Promise<string> {
  const accent = hex.test(scheme) && scheme !== '#000000' ? scheme : await average(item)
  const palette = property(values, 'glassColor')
  const color =
    typeof palette === 'string'
      ? palette
      : text(palette, text(values, 'glassScheme') === 'dark' ? 'dark' : 'light')
  const channels = (accent.match(/[\da-f]{2}/gi) ?? []).map((v) => parseInt(v, 16))
  const luma = (channels[0] ?? 0) * 0.2126 + (channels[1] ?? 0) * 0.7152 + (channels[2] ?? 0) * 0.0722
  const isDark =
    choice === 'dark' ||
    (!!values && text(values, 'glassScheme') === 'dark') ||
    (choice === 'auto' && !values && luma < 95)
  const weight = isDark ? 0.22 : 0.27
  const fill = hex.test(color)
    ? color
    : '#' +
      (accent.match(/[\da-f]{2}/gi) ?? [])
        .map((v) =>
          Math.round(parseInt(v, 16) * weight + (isDark ? 16 : 248) * (1 - weight))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
  const value = (name: string, base: number, max: number): number => {
    const raw = property(values, name)
    const n = typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : raw
    return typeof n === 'number' ? Math.min(max, Math.max(0, Math.round(n))) : base
  }
  const surface = {
    ...glass,
    fill,
    opacity: 100 - value('glassAlpha', isDark ? 22 : 38, 100),
    blur: value('blur', 18, 48),
    hasType: true,
    ink: isDark ? '#f5faff' : '#162238',
    size: 14,
    edge: accent,
    line: 25,
  }
  const sidebar = {
    ...surface,
    radius: value('leftSidebarCornerRadius', 0, 56),
    border: 0,
    shadow: 0,
    opacity: 100 - value('leftSidebarTransparency', 100 - surface.opacity, 100),
    blur: value('leftSidebarBlur', surface.blur, 48),
  }
  const bubbleColor = text(values, 'assistantBubbleColor')
  const reply = {
    ...surface,
    opacity: value('assistantBubbleOpacity', 55, 100),
    radius: value('assistantBubbleRadius', 14, 56),
    blur: value('assistantBubbleBlur', 10, 48),
    fill:
      property(values, 'assistantBubbleCustomColor') && hex.test(bubbleColor) ? bubbleColor : surface.fill,
  }
  const skins = {
    ...(property(values, 'composerNative') === true ? {} : { 对话输入框: surface }),
    ...(property(values, 'leftSidebarGlass') === false ? {} : { 左侧边栏: sidebar }),
    用户气泡: { ...surface, radius: 16 },
    ...(property(values, 'assistantBubbleEnabled') ? { 助手回复: reply } : {}),
  }
  return JSON.stringify({ skins, light: { ...lights, color: '#d9efff', count: item.isVideo ? 0 : 24 } })
}
export function applyStyle(item: Wallpaper, preset: string): void {
  localStorage.setItem(storage + item.id, preset)
}
