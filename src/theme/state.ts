import { isRecord } from '../record'
import { glass, isSkinField, setSkinField, targets } from '../skin'
import type { Skin } from '../skin'

export interface LightSettings {
  count: number
  speed: number
  kind: string
  color: string
}

export interface Theme {
  skins: Record<string, Skin>
  light: LightSettings
  labels: Record<string, string>
}

export const defaultLights: LightSettings = {
  count: 32,
  speed: 50,
  kind: '星芒',
  color: '#fff8da',
}

const themeStoragePrefix = 'dsh-whale-theme:'

export function isAllowedTarget(key: string): boolean {
  if (targets.has(key)) return true
  if (!key.startsWith('@') || key.length >= 600 || !/^@[\w.#> [\]=":()-]+$/.test(key)) return false
  return CSS.supports('selector(' + key.slice(1) + ')')
}

function readLightSettings(value: unknown): LightSettings {
  const settings = { ...defaultLights }
  if (!isRecord(value)) return settings

  if (typeof value.count === 'number') settings.count = Math.min(100, Math.max(0, value.count))
  if (typeof value.speed === 'number') settings.speed = Math.min(125, Math.max(5, value.speed))
  if (typeof value.kind === 'string') settings.kind = value.kind
  if (typeof value.color === 'string') settings.color = value.color
  return settings
}

function readSkin(value: unknown): Skin {
  const skin = { ...glass }
  if (!isRecord(value)) return skin

  for (const [key, field] of Object.entries(value)) {
    if (isSkinField(key)) setSkinField(skin, key, field)
  }
  return skin
}

export function defaultTheme(): Theme {
  return { skins: {}, light: { ...defaultLights }, labels: {} }
}

export function readTheme(id: string): Theme | undefined {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(themeStoragePrefix + id) ?? 'null')
    if (!isRecord(raw) || !isRecord(raw.skins) || !('light' in raw)) return

    const theme = defaultTheme()
    theme.light = readLightSettings(raw.light)
    for (const [key, value] of Object.entries(raw.skins)) {
      if (isAllowedTarget(key)) theme.skins[key] = readSkin(value)
    }

    if (isRecord(raw.labels)) {
      for (const [key, value] of Object.entries(raw.labels)) {
        if (isAllowedTarget(key) && typeof value === 'string' && value)
          theme.labels[key] = value.slice(0, 160)
      }
    }
    return theme
  } catch {
    return
  }
}

export function saveTheme(id: string, theme: Theme): void {
  localStorage.setItem(themeStoragePrefix + id, JSON.stringify(theme))
}

export function removeTheme(id: string): void {
  try {
    localStorage.removeItem(themeStoragePrefix + id)
  } catch {
    /* Storage may be disabled. */
  }
}
