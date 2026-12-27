import { homedir } from 'node:os'
import { join } from 'node:path'

export function presetRoot(): string {
  const home = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh')
  return (
    process.env.DSH_WHALE_PRESET_DIR?.trim() || join(home, 'data', 'dsh-whale-isle-wallpaper', 'presets')
  )
}

export function catalogRoot(): string {
  return process.env.DSH_WHALE_CATALOG_DIR?.trim() || join(presetRoot(), '..', 'catalog')
}
