import type { PresetState } from '../library'
import { readPresetStates } from './preset-state'

function presetUrl(path: string): string {
  return new URL('whale-gallery/presets' + path, document.baseURI).href
}

async function post(path: string): Promise<Response> {
  return fetch(presetUrl(path), {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
  })
}

export async function fetchPresetStates(signal: AbortSignal): Promise<Map<string, PresetState>> {
  const response = await fetch(presetUrl(''), {
    signal,
    credentials: 'same-origin',
    cache: 'no-store',
  })
  if (!response.ok) throw new Error('preset-status ' + String(response.status))

  const presets = readPresetStates(await response.json())
  if (!presets) throw new Error('preset-status malformed')
  return presets
}

export async function startPresetInstall(id: string): Promise<void> {
  const response = await post('/' + id + '/install')
  if (!response.ok) throw new Error('install ' + String(response.status))
}

export async function cancelPresetInstall(id: string): Promise<void> {
  const response = await post('/' + id + '/cancel')
  if (!response.ok) throw new Error('cancel ' + String(response.status))
}

export async function pausePreset(id: string, resume: boolean): Promise<void> {
  const response = await post('/' + id + (resume ? '/resume' : '/pause'))
  if (!response.ok) throw new Error('pause ' + String(response.status))
}

export async function removePreset(id: string): Promise<void> {
  const response = await fetch(presetUrl('/' + id), {
    method: 'DELETE',
    credentials: 'same-origin',
    cache: 'no-store',
  })
  if (!response.ok) throw new Error('remove ' + String(response.status))
}
