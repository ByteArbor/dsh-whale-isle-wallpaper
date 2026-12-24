import { builtins, categories } from './library'
import type { Wallpaper } from './library'
import { translateText } from './i18n'
import type { Language } from './i18n'

export const collections = [
  { key: 'mountain', label: '风景', glyph: 'tiles' },
  { key: 'stars', label: '星空', glyph: 'tiles' },
  { key: 'fold', label: '抽象', glyph: 'picture' },
  { key: 'pet', label: '萌宠', glyph: 'cat' },
  { key: 'sea', label: '海洋', glyph: 'hills' },
  { key: 'tower', label: '城市', glyph: 'picture' },
] as const

interface Scene extends Wallpaper {
  tags: string[]
}

function scene(
  key: string,
  name: string,
  labels: string,
  width: number,
  height: number,
  bytes: number,
  downloads: number,
): Scene {
  const id = 'vista-' + key
  const source = new URL(resolveAsset(id + '.webp'), document.baseURI).href
  return { id, name, width, height, bytes, downloads, format: 'WEBP', tags: labels.split(' '), source, thumbnail: source, isVideo: false }
}

export const defaultPreview = scene('sunset', '日落海岸', '日落 海洋 晚霞 风景', 157, 120, 22926, 11)

// These small reference illustrations are deliberately separate from the HD preset library and rotation.
export const scenes = [
  scene('city', '霓虹之城', '城市 夜景 星空 蓝色', 560, 312, 199442, 18),
  scene('snow', '雪峰倒影', '风景 雪山 湖泊 山川', 162, 121, 26946, 16),
  scene('night', '暮光星河', '暮光 星空 湖泊 森林', 159, 121, 21124, 14),
  scene('cat', '长毛猫咪', '猫咪 萌宠 动物', 159, 121, 21500, 13),
  defaultPreview,
  scene('silk', '蓝紫流光', '抽象 蓝色 流光 极简', 158, 120, 26750, 9),
  scene('valley', '山谷湖畔', '自然 山川 风景 森林', 162, 121, 30944, 8),
  scene('stars', '星夜森林', '星空 森林 夜景', 167, 109, 22028, 7),
  scene('fold', '折光', '抽象 极简 几何', 164, 109, 18124, 6),
  scene('sea', '晨曦海浪', '海洋 晨曦 风景', 151, 110, 18012, 5),
  scene('tower', '都市夜色', '城市 夜景 霓虹', 151, 110, 23026, 4),
  scene('mountain', '晴空雪山', '风景 雪山 自然', 174, 112, 25968, 3),
  scene('pet', '猫咪特写', '萌宠 猫咪 动物', 160, 109, 20094, 2),
]
// The discover page opens with the most downloaded official wallpapers, both in the
// carousel and in the ranked tile row. The small reference illustrations remain available
// as category covers and searchable artwork, but no longer occupy the default slots.
export const popular = [...builtins]
  .filter((item) => !!item.presetId)
  .sort((a, b) => (b.downloads ?? 0) - (a.downloads ?? 0))
export const highlights = popular.slice(0, 6)
export const latest = popular.slice(0, 6)

export function labelsFor(item: Wallpaper): string[] {
  const scene = scenes.find((entry) => entry.id === item.id)
  if (scene) return scene.tags
  const category = categories.find((entry) => entry.key === item.category)
  const source =
    item.origin ||
    (item.project ? '我的作品' : item.presetId ? '在线壁纸' : item.source ? '内置壁纸' : '本地')
  return [category?.label, source, item.preset].filter((label): label is string => !!label)
}

export function matches(item: Wallpaper, label: string, language: Language = 'zh'): boolean {
  const source = [item.name, ...labelsFor(item)]
  const terms = language === 'en'
    ? source.flatMap((text) => [text, translateText(text, 'en')])
    : source
  const candidates = language === 'en'
    ? [label.toLowerCase(), translateText(label, 'en').toLowerCase()]
    : [label.toLowerCase()]
  return candidates.some((needle) => terms.some((text) => text.toLowerCase().includes(needle)))
    || ((label === '萌宠' || (language === 'en' && label === 'Pets')) && item.category === 'animals')
}

export function relatedTo(item: Wallpaper, items: Wallpaper[]): Wallpaper[] {
  const others = items.filter((other) => item.id !== other.id)
  const related = others.filter((other) => item.category ? item.category === other.category :
    labelsFor(other).some((tag) => labelsFor(item).includes(tag)))
  return [...new Set([...related, ...latest, ...others])].filter((entry) => entry.id !== item.id)
}
