import { isRecord } from '../record'
import type { PresetState } from '../library'

const activeStates = new Set<PresetState['state']>([
  'queued',
  'pausing',
  'downloading',
  'verifying',
  'cancelling',
])
const knownStates: readonly unknown[] = [...activeStates, 'paused', 'error', undefined]

function isPresetStatus(value: unknown): value is PresetState['state'] {
  return knownStates.some((state) => state === value)
}

function readPresetState(value: unknown): PresetState | undefined {
  if (!isRecord(value)) return
  if (typeof value.id !== 'string' || typeof value.installed !== 'boolean') return
  if (!isPresetStatus(value.state)) return

  return {
    id: value.id,
    isVideo: value.isVideo === true,
    bytes: typeof value.bytes === 'number' && Number.isFinite(value.bytes) ? Math.max(0, value.bytes) : 0,
    installed: value.installed,
    bundled: value.bundled === true,
    state: value.state,
    speed: typeof value.speed === 'number' && Number.isFinite(value.speed) ? Math.max(0, value.speed) : 0,
    received:
      typeof value.received === 'number' && Number.isFinite(value.received)
        ? Math.max(0, value.received)
        : 0,
    error: typeof value.error === 'string' ? value.error : undefined,
  }
}

export function readPresetStates(value: unknown): Map<string, PresetState> | undefined {
  if (!isRecord(value) || !Array.isArray(value.presets)) return

  const presets = new Map<string, PresetState>()
  for (const entry of value.presets) {
    const preset = readPresetState(entry)
    if (preset) presets.set(preset.id, preset)
  }
  return presets
}

export function isPresetActive(state: PresetState['state']): boolean {
  return activeStates.has(state)
}

export function presetError(code: string | undefined): string {
  if (code === 'checksum-failed' || code === 'verify-failed') return '文件校验失败，请重试'
  if (code === 'archive-unpack-failed') return '安装包解压失败，请重试'
  if (code === 'download-failed' || code === 'server-range' || code === 'npm-download-failed')
    return '下载失败，请检查网络或代理后重试'
  return '安装失败，请重试'
}
