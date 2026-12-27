import type { Language } from './i18n'

import type { CategoryKey } from './catalog/types'
import { catalogWallpapers, bundledCatalog } from './catalog/library'
export { categories } from './catalog/types'
export type { CategoryKey } from './catalog/types'

export interface Wallpaper {
  id: string
  name: string
  thumbnail: string
  /** Higher-resolution artwork used by the featured carousel when available. */
  hero?: string | undefined
  width: number
  height: number
  isVideo: boolean
  source?: string
  created?: number
  project?: boolean
  origin?: string
  collectionKey?: string
  linked?: string
  preset?: string
  /** Official preset identifier; all wallpaper media is installed online on demand. */
  presetId?: string
  publishedAtMs?: number
  archived?: boolean
  englishName?: string
  /** Official gallery category, assigned to official presets. */
  category?: CategoryKey
  /** Download count used to order the Hot category. */
  downloads?: number
  format?: string
  bytes?: number
}

export interface PresetState {
  id: string
  isVideo: boolean
  bytes: number
  installed: boolean
  bundled: boolean
  state?: 'queued' | 'paused' | 'pausing' | 'downloading' | 'verifying' | 'cancelling' | 'error' | undefined
  speed?: number | undefined
  received?: number | undefined
  error?: string | undefined
}

export interface Preferences {
  current: string
  favorites: string[]
  downloads: string[]
  isEnabled: boolean
  visibility: number
  blur: number
  interval: number
  isFull: boolean
  isBackdropPaused: boolean
  panelOpacity: number
  autoUpdate: boolean
  language: Language
}
const key = 'dsh-whale-gallery:v1'
export const builtins = catalogWallpapers(bundledCatalog.wallpapers, [])
export const intervals = [0, 1, 5, 15, 30, 60]
export function loadPreferences(): Preferences {
  const defaults: Preferences = {
    current: builtins[0]?.id ?? '',
    favorites: [],
    downloads: [],
    isEnabled: true,
    visibility: 66,
    blur: 0,
    interval: 0,
    isFull: true,
    isBackdropPaused: false,
    panelOpacity: 90,
    autoUpdate: true,
    language: 'zh',
  }
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (!data || typeof data !== 'object') return defaults
    if ('favorites' in data && Array.isArray(data.favorites))
      defaults.favorites = data.favorites.filter((id: unknown): id is string => typeof id === 'string')
    if ('downloads' in data && Array.isArray(data.downloads))
      defaults.downloads = data.downloads.filter((id: unknown): id is string => typeof id === 'string')
    if ('current' in data && typeof data.current === 'string') defaults.current = data.current
    if ('isEnabled' in data && typeof data.isEnabled === 'boolean') defaults.isEnabled = data.isEnabled
    if ('isFull' in data && typeof data.isFull === 'boolean') defaults.isFull = data.isFull
    if ('isBackdropPaused' in data && typeof data.isBackdropPaused === 'boolean')
      defaults.isBackdropPaused = data.isBackdropPaused
    if ('panelOpacity' in data && typeof data.panelOpacity === 'number')
      defaults.panelOpacity = Math.min(100, Math.max(0, data.panelOpacity))
    if ('visibility' in data && typeof data.visibility === 'number')
      defaults.visibility = Math.max(10, Math.min(100, data.visibility))
    if ('blur' in data && typeof data.blur === 'number')
      defaults.blur = Math.max(0, Math.min(20, data.blur))
    if ('interval' in data && typeof data.interval === 'number' && intervals.includes(data.interval))
      defaults.interval = data.interval
    if ('autoUpdate' in data && typeof data.autoUpdate === 'boolean') defaults.autoUpdate = data.autoUpdate
    if ('language' in data && (data.language === 'en' || data.language === 'zh'))
      defaults.language = data.language
  } catch {
    /* Missing or unavailable storage falls back to bundled art. */
  }
  return defaults
}
export function savePreferences(value: Preferences): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
const catalog = 'catalog'
const media = 'media'
export function openLibrary(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('dsh-whale-gallery', 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(catalog, { keyPath: 'id' })
      request.result.createObjectStore(media)
    }
    request.onsuccess = () => {
      resolve(request.result)
    }
    request.onerror = () => {
      reject(request.error ?? new Error('壁纸库无法打开'))
    }
  })
}
function isLocalItem(value: unknown): value is Wallpaper {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'string' &&
    /^\d+(-\d+){3}$/.test(value.id) &&
    'name' in value &&
    typeof value.name === 'string' &&
    'thumbnail' in value &&
    typeof value.thumbnail === 'string' &&
    value.thumbnail.startsWith('data:image/webp;') &&
    'width' in value &&
    typeof value.width === 'number' &&
    'height' in value &&
    typeof value.height === 'number' &&
    'isVideo' in value &&
    typeof value.isVideo === 'boolean' &&
    'created' in value &&
    typeof value.created === 'number' &&
    !('source' in value)
  )
}
export function readLibrary(db: IDBDatabase): Promise<Wallpaper[]> {
  return new Promise((resolve, reject) => {
    const request: IDBRequest<unknown[]> = db.transaction(catalog).objectStore(catalog).getAll()
    request.onsuccess = () => {
      resolve(request.result.filter(isLocalItem).sort((a, b) => (b.created ?? 0) - (a.created ?? 0)))
    }
    request.onerror = () => {
      reject(request.error ?? new Error('无法读取壁纸库'))
    }
  })
}
export function readFile(db: IDBDatabase, id: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const request: IDBRequest<unknown> = db.transaction(media).objectStore(media).get(id)
    request.onsuccess = () => {
      if (request.result instanceof Blob) resolve(request.result)
      else reject(new Error('找不到原图'))
    }
    request.onerror = () => {
      reject(request.error ?? new Error('读取失败'))
    }
  })
}
export function linkedURL(id: string | undefined): string {
  return id && /^[0-9a-f]{32}$/.test(id) ? new URL('whale-gallery/media/' + id, document.baseURI).href : ''
}
// Metadata and media always commit together, even on quota failure.
export function updateLibrary(
  db: IDBDatabase,
  entry: Wallpaper,
  file?: File,
  project?: unknown,
  isLink = false,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction([catalog, media], 'readwrite')
    tx.oncomplete = () => {
      resolve()
    }
    tx.onabort = () => {
      reject(tx.error ?? new Error('存储失败'))
    }
    try {
      if (file || isLink) {
        if (file) tx.objectStore(media).put(file, entry.id)
        if (project) tx.objectStore(media).put(project, 'project:' + entry.id)
        tx.objectStore(catalog).put(entry)
      } else {
        tx.objectStore(media).delete(entry.id)
        tx.objectStore(media).delete('project:' + entry.id)
        tx.objectStore(catalog).delete(entry.id)
      }
    } catch (error) {
      tx.abort()
      reject(error instanceof Error ? error : new Error('存储失败'))
    }
  })
}
export function readProject(db: IDBDatabase, id: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const request: IDBRequest<unknown> = db
      .transaction(media)
      .objectStore(media)
      .get('project:' + id)
    request.onsuccess = () => {
      resolve(request.result)
    }
    request.onerror = () => {
      reject(new Error('工程读取失败'))
    }
  })
}
