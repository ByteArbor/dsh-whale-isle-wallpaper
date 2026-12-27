import { glass, isSkinField } from '../skin'
import type { Skin } from '../skin'

interface PresetDefinition {
  label: string
  skin: Skin
}

export const presetOrder = ['glass', 'mist', 'night', 'plain'] as const
type PresetKey = (typeof presetOrder)[number]

export const presets: Record<PresetKey, PresetDefinition> = {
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

export function presetSkin(name: string, value: Skin): Skin {
  return name === '顶部操作栏' ? { ...value, radius: 0, shadow: 0, border: 0 } : { ...value }
}

function sameSkin(a: Skin, b: Skin): boolean {
  for (const field of Object.keys(glass)) {
    if (isSkinField(field) && a[field] !== b[field]) return false
  }
  return true
}

export function defaultSkin(name: string): Skin {
  if (name === '对话输入框') return { ...presets.glass.skin }
  return { ...glass, hasSurface: name === '弹窗' || name === '菜单', opacity: 44 }
}

export function activePreset(value: string, skin: Skin): PresetKey | undefined {
  for (const name of presetOrder) if (sameSkin(skin, presetSkin(value, presets[name].skin))) return name
  return
}
