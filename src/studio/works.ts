import { find } from '../view'
import { readFile, updateLibrary } from '../library'
import type { Wallpaper } from '../library'
import type { Workspace } from '../controls'
import type { StudioDialogs } from './dialogs'
import type { StudioFavorites } from './favorites'
import { downloadPng } from './projects'
import { workCard } from './cards'

export function setupWorks(
  work: Workspace,
  favorites: StudioFavorites,
  dialogs: StudioDialogs,
  language: () => string,
): () => void {
  const { root, db, notify } = work
  const { guardUnsaved, askConfirm } = dialogs
  let workFilter = '全部'
  let workDensity: 'large' | 'compact' = 'large'
  let batchMode = false
  const workSelected = new Set<string>()
  function relativeTime(created?: number): string {
    if (!created) return '—'
    const seconds = Math.max(0, Math.round((Date.now() - created) / 1000))
    const english = language() === 'en'
    if (seconds < 60) return english ? 'just now' : '刚刚'
    const minutes = Math.round(seconds / 60)
    if (minutes < 60) return english ? String(minutes) + ' min ago' : String(minutes) + ' 分钟前'
    const hours = Math.round(minutes / 60)
    if (hours < 24) return english ? String(hours) + ' h ago' : String(hours) + ' 小时前'
    const days = Math.round(hours / 24)
    if (days < 30)
      return english ? String(days) + (days === 1 ? ' day ago' : ' days ago') : String(days) + ' 天前'
    const weeks = Math.max(1, Math.round(days / 7))
    return english ? (weeks === 1 ? 'a week ago' : String(weeks) + ' weeks ago') : String(weeks) + ' 周前'
  }
  async function exportStudioWork(entry: Wallpaper): Promise<void> {
    try {
      const blob = await readFile(db, entry.id)
      downloadPng(root.ownerDocument, blob, entry.name + '.png')
      notify('已导出「' + entry.name + '」')
    } catch {
      notify('导出失败，请重试', 'error')
    }
  }
  async function removeWork(entry: Wallpaper): Promise<void> {
    await updateLibrary(db, entry)
    const at = work.items.findIndex((row) => row.id === entry.id)
    if (at >= 0) work.items.splice(at, 1)
    workSelected.delete(entry.id)
  }

  async function deleteStudioWork(entry: Wallpaper): Promise<void> {
    try {
      await removeWork(entry)
      notify('已移除「' + entry.name + '」')
      paintWorks()
    } catch {
      notify('移除失败，请重试', 'error')
    }
  }
  function paintWorks(): void {
    const host = find(root, '#studioWorkGrid')
    const query = find(root, '#worksSearch', HTMLInputElement).value.trim().toLowerCase()
    const sort = find(root, '#worksSort', HTMLSelectElement).value
    const all = work.items.filter((entry) => entry.project)
    const list = all.filter((entry) => {
      if (query && !entry.name.toLowerCase().includes(query)) return false
      if (workFilter === '草稿') return entry.id !== work.applied
      if (workFilter === '已应用') return entry.id === work.applied
      if (workFilter === '收藏') return favorites.has(entry.id)
      return true
    })
    list.sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name, 'zh-CN') : (b.created ?? 0) - (a.created ?? 0),
    )
    host.innerHTML = list
      .map((entry) =>
        workCard(entry, {
          applied: entry.id === work.applied,
          favorite: favorites.has(entry.id),
          batchMode,
          checked: workSelected.has(entry.id),
          time: relativeTime(entry.created),
        }),
      )
      .join('')
    host.classList.toggle('is-compact', workDensity === 'compact')
    host.classList.toggle('is-batch', batchMode)
    find(root, '#studioSubline').textContent =
      language() === 'en'
        ? String(all.length) + (all.length === 1 ? ' work' : ' works')
        : '共 ' + String(all.length) + ' 件作品'
    const batchButton = find(root, '#workBatch')
    batchButton.textContent = '批量管理'
    if (batchMode) {
      batchButton.textContent = workSelected.size
        ? '删除所选 (' + String(workSelected.size) + ')'
        : '退出批量'
    }
    batchButton.classList.toggle('is-danger', batchMode && workSelected.size > 0)
    const empty = find(root, '#worksEmpty')
    empty.hidden = list.length > 0
    const english = language() === 'en'
    if (all.length) {
      empty.textContent = english
        ? 'No works match these filters. Try another view.'
        : '没有符合条件的作品，试试其他筛选。'
    } else {
      empty.textContent = english
        ? 'No works yet. Head back to Home to start creating.'
        : '还没有作品，回到首页开始创作吧。'
    }
    for (const node of host.querySelectorAll<HTMLButtonElement>('[data-work-edit]')) {
      const id = node.dataset.workEdit ?? ''
      node.onclick = () => {
        if (batchMode) {
          if (workSelected.has(id)) workSelected.delete(id)
          else workSelected.add(id)
          paintWorks()
          return
        }
        const entry = work.items.find((row) => row.id === id)
        if (!entry) return
        if (!work.edit) {
          notify('请从「我的壁纸 → 已下载」中继续编辑这张作品', 'info')
          return
        }
        guardUnsaved(
          language() === 'en'
            ? 'Opening another work will discard the unsaved changes on this canvas.'
            : '打开其他作品会放弃当前画布上尚未保存的修改。',
          () => {
            void work.edit?.(entry)
          },
        )
      }
    }
    for (const node of host.querySelectorAll<HTMLButtonElement>('[data-work-export]')) {
      const id = node.dataset.workExport ?? ''
      node.onclick = () => {
        const entry = work.items.find((row) => row.id === id)
        if (entry) void exportStudioWork(entry)
      }
    }
    for (const node of host.querySelectorAll<HTMLButtonElement>('[data-work-fav]')) {
      const id = node.dataset.workFav ?? ''
      node.onclick = () => {
        favorites.toggle(id)
        paintWorks()
      }
    }
    for (const node of host.querySelectorAll<HTMLButtonElement>('[data-work-delete]')) {
      const id = node.dataset.workDelete ?? ''
      node.onclick = () => {
        const entry = work.items.find((row) => row.id === id)
        if (!entry) return
        const english = language() === 'en'
        askConfirm({
          title: english ? 'Remove this work?' : '移除这件作品？',
          text: english
            ? '“' + entry.name + '” will be removed from the local work library. This cannot be undone.'
            : '「' + entry.name + '」将从本地作品库移除，且无法恢复。',
          confirm: english ? 'Remove' : '移除',
          danger: true,
          run: () => {
            void deleteStudioWork(entry)
          },
        })
      }
    }
  }

  async function removeSelectedWorks(): Promise<void> {
    const targets = work.items.filter((entry) => entry.project && workSelected.has(entry.id))
    if (!targets.length) return
    let failed = false
    for (const entry of targets) {
      try {
        await removeWork(entry)
      } catch {
        failed = true
      }
    }
    batchMode = failed
    if (failed) notify('移除失败，请重试', 'error')
    else notify('已移除所选作品')
    paintWorks()
  }
  for (const node of root.querySelectorAll<HTMLButtonElement>('[data-work-filter]')) {
    node.onclick = () => {
      workFilter = node.dataset.workFilter ?? '全部'
      for (const peer of root.querySelectorAll<HTMLButtonElement>('[data-work-filter]')) {
        peer.setAttribute('aria-pressed', String(peer === node))
      }
      paintWorks()
    }
  }
  const worksSearch = find(root, '#worksSearch', HTMLInputElement)
  worksSearch.oninput = () => {
    paintWorks()
  }
  const worksSort = find(root, '#worksSort', HTMLSelectElement)
  worksSort.onchange = () => {
    paintWorks()
  }
  for (const node of root.querySelectorAll<HTMLButtonElement>('[data-work-density]')) {
    node.onclick = () => {
      workDensity = node.dataset.workDensity === 'compact' ? 'compact' : 'large'
      for (const peer of root.querySelectorAll<HTMLButtonElement>('[data-work-density]')) {
        peer.setAttribute('aria-pressed', String(peer === node))
      }
      paintWorks()
    }
  }
  find(root, '#workBatch', HTMLButtonElement).onclick = () => {
    if (batchMode && workSelected.size) {
      const count = workSelected.size
      const english = language() === 'en'
      const noun = count === 1 ? ' work' : ' works'
      askConfirm({
        title: english ? 'Remove selected works?' : '移除所选作品？',
        text: english
          ? String(count) +
            ' selected' +
            noun +
            ' will be removed from the local library. This cannot be undone.'
          : '选中的 ' + String(count) + ' 件作品将从本地作品库移除，且无法恢复。',
        confirm: english ? 'Remove' : '移除',
        danger: true,
        run: () => {
          void removeSelectedWorks()
        },
      })
      return
    }
    batchMode = !batchMode
    workSelected.clear()
    paintWorks()
  }

  return paintWorks
}
