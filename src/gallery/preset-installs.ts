import type { Workspace } from '../controls'
import type { PresetState, Wallpaper } from '../library'
import { cancelPresetInstall, fetchPresetStates, pausePreset, startPresetInstall } from './preset-api'
import { isPresetActive, presetError } from './preset-state'

interface InstallEvents {
  notify: Workspace['notify']
  changed: () => void
  installed: (id: string) => void
}

export class PresetInstalls {
  private current = new Map<string, PresetState>()
  private timer = 0
  private revision = 0

  constructor(
    private readonly signal: AbortSignal,
    private readonly events: InstallEvents,
  ) {
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(this.timer)
      },
      { once: true },
    )
  }

  get states(): ReadonlyMap<string, PresetState> {
    return this.current
  }

  async refresh(): Promise<void> {
    const revision = ++this.revision
    const next = await fetchPresetStates(this.signal)
    // A manual refresh can finish before an earlier progress request.
    if (this.signal.aborted || revision !== this.revision) return
    const previous = this.current
    this.current = next
    this.events.changed()
    for (const [id, now] of next) {
      const before = previous.get(id)
      if (!before) continue
      if (!before.installed && now.installed && !now.state) this.events.installed(id)
      if (isPresetActive(before.state) && now.state === 'error') {
        this.events.notify(presetError(now.error), 'error')
      }
    }
    clearTimeout(this.timer)
    if ([...next.values()].some((preset) => isPresetActive(preset.state))) {
      this.timer = window.setTimeout(() => {
        void this.refresh().catch(() => {
          if (!this.signal.aborted) this.events.notify('无法更新安装进度，请稍后重试', 'error')
        })
      }, 500)
    }
  }

  async togglePause(item: Wallpaper): Promise<void> {
    const id = item.presetId
    if (!id) return
    const state = this.current.get(id)?.state
    try {
      await pausePreset(id, state === 'paused')
      await this.refresh()
    } catch {
      if (!this.signal.aborted) this.events.notify('操作失败，请重试', 'error')
    }
  }

  async toggle(item: Wallpaper): Promise<void> {
    const id = item.presetId
    if (!id) return
    const preset = this.current.get(id)
    if (
      !preset ||
      preset.installed ||
      preset.state === 'pausing' ||
      preset.state === 'verifying' ||
      preset.state === 'cancelling'
    )
      return
    const cancelling =
      preset.state === 'downloading' || preset.state === 'queued' || preset.state === 'paused'
    try {
      if (cancelling) await cancelPresetInstall(id)
      else await startPresetInstall(id)
      if (this.signal.aborted) return
      const message = cancelling ? '已取消安装「' + item.name + '」' : '正在安装「' + item.name + '」…'
      this.events.notify(message, 'info')
      await this.refresh()
    } catch {
      if (this.signal.aborted) return
      const message = cancelling ? '取消安装失败，请重试' : '无法开始安装，请检查插件服务是否正常'
      this.events.notify(message, 'error')
    }
  }
}
