import { categories } from '../library'
import type { PresetState, Wallpaper } from '../library'
import { featured, matches, relatedTo, scenes } from '../discover'
import type { Language } from '../i18n'

export interface CatalogOptions {
  tab: string
  query: string
  language: Language
  items: Wallpaper[]
  favorites: string[]
  downloads: string[]
  presets: ReadonlyMap<string, PresetState>
  newest: boolean
  inspected: Wallpaper
}

function isDownloaded(item: Wallpaper, options: CatalogOptions): boolean {
  if (item.project || item.collectionKey) return false
  if (options.downloads.includes(item.id)) return true
  if (!item.presetId) return !item.source

  const preset = options.presets.get(item.presetId)
  return !!preset?.installed && !preset.bundled
}

function matchesTab(item: Wallpaper, options: CatalogOptions): boolean {
  switch (options.tab) {
    case 'discover':
    case 'latest':
      return true
    case 'featured':
      return !!item.presetId
    case 'saved':
      return options.favorites.includes(item.id)
    case 'downloaded':
      return isDownloaded(item, options)
    case 'works':
      return !!item.project
    case 'synced':
      return !!item.collectionKey
    case 'hot':
      return !!item.category
    default:
      return item.category === options.tab
  }
}

const titles: Record<string, string> = {
  hot: '热门壁纸',
  saved: '收藏',
  downloaded: '已下载',
  works: '我的作品',
  synced: '已同步壁纸',
  featured: '精选壁纸',
  latest: '热门壁纸',
  related: '相关推荐',
  discover: '搜索结果',
}

const messages: Record<string, string> = {
  saved: '点击壁纸右上角的心形，收藏喜欢的壁纸。',
  works: '在工作台保存的作品会出现在这里，点击「制作壁纸」开始创作。',
  downloaded: '已下载的动态壁纸和导入的本地文件会出现在这里。',
  synced: '同步的 Wallpaper Engine 壁纸会出现在这里。',
}

export function isMine(tab: string): boolean {
  return tab === 'downloaded' || tab === 'works' || tab === 'synced'
}

export function catalogHeading(tab: string): { title: string; active: string } {
  const group = categories.find((entry) => entry.key === tab)
  const title = group?.label ?? titles[tab] ?? '壁纸库'
  if (isMine(tab)) return { title, active: 'downloaded' }
  return { title, active: group ? 'hot' : tab }
}

export function emptyMessage(tab: string, query: string): string {
  if (query.trim()) return '当前分类中没有匹配的壁纸，试试其他名称或分类。'
  if (tab === 'hot' || categories.some((category) => category.key === tab))
    return '这个分类暂时还没有壁纸。'
  return messages[tab] ?? '拖入图片或视频，或点击右上角「添加壁纸」。'
}

export function canSortCatalog(tab: string): boolean {
  return tab === 'hot' || tab === 'latest' || categories.some((category) => category.key === tab)
}

function sortItems(items: Wallpaper[], tab: string, newest: boolean): Wallpaper[] {
  if (newest && canSortCatalog(tab))
    return items.reverse().sort((a, b) => (b.publishedAtMs ?? 0) - (a.publishedAtMs ?? 0))
  if (canSortCatalog(tab))
    return items.sort((left, right) => (right.downloads ?? 0) - (left.downloads ?? 0))
  if (tab === 'works') return items.sort((left, right) => (right.created ?? 0) - (left.created ?? 0))
  return items
}

export function visibleWallpapers(options: CatalogOptions): Wallpaper[] {
  const query = options.query.trim().toLowerCase()
  const all = [...options.items, ...scenes]
  if (options.tab === 'discover' && !query) return []
  if (options.tab === 'related')
    return relatedTo(options.inspected, all).filter((item) => matches(item, query, options.language))

  const uniqueItems = options.tab === 'featured' ? featured(options.items) : all
  const filtered = uniqueItems.filter((item) => {
    if (item.archived && options.tab !== 'downloaded' && options.tab !== 'saved') return false
    if (item.archived && !options.presets.get(item.id)?.installed) return false
    if (query && !matches(item, query, options.language)) return false
    return matchesTab(item, options)
  })
  return sortItems(filtered, options.tab, options.newest)
}
