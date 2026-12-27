import type { PresetState, Wallpaper } from '../library'
import { labelsFor, relatedTo, scenes } from '../discover'
import { find, paintTiles } from '../view'
import { presetError } from './preset-state'

export function sizeLabel(bytes: number): string {
  if (!bytes) return ''
  if (bytes >= 1024 * 1024 * 1024) return (bytes / 1024 / 1024 / 1024).toFixed(1) + ' GB'
  if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB'
  return String(Math.max(1, Math.round(bytes / 1024))) + ' KB'
}

export function setDetailsOpen(root: ShadowRoot, dialog: HTMLDialogElement, open: boolean): void {
  const panel = find(root, '.current-panel')
  const active = root.activeElement
  if (!open && active instanceof HTMLElement && panel.contains(active)) active.blur()
  dialog.classList.toggle('details-open', open)
  panel.inert = !open
  panel.setAttribute('aria-hidden', String(!open))
  if (open) find(root, '#closeDetails').focus({ preventScroll: true })
}

interface InstallButton {
  summary: string
  label: string
  title: string
  disabled: boolean
}

function installButton(item: Wallpaper, preset: PresetState): InstallButton {
  const size = sizeLabel(preset.bytes)
  switch (preset.state) {
    case 'queued':
      return { summary: '排队中', label: '取消安装', title: '取消安装', disabled: false }
    case 'pausing':
      return { summary: '正在暂停…', label: '正在暂停…', title: '正在暂停…', disabled: true }
    case 'paused':
      return {
        summary: '下载已暂停 · ' + (sizeLabel(preset.received ?? 0) || '0 KB') + ' / ' + size,
        label: '取消安装',
        title: '取消安装',
        disabled: false,
      }
    case 'downloading': {
      const progress = preset.bytes ? (preset.received ?? 0) / preset.bytes : 0
      const percent = Math.min(100, Math.max(0, Math.round(progress * 100)))
      return {
        summary:
          '正在下载 ' +
          String(percent) +
          '% · ' +
          (sizeLabel(preset.received ?? 0) || '0 KB') +
          ' / ' +
          size +
          (preset.speed ? ' · ' + sizeLabel(preset.speed) + '/s' : ''),
        label: '取消安装',
        title: '取消安装',
        disabled: false,
      }
    }
    case 'cancelling':
      return { summary: '正在取消安装…', label: '取消中…', title: '正在取消安装', disabled: true }
    case 'verifying':
      return {
        summary: '正在校验安装文件…',
        label: '校验中…',
        title: '正在校验 ' + item.name,
        disabled: true,
      }
    case 'error':
      return {
        summary: '安装失败',
        label: '重试安装',
        title: '重新安装 ' + item.name + '（' + presetError(preset.error) + '）',
        disabled: false,
      }
  }
  if (preset.installed) {
    return { summary: '已安装到本机', label: '已安装', title: item.name + ' 已安装到本机', disabled: true }
  }
  if (item.archived) {
    return { summary: '壁纸已下架', label: '已下架', title: '壁纸已下架', disabled: true }
  }
  return {
    summary: (preset.isVideo ? '在线动态壁纸 · ' : '在线壁纸 · ') + size,
    label: '安装壁纸',
    title: '安装 ' + item.name + '（' + size + '，需联网下载）',
    disabled: false,
  }
}

export function paintPresetActions(
  root: ShadowRoot,
  item: Wallpaper,
  preset: PresetState | undefined,
  inWorkspace: boolean,
): void {
  const bar = find(root, '.preset-bar')
  const ready = !item.presetId || !!preset?.installed
  const install = find(root, '#presetInstall', HTMLButtonElement)
  const remove = find(root, '#presetRemove', HTMLButtonElement)
  const download = find(root, '#downloadWall', HTMLButtonElement)
  const apply = find(root, '#applyWall', HTMLButtonElement)
  download.disabled = !ready
  download.title = ready ? '下载到本地' : '请先安装壁纸'
  find(download, 'span').textContent = '下载到本地'
  apply.disabled = !ready
  apply.title = ready ? '应用' : '请先安装壁纸'
  if (!preset || preset.bundled) {
    install.hidden = true
    bar.hidden = true
    return
  }
  install.hidden = false
  bar.hidden = inWorkspace
  if (inWorkspace) return
  const pause = find(root, '#presetPause', HTMLButtonElement)
  pause.hidden = preset.state !== 'paused' && preset.state !== 'downloading' && preset.state !== 'queued'
  pause.textContent = preset.state === 'paused' ? '继续下载' : '暂停下载'
  const button = installButton(item, preset)
  find(bar, '.preset-summary').textContent = button.summary
  find(install, 'span').textContent = button.label
  install.disabled = button.disabled
  install.title = button.title
  install.setAttribute('aria-label', button.title)
  remove.hidden = !preset.installed || !!preset.state
}

function displayFormat(item: Wallpaper): string {
  if (item.format) return item.format
  if (item.presetId) return item.isVideo ? 'MP4' : 'JPG'
  return item.isVideo ? '视频' : '图片'
}

interface Details {
  preview: Wallpaper
  preset: PresetState | undefined
  favorites: string[]
  items: Wallpaper[]
  visible: boolean
}

export function paintDetails(root: ShadowRoot, options: Details): void {
  const { preview, preset, favorites, items, visible } = options
  const ready = !preview.presetId || !!preset?.installed
  const cover = find(root, '.cover')
  if (cover.dataset.id !== preview.id) {
    const art = new Image()
    art.alt = ''
    art.src = preview.isVideo || !ready ? preview.thumbnail : (preview.source ?? preview.thumbnail)
    cover.dataset.id = preview.id
    cover.append(art)
    const reveal = (): void => {
      art.onanimationend = null
      art.onerror = null
      if (cover.lastChild !== art) return
      // Keep the revealed node in place. Re-inserting it would restart its CSS animation.
      for (const previous of [...cover.children]) {
        if (previous !== art) previous.remove()
      }
    }
    art.onanimationend = reveal
    art.addEventListener(
      'error',
      () => {
        art.src = resolveAsset('vista-sunset.webp')
      },
      { once: true },
    )
    art.onerror = reveal
    if (!visible || matchMedia('(prefers-reduced-motion: reduce)').matches) reveal()
  }
  find(root, '.current-meta h2').textContent = preview.name
  const format = displayFormat(preview)
  const bytes = preview.bytes ?? preset?.bytes ?? 0
  find(root, '#fileType').textContent = format
  find(root, '#fileSize').textContent = sizeLabel(bytes) || '—'
  const tags = labelsFor(preview).slice(0, 4)
  const quality = preview.width >= 3840 ? '4K' : preview.width >= 1920 ? '高清' : format
  const badges = [quality, preview.isVideo ? '动态' : '静态', ...tags.slice(-2)]
  const chips = (labels: string[]): HTMLElement[] =>
    labels.map((label) => {
      const chip = root.ownerDocument.createElement('span')
      chip.textContent = label
      return chip
    })
  find(root, '.description').replaceChildren(...chips(tags))
  find(root, '.meta-tags').replaceChildren(...chips(badges))
  const resolution = preview.width > 0 && preview.height > 0
  find(root, '#stageRes').textContent = resolution
    ? String(preview.width) + ' × ' + String(preview.height)
    : '—'
  const favorite = favorites.includes(preview.id)
  const favoriteButton = find(root, '#favCurrent')
  find(favoriteButton, 'span').textContent = favorite ? '已收藏' : '收藏'
  for (const button of [favoriteButton, find(root, '#stageFavorite')]) {
    button.setAttribute('aria-pressed', String(favorite))
    button.classList.toggle('is-saved', favorite)
    button.setAttribute('aria-label', (favorite ? '取消收藏 ' : '收藏 ') + preview.name)
  }
  const related = find(root, '.related')
  if (related.dataset.for !== preview.id || related.dataset.saved !== favorites.join(',')) {
    paintTiles(related, relatedTo(preview, [...scenes, ...items]).slice(0, 3), favorites)
    related.dataset.for = preview.id
    related.dataset.saved = favorites.join(',')
  }
}
