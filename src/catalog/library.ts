import bundled from '../../catalog.json'
import { registerWallpaperNames } from '../i18n'
import type { Wallpaper } from '../library'
import { parseCatalog } from './validate'
import type { CatalogEntry } from './types'

export const bundledCatalog = parseCatalog(bundled)
const thumbnails = new Map(bundledCatalog.wallpapers.map((row) => [row.id, row.thumbnail]))
const heroArt = new Set(['anime', 'vocaloid', 'genshin-blade', 'genshin-purple', 'anime-girl', 'fat-fish'])

function publicationTime(value: string): number {
  // The first catalog recorded only dates. Its last batch went live with the catalog commit.
  if (value === '2026-12-27') return Date.parse('2026-12-27T16:43:18+08:00')
  if (value.length === 10) return Date.parse(value + 'T00:00:00+08:00')
  return Date.parse(value)
}

function wallpaper(row: CatalogEntry, archived: boolean): Wallpaper {
  const bundledArt = thumbnails.get(row.id) === row.thumbnail
  const thumbnail = bundledArt
    ? resolveAsset(row.id + '-sm.webp')
    : new URL('whale-gallery/thumbnail/' + row.id + '?v=' + row.thumbnailSha256, document.baseURI).href
  return {
    id: row.id,
    presetId: row.id,
    name: row.name.zh,
    englishName: row.name.en,
    width: row.width,
    height: row.height,
    category: row.category,
    downloads: row.downloads,
    isVideo: row.type === 'video',
    bytes: row.bytes,
    publishedAtMs: publicationTime(row.publishedAt),
    format: row.file.slice(row.id.length + 1).toUpperCase(),
    source: new URL('whale-gallery/preset/' + row.id, document.baseURI).href,
    thumbnail,
    archived,
    hero: bundledArt && heroArt.has(row.id) ? resolveAsset(row.id + '-hero.webp') : undefined,
  }
}

export function catalogWallpapers(entries: CatalogEntry[], archived: CatalogEntry[]): Wallpaper[] {
  registerWallpaperNames([...entries, ...archived].map((entry) => entry.name))
  return [...entries.map((row) => wallpaper(row, false)), ...archived.map((row) => wallpaper(row, true))]
}
