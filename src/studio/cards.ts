import { icon } from '../view'
import type { Material } from '../studioView'
import type { Wallpaper } from '../library'

const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char,
  )

export function materialCard(entry: Material, favorite: boolean): string {
  const name = escapeHtml(entry.name)
  const visual = entry.src
    ? `<img src="${entry.src}" alt="">`
    : `<span class="studio-material-gradient" style="background:${entry.gradient ?? ''}"></span>`
  return `<article class="studio-material" data-material="${entry.id}">
    <button type="button" class="studio-material-pick" data-material-add="${entry.id}" title="添加到画布" aria-label="将 ${name} 添加到画布">${visual}</button>
    <div class="studio-material-info"><b>${name}</b><small>${String(entry.width)} × ${String(entry.height)}</small></div>
    <div class="studio-material-actions"><button type="button" class="studio-material-star" data-material-fav="${entry.id}" aria-pressed="${String(favorite)}" aria-label="收藏 ${name}">${icon('star')}</button><button type="button" data-material-save="${entry.id}" aria-label="下载 ${name}">${icon('download')}</button></div>
  </article>`
}

interface WorkCardOptions {
  applied: boolean
  favorite: boolean
  batchMode: boolean
  checked: boolean
  time: string
}
export function workCard(entry: Wallpaper, options: WorkCardOptions): string {
  const name = escapeHtml(entry.name)
  const { applied, favorite, batchMode, checked, time } = options
  const portrait = entry.height > entry.width
  return `<article class="studio-work-card${batchMode ? ' is-batch' : ''}${batchMode && checked ? ' is-checked' : ''}" data-work="${entry.id}">
    <button type="button" class="studio-work-preview${portrait ? ' is-portrait' : ''}" data-work-edit="${entry.id}" aria-label="继续编辑 ${name}"><img src="${entry.thumbnail}" alt=""><span class="studio-work-check" aria-hidden="true">${icon('check')}</span></button>
    <div class="studio-work-copy">
      <h3>${name}</h3>
      <p>${String(entry.width)} × ${String(entry.height)} · ${time}</p>
      <span class="studio-work-chip ${applied ? 'is-applied' : 'is-draft'}">${applied ? '已应用' : '草稿'}</span>
      <div class="studio-work-actions">
        <button type="button" data-work-edit="${entry.id}">${icon('pen')}继续编辑</button>
        <button type="button" data-work-export="${entry.id}">${icon('download')}导出</button>
        <button type="button" class="studio-work-fav" data-work-fav="${entry.id}" aria-pressed="${String(favorite)}" aria-label="收藏 ${name}">${icon('star')}</button>
        <button type="button" class="studio-work-del" data-work-delete="${entry.id}" aria-label="删除 ${name}">${icon('remove')}</button>
      </div>
    </div>
  </article>`
}
