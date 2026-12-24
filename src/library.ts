import type { Language } from './i18n'

export const categories = [
  { key: 'people', label: '人物' },
  { key: 'anime', label: '二次元' },
  { key: 'scenery', label: '风景' },
  { key: 'animals', label: '动物' },
  { key: 'minimal', label: '极简' },
] as const
export type CategoryKey = (typeof categories)[number]['key']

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
  state?: 'downloading' | 'verifying' | 'cancelling' | 'error' | undefined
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
  language: Language
}
const key = 'dsh-whale-gallery:v1'
interface PresetArt {
  id: string
  name: string
  isVideo: boolean
  width: number
  height: number
  category: CategoryKey
  downloads: number
}
const presets: PresetArt[] = [
  { id: 'deepseek', name: '大肥鱼 DeepSeek', isVideo: false, width: 1920, height: 1080, category: 'anime', downloads: 0 },
  { id: 'anime-girl', name: '二次元少女', isVideo: true, width: 2560, height: 1440, category: 'anime', downloads: 23 },
  { id: 'fat-fish', name: '大肥鱼蓝瞳', isVideo: true, width: 720, height: 720, category: 'minimal', downloads: 21 },
  { id: 'deepseek-q', name: 'DeepSeek Q版', isVideo: true, width: 3840, height: 2160, category: 'anime', downloads: 13 },
  { id: 'cartoon-3d', name: '3D卡通', isVideo: true, width: 3840, height: 2160, category: 'people', downloads: 11 },
  { id: 'anime', name: '二次元', isVideo: true, width: 2854, height: 2160, category: 'anime', downloads: 36 },
  { id: 'kitten', name: '小猫', isVideo: true, width: 3840, height: 2160, category: 'animals', downloads: 9 },
  { id: 'anime-girl-2', name: '二次元少女2', isVideo: true, width: 2560, height: 1440, category: 'anime', downloads: 19 },
  { id: 'genshin-blade', name: '原神 · 太刀 · 星空', isVideo: true, width: 3840, height: 2160, category: 'anime', downloads: 29 },
  { id: 'genshin-purple', name: '剑 · 原神 · 紫色', isVideo: true, width: 3847, height: 2160, category: 'anime', downloads: 27 },
  { id: 'vocaloid', name: 'VOCALOID · 二次元', isVideo: true, width: 2560, height: 1440, category: 'anime', downloads: 36 },
  { id: 'bubbly-doll', name: '丑萌玩偶 · 吹泡泡', isVideo: false, width: 3840, height: 2160, category: 'animals', downloads: 0 },
  { id: 'sakura-girl', name: '樱花少女', isVideo: false, width: 4080, height: 2160, category: 'scenery', downloads: 0 },
  { id: 'city-skyline', name: '城市天际线', isVideo: false, width: 4080, height: 2160, category: 'people', downloads: 0 },
  { id: 'jk-lilia', name: 'JK 制服 · LiLiA', isVideo: false, width: 4736, height: 2688, category: 'anime', downloads: 0 },
  { id: 'cozy-portrait', name: '居家 · 蓝格', isVideo: false, width: 3840, height: 2160, category: 'people', downloads: 0 },
  { id: 'deepseek-chibi', name: 'DeepSeek 拟人 · Q版', isVideo: true, width: 3840, height: 2160, category: 'anime', downloads: 3 },
  { id: 'anime-street', name: '二次元 · 街头', isVideo: true, width: 3756, height: 2160, category: 'anime', downloads: 1 },
  { id: 'light-anime', name: '光影 · 水色', isVideo: true, width: 3840, height: 2160, category: 'minimal', downloads: 1 },
  { id: 'anime-basket', name: '动漫场景 · 小白', isVideo: true, width: 3840, height: 2160, category: 'scenery', downloads: 2 },
  { id: 'ember-bear', name: '3D 暖棕小熊', isVideo: false, width: 4080, height: 2160, category: 'anime', downloads: 0 },
  { id: 'mecha-neon', name: '机甲 · 霓虹战线', isVideo: true, width: 2560, height: 1440, category: 'anime', downloads: 0 },
  { id: 'crossing-anime', name: '次元交汇 · 天桥', isVideo: false, width: 4736, height: 2688, category: 'anime', downloads: 0 },
  { id: 'whale-office', name: '大肥鱼 · 蓝色工位', isVideo: true, width: 3840, height: 2160, category: 'anime', downloads: 0 },
  { id: 'lowlight-profile', name: '低光侧颜', isVideo: false, width: 4080, height: 2160, category: 'people', downloads: 0 },
  { id: 'laptop-cat', name: '白猫与笔记本', isVideo: false, width: 3840, height: 2160, category: 'people', downloads: 0 },
  { id: 'cool-ring', name: '冷调 · 黑框', isVideo: false, width: 4096, height: 2304, category: 'people', downloads: 0 },
  { id: 'night-dress', name: '夜海 · 粉色吊带', isVideo: false, width: 4080, height: 2160, category: 'people', downloads: 0 },
  { id: 'wood-room', name: '木门 · 暖调居家', isVideo: false, width: 4080, height: 2160, category: 'people', downloads: 0 },
  { id: 'headphone-cats', name: '便签 · 耳机双喵', isVideo: false, width: 3379, height: 2160, category: 'animals', downloads: 0 },
  { id: 'paper-bag-cat', name: '纸袋喵 · 大眼睛', isVideo: false, width: 3840, height: 2160, category: 'animals', downloads: 0 },
  { id: 'stacked-cats', name: '叠叠猫 · 星夜', isVideo: false, width: 3847, height: 2160, category: 'animals', downloads: 0 },
  { id: 'windows-nebula', name: 'Windows · 星云', isVideo: false, width: 3840, height: 2160, category: 'minimal', downloads: 0 },
  { id: 'alpine-mirror', name: '镜湖 · 雪山霞光', isVideo: false, width: 3840, height: 2160, category: 'scenery', downloads: 0 },
  { id: 'summer-tree', name: '夏日 · 树荫与猫', isVideo: false, width: 5760, height: 3240, category: 'scenery', downloads: 0 },
  { id: 'lone-tree-night', name: '星夜 · 孤树花海', isVideo: false, width: 4095, height: 2160, category: 'scenery', downloads: 0 },
  { id: 'sky-pier', name: '天空之镜 · 栈道', isVideo: false, width: 3840, height: 2160, category: 'scenery', downloads: 0 },
  { id: 'orange-isle', name: '橘洲 · 金色江岸', isVideo: false, width: 7500, height: 5000, category: 'scenery', downloads: 0 },
]
const HERO_ART: Record<string, string> = {
  anime: 'anime-hero.webp',
  vocaloid: 'vocaloid-hero.webp',
  'genshin-blade': 'genshin-blade-hero.webp',
  'genshin-purple': 'genshin-purple-hero.webp',
  'anime-girl': 'anime-girl-hero.webp',
  'fat-fish': 'fat-fish-hero.webp',
}
export const builtins: Wallpaper[] = presets.map(({ id, name, isVideo, width, height, category, downloads }) => ({
  id,
  presetId: id,
  name,
  thumbnail: resolveAsset(id + '-sm.webp'),
  hero: HERO_ART[id] ? resolveAsset(HERO_ART[id]) : undefined,
  // Preset media is streamed by the plugin server; DSH's asset route only serves images.
  source: new URL('whale-gallery/preset/' + id, document.baseURI).href,
  width,
  height,
  isVideo,
  category,
  downloads,
}))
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
