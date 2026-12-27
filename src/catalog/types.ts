export const categories = [
  { key: 'people', label: '人物' },
  { key: 'anime', label: '二次元' },
  { key: 'scenery', label: '风景' },
  { key: 'animals', label: '动物' },
  { key: 'minimal', label: '极简' },
] as const
export type CategoryKey = (typeof categories)[number]['key']

export interface CatalogEntry {
  id: string
  name: { zh: string; en: string }
  category: CategoryKey
  type: 'image' | 'video'
  width: number
  height: number
  downloads: number
  publishedAt: string
  thumbnail: string
  thumbnailBytes: number
  thumbnailSha256: string
  file: string
  bytes: number
  sha256: string
  release?: true
  npm?: { package: string; version: string }
}

export interface Catalog {
  schemaVersion: 1
  revision: number
  wallpapers: CatalogEntry[]
}

export interface Snapshot {
  catalog: Catalog
  archived: CatalogEntry[]
}
